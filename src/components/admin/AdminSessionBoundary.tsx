'use client';

import type { ReactNode } from 'react';
import { Loader2, ShieldAlert } from 'lucide-react';
import type { SessionState } from '@/lib/admin-session';

export function AdminSessionBoundary({ state, onRetry, onSignIn, children }: {
  state: SessionState;
  onRetry: () => void;
  onSignIn: () => void;
  children: ReactNode;
}) {
  if (state.status === 'authenticated') return children;
  const checking = state.status === 'checking';
  const title = checking ? 'Checking session' : state.status === 'denied' ? 'Access denied' : state.status === 'expired' ? 'Session expired' : state.status === 'error' ? 'Session check unavailable' : 'Sign in required';
  return (
    <main className="min-h-screen bg-brand-deep flex items-center justify-center p-4 sm:p-6">
      <section className="w-full max-w-md bg-card rounded-2xl shadow-2xl p-6 sm:p-8 border border-hairline text-center">
        {/* Plain img keeps Node renderToStaticMarkup unit tests dependency-free */}
        <img
          src="/brand/app-logo.jpg"
          alt="TapRent logo"
          width={48}
          height={48}
          className="w-12 h-12 rounded-xl object-cover ring-1 ring-hairline mx-auto mb-3"
        />
        <p className="text-xs font-semibold text-brand mb-3">TapRent Staff Portal</p>
        {checking ? (
          <Loader2 className="w-6 h-6 animate-spin text-brand mx-auto mb-3" aria-hidden="true" />
        ) : (
          <ShieldAlert className="w-6 h-6 text-brand mx-auto mb-3" aria-hidden="true" />
        )}
        <h1 className="text-xl font-bold text-ink tracking-tight">{title}</h1>
        <p role={checking ? 'status' : 'alert'} className="text-sm text-slate mt-3 leading-relaxed">
          {state.message}
        </p>
        {!checking && (
          <div className="flex justify-center gap-3 mt-6">
            {state.status === 'error' && (
              <button
                type="button"
                onClick={onRetry}
                className="tr-btn-primary px-4 py-2.5 text-sm cursor-pointer"
              >
                Retry session check
              </button>
            )}
            <button
              type="button"
              onClick={onSignIn}
              className="tr-btn-secondary px-4 py-2.5 text-sm cursor-pointer"
            >
              Sign in
            </button>
          </div>
        )}
      </section>
    </main>
  );
}
