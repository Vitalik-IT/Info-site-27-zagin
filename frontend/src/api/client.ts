import axios from 'axios';

let onAuthExpired: (() => void) | null = null;

export function setOnAuthExpired(callback: () => void) {
  onAuthExpired = callback;
}

const apiClient = axios.create({
  baseURL: '/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      if (onAuthExpired) {
        onAuthExpired();
      } else {
        window.location.href = '/login';
      }
    }
    // Attach user-friendly error message
    if (error.response?.data?.error) {
      error.userMessage = error.response.data.error;
    }
    return Promise.reject(error);
  }
);

export default apiClient;
