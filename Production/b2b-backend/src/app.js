import express from 'express';
import morgan from 'morgan';
import compression from 'compression';
import cookieParser from 'cookie-parser';

import path from 'path';
import { fileURLToPath } from 'url';
import { findPublicImage } from './utils/privateMedia.js';

import routes from './routes/index.js';
import { errorHandler } from './middlewares/error.middleware.js';
import { notFound } from './middlewares/notFound.middleware.js';

import { corsConfig, enforceBrowserOrigin } from './config/cors.js';
import { securityMiddleware } from './config/security.js';
import { mongoSanitizeMiddleware } from './middlewares/mongoSanitize.middleware.js';
import { idempotencyMiddleware } from './middlewares/idempotency.middleware.js';
import { maintenanceMiddleware } from './middlewares/maintenance.middleware.js';
import { ipBlockMiddleware } from './middlewares/ipBlock.middleware.js';
import { timeoutMiddleware } from './middlewares/timeout.middleware.js';
import { correlationMiddleware } from './middlewares/correlation.middleware.js';
import { monitoringMiddleware, errorRateTracker } from './middlewares/monitoring.middleware.js';

import { sentryRequestHandler, sentryTracingHandler, sentryErrorHandler } from './config/sentry.js';
import { healthCheck, livenessProbe, readinessProbe, getMetrics, redisOnlyProbe } from './controllers/health.controller.js';
import { verifyToken } from './modules/auth/auth.token.js';
import { findUserById } from './modules/auth/auth.repository.js';
import { logger } from './config/logger.js';
import { ROLES } from './constants/roles.js';

/** Metrics require SUPER_ADMIN bearer token OR METRICS_TOKEN header — never public in production. */
const metricsGate = async (req, res, next) => {
  const metricsToken = process.env.METRICS_TOKEN;
  const provided = req.headers['x-metrics-token'];
  if (metricsToken && provided && provided === metricsToken) {
    return next();
  }

  try {
    const auth = req.headers.authorization || '';
    const bearer = auth.startsWith('Bearer ') ? auth.slice(7) : null;
    if (!bearer) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }
    const decoded = verifyToken(bearer);
    const user = await findUserById(decoded.id);
    if (!user || user.isDeleted || user.role !== ROLES.SUPER_ADMIN || (user.activeSessionId || null) !== (decoded.sessionId || null)) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }
    return next();
  } catch (error) {
    logger.warn('Metrics auth failed', { error: error.message });
    return res.status(401).json({ success: false, message: 'Unauthorized' });
  }
};
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// 🔥 THE ROBUST FIX: CHECK MULTIPLE POTENTIAL PATHS
const potentialPaths = [
  path.join(process.cwd(), 'src/uploads'),
  path.join(process.cwd(), 'uploads'),
  path.join(process.cwd(), 'b2b-backend', 'src/uploads'),
  path.join(process.cwd(), 'b2b-backend', 'uploads'),
  path.resolve(__dirname, '..', 'src/uploads'),
  path.resolve(__dirname, '..', 'uploads'),
  path.resolve(__dirname, '..', '..', 'uploads')
];

app.get('/uploads/*asset', (req, res, next) => {
  const file = findPublicImage(potentialPaths, req.params.asset);
  if (!file) return res.sendStatus(404);
  res.set({
    'Access-Control-Allow-Origin': '*',
    'Cross-Origin-Resource-Policy': 'cross-origin',
    'Cache-Control': 'public, max-age=3600',
    'X-Content-Type-Options': 'nosniff',
  });
  return res.sendFile(file, (error) => { if (error) next(error); });
});

const mountHealthRoutes = (basePath) => {
  app.get(`${basePath}`, corsConfig, healthCheck);
  app.get(`${basePath}/live`, corsConfig, livenessProbe);
  app.get(`${basePath}/ready`, corsConfig, readinessProbe);
};

// Health probes before DB-touching middleware (Render uses /health/live)
mountHealthRoutes('/health');
mountHealthRoutes('/api/health');
mountHealthRoutes('/api/v1/health');

// Lightweight redis health endpoint
app.get('/api/v1/health/redis', corsConfig, redisOnlyProbe);

// 🔥 Trust proxy (important for Render / cloud deployments)
app.set('trust proxy', Number(process.env.TRUST_PROXY_HOPS ?? 1));

// 🔥 Sentry request handler (MUST be first middleware)
app.use(sentryRequestHandler());
app.use(sentryTracingHandler());

// 🔥 Correlation ID middleware (must be early in chain)
app.use(correlationMiddleware);

// � Monitoring middleware (tracks performance metrics)
app.use(monitoringMiddleware);
app.use(errorRateTracker());

// �🔥 COMPRESSION - Compress all responses (gzip/deflate)
app.use(compression({
  filter: (req, res) => {
    if (req.headers['x-no-compression']) {
      return false;
    }
    return compression.filter(req, res);
  },
  threshold: 1024, // Only compress responses larger than 1KB
  level: 6 // Balance between speed and compression ratio
}));

// 🔥 CORS CONFIG
app.use(corsConfig);
app.use('/api', (req, res, next) => {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  return enforceBrowserOrigin(req, res, next);
});

// 🔥 IP Blocking
app.use(ipBlockMiddleware);

// 🔥 Request timeout protection (30 seconds)
app.use(timeoutMiddleware(30000));

// 🔥 Handle preflight requests (VERY IMPORTANT)
app.options(/.*/, corsConfig);


// 🛡️ Security middleware
securityMiddleware(app);

// 🍪 Cookie parser (must be before routes that use cookies)
app.use(cookieParser());

// 🔥 Body parsers with size limits
app.use(['/api/v1/auth', '/api/auth'], express.json({ limit: '32kb' }), express.urlencoded({ extended: false, limit: '32kb', parameterLimit: 30 }));
app.use(express.json({
  limit: '10mb', // Prevent large payload attacks
  verify: (req, _res, buf) => {
    if (/^\/api(?:\/v1)?\/payments\/webhook\/?$/i.test(req.path)) {
      req.rawBody = buf.toString();
    }
  }
}));
app.use(express.urlencoded({ 
  extended: true,
  limit: '10mb',
  parameterLimit: 100 // Limit number of parameters
}));
app.use(mongoSanitizeMiddleware);


// 📜 Logging (now using structured format with correlation IDs)
if (process.env.NODE_ENV !== 'production' && process.env.ENABLE_HTTP_LOGGING !== 'false') {
  morgan.token('safe-path', (req) => req.path);
  app.use(morgan(':method :safe-path :status :response-time ms'));
}


// 🔁 Idempotency middleware
app.use(idempotencyMiddleware);

// 🛠️ Maintenance mode — block write operations globally when enabled
app.use('/api', maintenanceMiddleware);


// 📊 Metrics (authenticated — never public in production)
app.get('/metrics', metricsGate, getMetrics);

// 🚀 API routes
app.use('/api', routes);


// ❌ Not Found handler
app.use(notFound);


// 💥 Sentry error handler (MUST be after routes, before other error handlers)
app.use(sentryErrorHandler());

// 💥 Global error handler (must be last)
app.use(errorHandler);


export default app;
