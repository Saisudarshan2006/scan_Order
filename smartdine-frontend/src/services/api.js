import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' }
});

// Attach JWT token automatically
api.interceptors.request.use(config => {
  const token = localStorage.getItem('smartdine_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 globally
api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('smartdine_token');
      localStorage.removeItem('smartdine_user');
      window.location.href = '/admin/login';
    }
    return Promise.reject(err);
  }
);

export default api;
