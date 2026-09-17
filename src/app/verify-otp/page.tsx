'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Building2, ShieldCheck, KeyRound, ArrowRight, Loader2, RefreshCw } from 'lucide-react';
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
    } catch (err: any) {
      setError(err.message || 'Invalid or expired OTP code.');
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
    } catch (err: any) {
      setError(err.message || 'Unable to resend OTP.');
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0F3D26] flex items-center justify-center p-4">
      {/* Background Subtle Gradient Overlay */}
      <div className="absolute inset-0 bg-radial from-emerald-900/30 via-transparent to-black/60 pointer-events-none" />

      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-8 relative z-10 border border-emerald-500/20">
        {/* Brand Header */}
        <div className="text-center mb-6">
          <div className="w-14 h-14 rounded-2xl bg-[#0F3D26] text-white flex items-center justify-center mx-auto mb-3 border border-emerald-400/30 shadow-lg">
            <Building2 className="w-8 h-8 text-emerald-400" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Account Verification</h1>
          <p className="text-xs text-slate-500 mt-1">
            Enter the OTP code sent to <span className="font-semibold text-slate-800">{user?.email || user?.phone_number || 'your contact'}</span>
          </p>
        </div>

        {/* Alerts */}
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-xs font-semibold text-red-700">
            {error}
          </div>
        )}

        {successMsg && (
          <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs font-semibold text-emerald-700">
            {successMsg}
          </div>
        )}

        {/* Verification Form */}
        <form onSubmit={handleVerify} className="space-y-4 text-xs font-medium">
          <div>
            <label className="block text-slate-700 font-semibold mb-1 text-center">OTP Verification Code</label>
            <div className="relative max-w-xs mx-auto">
              <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                placeholder="1 2 3 4 5 6"
                maxLength={6}
                required
                className="w-full bg-slate-50 border border-slate-300 text-slate-900 text-center tracking-widest text-base font-bold rounded-lg pl-9 pr-4 py-3 focus:outline-none focus:border-emerald-600"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 bg-[#0F3D26] hover:bg-[#0A2A1A] text-white font-bold rounded-lg shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 text-xs cursor-pointer disabled:opacity-50 mt-4"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-emerald-300" />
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
        <div className="mt-6 pt-5 border-t border-slate-100 text-center">
          <button
            onClick={handleResendOtp}
            disabled={isResending}
            className="inline-flex items-center gap-1.5 text-xs text-emerald-700 font-bold hover:underline cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isResending ? 'animate-spin' : ''}`} />
            <span>Resend OTP Verification Code</span>
          </button>
        </div>

        {/* Security Badge */}
        <div className="mt-4 flex items-center justify-center gap-1.5 text-[10px] text-emerald-800 font-semibold">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
          <span>Renta Two-Factor Identity Verification Protocol</span>
        </div>
      </div>
    </div>
  );
}
