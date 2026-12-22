import mongoose from 'mongoose';
import { ROLES } from '../../constants/roles.js';
import { USER_STATUS } from '../../constants/userStatus.js';
import { vendorAddressMongooseSchema } from '../../schemas/address.schema.js';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },

    mobile: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },

    password: {
      type: String,
      required: true,
      select: false,
    },

    role: {
      type: String,
      enum: Object.values(ROLES),
      default: ROLES.B2B_CUSTOMER,
    },

    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      default: null,
    },

    status: {
      type: String,
      enum: Object.values(USER_STATUS),
      default: USER_STATUS.PENDING,
      index: true,
    },

    isDeleted: {
      type: Boolean,
      default: false,
      index: true,
    },
    vendorRejectionReason: { type: String, maxlength: 500 },

    isVerified: {
      type: Boolean,
      default: false,
    },

    refreshToken: {
      type: String,
      select: false,
    },

    // 2FA / MFA fields
    twoFactorLoginChallengeHash: { type: String, select: false },
    twoFactorLoginChallengeExpiresAt: { type: Date, select: false },
    twoFactorEnabled: {
      type: Boolean,
      default: false
    },

    twoFactorSecret: {
      type: String,
      select: false
    },

    twoFactorBackupCodes: { type: [String], select: false },

    twoFactorMethod: {
      type: String,
      enum: ['totp', 'sms', 'email'],
      default: 'totp'
    },

    // Security tracking
    lastPasswordChange: {
      type: Date,
      default: Date.now
    },

    passwordHistory: { type: [{ hash: String, changedAt: Date }], select: false },

    loginAttempts: {
      type: Number,
      default: 0
    },

    lockUntil: {
      type: Date
    },

    securityQuestions: [{
      question: String,
      answer: String // Hashed
    }],

    addresses: [
      {
        name: { type: String, required: true },
        phone: { type: String, required: true },
        addressLine: { type: String, required: true },
        city: { type: String, required: true },
        state: { type: String, required: true },
        pincode: { type: String, required: true },
        isDefault: { type: Boolean, default: false },
      },
    ],

    creditLimit: {
      type: Number,
      default: 50000,
      min: 0,
    },

    availableCredit: {
      type: Number,
      default: 50000,
      min: 0,
    },

    profileImage: String,
    profileImagePublicId: String,
    phone: { type: String, index: { sparse: true } },
    address: String,
    companyName: String,

    // B2B Customer / Vendor profile fields
    gstNumber: String,
    businessName: String,
    businessAddress: String,
    ownerName: String,
    vendorAddress: vendorAddressMongooseSchema,
    employeeId: String,
    internalRole: {
      type: String,
      enum: ['EXECUTIVE', 'SWEEPER', 'CLEANING_STAFF', 'ACCOUNTANT', 'STORE_STAFF', 'WAREHOUSE_STAFF', 'SECURITY', 'OTHER'],
    },
    customInternalRole: { type: String, trim: true, maxlength: 100 },
    department: { type: String, trim: true, maxlength: 100 },
    joiningDate: Date,
    staffNotes: { type: String, trim: true, maxlength: 500 },
    // Vendor payment settings for COD QR collection
    upiId: {
      type: String,
      trim: true,
      default: '',
    },
    qrImage: {
      type: String,
      default: '',
    },
    qrImagePublicId: {
      type: String,
      default: '',
    },

    // Delivery Partner specific fields
    serviceArea: String,
    vehicleType: {
      type: String,
      enum: ['TWO_WHEELER', 'THREE_WHEELER', 'FOUR_WHEELER', 'HEAVY_VEHICLE'],
    },
    vehicleNumber: String,
    licenseNumber: String,

    // Single active session enforcement
    activeSessionId: {
      type: String,
      default: null,
      index: true,
    },
    lastLoginAt: {
      type: Date,
    },
    lastLoginDevice: {
      type: String,
    },
    lastLoginIp: {
      type: String,
    },

    activeSessions: [
      {
        deviceId: String,
        deviceName: String,
        browser: String,
        os: String,
        lastActive: { type: Date, default: Date.now },
        ip: String,
        location: String
      }
    ],
  },
  {
    timestamps: true,
    toJSON: {
      transform(_document, user) {
        for (const field of ['password', 'passwordHistory', 'refreshToken', 'twoFactorSecret', 'twoFactorBackupCodes', 'twoFactorLoginChallengeHash', 'twoFactorLoginChallengeExpiresAt']) {
          delete user[field];
        }
        return user;
      },
    },
  }
);

// 🔥 Soft delete filter
userSchema.pre(/^find/, function () {
  this.find({ isDeleted: { $ne: true } });
});

export default mongoose.model('User', userSchema);
