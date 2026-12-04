import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { authService } from '../services/authService';
import { tokenStore } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(tokenStore.get()));

  const applyAuth = useCallback(({ token, user: u }) => {
    if (token) tokenStore.set(token);
    if (u) setUser(u);
  }, []);

  const refreshUser = useCallback(async () => {
    if (!tokenStore.get()) { setLoading(false); return null; }
    try {
      const { user: u } = await authService.me();
      setUser(u);
      return u;
    } catch {
      tokenStore.clear();
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { refreshUser(); }, [refreshUser]);

  useEffect(() => {
    const onUnauthorized = () => {
      tokenStore.clear();
      setUser((prev) => {
        if (prev) toast.error('Your session has ended. Please log in again.');
        return null;
      });
    };
    window.addEventListener('cvcraft:unauthorized', onUnauthorized);
    return () => window.removeEventListener('cvcraft:unauthorized', onUnauthorized);
  }, []);

  const login = useCallback(async (data) => { const res = await authService.login(data); applyAuth(res); return res.user; }, [applyAuth]);
  const register = useCallback(async (data) => { const res = await authService.register(data); applyAuth(res); return res; }, [applyAuth]);
  const logout = useCallback(async () => {
    try { await authService.logout(); } catch { /* token may already be invalid */ }
    tokenStore.clear();
    setUser(null);
  }, []);

  const value = useMemo(() => ({
    user, loading, isAuthenticated: Boolean(user), isAdmin: user?.role === 'admin',
    login, register, logout, refreshUser, applyAuth, setUser,
  }), [user, loading, login, register, logout, refreshUser, applyAuth]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
