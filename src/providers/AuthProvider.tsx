'use client';

import React, { createContext, useContext, useEffect, useState, useSyncExternalStore } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { flushSync } from 'react-dom';
import { authService } from '@/services/authService';
import { bindAdminAccess } from '@/lib/api-client';
import { AdminSession, INITIAL_SESSION } from '@/lib/admin-session';
import { SESSION_STORAGE_KEYS, supportsSessionLock, withSessionLock } from '@/lib/session-credentials';
import type { SessionState } from '@/lib/admin-session';
import type { AdminIdentity } from '@/lib/auth-contract';
import type { ChangePasswordPayload, LoginPayload, SignupPayload } from '@/types/auth';
import { AdminSessionBoundary } from '@/components/admin/AdminSessionBoundary';

interface AuthContextType {
  user: AdminIdentity | null;
  session: SessionState;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (payload: LoginPayload) => Promise<void>;
  register: (payload: SignupPayload) => Promise<void>;
  changePassword: (payload: ChangePasswordPayload) => Promise<string>;
  logout: () => void;
  retrySession: () => Promise<void>;
}
const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();
  const router = useRouter();
  const pathname = usePathname();
  const [controller] = useState(() => new AdminSession({
    storage: () => window.localStorage,
    login: authService.login,
    profile: authService.getProfile,
    refresh: authService.refresh,
    logout: authService.logout,
    withLock: withSessionLock,
    canRefresh: supportsSessionLock,
    clearCache: () => {
      // cancelQueries synchronously cancels observers; clear removes queries AND mutations.
      void queryClient.cancelQueries();
      queryClient.clear();
    },
  }));
  const session = useSyncExternalStore(controller.subscribe, controller.getSnapshot, () => INITIAL_SESSION);

  useEffect(() => {
    const REVALIDATE_IDLE_MS = 5 * 60 * 1000; // Re-check after 5 minutes away
    let hiddenAt: number | null = null;

    const unbind = bindAdminAccess(controller.access);
    void controller.restore();
    const storageChanged = (event: StorageEvent) => {
      if (event.storageArea === window.localStorage && (event.key === null || SESSION_STORAGE_KEYS.includes(event.key))) void controller.restore();
    };
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        hiddenAt = Date.now();
        return;
      }
      const awayMs = hiddenAt !== null ? Date.now() - hiddenAt : 0;
      hiddenAt = null;
      const status = controller.getSnapshot().status;
      if (status === 'checking') return;
      // Only force a full re-check if the tab was away long enough or is not authenticated.
      if (status !== 'authenticated' || awayMs >= REVALIDATE_IDLE_MS) {
        void controller.restore();
      }
    };
    // Remove protected DOM before a cross-document navigation can freeze it in BFCache.
    const hidePage = () => flushSync(() => controller.stop());
    const showPage = (event: PageTransitionEvent) => {
      if (event.persisted) void controller.restore();
    };
    window.addEventListener('storage', storageChanged);
    window.addEventListener('pagehide', hidePage);
    window.addEventListener('pageshow', showPage);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      window.removeEventListener('storage', storageChanged);
      window.removeEventListener('pagehide', hidePage);
      window.removeEventListener('pageshow', showPage);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      unbind();
      controller.stop();
    };
  }, [controller]);

  const login = async (payload: LoginPayload) => {
    if (await controller.login(payload) && controller.getSnapshot().status === 'authenticated') router.replace('/');
    else throw new Error(controller.getSnapshot().message || 'Sign-in was cancelled.');
  };
  const retrySession = async () => {
    if (await controller.retry() && controller.getSnapshot().status === 'authenticated') {
      if (pathname === '/login') router.replace('/');
    }
  };
  const logout = () => { void controller.logout(); router.replace('/login'); };
  const changePassword = async (payload: ChangePasswordPayload): Promise<string> => {
    const res = await authService.changePassword(payload);
    if (res?.data?.access_token) {
      await controller.applyRotatedTokens(res);
    }
    return res?.message || 'Password updated successfully.';
  };
  // The former registration shortcut must not establish a session outside validation.
  // Staff provisioning is exclusively performed by an authenticated Super Admin via POST /admin/staff.
  const register = async () => { throw new Error('Public administrator registration is unavailable. Contact your administrator for access.'); };
  const publicRoute = pathname === '/login' || pathname === '/signup';

  // Automatic inactivity sign-out (2 minutes idle with 20s warning countdown)
  const [idleSecondsLeft, setIdleSecondsLeft] = useState<number | null>(null);

  useEffect(() => {
    if (publicRoute || session.status !== 'authenticated') {
      return;
    }

    const IDLE_LIMIT_MS = 2 * 60 * 1000; // 2 minutes
    const WARN_AT_MS = 100 * 1000; // warn at 1m 40s (20s countdown)
    let lastActivity = Date.now();

    const markActive = () => {
      lastActivity = Date.now();
      setIdleSecondsLeft((prev) => (prev !== null ? null : prev));
    };

    const events: (keyof WindowEventMap)[] = [
      'mousemove',
      'mousedown',
      'keydown',
      'touchstart',
      'scroll',
    ];
    events.forEach((evt) => window.addEventListener(evt, markActive, { passive: true }));

    const interval = window.setInterval(() => {
      const elapsed = Date.now() - lastActivity;
      if (elapsed >= IDLE_LIMIT_MS) {
        window.clearInterval(interval);
        setIdleSecondsLeft(null);
        void controller.logout();
        router.replace('/login');
      } else if (elapsed >= WARN_AT_MS) {
        setIdleSecondsLeft(Math.max(1, Math.ceil((IDLE_LIMIT_MS - elapsed) / 1000)));
      }
    }, 1000);

    return () => {
      window.clearInterval(interval);
      events.forEach((evt) => window.removeEventListener(evt, markActive));
    };
  }, [publicRoute, session.status, controller, router]);

  const visibleIdleSeconds =
    !publicRoute && session.status === 'authenticated' ? idleSecondsLeft : null;

  return (
    <AuthContext.Provider value={{ user: session.user, session, isAuthenticated: session.status === 'authenticated', isLoading: session.status === 'checking', login, register, changePassword, logout, retrySession }}>
      {publicRoute ? children : (
        <AdminSessionBoundary state={session} onRetry={() => { void retrySession(); }} onSignIn={logout}>
          <React.Fragment key={session.key}>
            {visibleIdleSeconds !== null && (
              <div className="fixed bottom-4 right-4 z-50 max-w-sm rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 shadow-xl text-xs text-amber-950 flex items-center justify-between gap-3">
                <div>
                  <p className="font-bold">Inactivity Auto Sign-Out</p>
                  <p className="text-[11px] text-amber-900 mt-0.5">
                    Signing out in <strong>{visibleIdleSeconds}s</strong> due to inactivity.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIdleSecondsLeft(null)}
                  className="px-3 py-1.5 rounded-lg bg-brand text-white font-bold text-[11px] hover:bg-brand-dark cursor-pointer shrink-0"
                >
                  Stay Signed In
                </button>
              </div>
            )}
            {children}
          </React.Fragment>
        </AdminSessionBoundary>
      )}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
}
