/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS entry point for the Node test tooling. */
// Local-only manual T1/T2A acceptance backend. Never contacts an external service.
const http = require('node:http');
let mode = 'valid';
let delayMs = 0;
const accessTokens = new Map();
const refreshTokens = new Map();
let revision = 0;
let refreshMode = 'valid', logoutMode = 'valid', refreshDelayMs = 0, logoutDelayMs = 0;
const counts = { refresh: 0, logout: 0, profile: 0 };
function issue(id) {
  const suffix = ++revision;
  const access = `fixture-${id}-v${suffix}`;
  const refresh = `fixture-renew-${suffix}`;
  const expiresAt = Math.floor(Date.now() / 1000) + (id === 'expiring' ? 10 : 3600);
  accessTokens.set(access, { id, expiresAt });
  refreshTokens.set(refresh, { id, access });
  return { access_token: access, refresh_token: refresh, token_type: 'Bearer', expires_at: expiresAt,
    user: { ...identity(id), role: identity(id).active_role } };
}
const modes = new Set(['valid', 'tenant', 'expired', 'forbidden', 'malformed', 'unavailable']);
const identities = new Set(['admin-a', 'admin-b', 'tenant', 'expiring']);
const send = (res, status, body) => {
  res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(body));
};
const fail = (res, status) => send(res, status, { success: false, error: `Fixture response ${status}` });
const identity = id => ({
  id, full_name: `Fixture ${id}`, email: `${id}@example.invalid`, phone_number: '+2348000000000',
  active_role: id === 'tenant' ? 'tenant' : 'admin', is_phone_verified: true, is_email_verified: true,
});
async function body(req) {
  let value = '';
  for await (const chunk of req) {
    value += chunk;
    if (value.length > 10_000) throw new Error('Fixture body too large');
  }
  return JSON.parse(value || '{}');
}

http.createServer(async (req, res) => {
  try {
    const path = new URL(req.url, 'http://127.0.0.1').pathname;
    if (path === '/__control' && req.method === 'POST') {
      const input = await body(req);
      if (input.mode !== undefined && !modes.has(input.mode)) return fail(res, 400);
      if (input.delayMs !== undefined && (!Number.isInteger(input.delayMs) || input.delayMs < 0 || input.delayMs > 20_000)) return fail(res, 400);
      for (const field of ['refreshMode', 'logoutMode']) {
        if (input[field] !== undefined && !modes.has(input[field])) return fail(res, 400);
      }
      for (const field of ['refreshDelayMs', 'logoutDelayMs']) {
        if (input[field] !== undefined && (!Number.isInteger(input[field]) || input[field] < 0 || input[field] > 20_000)) return fail(res, 400);
      }
      refreshMode = input.refreshMode ?? refreshMode;
      logoutMode = input.logoutMode ?? logoutMode;
      refreshDelayMs = input.refreshDelayMs ?? refreshDelayMs;
      logoutDelayMs = input.logoutDelayMs ?? logoutDelayMs;
      mode = input.mode ?? mode;
      delayMs = input.delayMs ?? delayMs;
      return send(res, 200, { mode, delayMs, refreshMode, logoutMode, refreshDelayMs, logoutDelayMs });
    }
    if (path === '/api/v1/auth/login' && req.method === 'POST') {
      const input = await body(req);
      const id = String(input.email).split('@')[0];
      if (!identities.has(id) || input.email !== `${id}@example.invalid` || input.password !== 'fixture-only') return fail(res, 401);
      return send(res, 200, { success: true, data: issue(id) });
    }
    if (path === '/__metrics' && req.method === 'GET') return send(res, 200, counts);
    if ((path === '/api/v1/auth/refresh' || path === '/api/v1/auth/logout') && req.method === 'POST') {
      const refreshing = path.endsWith('/refresh');
      counts[refreshing ? 'refresh' : 'logout']++;
      const input = await body(req);
      const selected = refreshing ? refreshMode : logoutMode;
      const delay = refreshing ? refreshDelayMs : logoutDelayMs;
      if (delay) await new Promise(resolve => setTimeout(resolve, delay));
      if (selected === 'unavailable') return fail(res, 503);
      if (selected === 'expired') return fail(res, 401);
      if (selected === 'forbidden') return fail(res, 403);
      if (selected === 'malformed') return send(res, 200, refreshing ? { success: true, data: {} } : {});
      const credential = refreshTokens.get(input.refresh_token);
      if (!credential) return fail(res, 401);
      refreshTokens.delete(input.refresh_token);
      accessTokens.delete(credential.access);
      if (!refreshing) return send(res, 200, { success: true, message: 'Fixture logout confirmed' });
      const renewed = issue(credential.id);
      if (selected === 'tenant') renewed.user.role = 'tenant';
      return send(res, 200, { success: true, data: renewed });
    }
    const access = (req.headers.authorization || '').replace(/^Bearer /, '');
    const legacyId = access.replace(/^fixture-/, '');
    const credential = accessTokens.get(access);
    const id = credential?.id ?? legacyId;
    if (!identities.has(id) || (credential && credential.expiresAt * 1000 <= Date.now())) return fail(res, 401);
    if (path === '/api/v1/user/profile' && req.method === 'GET') {
      counts.profile++;
      const selectedMode = mode;
      if (delayMs) await new Promise(resolve => setTimeout(resolve, delayMs));
      if (selectedMode === 'expired') return fail(res, 401);
      if (selectedMode === 'forbidden') return fail(res, 403);
      if (selectedMode === 'unavailable') return fail(res, 503);
      const profile = identity(id);
      if (selectedMode === 'tenant') profile.active_role = 'tenant';
      if (selectedMode === 'malformed') delete profile.active_role;
      return send(res, 200, { success: true, data: profile });
    }
    if (req.method !== 'GET') return fail(res, 405);
    if (identity(id).active_role !== 'admin') return fail(res, 403);
    if (path === '/api/v1/admin/users') {
      return send(res, 200, { success: true, data: { users: [{
        id: `record-${id}`, full_name: `Private record for ${id}`, email: 'record@example.invalid',
        phone_number: '+2348000000000', role: 'tenant', status: 'active', verification_status: 'unverified',
        created_at: '2026-10-25T00:00:00Z', updated_at: '2026-10-25T00:00:00Z',
      }], page: 1, limit: 20, total_items: 1, total_pages: 1 } });
    }
    if (path === '/api/v1/admin/stats') return send(res, 200, { success: true, data: {
      total_users: id === 'admin-b' ? 202 : 101, total_properties: 1, verifications: { pending: 0 }, total_revenue: 0,
    } });
    if (path === '/api/v1/admin/audit-logs') return send(res, 200, { success: true, data: { logs: [], page: 1, limit: 20, total_items: 0, total_pages: 0 } });
    return fail(res, 404);
  } catch { fail(res, 400); }
}).listen(4400, '127.0.0.1', () => {
  console.log('T1/T2A fixture backend: http://127.0.0.1:4400 (local fixtures only)');
});
