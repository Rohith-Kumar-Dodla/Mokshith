import { logger } from '../config/logger.js';

export const isEmailDeliveryConfigured = () => Boolean(process.env.RESEND_API_KEY?.trim() && process.env.AUTH_RECOVERY_FROM?.trim());

export const sendPasswordRecoveryEmail = async ({ to, subject, message, idempotencyKey }) => {
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY.trim()}`, 'Content-Type': 'application/json', ...(idempotencyKey && { 'Idempotency-Key': idempotencyKey }) },
    body: JSON.stringify({ from: process.env.AUTH_RECOVERY_FROM.trim(), to: [to], subject, text: message }),
    signal: AbortSignal.timeout(5000),
    redirect: 'error',
  });
  if (!response.ok) {
    await response.body?.cancel();
    throw new Error(`Recovery email provider returned HTTP ${response.status}`);
  }
  await response.body?.cancel();
};

export const sendEmail = async ({ to, subject, message, idempotencyKey } = {}) => {
  if (isEmailDeliveryConfigured()) return sendPasswordRecoveryEmail({ to, subject, message, idempotencyKey });
  logger.warn('Email delivery provider is not configured');
  throw new Error('Email delivery provider is not configured');
};
