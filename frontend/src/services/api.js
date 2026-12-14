import axios from 'axios';
import { finishLoading, startLoading } from './loading';

const configuredApiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const apiUrl = (/^https?:\/\//i.test(configuredApiUrl)
  ? configuredApiUrl
  : `https://${configuredApiUrl}`).replace(/\/+$/, '');

const api = axios.create({
  baseURL: apiUrl.endsWith('/api') ? apiUrl : `${apiUrl}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('attendx-token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  startLoading();
  return config;
});

api.interceptors.response.use(
  (response) => {
    finishLoading();
    return response;
  },
  (error) => {
    finishLoading();
    return Promise.reject(error);
  },
);

export default api;
