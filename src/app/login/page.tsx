'use client';

import React, { useState } from 'react';
import { Building2, Lock, Mail, Eye, EyeOff, ShieldCheck, ArrowRight, Loader2 } from 'lucide-react';
import { useAuth } from '@/providers/AuthProvider';

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { login, isLoading, session, retrySession } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email || !password) {
      setError('Please provide both email and password.');
      return;
    }

    setIsSubmitting(true);
    try {
      await login({ email, password });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Authentication failed. Please check credentials.';
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const busy = isSubmitting || isLoading;

  return (
    <div className="min-h-screen bg-[#0F3D26] flex items-center justify-center p-4">
      {/* Background Subtle Gradient Overlay */}
      <div className="absolute inset-0 bg-radial from-emerald-900/30 via-transparent to-black/60 pointer-events-none" />

      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-8 relative z-10 border border-emerald-500/20">
        {/* Brand Header */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-[#0F3D26] text-white flex items-center justify-center mx-auto mb-4 border border-emerald-400/30 shadow-lg">
            <Building2 className="w-8 h-8 text-emerald-400" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">TAPRENT Staff Portal</h1>
          <p className="text-xs text-slate-500 mt-1">Sign in with your assigned Admin, Finance, or Legal credentials</p>
        </div>

        {/* Error Alert */}
        {(error || session.message) && (
          <div role={isLoading ? 'status' : 'alert'} className="mb-6 p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700">
            {isLoading ? session.message : error || session.message}
            {session.canRetry && <button type="button" onClick={() => { setError(null); void retrySession(); }} className="block mt-3 text-emerald-800 underline">Retry session check</button>}
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4 text-xs font-medium">
          <div>
            <label className="block text-slate-700 font-semibold mb-1">Staff Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="staff@taprent.ng"
                disabled={busy}
                required
                className="w-full bg-slate-50 border border-slate-300 text-slate-900 text-xs rounded-lg pl-9 pr-4 py-2.5 focus:outline-none focus:border-emerald-600 font-medium disabled:opacity-60"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-700 font-semibold mb-1">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                disabled={busy}
                required
                className="w-full bg-slate-50 border border-slate-300 text-slate-900 text-xs rounded-lg pl-9 pr-10 py-2.5 focus:outline-none focus:border-emerald-600 font-medium disabled:opacity-60"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] pt-1">
            <label className="flex items-center gap-2 text-slate-600 font-medium cursor-pointer">
              <input type="checkbox" defaultChecked className="rounded border-slate-300 text-emerald-700 focus:ring-emerald-600" />
              Remember session
            </label>
            <span className="text-slate-400 font-medium">
              Need help? Contact Super Admin
            </span>
          </div>

          <button
            type="submit"
            disabled={busy}
            className="w-full py-3 bg-[#0F3D26] hover:bg-[#1A5C3A] text-white font-bold rounded-lg shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 text-xs cursor-pointer disabled:opacity-50 mt-4"
          >
            {busy ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-emerald-300" />
                <span>Authenticating Staff Credentials...</span>
              </>
            ) : (
              <>
                <span>Sign In to TAPRENT Portal</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Access Notice */}
        <div className="mt-8 pt-6 border-t border-slate-100 text-center">
          <p className="text-xs text-slate-500">
            Internal staff access only. New Admin, Finance, and Legal accounts are onboarded exclusively by a Super Admin.
          </p>
        </div>

        {/* Security Badge */}
        <div className="mt-6 flex items-center justify-center gap-1.5 text-[10px] text-emerald-800 font-semibold">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
          <span>TAPRENT Encrypted Administrative Gateway</span>
        </div>
      </div>
    </div>
  );
}
