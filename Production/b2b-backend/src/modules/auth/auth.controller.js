import { asyncHandler } from '../../utils/asyncHandler.js';
import * as authService from './auth.service.js';
import { successResponse } from '../../utils/responseHandler.js';
import { logger } from '../../config/logger.js';
import AppError from '../../errors/AppError.js';
import Audit from '../audit/audit.model.js';
import { 
  trackAuthAttempt, 
  trackPasswordChange, 
  track2FAEvent,
  SECURITY_EVENTS,
  logSecurityEvent
} from '../../middlewares/securityAudit.middleware.js';
import { getCsrfToken } from '../../middlewares/csrf.middleware.js';
import { vendorApplicationDetails } from './vendorApplication.js';

export const register = asyncHandler(async (req, res) => {
  const user = await authService.register(req.body, req);

  await Audit.create({
    userId: user._id,
    userEmail: user.email,
    role: user.role,
    action: 'REGISTER',
    entity: 'USER',
    entityId: user._id,
    details: `User registered: ${user.email}`,
    ip: req.ip,
    severity: 'INFO'
  }).catch(error => logger.warn('Registration audit write failed', { error: error.message }));

  trackAuthAttempt(user._id, true, req);

  const csrfToken = getCsrfToken(req, res);

  successResponse(res, {
    user,
    application: vendorApplicationDetails(user),
    csrfToken,
  }, 'User registered successfully', 201);
});

export const login = asyncHandler(async (req, res) => {
  try {
    const result = await authService.loginWithPassword(req.body, req);

    // Check if 2FA is required
    if (result.requires2FA) {
      // Track partial login
      await Audit.create({
        userId: result.userId,
        action: 'LOGIN_2FA_REQUIRED',
        entity: 'USER',
        entityId: result.userId,
        details: '2FA required',
        ip: req.ip,
        severity: 'INFO'
      });

      return successResponse(res, { 
        requires2FA: true,
        userId: result.userId,
        challengeToken: result.challengeToken,
        message: 'Please complete 2FA verification'
      }, '2FA verification required');
    }

    const user = result.user;

    // Log success (non-blocking — must not add login latency)
    Audit.create({
      userId: user._id,
      role: user.role,
      action: 'LOGIN_SUCCESS',
      entity: 'USER',
      entityId: user._id,
      details: 'User logged in',
      ip: req.ip,
      severity: 'INFO'
    }).catch((auditError) => {
      logger.warn('Login audit write failed', { error: auditError.message, correlationId: req.correlationId });
    });

    trackAuthAttempt(user._id, true, req);

    // Include CSRF token
    const csrfToken = getCsrfToken(req, res);

    successResponse(res, { 
      ...result,
      csrfToken
    }, 'Login successful');
    } catch (error) {
    // Log failure (non-blocking)
    Audit.create({
      action: 'LOGIN_FAILED',
      entity: 'USER',
      details: 'Password or account validation failed',
      ip: req.ip,
      severity: 'WARNING'
    }).catch((auditError) => {
      logger.warn('Login failure audit write failed', { error: auditError.message });
    });

    trackAuthAttempt(null, false, req);
    if (error.application) {
      res.set('Cache-Control', 'no-store');
      return res.status(error.statusCode).json({
        success: false, message: error.message, error: { code: error.code }, data: { application: error.application },
      });
    }
    throw error;
  }
});

export const refreshToken = asyncHandler(async (req, res) => {
  // Accept refresh token from body or cookie (cookie fallback for production)
  const bodyToken = req.body?.refreshToken;
  const cookieToken = req.cookies?.refreshToken;
  const token = bodyToken || cookieToken;


  if (!token || token === 'null' || token === 'undefined') {
    throw new AppError('Refresh token required', 401);
  }

  const data = await authService.refreshAuthToken(token, req);

  logSecurityEvent(SECURITY_EVENTS.TOKEN_REFRESH, {
    userId: data.user._id,
    ip: req.ip
  });

  successResponse(res, data, 'Token refreshed');
});

/**
 * Complete 2FA login
 */
export const verify2FA = asyncHandler(async (req, res) => {
  const { userId, code, challengeToken } = req.body;

  const result = await authService.verify2FALogin({ userId, code, challengeToken }, req);

  await Audit.create({
    userId: result.user._id,
    action: 'LOGIN_2FA_SUCCESS',
    entity: 'USER',
    entityId: result.user._id,
    details: '2FA login completed',
    ip: req.ip,
    severity: 'INFO'
  });

  track2FAEvent(SECURITY_EVENTS.LOGIN_SUCCESS, result.user._id, req, true);

  // Include CSRF token
  const csrfToken = getCsrfToken(req, res);

  successResponse(res, { 
    ...result,
    csrfToken
  }, '2FA verification successful');
});

/**
 * Enable 2FA
 */
export const enable2FA = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const result = await authService.enable2FA(userId);

  await Audit.create({
    userId,
    userEmail: req.user.email,
    action: '2FA_SETUP_INITIATED',
    entity: 'USER',
    entityId: userId,
    details: '2FA setup initiated',
    ip: req.ip,
    severity: 'INFO'
  });

  successResponse(res, result, '2FA setup initiated. Scan QR code and verify');
});

/**
 * Verify 2FA setup
 */
export const verify2FASetup = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { code } = req.body;

  await authService.verify2FASetup(userId, code);

  await Audit.create({
    userId,
    userEmail: req.user.email,
    action: '2FA_ENABLED',
    entity: 'USER',
    entityId: userId,
    details: '2FA enabled successfully',
    ip: req.ip,
    severity: 'INFO'
  });

  track2FAEvent(SECURITY_EVENTS['2FA_ENABLED'], userId, req, true);

  successResponse(res, { success: true }, '2FA enabled successfully');
});

/**
 * Disable 2FA
 */
export const disable2FA = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { password } = req.body;

  await authService.disable2FA(userId, password);

  await Audit.create({
    userId,
    userEmail: req.user.email,
    action: '2FA_DISABLED',
    entity: 'USER',
    entityId: userId,
    details: '2FA disabled',
    ip: req.ip,
    severity: 'WARNING'
  });

  track2FAEvent(SECURITY_EVENTS['2FA_DISABLED'], userId, req, true);

  successResponse(res, { success: true }, '2FA disabled successfully');
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const { identifier } = req.body;
  const data = await authService.requestPasswordReset(identifier);
  successResponse(res, data, data.message);
});

export const resetPassword = asyncHandler(async (req, res) => {
  const { token, newPassword } = req.body;
  await authService.resetPassword(token, newPassword);
  successResponse(res, { success: true }, 'Password reset successfully. Please log in.');
});

/**
 * Change password
 */
export const changePassword = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { oldPassword, newPassword } = req.body;

  await authService.changePassword(userId, oldPassword, newPassword);

  await Audit.create({
    userId,
    userEmail: req.user.email,
    action: 'PASSWORD_CHANGED',
    entity: 'USER',
    entityId: userId,
    details: 'Password changed successfully',
    ip: req.ip,
    severity: 'INFO'
  });

  trackPasswordChange(userId, req);

  successResponse(res, { success: true }, 'Password changed. Please log in again');
});

/**
 * Logout
 */
export const logout = asyncHandler(async (req, res) => {
  const refreshToken = req.body?.refreshToken || req.cookies?.refreshToken;

  try {
    await authService.logout(refreshToken);

    if (req.user) {
      logSecurityEvent(SECURITY_EVENTS.LOGOUT, {
        userId: req.user._id,
        ip: req.ip
      });
    }
  } catch (error) {
    logger.error('Logout revocation failed', { name: error.name });
    throw new AppError('Unable to revoke the session. Please try again.', 503);
  }

  // Ensure any cookie-based refresh token is cleared in the browser.
  try {
    res.clearCookie('refreshToken', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'None' : 'Lax',
      path: '/api/v1'
    });
  } catch {
    // swallow - best-effort
  }

  successResponse(res, { success: true }, 'Logged out successfully');
});

/**
 * Logout from all devices
 */
export const logoutAll = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  await authService.logoutAll(userId);

  await Audit.create({
    userId,
    userEmail: req.user.email,
    action: 'LOGOUT_ALL_DEVICES',
    entity: 'USER',
    entityId: userId,
    details: 'Logged out from all devices',
    ip: req.ip,
    severity: 'INFO'
  });

  successResponse(res, { success: true }, 'Logged out from all devices');
});

/**
 * Get CSRF Token
 */
export const getCsrfTokenHandler = asyncHandler(async (req, res) => {
  const token = getCsrfToken(req, res);
  successResponse(res, { csrfToken: token });
});

/**
 * Get active sessions
 */
export const getActiveSessions = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const sessions = await authService.getActiveSessions(userId, req.user.activeSessionId ?? null);

  successResponse(res, sessions, 'Active sessions retrieved');
});

/**
 * Revoke session
 */
export const revokeSession = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { tokenId } = req.params;

  await authService.revokeSession(userId, tokenId);

  await Audit.create({
    userId,
    userEmail: req.user.email,
    action: 'SESSION_REVOKED',
    entity: 'USER',
    entityId: userId,
    details: `Session revoked: ${tokenId}`,
    ip: req.ip,
    severity: 'INFO'
  });

  successResponse(res, { success: true }, 'Session revoked');
});
