'use client';

import React, { createContext, useContext, useEffect, useRef, useState, ReactNode } from 'react';
import { getToken, LOGIN_EXPIRED } from '../lib/apiClient';
import { authService, User } from '../services/auth.service';

interface AuthContextType {
  user: User | null;
  /** True only while a saved login is being checked. */
  loading: boolean;
  /** Aborting the signal drops the answer, so nobody is signed in. */
  login: (email: string, password: string, signal: AbortSignal) => Promise<void>;
  register: (username: string, email: string, password: string, signal: AbortSignal) => Promise<void>;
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
  /** Goes up whenever the user is decided, so an older answer still on its way is ignored. */
  const latest = useRef(0);

  useEffect(() => {
    let active = true;
    const signedOut = () => {
      latest.current += 1;
      setUser(null);
    };
    const check = () => {
      const turn = ++latest.current;
      const current = () => active && turn === latest.current;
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

  const decide = (next: User | null) => {
    latest.current += 1;
    setUser(next);
  };

  const value: AuthContextType = {
    user,
    loading,
    login: async (email, password, signal) => decide(await authService.login({ email, password }, signal)),
    register: async (username, email, password, signal) =>
      decide(await authService.register({ username, email, password }, signal)),
    logout: () => {
      authService.logout();
      decide(null);
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
