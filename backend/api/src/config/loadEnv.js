import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/** Absolute path to the b2b-backend project root (parent of src/) */
export const projectRoot = path.resolve(__dirname, '../..');

// Build ordered candidates, preferring environment-specific files when NODE_ENV is set
let loadedEnvPath = null;

function buildEnvCandidates() {
  const candidates = [];
  const nodeEnv = process.env.NODE_ENV && String(process.env.NODE_ENV).trim();
  if (nodeEnv) {
    candidates.push(path.join(projectRoot, `.env.${nodeEnv}.local`));
    candidates.push(path.join(projectRoot, `.env.${nodeEnv}`));
  }
  candidates.push(path.join(projectRoot, '.env.local'));
  candidates.push(path.join(projectRoot, '.env'));
  return candidates;
}

/**
 * Prevent developer/production .env values from leaking into Jest integration tests.
 * tests/env.setup.js runs before modules load, but loadEnv() would re-inject REDIS_URL
 * from .env because dotenv uses override:false for unset keys.
 */
function applyTestEnvIsolation() {
  if (process.env.NODE_ENV !== 'test') {
    return;
  }

  // An explicitly isolated local Redis database may be used by real-Redis
  // tests. Never preserve a URL loaded from the developer environment.
  const realRedisTest = process.env.TEST_SKIP_DOTENV === 'true' && process.env.AUTH_LOAD_REAL_REDIS === 'true';
  if (realRedisTest && process.env.REDIS_URL) {
    const url = new URL(process.env.REDIS_URL);
    if (url.protocol !== 'redis:' || !['127.0.0.1', 'localhost'].includes(url.hostname) ||
      url.username || url.password || !/^\/(?:[1-9]|1[0-5])$/.test(url.pathname) || url.search || url.hash) {
      throw new Error('Real Redis tests require a loopback Redis URL with a dedicated non-default database.');
    }
  } else {
    delete process.env.REDIS_URL;
  }
  process.env.REDIS_HOST = process.env.REDIS_HOST || '127.0.0.1';
  process.env.REDIS_PORT = process.env.REDIS_PORT || '6379';
  delete process.env.REDIS_PASSWORD;

  if (process.env.ENABLE_QUEUE === undefined) {
    process.env.ENABLE_QUEUE = 'false';
  }
  if (process.env.ENABLE_WORKERS === undefined) {
    process.env.ENABLE_WORKERS = 'false';
  }
  if (process.env.ENABLE_CRON === undefined) {
    process.env.ENABLE_CRON = 'false';
  }
}

/**
 * Load environment variables from a fixed project-root path.
 * Avoids cwd-dependent dotenv failures after branch switches or running from repo root.
 */
export function loadEnv({ silent = false } = {}) {
  if (process.env.NODE_ENV === 'test' && process.env.TEST_SKIP_DOTENV === 'true') {
    applyTestEnvIsolation();
    return { envPath: null, projectRoot };
  }
  if (loadedEnvPath) {
    applyTestEnvIsolation();
    return { envPath: loadedEnvPath, projectRoot };
  }

  const ENV_CANDIDATES = buildEnvCandidates();
  for (const envPath of ENV_CANDIDATES) {
    if (fs.existsSync(envPath)) {
      const result = dotenv.config({ path: envPath, override: false });
      if (result.error) {
        throw new Error(`Failed to load environment file at ${envPath}: ${result.error.message}`);
      }
      loadedEnvPath = envPath;
      applyTestEnvIsolation();
      if (!silent) {
        console.log(`[env] Loaded configuration from ${envPath}`);
      }
      return { envPath, projectRoot };
    }
  }

  // Fallback: allow platform-injected env (Render/Vercel) without a local .env file
  dotenv.config();
  applyTestEnvIsolation();
  if (!silent) {
    console.warn(
      `[env] No .env file found in ${projectRoot}. Using process environment variables only.`
    );
  }
  return { envPath: null, projectRoot };
}

export function getLoadedEnvPath() {
  return loadedEnvPath;
}

export default loadEnv;
