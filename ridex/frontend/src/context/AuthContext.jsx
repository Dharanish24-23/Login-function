import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authService, setUnauthorizedHandler, tokenStore } from '../services/authService';

const AuthContext = createContext(null);
export const HOME = { ADMIN: '/admin', STAFF: '/staff', USER: '/app' };

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!!tokenStore.get());
  const [notice, setNotice] = useState('');

  const logout = useCallback((message = '') => {
    authService.logout();
    setUser(null);
    setNotice(typeof message === 'string' ? message : '');
  }, []);

  // Validate any stored token against the backend on first load.
  useEffect(() => {
    setUnauthorizedHandler((msg) => logout(msg || 'Session expired. Please sign in again.'));
    if (!tokenStore.get()) return;
    authService.me().then(setUser).catch(() => authService.logout()).finally(() => setLoading(false));
  }, [logout]);

  const login = useCallback(async (creds) => {
    const u = await authService.login(creds);
    setNotice('');
    setUser(u);
    return u;
  }, []);

  const value = useMemo(() => ({ user, loading, login, logout, setUser, notice, setNotice }), [user, loading, login, logout, notice]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
