import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../lib/mobileApi';
import type { User } from '../lib/types';
import { Storage } from '../lib/storage';
import {
  completeGoogleOAuth,
  startGoogleOAuth,
  type GoogleOAuthCallbackParams,
} from '../lib/googleOAuth';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string, phone: string) => Promise<void>;
  loginWithGoogle: () => Promise<boolean>;
  completeGoogleLogin: (params: GoogleOAuthCallbackParams) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (updates: Partial<User>) => void;
  refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      await Storage.clearLegacyAuth();
      await api.session.loadCookieJar();
      const me = await api.auth.me();
      setUser(me);
    } catch (error: any) {
      if (error?.status !== 401) console.warn('[SLbooking] Session restore failed:', error?.message);
      setUser(null);
    }
  }, []);

  useEffect(() => {
    refresh().finally(() => setLoading(false));
  }, [refresh]);

  const login = async (email: string, password: string) => {
    const { user: u } = await api.auth.login(email, password);
    setUser(u);
  };

  const register = async (name: string, email: string, password: string, phone: string) => {
    const { user: u } = await api.auth.register(name, email, password, phone);
    setUser(u);
  };

  const loginWithGoogle = useCallback(async () => {
    const authenticatedUser = await startGoogleOAuth();
    if (!authenticatedUser) return false;
    setUser(authenticatedUser);
    return true;
  }, []);

  const completeGoogleLogin = useCallback(async (params: GoogleOAuthCallbackParams) => {
    const authenticatedUser = await completeGoogleOAuth(params);
    setUser(authenticatedUser);
  }, []);

  const logout = async () => {
    await api.auth.logout();
    setUser(null);
  };

  const updateUser = (updates: Partial<User>) => {
    setUser((prev) => (prev ? { ...prev, ...updates } : prev));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        loginWithGoogle,
        completeGoogleLogin,
        logout,
        updateUser,
        refresh,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
