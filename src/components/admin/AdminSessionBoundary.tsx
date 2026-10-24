'use client';

import type { ReactNode } from 'react';
import { Building2, Loader2, ShieldAlert } from 'lucide-react';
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
    <main className="min-h-screen bg-[#0F3D26] flex items-center justify-center p-4">
      <section className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-8 border border-emerald-500/20 text-center">
        <Building2 className="w-12 h-12 text-emerald-700 mx-auto mb-4" aria-hidden="true" />
        <p className="text-xs font-semibold text-slate-500 mb-3">RENTA Admin Portal</p>
        {checking ? <Loader2 className="w-6 h-6 animate-spin text-emerald-700 mx-auto mb-3" aria-hidden="true" /> : <ShieldAlert className="w-6 h-6 text-emerald-700 mx-auto mb-3" aria-hidden="true" />}
        <h1 className="text-xl font-bold text-slate-900">{title}</h1>
        <p role={checking ? 'status' : 'alert'} className="text-sm text-slate-600 mt-3">{state.message}</p>
        {!checking && <div className="flex justify-center gap-3 mt-6">
          {state.status === 'error' && <button type="button" onClick={onRetry} className="rounded-lg bg-emerald-800 px-4 py-2 text-sm font-semibold text-white">Retry session check</button>}
          <button type="button" onClick={onSignIn} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700">Sign in</button>
        </div>}
      </section>
    </main>
  );
}
