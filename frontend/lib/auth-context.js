'use client';

import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiRequest, clearStoredToken, getStoredToken, setStoredToken } from '@/lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState('');
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  async function refreshProfile(activeToken) {
    const accessToken = activeToken || getStoredToken();
    if (!accessToken) {
      setUser(null);
      setLoading(false);
      return null;
    }

    try {
      const payload = await apiRequest('/api/auth/me', { token: accessToken });
      setUser({
        id: payload.user.id,
        name: payload.user.name,
        email: payload.user.email,
        role: payload.user.role,
        companyName: payload.user.company_name,
      });
      setToken(accessToken);
      return payload.user;
    } catch (error) {
      clearStoredToken();
      setToken('');
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refreshProfile();
  }, []);

  async function login(credentials) {
    const payload = await apiRequest('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });

    setStoredToken(payload.token);
    setToken(payload.token);
    setUser(payload.user);
    return payload.user;
  }

  async function signup(details) {
    const payload = await apiRequest('/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify(details),
    });

    setStoredToken(payload.token);
    setToken(payload.token);
    setUser(payload.user);
    return payload.user;
  }

  async function logout() {
    clearStoredToken();
    setToken('');
    setUser(null);
    router.push('/login');
  }

  const value = useMemo(
    () => ({ user, token, loading, login, signup, logout, refreshProfile }),
    [user, token, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider.');
  }
  return context;
}

