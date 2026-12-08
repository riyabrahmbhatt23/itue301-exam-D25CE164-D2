import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { api } from './api';

const AuthContext = createContext(null);
const storageKey = 'swiftparcel-auth';

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => {
    try { return JSON.parse(sessionStorage.getItem(storageKey)); }
    catch { return null; }
  });

  const login = useCallback(async credentials => {
    const { customer, token } = await api('/auth/login', { method: 'POST', body: credentials });
    const next = { customer, token, role: customer.role };
    sessionStorage.setItem(storageKey, JSON.stringify(next));
    setSession(next);
    return next;
  }, []);

  const logout = useCallback(() => {
    sessionStorage.removeItem(storageKey);
    setSession(null);
  }, []);

  const auth = useMemo(() => ({
    customer: session?.customer, token: session?.token, role: session?.role, login, logout,
  }), [session, login, logout]);

  return <AuthContext.Provider value={auth}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}