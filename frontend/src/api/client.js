import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('pms_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  const activeCompany = localStorage.getItem('pms_active_company');
  if (activeCompany) config.headers['X-Company-Id'] = activeCompany;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    // Only redirect on 401 if NOT on login/signup page (avoid full page refresh loop)
    if (err.response?.status === 401) {
      const isAuthPage = ['/login', '/signup', '/sso'].includes(window.location.pathname);
      if (!isAuthPage) {
        localStorage.removeItem('pms_token');
        localStorage.removeItem('pms_user');
        window.location.href = '/login';
      }
    }
    return Promise.reject(err);
  }
);

export default api;
