import axios from 'axios';

// Helper to sanitize base URL (strip trailing slashes)
const sanitizeURL = (url) => (url ? String(url).trim().replace(/\/+$/, '') : '');

// Resolve API base URL:
// 1. Explicit VITE_API_URL environment variable
// 2. In production builds: deployed production backend https://node-js-final-project-one.vercel.app/api
// 3. In local development: Vite proxy fallback /api
export const getResolvedBaseURL = () => {
  if (import.meta.env.VITE_API_URL) {
    return sanitizeURL(import.meta.env.VITE_API_URL);
  }
  if (import.meta.env.PROD) {
    return 'https://node-js-final-project-one.vercel.app/api';
  }
  return '/api';
};

// Safely validate external HTTP/HTTPS URLs to mitigate javascript:/data: XSS
export const isSafeHttpUrl = (url) => {
  if (typeof url !== 'string' || !url.trim()) return false;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

const baseURL = getResolvedBaseURL();

const axiosClient = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
  // Allow sufficient headroom for PaaS free-tier cold-start wakeups
  timeout: 45000,
});

// Request interceptor: Attach JWT token if present
axiosClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('codearena_token') || localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: Extract error messages, detect DB outages, & handle expired sessions
axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const data = error.response?.data;
    const isNetworkError = !error.response && (error.code === 'ERR_NETWORK' || error.message === 'Network Error');

    const customError = {
      status,
      code: data?.code || error.code,
      diagnosis: data?.diagnosis,
      isDbUnavailable: status === 503 || data?.code === 'DB_UNAVAILABLE',
      isNetworkError,
      message:
        data?.message ||
        data?.error ||
        (isNetworkError
          ? 'Unable to reach the CodeArena backend server. Please verify network connectivity and backend availability.'
          : error.message) ||
        'An unexpected network error occurred',
      data,
    };

    if (status === 401) {
      const reqUrl = error.config?.url || '';
      const isCredentialCheck =
        reqUrl.includes('/auth/login') || reqUrl.includes('/auth/change-password');

      if (!isCredentialCheck) {
        localStorage.removeItem('codearena_token');
        localStorage.removeItem('codearena_user');
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.dispatchEvent(
          new CustomEvent('codearena:unauthorized', {
            detail: { message: customError.message || 'Your session has expired. Please sign in again.' },
          })
        );
      }
    }

    return Promise.reject(customError);
  }
);

export default axiosClient;
