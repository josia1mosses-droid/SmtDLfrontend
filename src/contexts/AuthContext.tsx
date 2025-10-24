'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import api from '@/api/axios';

export type UserRole = 'admin' | 'agent' | 'user' | 'guest';

export interface User {
  id: number | string;
  username?: string;
  name?: string;
  email?: string;
  phone?: string;
  role?: UserRole | string;
  avatar?: string;
  agency?: string;
  licenseNumber?: string;
  joinedDate?: string;
  properties?: number;
  rating?: number;
  groups?: string[];
  profile?: any;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  register: (userData: Record<string, any>) => Promise<boolean>;
  isLoading: boolean;
  authChecked: boolean;
  refresh: () => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [authChecked, setAuthChecked] = useState(false);

  // Try to load current user from backend session
  const refresh = async () => {
    try {
      setIsLoading(true);
      const { data } = await api.get('/me/');
      setUser(data || null);
      if (data) localStorage.setItem('smartdalali_user', JSON.stringify(data));
      setAuthChecked(true);
      return Boolean(data);
    } catch (err) {
      setUser(null);
      localStorage.removeItem('smartdalali_user');
      setAuthChecked(true);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // Attempt to refresh session on mount
    // fire-and-wait to establish auth state once on mount
    (async () => {
      await refresh();
    })();
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    setIsLoading(true);
    try {
      await api.post('/auth/login/', { email: email, password: password });
      // If backend returned cookies, call refresh to populate user and return success only if user is present
      const ok = await refresh();
      return ok;
    } catch (err) {
      console.error('Login failed', err);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async (): Promise<void> => {
    try {
      await api.post('/auth/logout/', {});
    } catch (err) {
      // ignore
    } finally {
      setUser(null);
      localStorage.removeItem('smartdalali_user');
      setAuthChecked(true);
    }
  };

  const register = async (userData: Record<string, any>): Promise<boolean> => {
    setIsLoading(true);
    try {
      await api.post('/auth/register/', userData);
      const ok = await refresh();
      return ok;
    } catch (err) {
      console.error('Register failed', err);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, register, isLoading, refresh, authChecked }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

// Demo credentials for testing (kept for convenience)
export const demoCredentials = {
  admin: { email: 'admin@smartdalali.tz', password: 'password' },
  agent: { email: 'agent@smartdalali.tz', password: 'password' },
  user: { email: 'user@smartdalali.tz', password: 'password' }
};
