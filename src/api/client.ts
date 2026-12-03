import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { API_URL } from '../config';
import { tokenStore } from '../storage/tokens';

export const api = axios.create({
  baseURL: `${API_URL}/api/v1`,
  timeout: 15000,
});

let onSessionExpired: (() => void) | null = null;
export const setSessionExpiredHandler = (fn: () => void) => {
  onSessionExpired = fn;
};

api.interceptors.request.use(async (config) => {
  const access = await tokenStore.getAccess();
  if (access) config.headers.Authorization = `Bearer ${access}`;
  return config;
});

// One shared refresh call so parallel 401s don't each trigger a refresh.
let refreshing: Promise<string> | null = null;

async function refreshAccess(): Promise<string> {
  const refresh = await tokenStore.getRefresh();
  if (!refresh) throw new Error('No refresh token');
  const { data } = await axios.post(`${API_URL}/api/v1/auth/token/refresh/`, { refresh });
  await tokenStore.setAccess(data.access);
  if (data.refresh) await tokenStore.setRefresh(data.refresh);
  return data.access as string;
}

const isAuthEndpoint = (url?: string) =>
  !!url && (url.includes('/auth/login') || url.includes('/auth/register') || url.includes('/auth/token/refresh'));

api.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const original = error.config as (InternalAxiosRequestConfig & { _retry?: boolean }) | undefined;

    if (error.response?.status === 401 && original && !original._retry && !isAuthEndpoint(original.url)) {
      original._retry = true;
      try {
        refreshing = refreshing ?? refreshAccess().finally(() => (refreshing = null));
        const newAccess = await refreshing;
        original.headers.Authorization = `Bearer ${newAccess}`;
        return api(original);
      } catch {
        await tokenStore.clear();
        onSessionExpired?.();
      }
    }
    return Promise.reject(error);
  },
);
