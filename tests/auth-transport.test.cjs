/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS entry point for the Node test tooling. */
const { test, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const { NextRequest } = require('next/server');
const { authService } = require('../src/services/authService.ts');
const { apiFetch, adminFetch, bindAdminAccess } = require('../src/lib/api-client.ts');
const { GET } = require('../src/app/api/v1/user/profile/route.ts');
const originalFetch = global.fetch;
beforeEach(() => { global.fetch = async () => { throw new Error('Unexpected network request'); }; });
afterEach(() => { global.fetch = originalFetch; });

test('login uses documented endpoint without a stored bearer, and profile uses its explicit candidate token', async () => {
  const calls = [];
  global.fetch = async (url, options) => { calls.push({ url, options }); return Response.json({ success: true, data: {} }); };
  const credentials = { email: 'fixture@example.invalid', password: 'fixture-only' };
  await authService.login(credentials);
  await authService.getProfile('candidate-token');
  assert.equal(new URL(calls[0].url).pathname, '/api/v1/auth/login');
  assert.equal(calls[0].options.method, 'POST');
  assert.equal(calls[0].options.headers.has('Authorization'), false);
  assert.deepEqual(JSON.parse(calls[0].options.body), credentials);
  assert.equal(new URL(calls[1].url).pathname, '/api/v1/user/profile');
  assert.equal(calls[1].options.headers.get('Authorization'), 'Bearer candidate-token');
  assert.equal(calls[1].options.cache, 'no-store');
});

test('HTTP failures retain their status; successful error envelopes and malformed JSON are rejected', async () => {
  for (const status of [401, 403, 410, 429, 502]) {
    global.fetch = async () => Response.json({ success: false, error: 'Fixture failure' }, { status });
    await assert.rejects(apiFetch('/user/profile'), { status });
  }
  global.fetch = async () => Response.json({ success: false, error: 'Denied' });
  await assert.rejects(apiFetch('/user/profile'), { status: 200 });
  global.fetch = async () => new Response('not-json', { status: 200 });
  await assert.rejects(apiFetch('/user/profile'), { status: 200 });
});

test('current protected 401/403 revoke access; transient 502 does not impersonate an auth rejection', async () => {
  const rejections = [];
  const unbind = bindAdminAccess(() => ({ key: 'test-session', token: 'fixture-token', signal: new AbortController().signal, isCurrent: () => true, reject: status => rejections.push(status) }));
  try {
    for (const status of [401, 403, 502]) {
      global.fetch = async () => Response.json({ success: false }, { status });
      await assert.rejects(adminFetch('/admin/stats'), { status });
    }
    assert.deepEqual(rejections, [401, 403]);
  } finally { unbind(); }
});

test('network interruption during a successful response body remains retryable', async () => {
  global.fetch = async () => ({ ok: true, status: 200, json: async () => { throw new TypeError('Connection interrupted'); } });
  await assert.rejects(apiFetch('/user/profile'), error => error instanceof TypeError && error.status === undefined);
});

test('profile proxy rejects missing authorization without contacting upstream', async () => {
  const response = await GET(new NextRequest('http://localhost/api/v1/user/profile'));
  assert.equal(response.status, 401);
  assert.match(response.headers.get('cache-control'), /no-store/);
});

test('profile proxy forwards the exact GET route and bearer with caching disabled', async () => {
  global.fetch = async (url, options) => {
    assert.match(url, /\/api\/v1\/user\/profile$/);
    assert.equal(options.method, 'GET');
    assert.equal(options.headers.Authorization, 'Bearer fixture-token');
    assert.equal(options.cache, 'no-store');
    assert.equal(options.redirect, 'error');
    assert.ok(options.signal instanceof AbortSignal);
    return Response.json({ success: true, data: { active_role: 'tenant' } });
  };
  const response = await GET(new NextRequest('http://localhost/api/v1/user/profile', { headers: { Authorization: 'Bearer fixture-token' } }));
  assert.equal(response.status, 200);
  assert.equal((await response.json()).data.active_role, 'tenant');
  assert.match(response.headers.get('cache-control'), /private, no-store/);
  assert.equal(response.headers.get('vary'), 'Authorization');
});

test('profile proxy preserves authorization and rate-limit statuses and returns safe gateway errors', async () => {
  const request = () => new NextRequest('http://localhost/api/v1/user/profile', { headers: { Authorization: 'Bearer fixture-token' } });
  for (const status of [401, 403, 429]) {
    global.fetch = async () => Response.json({ success: false }, { status, headers: { 'Retry-After': '30' } });
    const response = await GET(request());
    assert.equal(response.status, status);
    assert.equal(response.headers.get('retry-after'), '30');
  }
  global.fetch = async () => { throw new Error('private transport details'); };
  const response = await GET(request());
  assert.equal(response.status, 502);
  assert.equal((await response.text()).includes('private transport details'), false);
});
