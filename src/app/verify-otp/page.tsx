'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { ShieldCheck, KeyRound, ArrowRight, Loader2, RefreshCw } from 'lucide-react';
import { authService } from '@/services/authService';
import { useAuth } from '@/providers/AuthProvider';

export default function VerifyOtpPage() {
  const [otpCode, setOtpCode] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const { user } = useAuth();
  const router = useRouter();

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (!otpCode || otpCode.length < 4) {
      setError('Please enter a valid OTP verification code.');
      return;
    }

    setIsSubmitting(true);
    try {
      const targetPhone = user?.phone_number || '';
      const targetEmail = user?.email || '';

      const res = await authService.verifyOtp({
        phone_number: targetPhone || undefined,
        email: targetEmail || undefined,
        otp_code: otpCode,
      });

      if (res.success) {
        setSuccessMsg('Account verified successfully! Redirecting to dashboard...');
        setTimeout(() => {
          router.push('/');
        }, 1500);
      } else {
        setError(res.message || 'OTP verification failed.');
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Invalid or expired OTP code.';
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendOtp = async () => {
    setError(null);
    setSuccessMsg(null);
    setIsResending(true);

    try {
      const res = await authService.sendOtp({
        phone_number: user?.phone_number || undefined,
        email: user?.email || undefined,
      });

      if (res.success) {
        setSuccessMsg('A new OTP code has been sent to your registered phone/email.');
      } else {
        setError(res.message || 'Failed to resend OTP.');
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unable to resend OTP.';
      setError(message);
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="min-h-screen bg-brand-deep flex items-center justify-center p-4 sm:p-6 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(26,92,58,0.45)_0%,_rgba(7,41,24,0)_65%)] pointer-events-none" />

      <div className="w-full max-w-md bg-card rounded-2xl shadow-2xl p-6 sm:p-8 relative z-10 border border-hairline">
        {/* Brand Header */}
        <div className="text-center mb-6">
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
          <h1 className="text-2xl font-bold text-ink tracking-tight">Account Verification</h1>
          <p className="text-xs sm:text-sm text-slate mt-1.5">
            Enter the OTP code sent to{' '}
            <span className="font-semibold text-ink">
              {user?.email || user?.phone_number || 'your contact'}
            </span>
          </p>
        </div>

        {/* Alerts */}
        {error && (
          <div role="alert" className="mb-4 p-3.5 bg-error-bg border border-error/20 rounded-xl text-xs font-medium text-error">
            {error}
          </div>
        )}

        {successMsg && (
          <div role="status" className="mb-4 p-3.5 bg-brand-pale border border-brand/20 rounded-xl text-xs font-medium text-brand-dark">
            {successMsg}
          </div>
        )}

        {/* Verification Form */}
        <form onSubmit={handleVerify} className="space-y-4">
          <div>
            <label htmlFor="otp-code" className="block text-xs font-medium text-slate mb-1.5 text-center">
              OTP Verification Code
            </label>
            <div className="relative max-w-xs mx-auto">
              <KeyRound className="w-4 h-4 text-ash absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="otp-code"
                type="text"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                placeholder="1 2 3 4 5 6"
                maxLength={6}
                required
                className="tr-input h-12 w-full text-center tracking-widest text-base font-bold pl-10 pr-4 font-mono"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="tr-btn-primary w-full h-11 mt-2 flex items-center justify-center gap-2 text-sm cursor-pointer disabled:opacity-50"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-brand-light" />
                <span>Verifying Account...</span>
              </>
            ) : (
              <>
                <span>Submit Verification Code</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Resend OTP Action */}
        <div className="mt-6 pt-5 border-t border-hairline text-center">
          <button
            type="button"
            onClick={handleResendOtp}
            disabled={isResending}
            className="inline-flex items-center gap-1.5 text-xs text-brand font-semibold hover:text-brand-dark hover:underline cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isResending ? 'animate-spin' : ''}`} />
            <span>Resend OTP Verification Code</span>
          </button>
        </div>

        {/* Security Badge */}
        <div className="mt-5 flex items-center justify-center gap-1.5 text-[11px] text-brand font-medium">
          <ShieldCheck className="w-3.5 h-3.5 text-brand" />
          <span>TapRent Two-Factor Identity Verification Protocol</span>
        </div>
      </div>
    </div>
  );
}
