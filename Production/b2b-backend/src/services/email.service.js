import { logger } from '../config/logger.js';

export const isEmailDeliveryConfigured = () => false;

export const sendEmail = async () => {
  logger.warn('Email delivery provider is not configured');
  throw new Error('Email delivery provider is not configured');
};
