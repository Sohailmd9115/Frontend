import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { mockAuthApi } from '@/api/mockAuth';

const SESSION_KEY = 'hireiq.demo_session';
const EMPTY = { user: null, company: null, permissions: [] };
const AuthContext = createContext(null);

function readStoredSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return EMPTY;
    return mockAuthApi.getSession(JSON.parse(raw).userId) ?? EMPTY;
  } catch {
    return EMPTY;
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readStoredSession);

  const login = useCallback(async (email, password) => {
    const data = await mockAuthApi.login({ email, password });
    try {
      localStorage.setItem(SESSION_KEY, JSON.stringify({ userId: data.user.id }));
    } catch {
      /* storage unavailable: session lasts until reload */
    }
    setSession(data);
    return data.user;
  }, []);

  const logout = useCallback(async () => {
    await mockAuthApi.logout();
    try {
      localStorage.removeItem(SESSION_KEY);
    } catch {
      /* ignore */
    }
    setSession(EMPTY);
  }, []);

  const value = useMemo(
    () => ({
      ...session,
      status: session.user ? 'authenticated' : 'unauthenticated',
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