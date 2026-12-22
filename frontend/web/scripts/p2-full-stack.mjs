import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { once } from 'node:events';
import { existsSync } from 'node:fs';
import { mkdtemp, rm } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium, expect } from '@playwright/test';
import { build, preview } from 'vite';

const frontend = fileURLToPath(new URL('..', import.meta.url));
const backend = resolve(frontend, process.env.P2_BACKEND_DIR || '../../backend/api');
const importBackend = (path) => import(pathToFileURL(resolve(backend, path)).href);
const requireBackend = createRequire(resolve(backend, 'package.json'));
const api = 'http://127.0.0.1:45179';
const web = 'http://127.0.0.1:45177';

for (const file of ['.env', '.env.local', '.env.test', '.env.test.local']) {
  if (existsSync(resolve(backend, file))) throw new Error('Use a backend test snapshot without local environment files');
}
process.chdir(backend);
await importBackend('tests/env.setup.js');
Object.assign(process.env, {
  JWT_SECRET: randomBytes(48).toString('hex'),
  JWT_REFRESH_SECRET: randomBytes(48).toString('hex'),
  FRONTEND_URL: web,
  VITE_API_BASE_URL: api + '/api/v1',
  MONGOMS_RUNTIME_DOWNLOAD: 'false',
  ENABLE_HTTP_LOGGING: 'false',
  LOG_LEVEL: 'error',
  SENTRY_DSN: '',
  RAZORPAY_KEY_ID: 'test_p2_browser',
  RAZORPAY_KEY_SECRET: 'test_p2_browser_only',
  RAZORPAY_WEBHOOK_SECRET: 'test_p2_browser_webhook',
});

const { MongoMemoryServer } = requireBackend('mongodb-memory-server');
const mongoose = requireBackend('mongoose');
const jwt = requireBackend('jsonwebtoken');
const { default: app } = await importBackend('src/app.js');
const { default: User } = await importBackend('src/modules/user/user.model.js');
const { hashPassword } = await importBackend('src/utils/hashPassword.js');

const mongo = await MongoMemoryServer.create({ instance: { ip: '127.0.0.1' } });
let server;
let vite;
let browser;
let buildDir;
try {
  await mongoose.connect(mongo.getUri(), { dbName: 'p2_browser_fixture' });
  const mobile = '9000000201';
  const password = randomBytes(18).toString('hex');
  await User.create({
    name: 'Synthetic Browser Buyer',
    email: 'p2-buyer@example.invalid',
    mobile,
    role: 'B2B_CUSTOMER',
    status: 'ACTIVE',
    password: await hashPassword(password),
  });

  server = app.listen(45179, '127.0.0.1');
  await once(server, 'listening');
  const temporaryRoot = resolve(tmpdir());
  buildDir = await mkdtemp(join(temporaryRoot, 'dailydropp-p2-browser-'));
  assert.equal(dirname(buildDir), temporaryRoot);
  process.chdir(frontend);
  await build({
    root: frontend,
    mode: 'test',
    build: { outDir: buildDir, emptyOutDir: false },
  });
  vite = await preview({
    root: frontend,
    mode: 'test',
    build: { outDir: buildDir },
    preview: { host: '127.0.0.1', port: 45177, strictPort: true },
  });
  process.chdir(backend);

  browser = await chromium.launch({
    executablePath: process.env.P2_CHROMIUM_PATH || undefined,
    args: [
      '--disable-background-networking',
      '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1',
    ],
  });
  const page = await browser.newPage({ serviceWorkers: 'block' });
  await page.route('**/*', (route) => {
    const origin = new URL(route.request().url()).origin;
    return origin === web || origin === api ? route.continue() : route.abort();
  });

  await page.goto(web + '/login', { waitUntil: 'domcontentloaded' });
  await page.getByLabel('Mobile Number', { exact: true }).fill(mobile);
  await page.getByLabel('Password', { exact: true }).fill('wrong-' + password);
  const badLogin = page.waitForResponse((response) => response.url() === api + '/api/v1/auth/login');
  await page.getByRole('button', { name: 'Sign In', exact: true }).click();
  assert.equal((await badLogin).status(), 401);
  await expect(page.getByText(/invalid credentials|incorrect/i)).toBeVisible();

  await page.getByLabel('Password', { exact: true }).fill(password);
  const validLogin = page.waitForResponse((response) => response.url() === api + '/api/v1/auth/login');
  await page.getByRole('button', { name: 'Sign In', exact: true }).click();
  const loginResponse = await validLogin;
  assert.equal(loginResponse.status(), 200);
  const { data: session } = await loginResponse.json();
  await expect(page).toHaveURL(web + '/vendor/dashboard');
  const profile = page.waitForResponse((response) => response.url() === api + '/api/v1/users/me');
  await page.reload();
  assert.equal((await profile).status(), 200);
  await expect(page).toHaveURL(web + '/vendor/dashboard');
  const expired = jwt.sign({ id: session.user._id || session.user.id }, process.env.JWT_SECRET, { expiresIn: -1 });
  await page.evaluate((token) => {
    const key = 'auth_session_' + sessionStorage.getItem('tabSessionId');
    const stored = JSON.parse(localStorage.getItem(key));
    localStorage.setItem(key, JSON.stringify({ ...stored, accessToken: token }));
  }, expired);
  const rotation = page.waitForResponse((response) =>
    response.url() === api + '/api/v1/auth/refresh-token' && response.request().method() === 'POST',
  );
  await page.reload();
  const rotated = await rotation;
  assert.equal(rotated.status(), 200);
  const { data: newSession } = await rotated.json();
  assert.ok(newSession.refreshToken);
  assert.notEqual(newSession.refreshToken, session.refreshToken);
  await expect(page).toHaveURL(web + '/vendor/dashboard');

  await page.goto(web + '/supplier-dashboard');
  await expect(page).toHaveURL(web + '/vendor/dashboard');
  const denied = await fetch(api + '/api/v1/orders');
  assert.equal(denied.status, 401);

  const logout = page.waitForResponse((response) => response.url() === api + '/api/v1/auth/logout');
  const sidebar = page.getByRole('complementary', { name: 'Main navigation' });
  await sidebar.getByRole('button', { name: 'Logout', exact: true }).click();
  await page.getByRole('dialog', { name: 'Confirm Logout' }).getByRole('button', { name: 'Logout', exact: true }).click();
  assert.equal((await logout).status(), 200);
  await expect(page).toHaveURL(web + '/login');
  await page.goto(web + '/vendor/orders');
  await expect(page).toHaveURL(web + '/login');
  console.log('1 full-stack browser journey passed: invalid credentials, login, reload, expiry and refresh rotation, role boundary, logout, and anonymous denial.');
} finally {
  await browser?.close();
  if (vite) await new Promise((done) => vite.httpServer.close(done));
  if (server?.listening) await new Promise((done) => server.close(done));
  await mongoose.disconnect();
  await mongo.stop();
  if (buildDir && dirname(buildDir) === resolve(tmpdir())) await rm(buildDir, { recursive: true, force: true });
}
