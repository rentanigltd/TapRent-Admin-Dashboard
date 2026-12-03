'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, ShieldCheck, ShieldOff } from 'lucide-react';

export default function AdminSignupRestrictedPage() {
  return (
    <div className="min-h-screen bg-brand-deep flex items-center justify-center p-4 sm:p-6 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(26,92,58,0.45)_0%,_rgba(7,41,24,0)_65%)] pointer-events-none" />

      <div className="w-full max-w-md bg-card rounded-2xl shadow-2xl p-6 sm:p-8 relative z-10 border border-hairline text-center">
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

        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-accent-pale border border-accent/25 text-accent-dark text-xs font-medium mb-4">
          <ShieldOff className="w-3.5 h-3.5" />
          <span>Invitation &amp; Admin Provisioning Only</span>
        </div>

        <h1 className="text-xl font-bold text-ink tracking-tight">
          Public Registration Disabled
        </h1>
        <p className="text-xs sm:text-sm text-slate mt-2.5 leading-relaxed">
          TapRent staff accounts (Admin, Accountant, and Legal Practitioner) cannot self-register.
          An existing Super Admin must onboard or assign your account first. Once provisioned, you
          can sign in directly with your assigned credentials.
        </p>

        <Link
          href="/login"
          className="tr-btn-primary mt-6 w-full h-11 inline-flex items-center justify-center gap-2 text-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Staff Sign In</span>
        </Link>

        <div className="mt-6 flex items-center justify-center gap-1.5 text-[11px] text-brand font-medium">
          <ShieldCheck className="w-3.5 h-3.5 text-brand" />
          <span>TapRent Internal Identity Control</span>
        </div>
      </div>
    </div>
  );
}
