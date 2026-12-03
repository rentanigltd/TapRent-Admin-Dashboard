/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS entry point for the Node test tooling. */
const { test, afterEach, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const { QueryClient, QueryObserver } = require('@tanstack/react-query');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const { AdminSession, INITIAL_SESSION, ACCESS_TOKEN_KEY } = require('../src/lib/admin-session.ts');
const { ApiError } = require('../src/lib/api-error.ts');
const { adminFetch, bindAdminAccess } = require('../src/lib/api-client.ts');
const { adminQueryOptions } = require('../src/lib/admin-query.ts');
const { AdminSessionBoundary } = require('../src/components/admin/AdminSessionBoundary.tsx');

const cleanups = [];
const originalFetch = global.fetch;
beforeEach(() => { global.fetch = async () => { throw new Error('Unexpected network request in a fixture-only test.'); }; });
afterEach(() => { while (cleanups.length) cleanups.pop()(); global.fetch = originalFetch; });
const credentials = { email: 'admin@example.invalid', password: 'fixture-only' };
const profile = (id = 'A', role = 'admin') => ({ success: true, data: {
  id, full_name: `Administrator ${id}`, email: `${id}@example.invalid`, phone_number: '+2348000000000',
  active_role: role, is_phone_verified: true, is_email_verified: true,
} });
const loginResponse = (id = 'A') => ({ success: true, data: {
  access_token: `token-${id}`, expires_at: Math.floor(Date.now() / 1000) + 3600,
  user: { id, role: 'admin' },
} });
const deferred = () => {
  let resolve, reject;
  const promise = new Promise((yes, no) => { resolve = yes; reject = no; });
  return { promise, resolve, reject };
};
function setup(overrides = {}) {
  const values = new Map(overrides.stored ? [[ACCESS_TOKEN_KEY, overrides.stored]] : []);
  const reads = [];
  const storage = {
    getItem: key => { reads.push(key); return values.get(key) ?? null; },
    setItem: (key, value) => values.set(key, value), removeItem: key => values.delete(key),
  };
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });
  const session = new AdminSession({
    storage: () => storage,
    login: overrides.login || (async () => loginResponse()),
    profile: overrides.profile || (async token => profile(token.replace('token-', ''))),
    clearCache: () => { void client.cancelQueries(); client.clear(); },
  });
  const unbind = bindAdminAccess(session.access);
  cleanups.push(() => { unbind(); session.stop(); client.clear(); });
  return { session, values, reads, client };
}

test('login cannot grant access or send admin requests until profile validation finishes', async () => {
  const response = deferred();
  const { session, values } = setup({ profile: () => response.promise });
  const pending = session.login(credentials);
  await Promise.resolve();
  assert.equal(session.getSnapshot().status, 'checking');
  assert.equal(values.has(ACCESS_TOKEN_KEY), false);
  await assert.rejects(adminFetch('/admin/stats'), { status: 401 });
  response.resolve(profile());
  assert.equal(await pending, true);
  assert.equal(session.getSnapshot().user.id, 'A');
  assert.equal(values.get(ACCESS_TOKEN_KEY), 'token-A');
});

test('reload validates token, ignores forged cached identity, and normalizes active_role', async () => {
  let calls = 0;
  const { session, values, reads } = setup({ stored: 'token-A', profile: async token => {
    calls++; assert.equal(token, 'token-A'); return profile();
  } });
  values.set('admin_user', '{"role":"admin","id":"forged"}');
  assert.equal(await session.restore(), true);
  assert.equal(calls, 1);
  assert.equal(session.getSnapshot().user.role, 'admin');
  assert.equal(reads.includes('admin_user'), false);
  assert.equal(values.has('admin_user'), false);
});

test('missing token denies access without a profile or admin request', async () => {
  const { session } = setup({ profile: () => { throw new Error('Must not run'); } });
  assert.equal(await session.restore(), false);
  assert.equal(session.getSnapshot().status, 'anonymous');
  assert.throws(session.access, { status: 401 });
});

test('tenant profile cannot be promoted by cached admin identity', async () => {
  const { session, values } = setup({ stored: 'token-A', profile: async () => profile('A', 'tenant') });
  values.set('admin_user', JSON.stringify({ role: 'admin' }));
  assert.equal(await session.restore(), false);
  assert.equal(session.getSnapshot().status, 'denied');
  assert.equal(session.getSnapshot().user, null);
  assert.equal(values.has(ACCESS_TOKEN_KEY), false);
});

test('rejected tokens produce expired or denied states and remove credentials', async () => {
  for (const status of [401, 403]) {
    const { session, values } = setup({ stored: 'token-A', profile: async () => { throw new ApiError('Rejected', status); } });
    assert.equal(await session.restore(), false);
    assert.equal(session.getSnapshot().status, status === 401 ? 'expired' : 'denied');
    assert.equal(values.has(ACCESS_TOKEN_KEY), false);
  }
});

test('malformed, ambiguous, unsuccessful, or mismatched identity responses fail closed', async () => {
  const malformed = [null, {}, { success: false }, { success: true, data: {} },
    { success: true, data: { ...profile().data, active_role: undefined, role: 'admin' } },
    { success: true, data: { ...profile().data, role: 'tenant' } },
    { success: true, data: { ...profile().data, id: '' } },
    { success: true, data: { ...profile().data, is_email_verified: 'true' } }, profile('B')];
  for (const result of malformed) {
    const { session } = setup({ profile: async () => result });
    assert.equal(await session.login(credentials), false);
    assert.equal(session.getSnapshot().status, 'denied');
    assert.equal(session.getSnapshot().user, null);
  }
});

test('temporary network failure retains a retryable candidate without protected data', async () => {
  let calls = 0;
  const { session, values, client } = setup({ stored: 'token-A', profile: async () => {
    if (++calls === 1) throw new TypeError('Failed to fetch');
    return profile();
  } });
  client.setQueryData(['admin', 'stats'], { private: 'old account' });
  assert.equal(await session.restore(), false);
  assert.equal(session.getSnapshot().status, 'error');
  assert.equal(session.getSnapshot().canRetry, true);
  assert.equal(session.getSnapshot().user, null);
  assert.equal(client.getQueryCache().getAll().length, 0);
  assert.equal(values.get(ACCESS_TOKEN_KEY), 'token-A');
  await assert.rejects(adminFetch('/admin/users'), { status: 401 });
  assert.equal(await session.retry(), true);
});

test('logout cancels pending requests, clears query and mutation caches, and ignores late results', async () => {
  const { session, client, values } = setup({ stored: 'token-A' });
  await session.restore();
  client.setQueryData(['admin', 'users'], ['private A']);
  client.getMutationCache().build(client, { mutationKey: ['admin', 'mutation'] });
  const response = deferred();
  let signal;
  global.fetch = (_url, options) => { signal = options.signal; return response.promise; };
  const pending = client.fetchQuery({ queryKey: ['admin', 'slow'], queryFn: () => adminFetch('/admin/stats') });
  const rejection = assert.rejects(pending);
  session.logout();
  assert.equal(signal.aborted, true);
  assert.equal(client.getQueryCache().getAll().length, 0);
  assert.equal(client.getMutationCache().getAll().length, 0);
  assert.equal(values.has(ACCESS_TOKEN_KEY), false);
  response.resolve(Response.json({ success: true, data: ['late private A'] }));
  await rejection;
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(client.getQueryCache().getAll().length, 0);
  assert.equal(session.getSnapshot().status, 'anonymous');
});

test('logout during bootstrap cannot be undone by a late successful profile response', async () => {
  const response = deferred();
  const { session, values } = setup({ stored: 'token-A', profile: () => response.promise });
  const pending = session.restore();
  session.logout();
  response.resolve(profile());
  assert.equal(await pending, false);
  assert.equal(session.getSnapshot().status, 'anonymous');
  assert.equal(values.has(ACCESS_TOKEN_KEY), false);
});

test('suspending a document clears protected state and requires a new profile check on restoration', async () => {
  let calls = 0;
  const { session, client, values } = setup({ stored: 'token-A', profile: async () => { calls++; return profile(); } });
  await session.restore();
  client.setQueryData(['admin', 'private'], 'private A');
  session.stop();
  assert.equal(session.getSnapshot().status, 'checking');
  assert.equal(session.getSnapshot().user, null);
  assert.equal(client.getQueryCache().getAll().length, 0);
  assert.equal(values.get(ACCESS_TOKEN_KEY), 'token-A');
  await session.restore();
  assert.equal(calls, 2);
  assert.equal(session.getSnapshot().status, 'authenticated');
});

test('account switching isolates keys and ignores old validation and old authorization failures', async () => {
  const oldProfile = deferred();
  let first = true;
  const { session, client } = setup({ stored: 'token-A', login: async () => loginResponse('B'), profile: token => {
    if (first) { first = false; return oldProfile.promise; }
    return Promise.resolve(profile(token.replace('token-', '')));
  } });
  const restore = session.restore();
  await session.login(credentials);
  oldProfile.resolve(profile());
  assert.equal(await restore, false);
  assert.equal(session.getSnapshot().user.id, 'B');
  const oldKey = session.getSnapshot().key;
  client.setQueryData(['admin', 'data', { session: oldKey }], 'old data');
  const response = deferred();
  global.fetch = () => response.promise;
  const pending = adminFetch('/admin/users');
  const rejection = assert.rejects(pending, { name: 'AbortError' });
  await session.login(credentials);
  assert.notEqual(session.getSnapshot().key, oldKey);
  assert.throws(adminQueryOptions({ queryKey: ['admin', 'old'], queryFn: async () => 'must not run' }, oldKey).queryFn, { name: 'AbortError' });
  assert.equal(client.getQueryCache().getAll().length, 0);
  response.resolve(Response.json({ error: 'Expired A' }, { status: 401 }));
  await rejection;
  assert.equal(session.getSnapshot().status, 'authenticated');
  assert.equal(session.getSnapshot().user.id, 'B');
});

test('TanStack observers stay disabled while checking, including explicit refetch; stale keys cannot run', async () => {
  const response = deferred();
  const { session, client } = setup({ stored: 'token-A', profile: () => response.promise });
  const pending = session.restore();
  let calls = 0;
  const options = { queryKey: ['admin', 'fixture'], queryFn: async () => { calls++; return 'safe data'; } };
  const observer = new QueryObserver(client, adminQueryOptions(options, session.getSnapshot().key));
  const unsubscribe = observer.subscribe(() => {});
  cleanups.push(() => { unsubscribe(); observer.destroy(); });
  assert.equal(calls, 0);
  const blocked = await observer.refetch();
  assert.equal(blocked.isError, true);
  assert.equal(calls, 0);
  response.resolve(profile());
  await pending;
  const authenticatedOptions = adminQueryOptions(options, session.getSnapshot().key);
  observer.setOptions(authenticatedOptions);
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(calls, 1);
  session.logout();
  assert.throws(authenticatedOptions.queryFn, { status: 401 });
});

test('known expiration revokes protected data without attempting refresh', async () => {
  const expired = loginResponse();
  expired.data.expires_at = Math.floor(Date.now() / 1000) - 1;
  const { session } = setup({ login: async () => expired, profile: () => { throw new Error('Must not run'); } });
  assert.equal(await session.login(credentials), false);
  assert.equal(session.getSnapshot().status, 'expired');
});

test('an active session expires before another protected request, even if its timer has not run', async (t) => {
  const { session, client } = setup();
  await session.login(credentials);
  client.setQueryData(['admin', 'private'], 'private A');
  const now = Date.now();
  t.mock.method(Date, 'now', () => now + 3_601_000);
  assert.throws(session.access, { status: 401 });
  assert.equal(session.getSnapshot().status, 'expired');
  assert.equal(client.getQueryCache().getAll().length, 0);
});

test('a tenant login is denied before profile validation', async () => {
  const response = loginResponse();
  response.data.user.role = 'tenant';
  const { session } = setup({ login: async () => response, profile: () => { throw new Error('Must not run'); } });
  assert.equal(await session.login(credentials), false);
  assert.equal(session.getSnapshot().status, 'denied');
});

test('retry cannot resurrect a session removed in another tab', async () => {
  let calls = 0;
  const { session, values } = setup({ stored: 'token-A', profile: async () => { calls++; throw new TypeError('Offline'); } });
  await session.restore();
  values.delete(ACCESS_TOKEN_KEY);
  assert.equal(await session.retry(), false);
  assert.equal(session.getSnapshot().status, 'anonymous');
  assert.equal(calls, 1);
});

test('late rejected profile cannot erase a different token written by another tab', async () => {
  const old = deferred();
  const { session, values } = setup({ stored: 'token-A', profile: token => token === 'token-A' ? old.promise : Promise.resolve(profile('B')) });
  const pending = session.restore();
  values.set(ACCESS_TOKEN_KEY, 'token-B');
  old.reject(new ApiError('Expired A', 401));
  await pending;
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(values.get(ACCESS_TOKEN_KEY), 'token-B');
  assert.equal(session.getSnapshot().user.id, 'B');
});

test('render boundary omits protected children in every unvalidated state, including SSR', () => {
  for (const status of ['checking', 'anonymous', 'denied', 'expired', 'error']) {
    const markup = renderToStaticMarkup(React.createElement(AdminSessionBoundary, {
      state: { ...INITIAL_SESSION, status }, onRetry() {}, onSignIn() {},
    }, React.createElement('div', null, 'PRIVATE ADMIN DATA')));
    assert.equal(markup.includes('PRIVATE ADMIN DATA'), false);
  }
});

test('provisioned accountant and legal_practitioner staff roles authenticate while mobile roles fail closed', async () => {
  const staffLogin = (token, id, role) => ({
    success: true,
    data: {
      access_token: token,
      expires_at: Math.floor(Date.now() / 1000) + 3600,
      user: { id, role },
    },
  });

  for (const staffRole of ['accountant', 'legal_practitioner']) {
    const { session } = setup({
      login: async () => staffLogin(`tok-${staffRole}`, `usr-${staffRole}`, staffRole),
      profile: async () => profile(`usr-${staffRole}`, staffRole),
    });
    assert.equal(await session.login({ email: `${staffRole}@taprent.ng`, password: 'StrongPassword123!' }), true);
    assert.equal(session.getSnapshot().status, 'authenticated');
    assert.equal(session.getSnapshot().user.role, staffRole);
  }

  for (const mobileRole of ['tenant', 'landlord', 'agent', 'service_provider']) {
    let profileCalls = 0;
    const { session } = setup({
      login: async () => staffLogin(`tok-${mobileRole}`, `usr-${mobileRole}`, mobileRole),
      profile: async () => { profileCalls++; return profile(`usr-${mobileRole}`, mobileRole); },
    });
    assert.equal(await session.login({ email: `${mobileRole}@taprent.ng`, password: 'StrongPassword123!' }), false);
    assert.equal(session.getSnapshot().status, 'denied');
    assert.equal(profileCalls, 0);
  }
});

test('applyRotatedTokens persists new tokens from password change and re-validates profile', async () => {
  const staffLogin = (token, id, role) => ({
    success: true,
    data: {
      access_token: token,
      expires_at: Math.floor(Date.now() / 1000) + 3600,
      user: { id, role },
    },
  });
  let lastToken = '';
  const { session, values } = setup({
    login: async () => staffLogin('tok-initial', 'usr-acc', 'accountant'),
    profile: async token => {
      lastToken = token;
      return profile('usr-acc', 'accountant');
    },
  });
  assert.equal(await session.login({ email: 'acc@taprent.ng', password: 'TempPassword123!' }), true);
  assert.equal(lastToken, 'tok-initial');

  const rotatedResponse = staffLogin('tok-rotated', 'usr-acc', 'accountant');
  assert.equal(await session.applyRotatedTokens(rotatedResponse), true);
  assert.equal(lastToken, 'tok-rotated');
  assert.equal(values.get(ACCESS_TOKEN_KEY), 'tok-rotated');
  assert.equal(session.getSnapshot().status, 'authenticated');
});
