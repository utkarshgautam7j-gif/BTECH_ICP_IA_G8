import React, { createContext, useContext, useEffect, useState } from 'react';
import { Role } from '@autodev/shared';
import { apiFetch } from '../api/client';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: Role;
}

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<string | null>;
  signup: (name: string, email: string, password: string) => Promise<string | null>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('autodev_token');
    if (!token) {
      setLoading(false);
      return;
    }

    apiFetch<AuthUser>('/auth/me')
      .then((res) => {
        if (res.success) {
          setUser(res.data);
        } else {
          localStorage.removeItem('autodev_token');
        }
      })
      .finally(() => setLoading(false));
  }, []);

  async function login(email: string, password: string): Promise<string | null> {
    const res = await apiFetch<{ token: string; user: AuthUser }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    if (!res.success) return res.error.message;
    localStorage.setItem('autodev_token', res.data.token);
    setUser(res.data.user);
    return null;
  }

  async function signup(name: string, email: string, password: string): Promise<string | null> {
    const res = await apiFetch<{ token: string; user: AuthUser }>('/auth/signup', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    });
    if (!res.success) return res.error.message;
    localStorage.setItem('autodev_token', res.data.token);
    setUser(res.data.user);
    return null;
  }

  function logout() {
    localStorage.removeItem('autodev_token');
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
