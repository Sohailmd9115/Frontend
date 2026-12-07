// Single place that reads/writes auth tokens. Everything else goes through this.
const ACCESS = 'hireiq.access_token';
const REFRESH = 'hireiq.refresh_token';

const read = (key) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};

export const tokenStorage = {
  getAccessToken: () => read(ACCESS),
  getRefreshToken: () => read(REFRESH),
  save({ access_token, refresh_token }) {
    try {
      localStorage.setItem(ACCESS, access_token);
      if (refresh_token) localStorage.setItem(REFRESH, refresh_token);
    } catch {
      /* storage unavailable: session lasts until reload */
    }
  },
  clear() {
    try {
      localStorage.removeItem(ACCESS);
      localStorage.removeItem(REFRESH);
    } catch {
      /* ignore */
    }
  },
};
