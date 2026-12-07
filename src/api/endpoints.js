// Auth endpoints (Backend System Architecture Document, section 8). Relative to VITE_API_BASE_URL.
// Same endpoints for every role.
export const AUTH_ENDPOINTS = {
  login: '/auth/login',
  refresh: '/auth/refresh',
  logout: '/auth/logout',
  me: '/auth/me',
};
