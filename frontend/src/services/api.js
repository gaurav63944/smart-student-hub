import axios from 'axios';
import { clearToken, getToken } from '../utils/session';

const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Normalise errors so UI code can always read error.message. A 401 on any call other than
// login/register means the session is gone, so tell the app to sign the user out.
api.interceptors.response.use(
  (res) => res,
  (error) => {
    const data = error.response?.data;
    const status = error.response?.status;
    const url = error.config?.url || '';
    if (status === 401 && !/\/auth\/(login|register)$/.test(url)) {
      clearToken();
      window.dispatchEvent(new CustomEvent('auth:expired'));
    }
    const normalised = new Error(
      data?.message ||
        (error.code === 'ECONNABORTED'
          ? 'The server took too long to respond.'
          : error.response
            ? 'Something went wrong on the server.'
            : 'Cannot reach the server. Check your connection and try again.')
    );
    normalised.status = status;
    normalised.details = data?.details;
    return Promise.reject(normalised);
  }
);

export default api;
