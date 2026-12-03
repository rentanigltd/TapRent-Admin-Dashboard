'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, Building2, ShieldCheck, ShieldOff } from 'lucide-react';

export default function AdminSignupRestrictedPage() {
  return (
    <div className="min-h-screen bg-[#0F3D26] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-radial from-emerald-900/30 via-transparent to-black/60 pointer-events-none" />

      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-8 relative z-10 border border-emerald-500/20 text-center">
        <div className="w-14 h-14 rounded-2xl bg-[#0F3D26] text-white flex items-center justify-center mx-auto mb-4 border border-emerald-400/30 shadow-lg">
          <Building2 className="w-8 h-8 text-emerald-400" />
        </div>

        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-semibold mb-4">
          <ShieldOff className="w-3.5 h-3.5" />
          <span>Invitation &amp; Admin Provisioning Only</span>
        </div>

        <h1 className="text-xl font-bold text-slate-900 tracking-tight">
          Public Registration Disabled
        </h1>
        <p className="text-xs text-slate-600 mt-2 leading-relaxed">
          TAPRENT staff accounts (Admin, Accountant, and Legal Practitioner) cannot self-register.
          An existing Super Admin must onboard or assign your account first. Once provisioned, you
          can sign in directly with your assigned credentials.
        </p>

        <Link
          href="/login"
          className="mt-6 w-full py-3 bg-[#0F3D26] hover:bg-[#1A5C3A] text-white font-bold rounded-lg shadow-md transition-all inline-flex items-center justify-center gap-2 text-xs"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Staff Sign In</span>
        </Link>

        <div className="mt-6 flex items-center justify-center gap-1.5 text-[10px] text-emerald-800 font-semibold">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
          <span>TAPRENT Internal Identity Control</span>
        </div>
      </div>
    </div>
  );
}
