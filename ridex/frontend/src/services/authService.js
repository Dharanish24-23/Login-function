import axios from 'axios';

const BASE = import.meta.env.VITE_API_URL || '/api';
const KEY = 'ridex.token';

// "Remember me" -> localStorage (survives restarts). Otherwise sessionStorage (cleared when the tab closes).
export const tokenStore = {
  get: () => localStorage.getItem(KEY) || sessionStorage.getItem(KEY),
  set: (token, remember) => {
    tokenStore.clear();
    (remember ? localStorage : sessionStorage).setItem(KEY, token);
  },
  clear: () => { localStorage.removeItem(KEY); sessionStorage.removeItem(KEY); },
};

export const api = axios.create({ baseURL: BASE, timeout: 15000 });

api.interceptors.request.use((cfg) => {
  const t = tokenStore.get();
  if (t) cfg.headers.Authorization = `Bearer ${t}`;
  return cfg;
});

// Expired / invalid JWT on a protected call -> clear the session and return to sign-in.
let onUnauthorized = () => {};
export const setUnauthorizedHandler = (fn) => { onUnauthorized = fn; };
api.interceptors.response.use(
  (r) => r,
  (err) => {
    const url = err.config?.url || '';
    const isPublicAuthCall = url.startsWith('/auth/') && !url.startsWith('/auth/me');
    if (err.response?.status === 401 && !isPublicAuthCall && tokenStore.get()) onUnauthorized(err.response.data?.message);
    return Promise.reject(err);
  }
);

/** Normalises any axios error to { message, fieldErrors }. */
export function parseError(err) {
  if (err.response) {
    return { message: err.response.data?.message || 'Something went wrong.', fieldErrors: err.response.data?.fieldErrors || {} };
  }
  return { message: 'Cannot reach the server. Check your connection and try again.', fieldErrors: {} };
}

export const authService = {
  login: async ({ email, password, role, rememberMe }) => {
    const { data } = await api.post('/auth/login', { email, password, role, rememberMe });
    tokenStore.set(data.token, rememberMe);
    return data.user;
  },
  register: (payload) => api.post('/auth/register', payload).then((r) => r.data),
  registerStaff: (payload) => api.post('/auth/register/staff', payload).then((r) => r.data),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }).then((r) => r.data),
  verifyResetToken: (token) => api.get('/auth/reset-password/verify', { params: { token } }).then((r) => r.data),
  resetPassword: (token, newPassword) => api.post('/auth/reset-password', { token, newPassword }).then((r) => r.data),
  me: () => api.get('/auth/me').then((r) => r.data),
  logout: () => tokenStore.clear(),
};
