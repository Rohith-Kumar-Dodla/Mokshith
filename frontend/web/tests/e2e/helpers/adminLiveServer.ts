import { createServer } from 'vite';

export default async function start() {
  const origin = 'http://127.0.0.1:45193';
  process.env.VITE_API_BASE_URL = 'http://127.0.0.1:45192/api/v1';
  const { startAdminBrowserBackend } = await import('../../../../../backend/api/tests/helpers/adminBrowserBackend.js');
  const stop = await startAdminBrowserBackend(45192, origin);
  const server = await createServer({ mode: 'test', server: { host: '127.0.0.1', port: 45193, strictPort: true, hmr: false } });
  try { await server.listen(); }
  catch (error) { await stop(); throw error; }
  return async () => { await server.close(); await stop(); };
}
