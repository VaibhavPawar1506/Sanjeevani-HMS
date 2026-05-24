import axios from 'axios';
import { NativeModules, Platform } from 'react-native';
import { storage } from './storage';

const API_PATH = '/api';

const getExpoDevHost = () => {
  const scriptUrl = NativeModules.SourceCode?.scriptURL;
  const match = scriptUrl?.match(/^https?:\/\/([^:/]+)(?::\d+)?\//);
  return match?.[1];
};

const getDefaultBaseUrl = () => {
  const devHost = getExpoDevHost();
  if (devHost && !['localhost', '127.0.0.1'].includes(devHost)) {
    return `http://${devHost}:10000${API_PATH}`;
  }

  if (Platform.OS === 'android') {
    return `http://10.0.2.2:10000${API_PATH}`; // Android emulator -> host machine
  }
  return `http://localhost:10000${API_PATH}`;   // iOS simulator -> host machine
};

const normalizeBaseUrl = (url) => {
  let nextUrl = (url || getDefaultBaseUrl()).trim().replace(/\/+$/, '');
  const devHost = getExpoDevHost();

  if (devHost && !['localhost', '127.0.0.1'].includes(devHost)) {
    nextUrl = nextUrl
      .replace('http://localhost:', `http://${devHost}:`)
      .replace('http://127.0.0.1:', `http://${devHost}:`);
  } else if (Platform.OS === 'android') {
    nextUrl = nextUrl
      .replace('http://localhost:', 'http://10.0.2.2:')
      .replace('http://127.0.0.1:', 'http://10.0.2.2:');
  }

  return nextUrl.endsWith(API_PATH) ? nextUrl : `${nextUrl}${API_PATH}`;
};

export const API_BASE_URL = normalizeBaseUrl(process.env.EXPO_PUBLIC_API_URL);

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

let unauthorizedCallback = null;

export const setUnauthorizedCallback = (callback) => {
  unauthorizedCallback = callback;
};

axiosInstance.interceptors.request.use(async (config) => {
  const token = await storage.getToken();
  if (token) {
    config.headers = config.headers || {};
    if (typeof config.headers.set === 'function') {
      config.headers.set('Authorization', `Bearer ${token}`);
    } else {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

const shouldResetSession = (error) => {
  const status = error.response?.status;
  const url = error.config?.url || '';
  return status === 401 || (
    status === 403
    && [
      '/patients/me',
      '/appointments/my',
      '/doctors',
      '/queue/active'
    ].some((path) => url.startsWith(path))
  );
};

// Auto-clear invalid sessions on auth failures
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (shouldResetSession(error)) {
      await storage.clearSession();
      if (unauthorizedCallback) {
        unauthorizedCallback();
      }
    }
    return Promise.reject(error);
  }
);

// Centralized API helper
const api = {
  get: (url, config) => axiosInstance.get(url, config),
  post: (url, data, config) => axiosInstance.post(url, data, config),
  put: (url, data, config) => axiosInstance.put(url, data, config),
  delete: (url, config) => axiosInstance.delete(url, config),
};

export default api;

export const unwrapApiData = (response, fallback = null) => (
  response?.data?.data ?? response?.data ?? fallback
);

export const getApiErrorMessage = (error, fallback = 'Something went wrong') => (
  error?.message === 'Network Error'
    ? `Network Error: cannot reach ${API_BASE_URL}`
    :
  error?.response?.data?.message
  || error?.message
  || fallback
);

export const logApiError = (label, error) => {
  const status = error?.response?.status;
  const message = getApiErrorMessage(error);
  const url = error?.config?.url;

  console.warn(`${label}${status ? ` (${status})` : ''}${url ? ` ${url}` : ''}: ${message}`);
};
