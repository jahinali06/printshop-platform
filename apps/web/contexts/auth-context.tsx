'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { apiClient, type AuthUser } from '@/lib/api-client';

interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  organizationId?: string;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    marketingEmails?: boolean;
  }) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

/** The API may leave names empty; the pages expect strings. */
const toUser = (u: AuthUser): User => ({
  id: u.id,
  email: u.email,
  firstName: u.firstName ?? '',
  lastName: u.lastName ?? '',
  role: u.role,
});

/**
 * Signs people in against the PrintBaskets API (which checks the database).
 * The user is kept in localStorage so the header shows them straight away, and is
 * re-checked with the API on load; an expired login is renewed with the refresh token.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const keep = (u: AuthUser) => {
    const next = toUser(u);
    setUser(next);
    localStorage.setItem('user', JSON.stringify(next));
  };

  const logout = () => {
    apiClient.logout();
    localStorage.removeItem('mock_token'); // left over from the old demo login
    setUser(null);
  };

  /** Asks the API who is signed in, renewing the login once if it has expired. */
  const refreshUser = async () => {
    if (!apiClient.getToken()) return;
    try {
      keep(await apiClient.getCurrentUser());
    } catch (error) {
      const status = (error as { status?: number }).status;
      const refresh = apiClient.getRefreshToken();
      if (status === 401 && refresh) {
        try {
          await apiClient.refreshToken(refresh);
          keep(await apiClient.getCurrentUser());
          return;
        } catch {
          /* fall through to sign out */
        }
      }
      // Only sign out when the API says the login is no longer valid, not when it is unreachable.
      if (status === 401 || status === 404) logout();
    }
  };

  useEffect(() => {
    const load = async () => {
      const stored = localStorage.getItem('user');
      if (stored && apiClient.getToken()) {
        try {
          setUser(JSON.parse(stored));
        } catch {
          localStorage.removeItem('user');
        }
        await refreshUser();
      } else if (stored) {
        // A user saved by the old demo login, with no real token: clear it.
        localStorage.removeItem('user');
        localStorage.removeItem('mock_token');
      }
      setIsLoading(false);
    };
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const res = await apiClient.login(email, password);
      keep(res.user);
    } catch (error) {
      const status = (error as { status?: number }).status;
      throw new Error(status === 401 ? 'Invalid email or password' : (error as Error).message || 'Could not sign in. Please try again.');
    }
  };

  const register = async (data: { email: string; password: string; firstName: string; lastName: string; marketingEmails?: boolean }) => {
    try {
      const res = await apiClient.register(data);
      keep(res.user);
    } catch (error) {
      const status = (error as { status?: number }).status;
      throw new Error(status === 409 ? 'An account with this email already exists' : (error as Error).message || 'Could not create your account. Please try again.');
    }
  };

  const value: AuthContextType = {
    user,
    isLoading,
    isAuthenticated: !!user,
    login,
    register,
    logout,
    refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
