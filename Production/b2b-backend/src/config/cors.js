import cors from 'cors';

const localOrigins = [
  'http://localhost:5175',
  'http://127.0.0.1:5175',
  'http://localhost:5174',
  'http://127.0.0.1:5174',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:3000',
  'https://mokshith-entreprises.vercel.app',
  'https://mokshith-entreprises-aqhjasnx9-subhashande72071-9652s-projects.vercel.app', // Specific origin from error
];

function isAllowedOrigin(origin) {
  const publicOrigins = ['https://dailydropp.com', 'https://www.dailydropp.com', process.env.FRONTEND_URL];
  if (publicOrigins.includes(origin)) return true;
  return process.env.NODE_ENV !== 'production'
    && (localOrigins.includes(origin) || /^https:\/\/[-a-z0-9]+\.vercel\.app$/i.test(origin));
}

export function enforceBrowserOrigin(req, res, next) {
  const origin = req.get('origin');
  if (!origin || isAllowedOrigin(origin)) return next();
  return res.status(403).json({ success: false, message: 'Origin not allowed' });
}

export const corsConfig = cors({
  origin: function (origin, callback) {
    // allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    
    return callback(null, isAllowedOrigin(origin));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: [
    'Content-Type', 
    'Authorization', 
    'X-Requested-With', 
    'Accept',
    'x-csrf-token', // 🔥 Support CSRF protection
    'idempotency-key', // 🔥 Support idempotency
    'x-razorpay-signature' // 🔥 Support Razorpay webhooks
  ],
  exposedHeaders: ['Content-Range', 'X-Content-Range'], // 🔥 For pagination
  maxAge: 86400, // Cache preflight requests for 24 hours
});
