/* eslint-disable @typescript-eslint/no-require-imports -- Optional dependency-free Chrome acceptance runner. */
// Run: node tests/session-browser.cjs. Uses only loopback fixtures and a fresh Chrome profile.
// Requires an installed Chrome and permission to launch it. Does not install packages or build production assets.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const net = require('node:net');
const { spawn } = require('node:child_process');
const root = path.resolve(__dirname, '..');
const origin = 'http://127.0.0.1:4310';
const backend = 'http://127.0.0.1:4400';
const chrome = process.env.RENTA_TEST_CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
const processes = [], sockets = [];
let temporary;
async function until(check, label, timeout = 30_000) {
  const deadline = Date.now() + timeout;
  while (Date.now() < deadline) {
    if (await check()) return;
    await delay(100);
  }
  throw new Error(`Timed out: ${label}`);
}
async function freePort(port) {
  await new Promise((resolve, reject) => {
    const server = net.createServer();
    server.once('error', () => reject(new Error(`Port ${port} is in use; no existing service will be stopped.`)));
    server.listen(port, '127.0.0.1', () => server.close(resolve));
  });
}
function start(command, args, env = {}, cwd = root) {
  const log = fs.openSync(path.join(temporary, `process-${processes.length}.log`), 'a');
  const child = spawn(command, args, { cwd, env: { ...process.env, ...env }, stdio: ['ignore', log, log] });
  fs.closeSync(log);
  processes.push(child);
  child.on('error', () => {});
  return child;
}
async function control(values = {}) {
  const result = await fetch(`${backend}/__control`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(values) });
  assert.equal(result.status, 200);
}
const reset = () => control({ mode: 'valid', delayMs: 0, refreshMode: 'valid', refreshDelayMs: 0, logoutMode: 'valid', logoutDelayMs: 0 });
const metrics = async () => (await fetch(`${backend}/__metrics`)).json();
async function connect(url) {
  const socket = new WebSocket(url);
  sockets.push(socket);
  await new Promise((resolve, reject) => { socket.addEventListener('open', resolve, { once: true }); socket.addEventListener('error', reject, { once: true }); });
  let id = 0;
  const pending = new Map(), listeners = new Map();
  socket.addEventListener('message', event => {
    const message = JSON.parse(event.data);
    if (message.id) {
      const item = pending.get(message.id);
      if (item) {
        pending.delete(message.id);
        clearTimeout(item.timer);
        if (message.error) item.reject(new Error('Browser command failed.'));
        else item.resolve(message.result);
      }
    } else for (const handler of listeners.get(message.method) || []) handler(message.params);
  });
  return {
    call(method, params = {}) {
      return new Promise((resolve, reject) => {
        const key = ++id;
        const timer = setTimeout(() => { pending.delete(key); reject(new Error(`Browser command timeout: ${method}`)); }, 30_000);
        pending.set(key, { resolve, reject, timer });
        socket.send(JSON.stringify({ id: key, method, params }));
      });
    },
    on(method, handler) { listeners.set(method, [...(listeners.get(method) || []), handler]); },
  };
}
async function tab() {
  const target = await (await fetch('http://127.0.0.1:9223/json/new?about:blank', { method: 'PUT' })).json();
  const client = await connect(target.webSocketDebuggerUrl);
  await client.call('Page.enable');
  await client.call('Network.enable');
  await client.call('Fetch.enable', { patterns: [{ urlPattern: '*' }] });
  client.on('Fetch.requestPaused', event => {
    const local = event.request.url.startsWith(`${origin}/`) || event.request.url.startsWith('data:');
    void client.call(local ? 'Fetch.continueRequest' : 'Fetch.failRequest', local ? { requestId: event.requestId } : { requestId: event.requestId, errorReason: 'BlockedByClient' }).catch(() => {});
  });
  const api = [];
  client.on('Network.requestWillBeSent', event => {
    const url = new URL(event.request.url);
    if (url.pathname.startsWith('/api/v1/')) api.push({ path: url.pathname, time: Date.now() }); // Never retain headers or payloads.
  });
  const evaluate = async expression => {
    const response = await client.call('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (response.exceptionDetails) throw new Error('Browser assertion script failed.');
    return response.result.value;
  };
  return {
    client, api, evaluate,
    async navigate(route) {
      await client.call('Page.navigate', { url: `${origin}${route}` });
      await until(() => evaluate('document.readyState === "complete"'), 'page load');
    },
    text: () => evaluate('document.body.innerText'),
    has: text => evaluate(`document.body.innerText.includes(${JSON.stringify(text)})`),
    click: label => evaluate(`(() => {const b = [...document.querySelectorAll('button')].find(e => e.title === ${JSON.stringify(label)} || e.textContent.trim() === ${JSON.stringify(label)}); if (!b || b.disabled) return false; b.click(); return true;})()`),
    async login(id) {
      await this.navigate('/login');
      await until(() => evaluate('!!document.querySelector("input[type=email]:not(:disabled)")'), 'login form');
      await evaluate(`(() => { const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; for (const [type, value] of [['email', '${id}@example.invalid'], ['password', 'fixture-only']]) { const input = document.querySelector('input[type='+type+']'); set.call(input, value); input.dispatchEvent(new Event('input', {bubbles:true})); } })()`);
      await evaluate('document.querySelector("form").requestSubmit()');
    },
    async authenticated(id) {
      await until(() => this.has(`Fixture ${id}`), `validated ${id} dashboard`);
      await until(() => this.has(`Private record for ${id}`), `${id} private directory record`);
    },
    async logout() { assert.ok(await this.click('Log out'), 'logout control'); await until(() => this.has('signed out'), 'local logout'); },
  };
}
async function main() {
  assert.ok(fs.existsSync(chrome), 'Set RENTA_TEST_CHROME to an installed Chrome executable.');
  await Promise.all([4310, 4400, 9223].map(freePort));
  temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'renta-t2a-browser-'));
  // Preserve any owner's dev server and all generated files in the real checkout.
  const project = path.join(temporary, 'app');
  fs.mkdirSync(project);
  for (const name of ['src', 'public', 'package.json', 'tsconfig.json', 'next.config.ts', 'postcss.config.mjs', 'next-env.d.ts']) {
    const source = path.join(root, name);
    if (fs.existsSync(source)) fs.cpSync(source, path.join(project, name), { recursive: true });
  }
  fs.symlinkSync(path.join(root, 'node_modules'), path.join(project, 'node_modules'), 'dir');
  // Use Next's installed test hook so dev compilation never fetches Google fonts.
  const fonts = path.join(temporary, 'fonts.cjs');
  fs.writeFileSync(fonts, "module.exports = new Proxy({}, { get: () => '@font-face { font-family: Fixture; src: local(Arial); }' });\n");
  start(process.execPath, ['tests/session-fixture-server.cjs']);
  start(process.execPath, ['node_modules/next/dist/bin/next', 'dev', '--webpack', '--hostname', '127.0.0.1', '--port', '4310'], {
    BACKEND_API_URL: `${backend}/api/v1`, NEXT_PUBLIC_API_URL: '/api/v1', NEXT_TELEMETRY_DISABLED: '1', NEXT_FONT_GOOGLE_MOCKED_RESPONSES: fonts,
  }, project);
  await until(async () => {
    let response;
    try { response = await fetch(`${origin}/login`); } catch { return false; }
    if (response.status >= 500) throw new Error('Local app dev compilation failed; inspect the retained test log.');
    return response.ok;
  }, 'local Next dev server', 60_000);
  start(chrome, ['--headless=new', '--no-first-run', '--no-default-browser-check', '--disable-background-networking', '--disable-component-update', '--disable-sync', '--disable-default-apps', '--disable-extensions', '--disable-features=MediaRouter', '--remote-debugging-address=127.0.0.1', '--remote-debugging-port=9223', `--user-data-dir=${path.join(temporary, 'profile')}`, '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1, EXCLUDE localhost', 'about:blank']);
  await until(async () => { try { return (await fetch('http://127.0.0.1:9223/json/version')).ok; } catch { return false; } }, 'isolated Chrome');
  const a = await tab();
  await reset();
  await control({ delayMs: 2000 });
  await a.login('admin-a');
  await until(() => a.has('Checking your administrator session'), 'pending login');
  assert.equal(a.api.filter(x => x.path.startsWith('/api/v1/admin/')).length, 0);
  assert.equal(await a.has('Private record'), false);
  await a.authenticated('admin-a');
  console.log('PASS: login waits for profile validation before protected UI or queries');
  await reset();
  await control({ logoutDelayMs: 2000 });
  await a.logout();
  assert.equal(await a.evaluate('localStorage.getItem("admin_session_credentials")'), null);
  assert.equal(await a.has('Private record'), false);
  await until(() => a.has('Server logout was confirmed'), 'backend logout confirmation');
  console.log('PASS: immediate local logout and subsequent backend confirmation');

  await reset();
  await a.login('expiring');
  await a.authenticated('expiring');
  const b = await tab();
  await b.navigate('/');
  await b.authenticated('expiring');
  await control({ refreshDelayMs: 1800, delayMs: 500 });
  let before = await metrics();
  await until(async () => (await metrics()).refresh > before.refresh, 'expiry renewal');
  assert.equal(await a.has('Private record'), false);
  await a.authenticated('expiring');
  await b.authenticated('expiring');
  assert.equal((await metrics()).refresh - before.refresh, 1);
  assert.equal(await a.evaluate('JSON.parse(localStorage.getItem("admin_session_credentials")).refreshBlocked'), false);
  console.log('PASS: real cross-tab Web Locks serialize renewal; both tabs revalidate');

  await reset();
  await control({ refreshMode: 'unavailable' });
  await until(() => a.has('Session check unavailable'), 'temporary renewal failure', 18_000);
  before = await metrics();
  await a.navigate('/');
  await until(() => a.has('Session check unavailable'), 'uncertain refresh after reload');
  assert.equal((await metrics()).refresh, before.refresh);
  assert.equal(await a.has('Private record'), false);
  await reset();
  assert.ok(await a.click('Retry session check'));
  await a.authenticated('expiring');
  await b.authenticated('expiring');
  console.log('PASS: uncertain refresh survives reload without automatic replay; explicit retry recovers');

  await control({ logoutMode: 'unavailable' });
  await a.logout();
  await until(() => a.has('Server logout could not be confirmed'), 'unconfirmed server logout');
  await until(async () => !(await b.has('Fixture expiring')), 'other tab logout');
  console.log('PASS: failed logout stays signed out across both tabs');

  await reset();
  await a.login('admin-a');
  await a.authenticated('admin-a');
  await control({ logoutDelayMs: 2500 });
  await a.logout();
  await a.login('admin-b');
  await a.authenticated('admin-b');
  await delay(2700);
  assert.equal(await a.has('Fixture admin-a'), false);
  assert.equal(await a.has('Fixture admin-b'), true);
  await b.authenticated('admin-b');
  console.log('PASS: late logout cannot overwrite the next account in either tab');

  await reset();
  await a.logout();
  await a.login('expiring');
  await a.authenticated('expiring');
  await b.authenticated('expiring');
  await control({ refreshMode: 'tenant' });
  await until(async () => (await a.has('Access denied')) || (await b.has('Access denied')), 'non-admin renewal rejection', 18_000);
  assert.equal(await a.evaluate('localStorage.getItem("admin_access_token")'), null);
  assert.equal(await a.has('Private record'), false);
  assert.equal(await b.has('Private record'), false);
  console.log('PASS: a non-admin refresh response cannot restore protected access');
  console.log('7 local Chrome acceptance checks passed. No production calls or backend authorization proof.');
}
main().catch(error => { console.error(error.message); process.exitCode = 1; }).finally(async () => {
  for (const socket of sockets) socket.close();
  for (const child of processes.reverse()) {
    if (child.exitCode === null) {
      child.kill('SIGTERM');
      await Promise.race([new Promise(resolve => child.once('exit', resolve)), delay(3000)]);
      if (child.exitCode === null) child.kill('SIGKILL');
    }
  }
  // Retain isolated logs/profile on failure for diagnosis; all credentials are fixture-only.
  if (temporary && process.exitCode) console.error(`Local test artifacts: ${temporary}`);
  else if (temporary) fs.rmSync(temporary, { recursive: true, force: true });
});
