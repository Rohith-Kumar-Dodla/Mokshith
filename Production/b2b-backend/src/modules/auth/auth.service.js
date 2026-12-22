import AppError from '../../errors/AppError.js';
import {
  findUserByEmailOrMobile,
  createUser,
  updateUser,
  findUserById,
  findUserByIdWithPassword,
} from './auth.repository.js';

import { hashPassword } from '../../utils/hashPassword.js';
import { comparePassword } from '../../utils/comparePassword.js';
import {
  generateAccessToken,
  generateRefreshToken,
} from './auth.token.js';
import { USER_STATUS } from '../../constants/userStatus.js';
import { ROLES } from '../../constants/roles.js';
import { createCreditAccount } from '../credit/credit.service.js';
import { validatePassword, checkPasswordBreach } from '../../utils/passwordPolicy.js';
import { isAuthStrictMode } from '../../config/authStrictMode.js';
import { fraudDetection } from '../../services/fraudDetection.service.js';
import { twoFactorAuth } from '../../services/twoFactorAuth.service.js';
import RefreshToken, { digestRefreshToken } from '../../models/RefreshToken.model.js';
import PasswordResetToken from '../../models/PasswordResetToken.model.js';
import crypto from 'crypto';
import { logger } from '../../config/logger.js';
import { isEmailDeliveryConfigured, sendPasswordRecoveryEmail } from '../../services/email.service.js';
import {
  isDatabaseConnected,
  isDatabaseConnectionError,
} from '../../utils/databaseHealth.js';
import User from '../user/user.model.js';
import {
  syncLegacyAddressFromVendorAddress,
} from '../../utils/vendorAddress.utils.js';
import { geocodeAddress } from '../../services/geocoding.service.js';
import { sendNotification } from '../notification/notification.service.js';
import { publishSuperAdminEvent } from '../notification/businessNotification.service.js';
import { vendorApplicationDetails } from './vendorApplication.js';

const duplicateRegistration = () => new AppError(
  'We could not submit an application with these details. If you already applied, sign in to check your status.', 400, 'APPLICATION_NOT_SUBMITTED',
);

// Fixed, non-secret bcrypt reference hash keeps unknown-account requests on the same cost path.
const DUMMY_PASSWORD_HASH = '$2b$10$uVHEqP.0dJsHnLBoQzzvVO3CHfvOv8aLrpTFjTem9QYuMQ2iCeAxy';

export const register = async (data, req = {}) => {
  const { email, mobile, password } = data;
  const ip = req.ip || 'unknown';

  if (data.role !== undefined) {
    throw new AppError('Role cannot be set during public registration', 400);
  }

  // Track registration attempts (fraud detection)
  await fraudDetection.trackRegistration(ip);

  // Check if email or mobile already exists
  const [existingEmail, existingMobile] = await Promise.all([
    email ? findUserByEmailOrMobile(email, '_id') : null,
    mobile ? findUserByEmailOrMobile(mobile, '_id') : null,
  ]);

  if (existingEmail || existingMobile) {
    throw duplicateRegistration();
  }

  const normalizedGst = data.gstNumber?.trim()?.toUpperCase() || '';
  if (normalizedGst) {
    const existingGst = await User.findOne({ gstNumber: normalizedGst, isDeleted: { $ne: true } });
    if (existingGst) {
      throw duplicateRegistration();
    }
  }

  // Validate password against security policy
  validatePassword(password, { name: data.ownerName || data.name, email, mobile });

  // RE-ENABLE BEFORE PRODUCTION: breach check disabled when AUTH_STRICT_MODE=false
  if (isAuthStrictMode()) {
    const breachCheck = await checkPasswordBreach(password);
    if (breachCheck.breached && breachCheck.count > 1000) {
      logger.warn('Registration blocked by password breach check');
      throw new AppError(
        'This password has been exposed in data breaches. Please choose a different password',
        400
      );
    }
  }

  const hashedPassword = await hashPassword(password);
  const vendorAddress = { ...data.address };
  if (process.env.NODE_ENV !== 'test') {
    const geocoded = await geocodeAddress(vendorAddress);
    vendorAddress.location = { ...geocoded, geocodedAt: new Date() };
  }
  const legacyAddress = syncLegacyAddressFromVendorAddress(vendorAddress);

  const user = await createUser({
    name: data.ownerName || data.name,
    email,
    mobile,
    phone: mobile,
    password: hashedPassword,
    role: ROLES.VENDOR,
    status: USER_STATUS.PENDING,
    businessName: data.businessName,
    ownerName: data.ownerName,
    companyName: data.businessName,
    gstNumber: normalizedGst || undefined,
    vendorAddress,
    businessAddress: legacyAddress,
    address: legacyAddress,
    lastPasswordChange: new Date(),
    passwordHistory: [{ hash: hashedPassword, changedAt: new Date() }],
  }).catch(error => {
    if (error.code === 11000) throw duplicateRegistration();
    throw error;
  });

  // Create default credit account
  try {
    await createCreditAccount(user._id, 50000);
  } catch (err) {
    logger.error('Failed to create credit account:', err);
  }

  logger.info('User registered', { userId: user._id, role: user.role });
  await publishSuperAdminEvent('USER_REGISTERED', { entityType: 'USER', entityId: user._id, businessKey: 'registered', message: `${user.businessName || user.name} submitted a new vendor registration.` }).catch(() => {});

  return sanitizeUser(user);
};

// PASSWORD LOGIN
export const loginWithPassword = async ({ mobile, identifier, password }, req = {}) => {
  const loginIdentifier = (identifier || mobile)?.trim().toLowerCase();
  const ip = req.ip || 'unknown';

  if (!loginIdentifier) {
    throw new AppError('Login identifier is required', 400);
  }

  // Check if user is temporarily blocked
  const blockCheck = await fraudDetection.isUserBlocked(loginIdentifier);
  if (blockCheck.blocked) {
    throw new AppError(
      'Too many sign-in attempts. Please try again later.',
      403
    );
  }

  if (!isDatabaseConnected()) throw new AppError('Database temporarily unavailable', 503);

  let user;
  try {
    user = await findUserByEmailOrMobile(loginIdentifier);
  } catch (lookupError) {
    if (isDatabaseConnectionError(lookupError)) {
      logger.error('Login failed due to database connectivity');
      throw new AppError('Database temporarily unavailable', 503);
    }
    throw lookupError;
  }

  if (!user || user.isDeleted) {
    await comparePassword(password, DUMMY_PASSWORD_HASH);
    await fraudDetection.trackLoginAttempt(loginIdentifier, ip, false);
    throw new AppError('Invalid credentials', 401, 'INVALID_CREDENTIALS');
  }

  const isMatch = await comparePassword(password, user.password);

  if (!isMatch) {
    await fraudDetection.trackLoginAttempt(loginIdentifier, ip, false);
    logger.warn('Failed login attempt', { userId: user._id });
    throw new AppError('Invalid credentials', 401, 'INVALID_CREDENTIALS');
  }

  if (user.role !== ROLES.SUPER_ADMIN && user.status !== USER_STATUS.ACTIVE) {
    let message = 'Your account is inactive or suspended. Please contact support.';
    let code = 'ACCOUNT_INACTIVE';

    if (user.status === USER_STATUS.PENDING) {
      message =
        'Your account has been registered successfully. Your account is currently awaiting administrator approval. You will be able to log in once your account has been approved.';
      code = 'ACCOUNT_PENDING_APPROVAL';
    } else if (user.status === USER_STATUS.REJECTED) {
      message = 'Your registration has been rejected.';
      code = 'ACCOUNT_REJECTED';
    }

    const failure = new AppError(message, 403, code);
    if (user.role === ROLES.VENDOR && !user.isDeleted) failure.application = vendorApplicationDetails(user);
    throw failure;
  }

  // Track successful login
  await fraudDetection.trackLoginAttempt(loginIdentifier, ip, true);

  // Check if 2FA is enabled
  if (user.twoFactorEnabled) {
    const challengeToken = crypto.randomBytes(32).toString('hex');
    const challenge = await User.updateOne({ _id: user._id, password: user.password, twoFactorEnabled: true, status: user.status, isDeleted: { $ne: true } }, { $set: {
      twoFactorLoginChallengeHash: digestRefreshToken(challengeToken),
      twoFactorLoginChallengeExpiresAt: new Date(Date.now() + 5 * 60 * 1000),
    } });
    if (!challenge.modifiedCount) throw new AppError('Sign in again to continue', 401);
    // Return indicator that 2FA is required
    return {
      requires2FA: true,
      challengeToken,
      userId: user._id,
      email: user.email,
      twoFactorMethod: user.twoFactorMethod || 'totp'
    };
  }

  return issueSession(user, req);
};

async function issueSession(user, req, challengeToken, usedBackupCode) {
  // Create a single active session id and persist on user
  const sessionId = crypto.randomUUID();
  const userAgent = req.get?.('user-agent') || 'unknown';
  const device = parseUserAgent(userAgent);

  const filter = { _id: user._id, status: user.status, isDeleted: { $ne: true } };
  if (!challengeToken) {
    filter.password = user.password;
    filter.twoFactorEnabled = { $ne: true };
  }
  if (challengeToken) {
    filter.twoFactorEnabled = true;
    filter.twoFactorLoginChallengeHash = digestRefreshToken(challengeToken);
    filter.twoFactorLoginChallengeExpiresAt = { $gt: new Date() };
  }
  const update = { $set: {
    activeSessionId: sessionId,
    lastLoginAt: new Date(),
    lastLoginDevice: `${device.browser} ${device.os}`,
    lastLoginIp: req.ip || 'unknown',
  }, $unset: { twoFactorLoginChallengeHash: 1, twoFactorLoginChallengeExpiresAt: 1 } };
  if (usedBackupCode) {
    filter.twoFactorBackupCodes = usedBackupCode;
    update.$pull = { twoFactorBackupCodes: usedBackupCode };
  }
  const sessionUser = { _id: user._id, role: user.role, activeSessionId: sessionId };
  const accessToken = generateAccessToken(sessionUser);
  const refreshTokenValue = await createRefreshToken(sessionUser, req);
  try {
    const result = await User.updateOne(filter, update);
    if (!result.modifiedCount) throw new AppError('Sign in again to continue', 401);
  } catch (error) {
    await RefreshToken.deleteOne({ token: digestRefreshToken(refreshTokenValue) }).catch(() => {});
    throw error;
  }
  user.activeSessionId = sessionId;

  logger.info('User logged in', { userId: user._id });

  return { 
    user: sanitizeUser(user), 
    accessToken, 
    refreshToken: refreshTokenValue 
  };
};

// REFRESH TOKEN WITH ROTATION
export const refreshAuthToken = async (token, req = {}) => {
  const ip = req.ip || 'unknown';

  if (!isDatabaseConnected()) throw new AppError('Database temporarily unavailable', 503);

  let refreshTokenDoc;
  try {
    refreshTokenDoc = await RefreshToken.findActiveToken(token);
  } catch (lookupError) {
    if (isDatabaseConnectionError(lookupError)) {
      logger.error('Refresh token lookup failed due to database connectivity', {
        ip,
      });
      throw new AppError('Database temporarily unavailable', 503);
    }
    logger.error('Refresh token lookup failed', { ip });
    throw lookupError;
  }

  if (!refreshTokenDoc) {
    const replay = await RefreshToken.findRotatedToken(token);
    if (replay) await revokeReusedRefreshToken(replay);
    logger.warn('Invalid or expired refresh token used', { ip });
    throw new AppError('Invalid refresh token', 401);
  }

  // Check for token reuse (rotation abuse detection)
  if (refreshTokenDoc.reuseDetected) {
    logger.error('Refresh token reuse detected - revoking entire family', {
      userId: refreshTokenDoc.userId,
      ip
    });

    // Revoke entire token family
    await RefreshToken.revokeFamily(refreshTokenDoc.family, 'token_reuse_detected');
    
    throw new AppError('Security violation detected. Please log in again', 401);
  }

  // Get user
  let user;
  try {
    user = await findUserById(refreshTokenDoc.userId);
  } catch (userLookupError) {
    if (isDatabaseConnectionError(userLookupError)) {
      logger.error('User lookup during token refresh failed due to database connectivity', {
        userId: refreshTokenDoc.userId,
        ip,
        error: userLookupError.message,
      });
      throw new AppError('Database temporarily unavailable', 503);
    }
    logger.error('User lookup during token refresh failed', {
      userId: refreshTokenDoc.userId,
      ip,
      error: userLookupError.message,
    });
    throw userLookupError;
  }

  if (!user || user.isDeleted) {
    logger.warn('Refresh token references an unavailable user', { userId: refreshTokenDoc.userId, ip });
    throw new AppError('User not found', 401);
  }

  // Check if user is active
  if (user.status !== USER_STATUS.ACTIVE && user.role !== ROLES.SUPER_ADMIN) {
    throw new AppError('Account is not active', 403);
  }

  if ((refreshTokenDoc.sessionId || null) !== (user.activeSessionId || null)) {
    throw new AppError('Session expired. Please sign in again.', 401, 'SESSION_REPLACED');
  }

  const now = new Date();
  const claim = await RefreshToken.updateOne(
    { _id: refreshTokenDoc._id, isRevoked: false, expiresAt: { $gt: now } },
    {
      $set: { isRevoked: true, revokedAt: now, revokedBy: 'system', revokedReason: 'rotated', lastUsedAt: now },
      $inc: { usageCount: 1 },
    }
  );
  if (!claim.modifiedCount) {
    const replay = await RefreshToken.findRotatedToken(token);
    if (replay) await revokeReusedRefreshToken(replay);
    throw new AppError('Refresh token has already been used', 401);
  }

  const accessToken = generateAccessToken(user);

  // Generate new refresh token (rotation)
  const newRefreshToken = await createRefreshToken(user, req, refreshTokenDoc.family);
  // A replay can revoke the family while a successor is being written.
  if (await RefreshToken.exists({ family: refreshTokenDoc.family, reuseDetected: true }) ||
      !await User.exists({ _id: user._id, activeSessionId: user.activeSessionId || null, isDeleted: { $ne: true }, status: user.status })) {
    await RefreshToken.revokeFamily(refreshTokenDoc.family, 'token_reuse_detected');
    throw new AppError('Invalid refresh token', 401);
  }

  logger.info('Tokens rotated successfully', { userId: user._id });

  return { 
    accessToken, 
    refreshToken: newRefreshToken,
    user: sanitizeUser(user)
  };
};

async function revokeReusedRefreshToken(token) {
  await RefreshToken.updateOne({ _id: token._id }, { $set: { reuseDetected: true } });
  if (token.sessionId) await User.updateOne({ _id: token.userId, activeSessionId: token.sessionId }, { $set: { activeSessionId: null } });
  await RefreshToken.revokeFamily(token.family, 'token_reuse_detected');
}

/**
 * Create refresh token with device tracking
 */
const createRefreshToken = async (user, req = {}, existingFamily = null) => {
  const ip = req.ip || 'unknown';
  const userAgent = req.get?.('user-agent') || 'unknown';

  // Ensure refresh token is unique by appending a short random suffix
  const tokenValue = `${generateRefreshToken(user)}.${crypto.randomBytes(6).toString('hex')}`;
  const family = existingFamily || crypto.randomBytes(16).toString('hex');

  const deviceInfo = parseUserAgent(userAgent);

  await RefreshToken.create({
    userId: user._id,
    token: digestRefreshToken(tokenValue),
    sessionId: user.activeSessionId || null,
    family,
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
    deviceInfo,
    ipAddress: ip
  });

  return tokenValue;
};

/**
 * Verify 2FA code during login
 */
export const verify2FALogin = async ({ userId, code, challengeToken }, req = {}) => {
  if (!challengeToken) throw new AppError('Sign in again to complete 2FA', 401);
  const user = await User.findOne({
    _id: userId,
    twoFactorLoginChallengeHash: digestRefreshToken(challengeToken),
    twoFactorLoginChallengeExpiresAt: { $gt: new Date() },
    isDeleted: { $ne: true },
  }).select('+twoFactorSecret +twoFactorBackupCodes');

  if (!user) {
    throw new AppError('Sign in again to complete 2FA', 401);
  }

  if (!user.twoFactorEnabled) {
    throw new AppError('2FA is not enabled for this account', 400);
  }

  // Verify 2FA code
  const result = await twoFactorAuth.validateLogin2FA(
    code,
    user.twoFactorSecret,
    user.twoFactorBackupCodes || []
  );

  if (!result.valid) {
    await fraudDetection.trackOTPAttempt(userId, false);
    throw new AppError('Invalid 2FA code', 401);
  }

  if (user.status !== USER_STATUS.ACTIVE && user.role !== ROLES.SUPER_ADMIN) {
    throw new AppError('Account is not active', 403);
  }
  const usedBackupCode = result.method === 'backup_code' ? user.twoFactorBackupCodes[result.usedCodeIndex] : undefined;
  return issueSession(user, req, challengeToken, usedBackupCode);
};

/**
 * Enable 2FA for user
 */
export const enable2FA = async (userId) => {
  const user = await findUserById(userId);

  if (!user) {
    throw new AppError('User not found', 404);
  }

  if (user.twoFactorEnabled) {
    throw new AppError('2FA is already enabled', 400);
  }

  const { secret, qrCode, backupCodes, hashedBackupCodes } = await twoFactorAuth.enable2FA(user);

  // Store secret and backup codes
  await updateUser(user._id, {
    twoFactorSecret: secret,
    twoFactorBackupCodes: hashedBackupCodes,
    twoFactorEnabled: false // Will be enabled after verification
  });

  logger.info('2FA setup initiated', { userId: user._id });

  return {
    qrCode,
    backupCodes, // Return plain codes to user ONCE
    secret // For manual entry
  };
};

/**
 * Verify and confirm 2FA setup
 */
export const verify2FASetup = async (userId, code) => {
  const user = await User.findById(userId).select('+twoFactorSecret');

  if (!user || !user.twoFactorSecret) {
    throw new AppError('2FA setup not initiated', 400);
  }

  const isValid = twoFactorAuth.verifyToken(code, user.twoFactorSecret);

  if (!isValid) {
    throw new AppError('Invalid verification code', 400);
  }

  // Enable 2FA
  await updateUser(user._id, {
    twoFactorEnabled: true
  });

  logger.info('2FA enabled', { userId: user._id });
  await notifyPrivilegedSecurityChange(user, 'Two-factor authentication was enabled on a privileged account.');

  return { success: true };
};

/**
 * Disable 2FA
 */
export const disable2FA = async (userId, password) => {
  const user = await findUserByIdWithPassword(userId);

  if (!user) {
    throw new AppError('User not found', 404);
  }

  // Verify password
  const isMatch = await comparePassword(password, user.password);

  if (!isMatch) {
    throw new AppError('Invalid password', 401);
  }

  // Disable 2FA
  await updateUser(user._id, {
    twoFactorEnabled: false,
    twoFactorSecret: null,
    twoFactorBackupCodes: []
  });

  logger.warn('2FA disabled', { userId: user._id });
  await notifyPrivilegedSecurityChange(user, 'Two-factor authentication was disabled on a privileged account.');

  return { success: true };
};

/**
 * Change password with security checks
 */
export const changePassword = async (userId, oldPassword, newPassword) => {
  const user = await findUserByIdWithPassword(userId);

  if (!user) {
    throw new AppError('User not found', 404);
  }

  // Verify old password
  const isMatch = await comparePassword(oldPassword, user.password);

  if (!isMatch) {
    throw new AppError('Current password is incorrect', 401);
  }

  // Validate new password
  validatePassword(newPassword, { 
    name: user.name, 
    email: user.email, 
    mobile: user.mobile 
  });

  // Check if new password is different from old
  if (oldPassword === newPassword) {
    throw new AppError('New password must be different from current password', 400);
  }

  // RE-ENABLE BEFORE PRODUCTION: password history check disabled when AUTH_STRICT_MODE=false
  if (isAuthStrictMode() && user.passwordHistory && user.passwordHistory.length > 0) {
    for (const historyItem of user.passwordHistory.slice(-5)) {
      const isReused = await comparePassword(newPassword, historyItem.hash);
      if (isReused) {
        throw new AppError('Cannot reuse recent passwords', 400);
      }
    }
  }

  // RE-ENABLE BEFORE PRODUCTION: breach check disabled when AUTH_STRICT_MODE=false
  if (isAuthStrictMode()) {
    const breachCheck = await checkPasswordBreach(newPassword);
    if (breachCheck.breached && breachCheck.count > 1000) {
      throw new AppError(
        'This password has been exposed in data breaches. Please choose a different password',
        400
      );
    }
  }

  // Hash new password
  const hashedPassword = await hashPassword(newPassword);

  // Update password and history
  const passwordHistory = user.passwordHistory || [];
  passwordHistory.push({ hash: hashedPassword, changedAt: new Date() });

  // Keep only last 5 passwords
  if (passwordHistory.length > 5) {
    passwordHistory.shift();
  }

  const changed = await User.updateOne({ _id: user._id, password: user.password }, {
    $set: { password: hashedPassword, lastPasswordChange: new Date(), activeSessionId: null, passwordHistory },
    $unset: { twoFactorLoginChallengeHash: 1, twoFactorLoginChallengeExpiresAt: 1 },
  });
  if (!changed.modifiedCount) throw new AppError('Sign in again to continue', 401);
  await PasswordResetToken.deleteMany({ userId: user._id, usedAt: null });

  // Invalidate all sessions (force re-login)
  await RefreshToken.revokeAllUserTokens(user._id, 'password_change');

  logger.info('Password changed', { userId: user._id });
  await notifyPrivilegedSecurityChange(user, 'A privileged account password changed.');
  if (user.role === ROLES.ADMIN) {
    await sendNotification({ force: true, userId: user._id, type: 'SYSTEM', category: 'SYSTEM',
      eventType: 'ADMIN_PASSWORD_CHANGED', title: 'Password changed', message: 'Your password changed. Sign in again to continue.',
      actionUrl: '/admin/settings?tab=security', eventKey: 'password-changed:' + Date.now(),
    }).catch(() => {});
  }

  return { success: true, message: 'Password changed successfully. Please log in again' };
};

function notifyPrivilegedSecurityChange(user, message) {
  if (![ROLES.ADMIN, ROLES.SUPER_ADMIN].includes(user.role)) return;
  return publishSuperAdminEvent('PRIVILEGED_SECURITY_CHANGED', { entityType: 'USER', entityId: user._id,
    actorId: user._id, businessKey: `${message}:${Date.now()}`, message });
}

/**
 * Logout - revoke refresh token
 */
export const logout = async (refreshToken) => {
  if (!refreshToken) {
    return { success: true };
  }

  const tokenDoc = await RefreshToken.findActiveToken(refreshToken) || await RefreshToken.findRotatedToken(refreshToken);

  if (tokenDoc) {
    await User.updateOne({ _id: tokenDoc.userId, activeSessionId: tokenDoc.sessionId ?? null }, { $set: { activeSessionId: null } });
    await RefreshToken.revokeFamily(tokenDoc.family, 'manual_logout');
    logger.info('User logged out', { userId: tokenDoc.userId });
  }

  return { success: true };
};

/**
 * Logout from all devices
 */
export const logoutAll = async (userId) => {
  await RefreshToken.revokeAllUserTokens(userId, 'logout_all');
  const user = await updateUser(userId, { activeSessionId: null });
  if (user) await notifyPrivilegedSecurityChange(user, 'A privileged account revoked all sessions.');
  logger.info('User logged out from all devices', { userId });
  return { success: true };
};

/**
 * Get active sessions
 */
export const getActiveSessions = async (userId, sessionId) => {
  return await RefreshToken.getActiveUserTokens(userId, sessionId);
};

/**
 * Revoke specific session
 */
export const revokeSession = async (userId, tokenId) => {
  const token = await RefreshToken.findById(tokenId);

  if (!token || token.userId.toString() !== userId.toString()) {
    throw new AppError('Session not found', 404);
  }

  if (token.sessionId) {
    await User.updateOne({ _id: userId, activeSessionId: token.sessionId }, { $set: { activeSessionId: null } });
  }
  if (token.family) await RefreshToken.revokeFamily(token.family, 'manual_revocation');
  else await token.revoke('user', 'manual_revocation');

  return { success: true };
};

/**
 * Sanitize user data (remove sensitive fields)
 */
const sanitizeUser = (user) => {
  const userObj = user.toObject ? user.toObject() : user;
  delete userObj.password;
  delete userObj.refreshToken;
  delete userObj.twoFactorSecret;
  delete userObj.twoFactorBackupCodes;
  delete userObj.twoFactorLoginChallengeHash;
  delete userObj.twoFactorLoginChallengeExpiresAt;
  delete userObj.passwordHistory;
  delete userObj.otp;
  return userObj;
};

const RESET_TOKEN_TTL_MS = 60 * 60 * 1000;

export const requestPasswordReset = async (identifier) => {
  if (!isEmailDeliveryConfigured()) throw new AppError('Password recovery by email is temporarily unavailable. Contact support for help.', 503, 'RECOVERY_UNAVAILABLE');
  const frontendUrl = new URL(process.env.FRONTEND_URL || 'http://localhost:5173');
  if (process.env.NODE_ENV === 'production' && frontendUrl.protocol !== 'https:') {
    throw new AppError('Password recovery by email is temporarily unavailable. Contact support for help.', 503, 'RECOVERY_UNAVAILABLE');
  }
  // Keep account lookup and provider response time out of the public response.
  setImmediate(() => deliverPasswordReset(identifier, frontendUrl).catch(() => logger.error('Password recovery delivery failed')));
  return { message: 'If an account exists, a reset link has been sent' };
};

async function deliverPasswordReset(identifier, frontendUrl) {
  const user = await findUserByEmailOrMobile(identifier, '_id email isDeleted');
  if (!user || user.isDeleted || !user.email) return;

  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');

  const reset = await PasswordResetToken.create({
    userId: user._id,
    tokenHash,
    expiresAt: new Date(Date.now() + RESET_TOKEN_TTL_MS),
  });

  const resetUrl = new URL('/reset-password', frontendUrl);
  resetUrl.hash = new URLSearchParams({ token: rawToken }).toString();

  try {
    await sendPasswordRecoveryEmail({ to: user.email, subject: 'Reset your DailyDropp password',
      message: `Use this link to reset your password (valid for 1 hour): ${resetUrl}` });
  } catch (error) {
    await PasswordResetToken.deleteOne({ _id: reset._id });
    throw error;
  }

  logger.info('Password reset requested', { userId: user._id });

}

export const resetPassword = async (token, newPassword) => {
  if (!token) {
    throw new AppError('Reset token is required', 400);
  }

  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
  const resetDoc = await PasswordResetToken.findOne({
    tokenHash,
    usedAt: null,
    expiresAt: { $gt: new Date() },
  });

  if (!resetDoc) {
    throw new AppError('Invalid or expired reset token', 400);
  }

  const user = await findUserByIdWithPassword(resetDoc.userId);
  if (!user || user.isDeleted) {
    throw new AppError('User not found', 404);
  }

  validatePassword(newPassword, {
    name: user.name,
    email: user.email,
    mobile: user.mobile,
  });

  const hashedPassword = await hashPassword(newPassword);

  const now = new Date();
  const claim = await PasswordResetToken.updateOne(
    { _id: resetDoc._id, usedAt: null, expiresAt: { $gt: now } },
    { $set: { usedAt: now } }
  );
  if (!claim.modifiedCount) throw new AppError('Invalid or expired reset token', 400);

  const changed = await User.updateOne({ _id: user._id, password: user.password, isDeleted: { $ne: true } }, {
    $set: { password: hashedPassword, lastPasswordChange: now, activeSessionId: null },
    $unset: { twoFactorLoginChallengeHash: 1, twoFactorLoginChallengeExpiresAt: 1 },
  });
  if (!changed.modifiedCount) throw new AppError('Invalid or expired reset token', 400);
  await PasswordResetToken.deleteMany({ userId: user._id, usedAt: null });

  await RefreshToken.revokeAllUserTokens(user._id, 'password_reset');

  return { success: true };
};

/**
 * Parse user agent for device tracking
 */
const parseUserAgent = (userAgent) => {
  // Simple parsing - use ua-parser-js in production
  const isChrome = /Chrome/.test(userAgent);
  const isFirefox = /Firefox/.test(userAgent);
  const isSafari = /Safari/.test(userAgent) && !isChrome;
  const isEdge = /Edg/.test(userAgent);

  const isWindows = /Windows/.test(userAgent);
  const isMac = /Macintosh/.test(userAgent);
  const isLinux = /Linux/.test(userAgent);
  const isAndroid = /Android/.test(userAgent);
  const isiOS = /iPhone|iPad/.test(userAgent);

  return {
    browser: isChrome ? 'Chrome' : isFirefox ? 'Firefox' : isSafari ? 'Safari' : isEdge ? 'Edge' : 'Unknown',
    os: isWindows ? 'Windows' : isMac ? 'macOS' : isLinux ? 'Linux' : isAndroid ? 'Android' : isiOS ? 'iOS' : 'Unknown',
    deviceName: isiOS || isAndroid ? 'Mobile' : 'Desktop',
    userAgent
  };
};
