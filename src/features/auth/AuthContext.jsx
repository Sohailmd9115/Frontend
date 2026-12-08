import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import * as authApi from '@/api/auth.api';
import { tokenStorage } from '@/api/tokenStorage';

const EMPTY = { status: 'unauthenticated', user: null, company: null, permissions: [] };
const LOADING = { ...EMPTY, status: 'loading' };
const AuthContext = createContext(null);

const hasStoredTokens = () =>
  Boolean(tokenStorage.getAccessToken() || tokenStorage.getRefreshToken());

export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  // With tokens in storage the session is restored from GET /auth/me; guards show a loader meanwhile.
  const [session, setSession] = useState(() => (hasStoredTokens() ? LOADING : EMPTY));

  // Restore the session after a page reload. An expired access token is refreshed automatically.
  useEffect(() => {
    if (!hasStoredTokens()) return undefined;
    let ignore = false;
    authApi
      .getMe()
      .then((user) => {
        const next = authApi.buildSession(user);
        if (!next) throw new Error('Account cannot sign in');
        if (!ignore) setSession({ ...next, status: 'authenticated' });
      })
      .catch(() => {
        tokenStorage.clear();
        if (!ignore) setSession(EMPTY);
      });
    return () => {
      ignore = true;
    };
  }, []);

  const login = useCallback(async (email, password) => {
    const tokens = await authApi.login({ email, password });
    tokenStorage.save(tokens);
    try {
      const next = authApi.buildSession(await authApi.getMe());
      if (!next) {
        const err = new Error('This account is not active. Contact your administrator.');
        err.status = 403;
        throw err;
      }
      setSession({ ...next, status: 'authenticated' });
      return next.user;
    } catch (err) {
      tokenStorage.clear();
      throw err;
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      /* the server call failed; still sign out on this device */
    }
    tokenStorage.clear();
    queryClient.clear(); // do not leak the previous user's cached data into the next login
    setSession(EMPTY);
  }, [queryClient]);

  // Fired by the API client when a token refresh fails (session expired or revoked).
  useEffect(() => {
    const onExpired = () => {
      queryClient.clear();
      setSession(EMPTY);
    };
    window.addEventListener('auth:expired', onExpired);
    return () => window.removeEventListener('auth:expired', onExpired);
  }, [queryClient]);

  const value = useMemo(
    () => ({
      ...session,
      login,
      logout,
      can: (permission) => session.permissions.includes(permission),
    }),
    [session, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
