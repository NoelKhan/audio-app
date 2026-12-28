'use client';

import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { getToken, LOGIN_EXPIRED } from '../lib/apiClient';
import { authService, User } from '../services/auth.service';

interface AuthContextType {
  user: User | null;
  /** True only while a saved login is being checked. */
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (username: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    let latest = 0;
    const signedOut = () => {
      latest += 1; // An answer still on its way must not sign the user back in.
      setUser(null);
    };
    const check = () => {
      const turn = ++latest;
      const current = () => active && turn === latest;
      (getToken() ? authService.getCurrentUser() : Promise.resolve(null))
        .then((found) => current() && setUser(found))
        .catch(() => current() && setUser(null))
        .finally(() => active && setLoading(false));
    };
    // Another tab signed in or out. key is null when all saved data was cleared.
    const otherTab = (e: StorageEvent) => {
      if (e.key !== 'token' && e.key !== null) return;
      signedOut();
      check();
    };
    window.addEventListener(LOGIN_EXPIRED, signedOut);
    window.addEventListener('storage', otherTab);
    check();
    return () => {
      active = false;
      window.removeEventListener(LOGIN_EXPIRED, signedOut);
      window.removeEventListener('storage', otherTab);
    };
  }, []);

  const value: AuthContextType = {
    user,
    loading,
    login: async (email, password) => setUser(await authService.login({ email, password })),
    register: async (username, email, password) => setUser(await authService.register({ username, email, password })),
    logout: () => {
      authService.logout();
      setUser(null);
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
