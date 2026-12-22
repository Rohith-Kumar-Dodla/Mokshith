import { jest } from '@jest/globals';
import mongoose from 'mongoose';
import User from '../../src/modules/user/user.model.js';
import RefreshToken from '../../src/models/RefreshToken.model.js';
import { clearDatabase } from '../helpers/testUtils.js';
import * as authService from '../../src/modules/auth/auth.service.js';
import { hashPassword } from '../../src/utils/hashPassword.js';
import { authenticator } from '@otplib/preset-default';

describe('Auth refresh token rotation and logout-all', () => {
  beforeEach(async () => {
    jest.restoreAllMocks();
    await clearDatabase();
  });

  it('preserves the current session when a new refresh credential cannot be written', async () => {
    const password = 'Fixture@Password98';
    const user = await User.create({ name: 'Fixture', email: 'failed-login@example.com', mobile: '9876500112',
      password: await hashPassword(password), role: 'B2B_CUSTOMER', status: 'ACTIVE', activeSessionId: 'existing-session' });
    jest.spyOn(RefreshToken, 'create').mockRejectedValueOnce(new Error('Fixture write failure'));
    await expect(authService.loginWithPassword({ identifier: user.email, password })).rejects.toThrow('Fixture write failure');
    expect((await User.findById(user._id)).activeSessionId).toBe('existing-session');
  });

  it('rotates refresh token and rejects reused token', async () => {
    const password = 'Test@12345';
    const hashed = await hashPassword(password);
    const user = await User.create({
      name: 'AuthUser',
      email: 'auth@test.com',
      mobile: '9876500101',
      password: hashed,
      role: 'B2B_CUSTOMER',
      status: 'ACTIVE',
    });

    const tokenValue = 'refresh.mock.token';
    const family = 'family123';
    await RefreshToken.create({
      userId: user._id,
      token: tokenValue,
      family,
      expiresAt: new Date(Date.now() + 1000 * 60 * 60),
      ipAddress: '127.0.0.1',
    });

    const result = await authService.refreshAuthToken(tokenValue, { ip: '127.0.0.1' });
    expect(result.accessToken).toBeDefined();
    expect(result.refreshToken).toBeDefined();

    const old = await RefreshToken.findOne({ token: tokenValue });
    expect(old.isRevoked).toBe(true);

    await expect(authService.refreshAuthToken(tokenValue, { ip: '127.0.0.1' })).rejects.toThrow(
      /Invalid refresh token/
    );
    expect(await RefreshToken.countDocuments({ family, isRevoked: false })).toBe(0);
  });

  it('logoutAll revokes all user tokens', async () => {
    const hashed = await hashPassword('Test@12345');
    const user = await User.create({
      name: 'BulkUser',
      email: 'bulk@test.com',
      mobile: '9876500102',
      password: hashed,
      role: 'B2B_CUSTOMER',
      status: 'ACTIVE',
    });

    await RefreshToken.create({
      userId: user._id,
      token: 't1',
      family: 'f1',
      expiresAt: new Date(Date.now() + 1000 * 60 * 60),
      ipAddress: '1.1.1.1',
    });
    await RefreshToken.create({
      userId: user._id,
      token: 't2',
      family: 'f2',
      expiresAt: new Date(Date.now() + 1000 * 60 * 60),
      ipAddress: '2.2.2.2',
    });

    const res = await authService.logoutAll(user._id);
    expect(res.success).toBe(true);

    const tokens = await RefreshToken.find({ userId: user._id });
    expect(tokens.length).toBeGreaterThan(0);
    tokens.forEach((t) => expect(t.isRevoked).toBe(true));
  });

  it('allows only one rotation when simultaneous requests present the same token', async () => {
    const user = await User.create({
      name: 'Rotation Fixture', email: 'rotation@example.test', mobile: '9876500110',
      password: await hashPassword('Test@12345'), role: 'B2B_CUSTOMER', status: 'ACTIVE',
    });
    const token = 'legacy.rotation.fixture';
    await RefreshToken.create({
      userId: user._id, token, family: 'rotation-fixture',
      expiresAt: new Date(Date.now() + 60_000), ipAddress: '127.0.0.1',
    });
    const results = await Promise.allSettled([
      authService.refreshAuthToken(token),
      authService.refreshAuthToken(token),
    ]);
    // A competing refresh is reuse of the consumed credential. At most one
    // response can succeed and the family must be unusable afterwards.
    expect(results.filter(result => result.status === 'fulfilled').length).toBeLessThanOrEqual(1);
    expect(await RefreshToken.countDocuments({ userId: user._id, isRevoked: false })).toBe(0);
    expect(await RefreshToken.countDocuments({ userId: user._id, reuseDetected: true })).toBe(1);
  });

  it('requires a password-issued 2FA challenge and accepts it once', async () => {
    const password = 'Test@12345';
    const secret = authenticator.generateSecret();
    const user = await User.create({
      name: 'Two Factor Fixture', email: 'two-factor@example.test', mobile: '9876500111',
      password: await hashPassword(password), role: 'B2B_CUSTOMER', status: 'ACTIVE',
      twoFactorEnabled: true, twoFactorSecret: secret,
    });
    const userId = String(user._id);
    const code = authenticator.generate(secret);
    await expect(authService.verify2FALogin({ userId, code })).rejects.toMatchObject({ statusCode: 401 });
    const expiredAttempt = await authService.loginWithPassword({ identifier: user.email, password });
    await User.updateOne({ _id: user._id }, { $set: { twoFactorLoginChallengeExpiresAt: new Date(0) } });
    await expect(authService.verify2FALogin({ userId, code, challengeToken: expiredAttempt.challengeToken }))
      .rejects.toMatchObject({ statusCode: 401 });
    const attempt = await authService.loginWithPassword({ identifier: user.email, password });
    expect(attempt.requires2FA).toBe(true);
    const payload = { userId, code, challengeToken: attempt.challengeToken };
    const result = await authService.verify2FALogin(payload);
    expect(result.accessToken).toBeDefined();
    await expect(authService.verify2FALogin(payload)).rejects.toMatchObject({ statusCode: 401 });
  });
});
