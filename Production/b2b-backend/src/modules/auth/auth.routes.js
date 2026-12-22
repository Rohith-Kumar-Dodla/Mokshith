import express from 'express';
import * as controller from './auth.controller.js';
import { requireRegistrationsEnabled } from '../../middlewares/featureGuard.middleware.js';
import { authLimiter, authAccountLimiter, passwordRecoveryLimiter, refreshLimiter } from '../../config/rateLimiter.js';
import { authenticate } from '../../middlewares/auth.middleware.js';
import { csrfProtection } from '../../middlewares/csrf.middleware.js';
import { requireDatabase } from '../../middlewares/database.middleware.js';

import {
  registerSchema,
  loginSchema,
  verify2FASchema,
  changePasswordSchema,
  enable2FAVerifySchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  refreshSchema,
  disable2FASchema,
  validateAuth,
} from './auth.validation.js';

const router = express.Router();

router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });
router.use(requireDatabase);

// Public routes (with rate limiting)
router.post('/register', authLimiter, requireRegistrationsEnabled(), validateAuth(registerSchema), controller.register);
router.post('/login', authLimiter, validateAuth(loginSchema), authAccountLimiter, controller.login);
router.post('/forgot-password', authLimiter, validateAuth(forgotPasswordSchema), passwordRecoveryLimiter, controller.forgotPassword);
router.post('/reset-password', authLimiter, validateAuth(resetPasswordSchema), controller.resetPassword);
router.post('/refresh-token', refreshLimiter, validateAuth(refreshSchema), controller.refreshToken);
router.get('/csrf-token', controller.getCsrfTokenHandler);

// Allow logout by refresh token without requiring authentication so clients can revoke tokens.
// This route accepts refreshToken in the body (or cookie) and should be callable without access token.
router.post('/logout', refreshLimiter, validateAuth(refreshSchema), controller.logout);

// 2FA routes
router.post('/2fa/verify', authLimiter, validateAuth(verify2FASchema), authAccountLimiter, controller.verify2FA);

// Protected routes (require authentication)
router.use(authenticate);

// 🔒 CSRF Protection for state-changing authenticated routes
router.post('/2fa/enable', csrfProtection, authLimiter, controller.enable2FA);
router.post('/2fa/verify-setup', csrfProtection, authLimiter, validateAuth(enable2FAVerifySchema), controller.verify2FASetup);
router.post('/2fa/disable', csrfProtection, authLimiter, validateAuth(disable2FASchema), controller.disable2FA);
router.post('/change-password', csrfProtection, authLimiter, validateAuth(changePasswordSchema), controller.changePassword);

// Session management (protected endpoints)
router.post('/logout-all', csrfProtection, controller.logoutAll);
router.get('/sessions', controller.getActiveSessions);
router.delete('/sessions/:tokenId', csrfProtection, controller.revokeSession);

export default router;
