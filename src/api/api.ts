import axios from 'axios';

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  timeout: 10000, // 10 second timeout
});

// Add request interceptor to add auth token
api.interceptors.request.use((config) => {
  const access = localStorage.getItem('access');
  if (access) {
    // headers typing is strict in axios types; use a cast to avoid TS issues here
    const headers: any = config.headers || {};
    headers.Authorization = `Bearer ${access}`;
    config.headers = headers;
  }
  return config;
});

// Add response interceptor to handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    async error => {
    const originalRequest = error.config;
    if (!originalRequest) return Promise.reject(error);

    // Prevent infinite refresh loops
    if (originalRequest.url === '/token/refresh/') {
      localStorage.removeItem('access');
      localStorage.removeItem('refresh');
      window.location.href = '/login';
      return Promise.reject(error);
    }

    // If 401 or 403, try refresh once
    if ((error.response?.status === 401 || error.response?.status === 403) && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const refresh = localStorage.getItem('refresh');
        if (!refresh) throw new Error('No refresh token');

        const base = api.defaults.baseURL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';
        const response = await axios.post(`${base}/token/refresh/`, { refresh }, {
          headers: { 'Content-Type': 'application/json' },
          withCredentials: true
        });

        const newAccess = response.data?.access;
        if (!newAccess) throw new Error('No access token in response');

        localStorage.setItem('access', newAccess);
        api.defaults.headers.common['Authorization'] = `Bearer ${newAccess}`;
        originalRequest.headers['Authorization'] = `Bearer ${newAccess}`;

        return api(originalRequest);
      } catch (refreshError) {
        localStorage.removeItem('access');
        localStorage.removeItem('refresh');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }
    return Promise.reject(error);
  }
  }
);