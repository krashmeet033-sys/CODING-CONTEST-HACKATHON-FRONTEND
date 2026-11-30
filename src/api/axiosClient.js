import axios from 'axios';

// Helper to sanitize base URL (strip trailing slashes)
const sanitizeURL = (url) => (url ? String(url).trim().replace(/\/+$/, '') : '');

// Resolve API base URL:
// 1. Explicit VITE_API_URL environment variable
// 2. In production builds: deployed production backend https://node-js-final-project-one.vercel.app/api
// 3. In local development: Vite proxy fallback /api
const getResolvedBaseURL = () => {
  if (import.meta.env.VITE_API_URL) {
    return sanitizeURL(import.meta.env.VITE_API_URL);
  }
  if (import.meta.env.PROD) {
    return 'https://node-js-final-project-one.vercel.app/api';
  }
  return '/api';
};

const baseURL = getResolvedBaseURL();

const axiosClient = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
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

// Response interceptor: Extract error messages & handle 401
axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const customError = {
      status: error.response?.status,
      message:
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        'An unexpected network error occurred',
      data: error.response?.data,
    };

    if (error.response?.status === 401) {
      const isLoginRequest = error.config?.url?.includes('/auth/login');
      if (!isLoginRequest) {
        localStorage.removeItem('codearena_token');
        localStorage.removeItem('codearena_user');
      }
    }

    return Promise.reject(customError);
  }
);

export default axiosClient;
