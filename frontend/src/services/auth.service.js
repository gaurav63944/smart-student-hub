import api from './api';

export const registerRequest = (payload) => api.post('/auth/register', payload).then((r) => r.data);
export const loginRequest = (payload) => api.post('/auth/login', payload).then((r) => r.data);
export const logoutRequest = () => api.post('/auth/logout').then((r) => r.data);
export const meRequest = () => api.get('/auth/me').then((r) => r.data);
