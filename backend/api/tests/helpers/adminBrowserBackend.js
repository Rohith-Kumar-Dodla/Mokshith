import { createServer } from 'node:http';

export async function startAdminBrowserBackend(port, origin) {
  await import('../env.setup.js');
  Object.assign(process.env, {
    FRONTEND_URL: origin,
    TEST_SKIP_DOTENV: 'true',
    JWT_SECRET: 'synthetic-admin-browser-test-secret-for-local-isolated-environment',
    JWT_REFRESH_SECRET: 'synthetic-admin-browser-refresh-secret-for-local-isolated-environment',
    EMAIL_ENABLED: 'false',
    SMS_ENABLED: 'false',
    S3_ENABLED: 'false',
    LOG_LEVEL: 'error',
  });
  const { setupTestDB, teardownTestDB } = await import('./testUtils.js');
  await setupTestDB();
  const { default: app } = await import('../../src/app.js');
  const { seedActiveUser } = await import('./integrationFixtures.js');
  const { Server } = await import('socket.io');
  const { registerSocketSessions } = await import('../../src/config/realtime.js');
  await seedActiveUser({ role: 'ADMIN', mobile: '9000000211', email: 'admin-browser@example.invalid' });
  await seedActiveUser({ role: 'VENDOR', mobile: '9000000212', email: 'buyer-browser@example.invalid' });
  await seedActiveUser({ role: 'SUPER_ADMIN', mobile: '9000000213', email: 'reviewer-browser@example.invalid' });
  const supplier = await seedActiveUser({ role: 'SUPPLIER', mobile: '9000000215', email: 'supplier-browser@example.invalid' });
  const { default: Supplier } = await import('../../src/modules/supplier/supplier.model.js');
  await Supplier.create({ supplierName: 'Browser Supplier', companyName: 'Browser Supplier',
    phone: supplier.user.mobile, status: 'ACTIVE', userId: supplier.user._id });
  await seedActiveUser({ role: 'DELIVERY_PARTNER', mobile: '9000000216', email: 'delivery-browser@example.invalid' });
  const server = createServer(app);
  const io = new Server(server, { cors: { origin, credentials: true } });
  global.io = io;
  registerSocketSessions(io);
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', resolve);
  });
  return async () => {
    await new Promise((resolve) => io.close(resolve));
    delete global.io;
    await teardownTestDB();
  };
}
