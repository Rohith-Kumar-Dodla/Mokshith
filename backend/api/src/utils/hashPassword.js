import bcrypt from 'bcrypt';
import AppError from '../errors/AppError.js';

const maxPending = 16;
let pending = 0;

// Bound native work queued by each instance so overload leaves room for other requests.
export async function runPasswordWork(work) {
  if (pending >= maxPending) throw new AppError('Authentication service is busy. Try again shortly.', 503, 'AUTH_BUSY');
  pending += 1;
  try {
    return await work();
  } finally {
    pending -= 1;
  }
}

export const hashPassword = async password => {
  if (typeof password !== 'string' || Buffer.byteLength(password, 'utf8') > 72) {
    throw new AppError('Password must be a string of 72 bytes or fewer', 400);
  }
  return runPasswordWork(() => bcrypt.hash(password, 10));
};
