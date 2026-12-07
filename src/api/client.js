import axios from 'axios';
import { tokenStorage } from './tokenStorage';
import { AUTH_ENDPOINTS } from './endpoints';

const BASE_URL = import.meta.env.VITE_API_BASE_URL;
const BASE_HEADERS = {
  'Content-Type': 'application/json',
  // Stops ngrok's free-tier "visit site" interstitial page from replacing JSON responses.
  'ngrok-free-skip-browser-warning': 'true',
};

// Single entry point for all REST calls. Base URL comes from .env (VITE_API_BASE_URL).
const client = axios.create({ baseURL: BASE_URL, headers: BASE_HEADERS });

// Attach the access token to every request.
client.interceptors.request.use((config) => {
  const token = tokenStorage.getAccessToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// POST /auth/refresh. The refresh token is rotated: every call returns a new one that must
// replace the old one. Concurrent callers share a single in-flight request, otherwise the second
// call would send an already-used refresh token.
let refreshing = null;
export function refreshTokens() {
  const refresh_token = tokenStorage.getRefreshToken();
  if (!refresh_token) return Promise.reject(new Error('No refresh token'));

  refreshing ??= axios
    .post(`${BASE_URL}${AUTH_ENDPOINTS.refresh}`, { refresh_token }, { headers: BASE_HEADERS })
    .then((res) => {
      const tokens = res.data?.data;
      if (!tokens?.access_token) throw new Error('Unexpected refresh response');
      tokenStorage.save(tokens);
      return tokens.access_token;
    })
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
}

// On a 401 from a protected call: refresh once, then replay the original request.
// If the refresh fails the session is over (AuthProvider listens for 'auth:expired').
// Pass { _skipAuthRetry: true } in a request config to opt out (login, logout).
client.interceptors.response.use(
  (res) => res,
  async (error) => {
    const { config, response } = error;
    if (response?.status !== 401 || !config || config._retry || config._skipAuthRetry) {
      return Promise.reject(error);
    }
    config._retry = true;
    try {
      const accessToken = await refreshTokens();
      config.headers.Authorization = `Bearer ${accessToken}`;
      return client(config);
    } catch {
      tokenStorage.clear();
      window.dispatchEvent(new Event('auth:expired'));
      return Promise.reject(error);
    }
  }
);

export default client;
