import axios from 'axios';

const isViteDev =
  typeof window !== 'undefined' &&
  ['5173', '4173', '3000'].includes(window.location.port);

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  (isViteDev || typeof window === 'undefined' ? 'http://localhost:8080' : window.location.origin);

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - attach token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - handle 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isAuthEndpoint =
      error.config?.url?.includes('/api/v1/auth/login') ||
      error.config?.url?.includes('/api/v1/auth/register') ||
      error.config?.url?.includes('/api/v1/auth/verify-email');
    if (error.response?.status === 401 && !isAuthEndpoint) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
