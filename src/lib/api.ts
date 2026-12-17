import axios, {type InternalAxiosRequestConfig} from 'axios';

// In-memory auth token fallback (never written to localStorage/sessionStorage)
let memoryToken: string | null = null;

export function setMemoryAuthToken(token: string | null) {
  memoryToken = token;
}

export const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
  headers: {
    'X-Requested-With': 'XMLHttpRequest',
  },
});

api.interceptors.request.use((config) => {
  if (memoryToken) {
    config.headers.Authorization = `Bearer ${memoryToken}`;
  }
  return config;
});

interface RetryConfig extends InternalAxiosRequestConfig {
  __retryCount?: number;
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error.config as RetryConfig | undefined;
    const status = error.response?.status;
    if (config && (status === 502 || status === 503 || status === 504)) {
      const retryCount = config.__retryCount || 0;
      if (retryCount < 3) {
        config.__retryCount = retryCount + 1;
        await new Promise((resolve) => setTimeout(resolve, 600 * config.__retryCount!));
        return api.request(config);
      }
    }
    return Promise.reject(error);
  }
);

export function getApiError(err: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (axios.isAxiosError(err)) {
    const msg = (err.response?.data as {error?: string} | undefined)?.error;
    if (msg) return msg;
  }
  return fallback;
}
