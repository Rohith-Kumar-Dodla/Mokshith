import Joi from 'joi';
import {
  isAuthStrictMode,
  AUTH_TESTING_PASSWORD_MIN_LENGTH,
  AUTH_STRICT_PASSWORD_MIN_LENGTH,
} from '../../config/authStrictMode.js';
import { vendorAddressJoiSchema } from '../../schemas/address.schema.js';

// Authentication accepts JSON strings as supplied, including passwords and numeric OTPs.
export const validateAuth = schemaFactory => (req, res, next) => {
  const { error, value } = schemaFactory().validate({ body: req.body || {} }, { abortEarly: false });
  if (error) return res.status(400).json({ success: false, message: error.details.map(detail => detail.message).join(', '), data: null });
  req.body = value.body;
  next();
};

// RE-ENABLE BEFORE PRODUCTION: strict Joi rules used when AUTH_STRICT_MODE=true
const strictPasswordField = () => Joi.string()
  .min(AUTH_STRICT_PASSWORD_MIN_LENGTH)
  .required()
  .pattern(/^(?=[\s\S]*[a-z])(?=[\s\S]*[A-Z])(?=[\s\S]*\d)(?=[\s\S]*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>/?])/)
  .messages({
    'string.min': `Password must be at least ${AUTH_STRICT_PASSWORD_MIN_LENGTH} characters long`,
    'string.pattern.base':
      'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character',
  });

const relaxedPasswordField = () => Joi.string()
  .min(AUTH_TESTING_PASSWORD_MIN_LENGTH)
  .required()
  .messages({
    'string.min': `Password must be at least ${AUTH_TESTING_PASSWORD_MIN_LENGTH} characters long`,
  });

const passwordField = () => (isAuthStrictMode() ? strictPasswordField() : relaxedPasswordField());

const gstField = () => Joi.string()
  .trim()
  .pattern(/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/)
  .optional()
  .allow('')
  .messages({
    'string.pattern.base': 'Invalid GST number format',
  });

export const getRegisterSchema = () => Joi.object({
  body: Joi.object({
    name: Joi.string().trim().min(2).max(100).required().messages({
      'string.min': 'Name must be at least 2 characters long',
    }),
    businessName: Joi.string().trim().min(2).max(200).required(),
    ownerName: Joi.string().trim().min(2).max(100).required(),
    email: Joi.string().trim().lowercase().email().max(254).required(),
    password: passwordField(),
    mobile: Joi.string().pattern(/^[0-9]{10}$/).required().messages({
      'string.pattern.base': 'Mobile number must be exactly 10 digits',
    }),
    gstNumber: gstField(),
    address: vendorAddressJoiSchema.required(),
    role: Joi.any().forbidden().messages({
      'any.unknown': 'Role cannot be set during public registration',
    }),
  }).unknown(false),
});

const loginIdentifierSchema = Joi.string().trim().lowercase().max(254).custom((value, helpers) => {
  const isEmail = Joi.string().email().validate(value).error === undefined;
  const isMobile = /^[0-9]{10}$/.test(value);

  if (isEmail || isMobile) {
    return value;
  }

  return helpers.error('any.invalid');
}).messages({
  'any.invalid': 'Login identifier must be a valid email or 10-digit mobile number',
});

export const getLoginSchema = () => Joi.object({
  body: Joi.object({
    mobile: loginIdentifierSchema.optional(),
    identifier: loginIdentifierSchema.optional(),
    password: Joi.string().max(1024).required(),
  }).or('mobile', 'identifier'),
});

export const getVerify2FASchema = () => Joi.object({
  body: Joi.object({
    userId: Joi.string().hex().length(24).required(),
    challengeToken: Joi.string().hex().length(64).required(),
      code: Joi.string().trim().uppercase().pattern(/^(?:[0-9]{6}|[0-9A-F]{8})$/)
        .messages({ 'string.pattern.base': 'Enter a six-digit code or an eight-character backup code' }).required(),
  }),
});

export const getEnable2FAVerifySchema = () => Joi.object({
  body: Joi.object({
    code: Joi.string().pattern(/^\d{6}$/).required(),
  }),
});

export const getChangePasswordSchema = () => Joi.object({
  body: Joi.object({
    oldPassword: Joi.string().max(1024).required(),
    newPassword: passwordField(),
  }),
});

export const getForgotPasswordSchema = () => Joi.object({
  body: Joi.object({
    identifier: loginIdentifierSchema.required(),
  }),
});

export const getResetPasswordSchema = () => Joi.object({
  body: Joi.object({
    token: Joi.string().hex().length(64).required(),
    newPassword: passwordField(),
  }),
});

export const refreshSchema = () => Joi.object({ body: Joi.object({ refreshToken: Joi.string().max(4096).optional() }) });
export const disable2FASchema = () => Joi.object({ body: Joi.object({ password: Joi.string().max(1024).required() }) });

// Backward-compatible exports (resolved lazily via validate middleware factories)
export const registerSchema = getRegisterSchema;
export const loginSchema = getLoginSchema;
export const verify2FASchema = getVerify2FASchema;
export const enable2FAVerifySchema = getEnable2FAVerifySchema;
export const changePasswordSchema = getChangePasswordSchema;
export const forgotPasswordSchema = getForgotPasswordSchema;
export const resetPasswordSchema = getResetPasswordSchema;
