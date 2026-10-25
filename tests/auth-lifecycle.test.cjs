/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS entry point for the Node test tooling. */
const { test, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const { QueryClient } = require('@tanstack/react-query');
const { AdminSession } = require('../src/lib/admin-session.ts');
const { ApiError } = require('../src/lib/api-error.ts');
const { adminFetch, bindAdminAccess } = require('../src/lib/api-client.ts');
const { SESSION_CREDENTIALS_KEY, ACCESS_TOKEN_KEY, SESSION_EPOCH_KEY } = require('../src/lib/session-credentials.ts');

const cleanup = [];
afterEach(() => { while (cleanup.length) cleanup.pop()(); });
const tick = () => new Promise(resolve => setImmediate(resolve));
const deferred = () => {
  let resolve, reject;
  const promise = new Promise((yes, no) => { resolve = yes; reject = no; });
  return { promise, resolve, reject };
};
const profile = id => ({ success: true, data: {
  id, full_name: `Fixture ${id}`, email: `${id}@example.invalid`, phone_number: '+2348000000000',
  active_role: 'admin', is_phone_verified: true, is_email_verified: true,
} });
const tokens = (id = 'A', revision = 1) => ({ success: true, data: {
  access_token: `access-${id}-${revision}`, refresh_token: `refresh-${id}-${revision}`, token_type: 'Bearer',
  expires_at: Math.floor(Date.now() / 1000) + 3600, user: { id, role: 'admin' },
} });
const payload = id => ({ email: `${id}@example.invalid`, password: 'fixture-only' });
function mutex() {
  let tail = Promise.resolve();
  return (operation, signal) => {
    const result = tail.then(() => { signal.throwIfAborted(); return operation(); });
    tail = result.catch(() => {});
    return result;
  };
}
function setup(overrides = {}) {
  const values = overrides.values || new Map();
  const storage = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value), removeItem: key => values.delete(key) };
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });
  const calls = { refresh: 0, profile: [], logout: [] };
  const session = new AdminSession({
    storage: () => storage,
    login: overrides.login || (async p => tokens(p.email.split('@')[0])),
    profile: async (token, signal) => { calls.profile.push(token); return overrides.profile ? overrides.profile(token, signal) : profile(token.split('-')[1]); },
    refresh: async (...args) => { calls.refresh++; return overrides.refresh ? overrides.refresh(...args) : tokens(args[0].split('-')[1], 2); },
    logout: async (...args) => { calls.logout.push(args); return overrides.logout ? overrides.logout(...args) : { success: true }; },
    withLock: overrides.withLock || mutex(),
    canRefresh: overrides.canRefresh || (() => true),
    clearCache: () => { void client.cancelQueries(); client.clear(); },
  });
  cleanup.push(() => { session.stop(); client.clear(); });
  return { session, values, calls, client, stored: () => JSON.parse(values.get(SESSION_CREDENTIALS_KEY)) };
}

test('refresh rotates both credentials and waits for fresh admin profile validation before exposing access', async () => {
  const renewed = deferred(), checked = deferred();
  const h = setup({ refresh: () => renewed.promise, profile: token => token.endsWith('-2') ? checked.promise : profile('A') });
  await h.session.login(payload('A'));
  h.client.setQueryData(['admin', 'private'], 'private A');
  const unbind = bindAdminAccess(h.session.access); cleanup.push(unbind);
  const pending = h.session.refresh();
  assert.equal(h.session.getSnapshot().status, 'checking');
  assert.equal(h.client.getQueryCache().getAll().length, 0);
  await assert.rejects(adminFetch('/admin/stats'), { status: 401 });
  renewed.resolve(tokens('A', 2));
  await tick();
  assert.equal(h.stored().refreshToken, 'refresh-A-2');
  assert.equal(h.session.getSnapshot().status, 'checking');
  assert.equal(h.session.getSnapshot().user, null);
  await assert.rejects(adminFetch('/admin/stats'), { status: 401 });
  checked.resolve(profile('A'));
  assert.equal(await pending, true);
  assert.equal(h.session.access().token, 'access-A-2');
  assert.deepEqual(h.calls.profile, ['access-A-1', 'access-A-2']);
});

test('non-admin refresh role, non-admin profile, and mismatched identity fail closed', async () => {
  for (const kind of ['refresh-role', 'profile-role', 'different-id']) {
    const h = setup({
      refresh: async () => {
        const result = tokens(kind === 'different-id' ? 'B' : 'A', 2);
        if (kind === 'refresh-role') result.data.user.role = 'tenant';
        return result;
      },
      profile: token => {
        const result = profile('A');
        if (kind === 'profile-role' && token.endsWith('-2')) result.data.active_role = 'tenant';
        return result;
      },
    });
    await h.session.login(payload('A'));
    assert.equal(await h.session.refresh(), false);
    assert.equal(h.session.getSnapshot().status, 'denied');
    assert.equal(h.values.has(SESSION_CREDENTIALS_KEY), false);
    assert.equal(h.values.has(ACCESS_TOKEN_KEY), false);
  }
});

test('expired, revoked or rejected refresh credentials end the session without retry loops', async () => {
  for (const status of [401, 403, 400]) {
    const h = setup({ refresh: async () => { throw new ApiError('fixture rejected credential', status); } });
    await h.session.login(payload('A'));
    assert.equal(await h.session.refresh(), false);
    assert.equal(h.calls.refresh, 1);
    assert.equal(h.session.getSnapshot().user, null);
    assert.equal(h.values.has(SESSION_CREDENTIALS_KEY), false);
    await h.session.restore();
    assert.equal(h.calls.refresh, 1);
  }
});

test('transient refresh failure blocks content and automatic repeats across reload; explicit retry can recover', async () => {
  const h = setup({ refresh: async () => { throw new TypeError('network failed'); } });
  await h.session.login(payload('A'));
  assert.equal(await h.session.refresh(), false);
  assert.equal(h.session.getSnapshot().status, 'error');
  assert.equal(h.session.getSnapshot().canRetry, true);
  assert.equal(h.stored().refreshBlocked, true);
  assert.throws(h.session.access, { status: 401 });
  // A new tab must not reuse an uncertain refresh attempt without an explicit retry.
  const b = setup({ values: h.values, profile: async () => { throw new ApiError('expired access', 401); } });
  assert.equal(await b.session.restore(), false);
  assert.equal(b.calls.refresh, 0);
  assert.equal(b.session.getSnapshot().status, 'error');
  const c = setup({ values: h.values });
  assert.equal(await c.session.restore(), false);
  assert.equal(c.session.getSnapshot().status, 'error');
  assert.equal(c.calls.profile.length, 0);
  await c.session.refresh(true);
  assert.equal(c.calls.refresh, 1);
  assert.equal(c.session.getSnapshot().status, 'authenticated');
});

test('rotated credentials survive a temporary profile failure and retry does not rotate again', async () => {
  let unavailable = true;
  const h = setup({ profile: token => {
    if (token.endsWith('-2') && unavailable) throw new TypeError('offline');
    return profile('A');
  } });
  await h.session.login(payload('A'));
  assert.equal(await h.session.refresh(), false);
  assert.equal(h.stored().refreshToken, 'refresh-A-2');
  assert.equal(h.session.getSnapshot().user, null);
  unavailable = false;
  assert.equal(await h.session.retry(), true);
  assert.equal(h.calls.refresh, 1);
});

test('simultaneous refresh callers in one tab share one request', async () => {
  const response = deferred();
  const h = setup({ refresh: () => response.promise });
  await h.session.login(payload('A'));
  const pending = [h.session.refresh(), h.session.refresh(), h.session.refresh()];
  await tick();
  assert.equal(h.calls.refresh, 1);
  response.resolve(tokens('A', 2));
  assert.deepEqual(await Promise.all(pending), [true, true, true]);
});

test('concurrent tabs serialize rotation, adopt the newer pair, and each validate their own profile', async () => {
  const values = new Map(), withLock = mutex(), response = deferred();
  const a = setup({ values, withLock, refresh: () => response.promise });
  const b = setup({ values, withLock });
  await a.session.login(payload('A'));
  await b.session.restore();
  const pa = a.session.refresh();
  const pb = b.session.refresh();
  await tick();
  assert.equal(a.calls.refresh + b.calls.refresh, 1);
  response.resolve(tokens('A', 2));
  assert.deepEqual(await Promise.all([pa, pb]), [true, true]);
  assert.equal(a.calls.refresh + b.calls.refresh, 1);
  assert.equal(b.calls.profile.at(-1), 'access-A-2');
});

test('logout clears local UI, credentials, caches and in-flight access before backend confirmation', async () => {
  const response = deferred();
  const h = setup({ logout: () => response.promise });
  await h.session.login(payload('A'));
  h.client.setQueryData(['admin', 'data'], 'private A');
  h.client.getMutationCache().build(h.client, { mutationKey: ['admin', 'mutation'] });
  const lease = h.session.access();
  const pending = h.session.logout();
  assert.equal(h.session.getSnapshot().status, 'anonymous');
  assert.equal(lease.signal.aborted, true);
  assert.equal(h.client.getQueryCache().getAll().length, 0);
  assert.equal(h.client.getMutationCache().getAll().length, 0);
  assert.equal(h.values.has(SESSION_CREDENTIALS_KEY), false);
  assert.equal(h.values.has(ACCESS_TOKEN_KEY), false);
  assert.ok(h.values.has(SESSION_EPOCH_KEY)); // Non-secret anti-resurrection tombstone only.
  assert.deepEqual(h.calls.logout[0].slice(0, 2), ['refresh-A-1', 'access-A-1']);
  response.resolve({ success: true });
  assert.equal(await pending, 'confirmed');
});

test('logout failures and malformed responses stay locally signed out and never claim confirmation', async () => {
  for (const response of [undefined, {}, { success: false }, { success: 'true' }, new Error('network failure')]) {
    const h = setup({ logout: async () => { if (response instanceof Error) throw response; return response; } });
    await h.session.login(payload('A'));
    assert.equal(await h.session.logout(), 'unconfirmed');
    assert.equal(h.session.getSnapshot().status, 'anonymous');
    assert.match(h.session.getSnapshot().message, /could not be confirmed/);
    assert.equal(h.values.has(SESSION_CREDENTIALS_KEY), false);
  }
});

test('logout during refresh prevents even an uncancellable late response from restoring credentials', async () => {
  const response = deferred();
  const h = setup({ refresh: () => response.promise });
  await h.session.login(payload('A'));
  const refreshing = h.session.refresh();
  await tick();
  await h.session.logout();
  response.resolve(tokens('A', 2));
  assert.equal(await refreshing, false);
  assert.equal(h.values.has(SESSION_CREDENTIALS_KEY), false);
  assert.equal(h.session.getSnapshot().status, 'anonymous');
});

test('account switch cannot reuse old refresh credentials and late logout cannot affect the new account', async () => {
  const logout = deferred();
  const observed = [];
  const h = setup({ logout: () => logout.promise, refresh: async refresh => { observed.push(refresh); return tokens('B', 2); } });
  await h.session.login(payload('A'));
  const oldLogout = h.session.logout();
  await h.session.login(payload('B'));
  await h.session.refresh();
  logout.resolve({ success: true });
  await oldLogout;
  assert.deepEqual(observed, ['refresh-B-1']);
  assert.equal(h.session.getSnapshot().user.id, 'B');
  assert.equal(h.stored().refreshToken, 'refresh-B-2');
});

test('cross-tab logout invalidates an outstanding refresh before storage events are delivered', async () => {
  const values = new Map(), withLock = mutex(), response = deferred();
  const a = setup({ values, withLock, refresh: () => response.promise });
  const b = setup({ values, withLock });
  await a.session.login(payload('A'));
  await b.session.restore();
  const pending = a.session.refresh();
  await tick();
  await b.session.logout();
  response.resolve(tokens('A', 2));
  assert.equal(await pending, false);
  await tick();
  assert.equal(values.has(ACCESS_TOKEN_KEY), false);
  assert.equal(values.has(SESSION_CREDENTIALS_KEY), false);
  assert.equal(a.session.getSnapshot().user, null);
});

test('reload validates the stored pair, renews expired access once, and never trusts stored identity', async () => {
  const h = setup();
  await h.session.login(payload('A'));
  const data = h.stored();
  data.expiresAt = Date.now() - 100;
  h.values.set(SESSION_CREDENTIALS_KEY, JSON.stringify(data));
  const b = setup({ values: h.values });
  assert.equal(await b.session.restore(), true);
  assert.equal(b.calls.refresh, 1);
  assert.equal(b.calls.profile.at(-1), 'access-A-2');
});

test('malformed or incomplete refresh response is rejected and cannot be retried automatically', async () => {
  for (const response of [null, {}, { success: true, data: {} }, { success: true, data: { ...tokens().data, refresh_token: undefined } }, { success: true, data: { ...tokens().data, refresh_token: '' } }]) {
    const h = setup({ refresh: async () => response });
    await h.session.login(payload('A'));
    assert.equal(await h.session.refresh(), false);
    assert.equal(h.session.getSnapshot().status, 'denied');
    assert.equal(h.values.has(SESSION_CREDENTIALS_KEY), false);
  }
});

test('a rejected new access token cannot trigger a recursive refresh loop', async () => {
  const h = setup({ profile: token => { if (token.endsWith('-2')) throw new ApiError('rejected new token', 401); return profile('A'); } });
  await h.session.login(payload('A'));
  assert.equal(await h.session.refresh(), false);
  assert.equal(h.calls.refresh, 1);
  assert.equal(h.session.getSnapshot().status, 'expired');
});

test('a protected 401 starts renewal without replaying the failed action', async () => {
  const h = setup();
  await h.session.login(payload('A'));
  const lease = h.session.access();
  lease.reject(401);
  assert.equal(h.session.getSnapshot().status, 'checking');
  assert.equal(lease.signal.aborted, true);
  await tick();
  assert.equal(h.calls.refresh, 1);
  assert.equal(h.session.getSnapshot().status, 'authenticated');
});

test('unsupported cross-tab locking fails closed rather than racing a refresh', async () => {
  const h = setup({ canRefresh: () => false });
  await h.session.login(payload('A'));
  assert.equal(await h.session.refresh(), false);
  assert.equal(h.calls.refresh, 0);
  assert.equal(h.session.getSnapshot().status, 'error');
  assert.throws(h.session.access, { status: 401 });
});

test('known expiration renews through the backend while protected access stays disabled', async t => {
  const h = setup();
  await h.session.login(payload('A'));
  const now = Date.now();
  t.mock.method(Date, 'now', () => now + 3_601_000);
  assert.throws(h.session.access, { status: 401 });
  assert.equal(h.session.getSnapshot().status, 'checking');
  await tick();
  assert.equal(h.calls.refresh, 1);
  assert.equal(h.session.getSnapshot().status, 'authenticated');
});

test('changing accounts in another tab makes an old refresh response harmless', async () => {
  const response = deferred(), values = new Map(), withLock = mutex();
  const a = setup({ values, withLock, refresh: () => response.promise });
  const b = setup({ values, withLock });
  await a.session.login(payload('A'));
  const pending = a.session.refresh();
  await tick();
  const login = b.session.login(payload('B'));
  response.resolve(tokens('A', 2));
  assert.equal(await pending, false);
  assert.equal(await login, true);
  await tick();
  assert.equal(b.stored().userId, 'B');
  assert.equal(b.stored().refreshToken, 'refresh-B-1');
});

test('logout storage cleanup still removes credentials when writing the epoch marker fails', () => {
  const { CredentialStore } = require('../src/lib/session-credentials.ts');
  const values = new Map([[SESSION_CREDENTIALS_KEY, 'fixture-record'], [ACCESS_TOKEN_KEY, 'fixture-access'], ['admin_user', '{}']]);
  const store = new CredentialStore(() => ({
    getItem: key => values.get(key) ?? null,
    setItem: () => { throw new Error('Quota failure'); },
    removeItem: key => values.delete(key),
  }));
  assert.throws(() => store.clear(), /storage is unavailable/);
  assert.equal(values.size, 0);
});

test('credential clearing cannot adopt a newer tab epoch as its own login boundary', () => {
  const { CredentialStore, SessionChanged } = require('../src/lib/session-credentials.ts');
  const values = new Map();
  const store = new CredentialStore(() => ({
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: key => {
      values.delete(key);
      if (key === 'admin_user') values.set(SESSION_EPOCH_KEY, 'newer-tab-session');
    },
  }));
  assert.throws(() => store.clear(), SessionChanged);
  assert.equal(values.get(SESSION_EPOCH_KEY), 'newer-tab-session');
});
