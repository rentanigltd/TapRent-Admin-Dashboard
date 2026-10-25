/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS entry point for the Node test tooling. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { Readable } = require('node:stream');
const vm = require('node:vm');

test('manual fixture backend supports login, single-use refresh, profile validation and logout without network access', async () => {
  let handler;
  vm.runInNewContext(readFileSync(join(__dirname, 'session-fixture-server.cjs'), 'utf8'), {
    require: name => {
      assert.equal(name, 'node:http');
      return { createServer: callback => { handler = callback; return { listen() {} }; } };
    },
    URL, setTimeout, console: { log() {} },
  });
  const request = (url, method = 'GET', body, token) => new Promise(resolve => {
    const req = Readable.from(body ? [JSON.stringify(body)] : []);
    Object.assign(req, { url, method, headers: token ? { authorization: `Bearer ${token}` } : {} });
    let status;
    void handler(req, { writeHead: code => { status = code; }, end: text => resolve({ status, body: JSON.parse(text) }) });
  });
  const login = await request('/api/v1/auth/login', 'POST', { email: 'admin-a@example.invalid', password: 'fixture-only' });
  assert.equal(login.status, 200);
  const first = login.body.data;
  const refreshed = await request('/api/v1/auth/refresh', 'POST', { refresh_token: first.refresh_token }, first.access_token);
  assert.equal(refreshed.status, 200);
  const next = refreshed.body.data;
  assert.notEqual(next.refresh_token, first.refresh_token);
  assert.equal((await request('/api/v1/auth/refresh', 'POST', { refresh_token: first.refresh_token })).status, 401);
  assert.equal((await request('/api/v1/user/profile', 'GET', undefined, next.access_token)).body.data.active_role, 'admin');
  await request('/__control', 'POST', { logoutMode: 'malformed' });
  assert.equal((await request('/api/v1/auth/logout', 'POST', { refresh_token: next.refresh_token })).body.success, undefined);
  await request('/__control', 'POST', { logoutMode: 'valid' });
  assert.equal((await request('/api/v1/auth/logout', 'POST', { refresh_token: next.refresh_token })).body.success, true);
  assert.equal((await request('/api/v1/auth/refresh', 'POST', { refresh_token: next.refresh_token })).status, 401);
});
