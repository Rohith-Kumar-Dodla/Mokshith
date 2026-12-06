import { createServer } from 'vite';
import { p2ApiOrigin, p2WebOrigin } from './localBrowser';

export default async function startLocalWebServer() {
  process.env.VITE_API_BASE_URL = p2ApiOrigin + '/api/v1';
  const web = new URL(p2WebOrigin);
  const server = await createServer({
    mode: 'test',
    server: { host: web.hostname, port: Number(web.port), strictPort: true, hmr: false },
  });
  try {
    await server.listen();
  } catch (error) {
    await server.close();
    throw error;
  }
  return () => server.close();
}
