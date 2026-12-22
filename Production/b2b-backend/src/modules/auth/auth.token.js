import jwt from 'jsonwebtoken';
import { env } from '../../config/env.js';

export const generateAccessToken = (user) => {
  const payload = {
    id: user._id,
    role: user.role,
    type: 'access',
  };

  if (user.activeSessionId) {
    payload.sessionId = user.activeSessionId;
  } else if (user.sessionId) {
    // allow direct sessionId if provided
    payload.sessionId = user.sessionId;
  }

  return jwt.sign(payload, env.JWT_SECRET, { algorithm: 'HS256', expiresIn: '15m' });
};

export const generateRefreshToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
      type: 'refresh',
    },
    env.JWT_REFRESH_SECRET,
    { algorithm: 'HS256', expiresIn: '7d' }
  );
};

export const verifyToken = (token) => {
  const claims = jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] });
  // Legacy access tokens already carry a role and expiry. Refresh tokens never do.
  if (!claims || typeof claims !== 'object' || !/^[a-f\d]{24}$/i.test(String(claims.id)) ||
      !claims.role || !Number.isFinite(claims.exp) || (claims.type && claims.type !== 'access')) {
    throw new jwt.JsonWebTokenError('Invalid access token claims');
  }
  return claims;
};
