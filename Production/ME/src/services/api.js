import axios from 'axios';
import { clearAuthStorage, getAccessToken, getCsrfToken, getRefreshToken, persistSession } from '../utils/authStorage';
import { fetchCsrfToken, isCsrfError } from '../utils/csrf';
import { mapMaintenanceError } from '../utils/loginErrorMapper';

const CSRF_HEADER = 'x-csrf-token';
const STATE_CHANGING_METHODS = ['post', 'put', 'patch', 'delete'];

/** Backend CSRF-exempt public auth mutations — do not prefetch CSRF (login issues a fresh token). */
const CSRF_EXEMPT_URL_PATTERNS = [
  '/auth/login',
  '/auth/register',
  '/auth/refresh-token',
  '/auth/forgot-password',
  '/auth/reset-password',
  '/auth/2fa/verify',
  '/auth/csrf-token',
];

const isCsrfExemptRequest = (url = '') =>
  CSRF_EXEMPT_URL_PATTERNS.some((pattern) => String(url).split(/[?#]/, 1)[0].replace(/\/$/, '').endsWith(pattern));

const configuredApiBaseUrl = import.meta.env.VITE_API_BASE_URL;
// Support runtime-injected global (window.__BACKEND_URL__) for platforms where build-time env is unavailable
const runtimeBackendUrl = typeof window !== 'undefined' ? window.__BACKEND_URL__ : undefined;
const API_BASE_URL =
  configuredApiBaseUrl || runtimeBackendUrl || (import.meta.env.PROD ? '' : 'http://localhost:5000/api/v1');

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((promise) => {
    if (error) {
      promise.reject(error);
    } else {
      promise.resolve(token);
    }
  });
  failedQueue = [];
};

const PUBLIC_PATHS = ['/', '/login', '/register', '/forgot-password', '/reset-password'];

const isPublicPath = (pathname) => PUBLIC_PATHS.includes(pathname);

const redirectToLogin = () => {
  clearAuthStorage();
  const { pathname } = window.location;
  if (isPublicPath(pathname) || pathname === '/login') {
    return;
  }
  window.location.href = '/login';
};

api.interceptors.request.use(
  async (config) => {
    if (import.meta.env.PROD && !configuredApiBaseUrl && !runtimeBackendUrl) {
      // Provide a clearer runtime error to help ops/debugging in production
      console.error('API base URL not configured. Set VITE_API_BASE_URL at build-time or window.__BACKEND_URL__ at runtime.');
      return Promise.reject(new Error('VITE_API_BASE_URL is not configured for this deployment'));
    }

    const token = getAccessToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    if (config.data instanceof FormData) {
      delete config.headers['Content-Type'];
    }

    const method = config.method?.toLowerCase();
    const isStateChanging = method && STATE_CHANGING_METHODS.includes(method);

    if (isStateChanging && !isCsrfExemptRequest(config.url || '')) {
      const csrfToken = await fetchCsrfToken(api, !getCsrfToken());
      if (csrfToken) {
        config.headers[CSRF_HEADER] = csrfToken;
      }
    }

    if (config.data instanceof FormData) {
      config.timeout = Math.max(config.timeout || 0, 60000);
    }

    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;
    const requestUrl = originalRequest?.url || '';

    const maintenanceMessage = mapMaintenanceError(error);
    if (maintenanceMessage) {
      error.maintenanceMessage = maintenanceMessage;
      error.isMaintenanceError = true;
    }

    const backendCode = error.response?.data?.error?.code;
    if (status === 401 && backendCode === 'SESSION_REPLACED') {
      // Only invalidate this tab's session — never broadcast to other tabs.
      redirectToLogin();
      return Promise.reject(error);
    }

    // One CSRF retry: refresh header+cookie via single-flight. Order create keeps the same Idempotency-Key.
    if (isCsrfError(error) && originalRequest && !originalRequest._csrfRetry &&
        STATE_CHANGING_METHODS.includes(originalRequest.method?.toLowerCase()) && !isCsrfExemptRequest(requestUrl)) {
      originalRequest._csrfRetry = true;
      const csrfToken = await fetchCsrfToken(api, true);
      if (csrfToken) {
        originalRequest.headers[CSRF_HEADER] = csrfToken;
        return api(originalRequest);
      }
    }

    if (
      status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      isCsrfExemptRequest(requestUrl)
    ) {
      return Promise.reject(error);
    }

    if (isRefreshing) {
      originalRequest._retry = true;
      return new Promise((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      }).then((token) => {
        originalRequest.headers.Authorization = `Bearer ${token}`;
        return api(originalRequest);
      });
    }

    originalRequest._retry = true;
    isRefreshing = true;

    const refreshToken = getRefreshToken();
    if (!refreshToken) {
      processQueue(error, null);
      isRefreshing = false;
      redirectToLogin();
      return Promise.reject(error);
    }

    try {
      const response = await api.post('/auth/refresh-token', { refreshToken });
      const payload = response.data?.data ?? {};
      const { accessToken, refreshToken: newRefreshToken } = payload;
      if (!accessToken || !newRefreshToken) throw new Error('The session refresh response was incomplete');

      persistSession({
        accessToken,
        refreshToken: newRefreshToken,
      });

      await fetchCsrfToken(api, true);

      processQueue(null, accessToken);
      originalRequest.headers.Authorization = `Bearer ${accessToken}`;
      return api(originalRequest);
    } catch (refreshError) {
      processQueue(refreshError, null);
      if ([401, 403].includes(refreshError.response?.status)) redirectToLogin();
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  }
);

export default api;
