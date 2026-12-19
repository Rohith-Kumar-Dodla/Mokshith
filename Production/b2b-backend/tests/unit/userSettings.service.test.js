import { describe, it, expect, beforeAll, afterAll, beforeEach } from '@jest/globals';
import mongoose from 'mongoose';
import { setupTestDB, teardownTestDB } from '../helpers/testUtils.js';
import UserSettings from '../../src/modules/userSettings/userSettings.model.js';
import {
  getOrCreateUserSettings,
  updateUserSettings,
} from '../../src/modules/userSettings/userSettings.service.js';
import AppError from '../../src/errors/AppError.js';

describe('UserSettings Service - Unit Tests', () => {
  beforeAll(() => setupTestDB({ replicaSet: false }), 60000);
  afterAll(teardownTestDB, 60000);
  beforeEach(() => UserSettings.deleteMany({}));

  it('creates default settings when none exist', async () => {
    const userId = new mongoose.Types.ObjectId();
    const settings = await getOrCreateUserSettings(userId, 'B2B_CUSTOMER');

    expect(settings.notifications.email).toBe(true);
    expect(settings.preferences.theme).toBe('light');
  });

  it('updates nested notification and preference fields', async () => {
    const userId = new mongoose.Types.ObjectId();
    await getOrCreateUserSettings(userId, 'B2B_CUSTOMER');

    const updated = await updateUserSettings(userId, 'B2B_CUSTOMER', {
      notifications: { email: false },
      preferences: { theme: 'dark' },
    });

    expect(updated.notifications.email).toBe(false);
    expect(updated.preferences.theme).toBe('dark');
  });

  it('throws when update payload has no valid fields', async () => {
    const userId = new mongoose.Types.ObjectId();

    await expect(updateUserSettings(userId, 'B2B_CUSTOMER', {})).rejects.toBeInstanceOf(AppError);
  });
});
