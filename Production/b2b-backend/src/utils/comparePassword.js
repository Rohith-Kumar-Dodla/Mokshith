import bcrypt from 'bcrypt';
import legacyBcrypt from 'bcryptjs';
import { runPasswordWork } from './hashPassword.js';

export const comparePassword = (password, hash) => runPasswordWork(() =>
  (/^\$2[ab]\$/.test(hash) ? bcrypt : legacyBcrypt).compare(password, hash));
