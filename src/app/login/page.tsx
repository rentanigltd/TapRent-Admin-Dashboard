'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { Lock, Mail, Eye, EyeOff, ShieldCheck, ArrowRight, Loader2 } from 'lucide-react';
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
    <div className="min-h-screen bg-brand-deep flex items-center justify-center p-4 sm:p-6 relative overflow-hidden">
      {/* Subtle Brand Depth Backdrop */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(26,92,58,0.45)_0%,_rgba(7,41,24,0)_65%)] pointer-events-none" />

      <div className="w-full max-w-md bg-card rounded-2xl shadow-2xl p-6 sm:p-8 relative z-10 border border-hairline">
        {/* Brand Header */}
        <div className="text-center mb-7">
          <div className="w-14 h-14 rounded-2xl overflow-hidden mx-auto mb-4 ring-1 ring-hairline shadow-sm bg-brand-dark">
            <Image
              src="/brand/app-logo.jpg"
              alt="TapRent logo"
              width={56}
              height={56}
              className="w-14 h-14 object-cover"
              priority
            />
          </div>
          <p className="inline-flex items-center rounded-full bg-brand-pale px-3 py-1 text-[11px] font-semibold text-brand mb-2.5">
            TapRent Internal Portal
          </p>
          <h1 className="text-2xl font-bold text-ink tracking-tight">Staff Sign In</h1>
          <p className="text-xs sm:text-sm text-slate mt-1.5">
            Sign in with your assigned Admin, Finance, or Legal credentials.
          </p>
        </div>

        {/* Error / Status Alert */}
        {(error || session.message) && (
          <div
            role={isLoading ? 'status' : 'alert'}
            className={`mb-5 p-3.5 rounded-xl border text-xs font-medium ${
              isLoading
                ? 'bg-brand-pale border-brand/20 text-brand-dark'
                : 'bg-error-bg border-error/20 text-error'
            }`}
          >
            {isLoading ? session.message : error || session.message}
            {session.canRetry && (
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  void retrySession();
                }}
                className="block mt-2.5 font-semibold text-brand hover:text-brand-dark underline cursor-pointer"
              >
                Retry session check
              </button>
            )}
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="staff-email" className="block text-xs font-medium text-slate mb-1.5">
              Staff Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-ash absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="staff-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="staff@taprent.ng"
                disabled={busy}
                required
                className="tr-input h-11 w-full text-sm pl-10 pr-4 disabled:opacity-60"
              />
            </div>
          </div>

          <div>
            <label htmlFor="staff-password" className="block text-xs font-medium text-slate mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-ash absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="staff-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                disabled={busy}
                required
                className="tr-input h-11 w-full text-sm pl-10 pr-11 disabled:opacity-60"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-ash hover:text-ink p-1 rounded-md cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs pt-1">
            <label className="flex items-center gap-2 text-slate font-medium cursor-pointer">
              <input
                type="checkbox"
                defaultChecked
                className="rounded border-input-border text-brand focus:ring-brand accent-brand"
              />
              Remember session
            </label>
            <span className="text-ash">Need help? Contact Super Admin</span>
          </div>

          <button
            type="submit"
            disabled={busy}
            className="tr-btn-primary w-full h-11 mt-2 flex items-center justify-center gap-2 text-sm cursor-pointer disabled:opacity-50"
          >
            {busy ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-brand-light" />
                <span>Authenticating Staff Credentials...</span>
              </>
            ) : (
              <>
                <span>Sign In to TapRent Portal</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Access Notice */}
        <div className="mt-7 pt-5 border-t border-hairline text-center">
          <p className="text-xs leading-relaxed text-ash">
            Internal staff access only. New Admin, Finance, and Legal accounts are onboarded exclusively by a Super Admin.
          </p>
        </div>

        {/* Security Badge */}
        <div className="mt-5 flex items-center justify-center gap-1.5 text-[11px] text-brand font-medium">
          <ShieldCheck className="w-3.5 h-3.5 text-brand" />
          <span>TapRent Encrypted Administrative Gateway</span>
        </div>
      </div>
    </div>
  );
}
