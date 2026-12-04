import axios from 'axios';

export const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/$/, '');
const TOKEN_KEY = 'cvcraft_token';

export const tokenStore = {
  get: () => { try { return localStorage.getItem(TOKEN_KEY); } catch { return null; } },
  set: (t) => { try { localStorage.setItem(TOKEN_KEY, t); } catch { /* storage unavailable */ } },
  clear: () => { try { localStorage.removeItem(TOKEN_KEY); } catch { /* storage unavailable */ } },
};

const api = axios.create({ baseURL: API_URL, timeout: 30000 });

api.interceptors.request.use((config) => {
  const token = tokenStore.get();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res.data,
  (error) => {
    const status = error.response?.status;
    const message = error.response?.data?.message
      || (error.code === 'ECONNABORTED' ? 'The server took too long to respond.' : error.message === 'Network Error' ? 'Cannot reach the server. Check your connection.' : error.message);
    if (status === 401 && tokenStore.get()) window.dispatchEvent(new Event('cvcraft:unauthorized'));
    return Promise.reject(Object.assign(new Error(message), { status, details: error.response?.data?.details }));
  }
);

export default api;
