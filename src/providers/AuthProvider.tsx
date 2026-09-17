'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { authService } from '@/services/authService';
import { AdminUser } from '@/types/admin';
import { LoginPayload, SignupPayload } from '@/types/auth';

interface AuthContextType {
  user: AdminUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (payload: LoginPayload) => Promise<void>;
  register: (payload: SignupPayload) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const storedToken = localStorage.getItem('admin_access_token');
    const storedUser = localStorage.getItem('admin_user');

    if (storedToken) {
      setToken(storedToken);
      if (storedUser) {
        try {
          setUser(JSON.parse(storedUser));
        } catch {
          // Ignore invalid JSON
        }
      }
    }
    setIsLoading(false);
  }, []);

  const login = async (payload: LoginPayload) => {
    setIsLoading(true);
    try {
      const res = await authService.login(payload);
      if (res.success && res.data) {
        const { access_token, user: adminUser } = res.data;
        setToken(access_token);
        setUser(adminUser);
        localStorage.setItem('admin_access_token', access_token);
        localStorage.setItem('admin_user', JSON.stringify(adminUser));
        router.push('/');
      } else {
        throw new Error(res.message || 'Login failed');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (payload: SignupPayload) => {
    setIsLoading(true);
    try {
      const res = await authService.register(payload);
      if (res.success && res.data) {
        const { access_token, user: adminUser } = res.data;
        setToken(access_token);
        setUser(adminUser);
        localStorage.setItem('admin_access_token', access_token);
        localStorage.setItem('admin_user', JSON.stringify(adminUser));
        router.push('/');
      } else {
        throw new Error(res.message || 'Registration failed');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('admin_access_token');
    localStorage.removeItem('admin_user');
    router.push('/login');
  };

  // Route Guard Protection
  useEffect(() => {
    if (!isLoading) {
      const publicRoutes = ['/login', '/signup'];
      if (!token && !publicRoutes.includes(pathname)) {
        router.push('/login');
      }
    }
  }, [isLoading, token, pathname, router]);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(token),
        isLoading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
