import { isDatabaseConnected } from '../utils/databaseHealth.js';
import AppError from '../errors/AppError.js';

/**
 * Reject requests when MongoDB is not connected.
 * Prevents misleading "user not found" responses during partial startup or disconnects.
 */
export const requireDatabase = (req, res, next) => {
  if (!isDatabaseConnected()) return next(new AppError('Database temporarily unavailable', 503, 'DATABASE_UNAVAILABLE'));
  return next();
};

export default requireDatabase;
