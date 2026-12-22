import { ROLES } from '../../../../backend/api/src/constants/roles.js';
import apiClient from '../helpers/apiClient';

type UserPayload = {
  name: string;
  email?: string;
  mobile?: string;
  password: string;
  role?: string;
};

// Deterministic test users per role. Values chosen to avoid colliding with production.
export const UserFactory = {
  build(role = ROLES.B2B_CUSTOMER, index = 1): UserPayload {
    const normalizedRole = role || ROLES.B2B_CUSTOMER;
    const email = `test+${normalizedRole.toLowerCase()}${index}@example.com`;
    const mobile = `9000000${String(100 + index).slice(-4)}`; // not real-world valid, deterministic
    return {
      name: `Auto ${normalizedRole} ${index}`,
      email,
      mobile,
      password: 'Test@1234', // meets password policy in many environments
      role: normalizedRole,
    };
  },

  async create(role = ROLES.B2B_CUSTOMER, index = 1) {
    // CI safety: prefer seeded accounts in CI when configured
    const useSeeded = (process.env.TEST_USE_SEEDED_USERS || 'false').toLowerCase() === 'true';
    const runningInCI = (process.env.CI || 'false').toLowerCase() === 'true';

    if (runningInCI && useSeeded) {
      // Map role to seeded env var names
      const roleKey = String(role).toUpperCase();
      const envPrefix = `TEST_SEEDED_${roleKey}`;
      const seededMobile = process.env[`${envPrefix}_MOBILE`];
      const seededEmail = process.env[`${envPrefix}_EMAIL`];
      const seededPassword = process.env[`${envPrefix}_PASSWORD`];
      if (!seededPassword || (!seededMobile && !seededEmail)) {
        throw new Error(`UserFactory.create: seeded credentials for role ${roleKey} not fully configured. Set ${envPrefix}_EMAIL or ${envPrefix}_MOBILE and ${envPrefix}_PASSWORD in CI.`);
      }
      const payload = {
        name: `Seeded ${roleKey}`,
        email: seededEmail,
        mobile: seededMobile,
        password: seededPassword,
        role,
      };
      return { payload, response: { seeded: true } };
    }

    // Non-CI or CI with creation allowed: create dynamically
    const allowCreate = (process.env.ALLOW_TEST_USER_CREATION || 'true').toLowerCase() === 'true';
    if (runningInCI && !allowCreate) {
      throw new Error('UserFactory.create: dynamic user creation is disabled in CI. Enable TEST_USE_SEEDED_USERS or set ALLOW_TEST_USER_CREATION=true (not recommended).');
    }

    const payload = this.build(role, index);
    try {
      const requestBody = {
        name: payload.name,
        email: payload.email,
        mobile: payload.mobile,
        password: payload.password,
        role: payload.role,
      };
      const response = await apiClient.post('/auth/register', requestBody);
      return { payload, response: response.data };
    } catch (err: any) {
      // Enhanced debug: surface axios response and request for failing registration
      const status = err?.response?.status;
      const respBody = err?.response?.data;
      console.error('UserFactory.create - registration failed', {
        status,
        responseBody: respBody,
        requestPayload: {
          name: payload.name,
          email: payload.email,
          mobile: payload.mobile,
          password: payload.password ? '<redacted>' : undefined,
          role: payload.role,
        },
        errorMessage: err.message,
      });

      // If the error indicates the user already exists, return a helpful response
      const message = respBody?.message || '';
      if (status === 400 && message.toLowerCase().includes('already registered')) {
        // Try to login with provided credentials to verify ownership
        try {
          await apiClient.post('/auth/login', { identifier: payload.email, password: payload.password });
          // Login succeeded - account exists and credentials match
          return { payload, response: { existing: true, message: 'Existing account with matching credentials' } };
        } catch (loginErr: any) {
          // Login failed - likely the account exists but with different credentials.
          // Avoid colliding: generate a unique email suffix and retry registration once.
          const [local, domain] = String(payload.email).split('@');
          const uniqueEmail = `${local}+qa${Date.now()}@${domain}`;
          // Generate a unique 10-digit mobile starting with 9 (avoid collisions)
          const uniqueMobile = `9${Math.floor(100000000 + Math.random() * 900000000)}`.slice(0, 10);
          const retryBody = {
            name: payload.name,
            email: uniqueEmail,
            mobile: uniqueMobile,
            password: payload.password,
            role: payload.role,
          };
          console.warn('UserFactory.create - email collision with different credentials. Retrying with unique email:', uniqueEmail);
          try {
            const retryResp = await apiClient.post('/auth/register', retryBody);
            // update payload to reflect new email/mobile
            payload.email = uniqueEmail;
            payload.mobile = uniqueMobile;
            return { payload, response: retryResp.data };
          } catch (retryErr: any) {
            const rStatus = retryErr?.response?.status;
            const rBody = retryErr?.response?.data;
            console.error('UserFactory.create - retry registration failed', { rStatus, rBody, retryBody });
            throw retryErr;
          }
        }
      }

      throw err;
    }
  },
};

export default UserFactory;

