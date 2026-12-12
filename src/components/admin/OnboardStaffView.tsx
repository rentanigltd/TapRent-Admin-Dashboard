"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Mail,
  Phone,
  ShieldCheck,
  User,
  UserPlus,
  Lock,
  FileText,
} from "lucide-react";
import { useOnboardStaff } from "@/hooks/useAdminApi";
import { OnboardedStaffData, StaffProvisionRole } from "@/types/admin";

interface OnboardStaffViewProps {
  onSuccessToast: (message: string) => void;
  onErrorToast: (message: string) => void;
}

const ROLE_OPTIONS: { value: StaffProvisionRole; label: string; description: string }[] = [
  {
    value: "admin",
    label: "Super Admin",
    description: "Full access to TAPRENT Admin Control Center and staff provisioning.",
  },
  {
    value: "accountant",
    label: "Accountant (Finance)",
    description: "Scoped to Finance & Accounting workspace, wallets, ledger, and reconciliation.",
  },
  {
    value: "legal_practitioner",
    label: "Legal Practitioner",
    description: "Scoped to Legal Review Suite for document vetting, stamping, and disapproval.",
  },
  {
    value: "customer_support",
    label: "Customer Support",
    description: "Limited access scoped strictly to the Customer Support Desk and account password.",
  },
];

export function OnboardStaffView({ onSuccessToast, onErrorToast }: OnboardStaffViewProps) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [role, setRole] = useState<StaffProvisionRole>("accountant");
  const [password, setPassword] = useState("");
  const [reason, setReason] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [provisionedStaff, setProvisionedStaff] = useState<OnboardedStaffData | null>(null);

  const onboardMutation = useOnboardStaff();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setProvisionedStaff(null);

    if (!fullName.trim() || !email.trim() || !phoneNumber.trim() || !password) {
      setFormError("Please complete all required staff details.");
      return;
    }

    if (password.length < 8) {
      setFormError("Temporary password must be at least 8 characters long.");
      return;
    }

    try {
      const res = await onboardMutation.mutateAsync({
        full_name: fullName.trim(),
        email: email.trim().toLowerCase(),
        phone_number: phoneNumber.trim(),
        role,
        password,
        reason: reason.trim() || undefined,
      });

      if (res.data) {
        setProvisionedStaff(res.data);
      }
      onSuccessToast(res.message || "Internal staff account provisioned successfully.");
      setFullName("");
      setEmail("");
      setPhoneNumber("");
      setPassword("");
      setReason("");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to provision staff account.";
      setFormError(message);
      onErrorToast(message);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Main Onboarding Form */}
      <div className="lg:col-span-2 bg-card rounded-2xl border border-hairline shadow-xs overflow-hidden">
        <div className="px-6 py-5 border-b border-hairline flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand-dark/10 flex items-center justify-center">
            <UserPlus className="w-5 h-5 text-brand-dark" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-ink">Provision Internal Staff Account</h3>
            <p className="text-xs text-ash">
              Only Super Admins can onboard new Admin, Finance, or Legal staff. Provisioned accounts
              are immediately active and verified to sign in.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5 text-xs">
          {formError && (
            <div role="alert" className="p-3.5 bg-red-50 border border-red-200 rounded-xl text-red-700 font-medium">
              {formError}
            </div>
          )}

          {provisionedStaff && (
            <div className="p-4 bg-brand-pale border border-brand/25 rounded-xl flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-brand shrink-0 mt-0.5" />
              <div className="space-y-1 text-emerald-950">
                <p className="font-bold">Staff Account Provisioned</p>
                <p className="text-brand-dark">
                  <span className="font-semibold">{provisionedStaff.full_name}</span> (
                  {provisionedStaff.email}) has been onboarded as{" "}
                  <span className="uppercase font-bold">
                    {provisionedStaff.role.replace("_", " ")}
                  </span>{" "}
                  and can now sign in to the TAPRENT Staff Portal.
                </p>
              </div>
            </div>
          )}

          {/* Role Selection Cards */}
          <div>
            <label className="block font-semibold text-charcoal mb-2">Assigned Staff Role *</label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {ROLE_OPTIONS.map((opt) => {
                const selected = role === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setRole(opt.value)}
                    className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                      selected
                        ? "border-[#1A5C3A] bg-brand-pale/70 ring-1 ring-[#1A5C3A]"
                        : "border-hairline bg-canvas/50 hover:border-input-border"
                    }`}
                  >
                    <p className={`font-bold text-xs ${selected ? "text-brand-dark" : "text-charcoal"}`}>
                      {opt.label}
                    </p>
                    <p className="text-[11px] text-ash mt-1 leading-relaxed">
                      {opt.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-charcoal mb-1.5">Full Name *</label>
              <div className="relative">
                <User className="w-4 h-4 text-silver absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Chiamaka Okafor"
                  required
                  disabled={onboardMutation.isPending}
                  className="w-full bg-canvas border border-hairline text-ink rounded-lg pl-9 pr-3 py-2.5 focus:outline-none focus:border-[#1A5C3A]"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-charcoal mb-1.5">Work Email *</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-silver absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="staff@taprent.ng"
                  required
                  disabled={onboardMutation.isPending}
                  className="w-full bg-canvas border border-hairline text-ink rounded-lg pl-9 pr-3 py-2.5 focus:outline-none focus:border-[#1A5C3A]"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-charcoal mb-1.5">Phone Number *</label>
              <div className="relative">
                <Phone className="w-4 h-4 text-silver absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="08031234567"
                  required
                  disabled={onboardMutation.isPending}
                  className="w-full bg-canvas border border-hairline text-ink rounded-lg pl-9 pr-3 py-2.5 focus:outline-none focus:border-[#1A5C3A]"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-charcoal mb-1.5">
                Temporary Password *
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-silver absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  required
                  minLength={8}
                  disabled={onboardMutation.isPending}
                  className="w-full bg-canvas border border-hairline text-ink rounded-lg pl-9 pr-10 py-2.5 focus:outline-none focus:border-[#1A5C3A]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-silver hover:text-charcoal cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>

          <div>
            <label className="block font-semibold text-charcoal mb-1.5">
              Onboarding Note / Reason (Audit Log)
            </label>
            <div className="relative">
              <FileText className="w-4 h-4 text-silver absolute left-3 top-3" />
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                rows={2}
                placeholder="e.g. Hired as Head of Accounting"
                disabled={onboardMutation.isPending}
                className="w-full bg-canvas border border-hairline text-ink rounded-lg pl-9 pr-3 py-2.5 focus:outline-none focus:border-[#1A5C3A] resize-none"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={onboardMutation.isPending}
              className="px-5 py-2.5 bg-brand hover:bg-brand-dark text-white font-bold rounded-lg shadow-xs transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {onboardMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Provisioning Staff Account...</span>
                </>
              ) : (
                <>
                  <UserPlus className="w-4 h-4" />
                  <span>Onboard Staff Member</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Security & Access Guidelines Card */}
      <div className="bg-card rounded-2xl border border-hairline shadow-xs p-6 space-y-4 h-fit">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-brand-pale flex items-center justify-center">
            <ShieldCheck className="w-5 h-5 text-brand" />
          </div>
          <h4 className="text-sm font-bold text-ink">Provisioning Policy</h4>
        </div>
        <ul className="space-y-3 text-xs text-slate leading-relaxed">
          <li className="flex gap-2">
            <span className="font-bold text-brand">1.</span>
            <span>
              Public signup is permanently disabled. Only an authenticated Super Admin can create or
              assign privileged portal roles.
            </span>
          </li>
          <li className="flex gap-2">
            <span className="font-bold text-brand">2.</span>
            <span>
              New staff accounts are pre-verified and can sign in immediately at{" "}
              <code className="px-1 py-0.5 bg-subtle rounded text-[11px]">/login</code>.
            </span>
          </li>
          <li className="flex gap-2">
            <span className="font-bold text-brand">3.</span>
            <span>
              Instruct newly onboarded staff to update their temporary password under{" "}
              <span className="font-semibold text-charcoal">Account Security</span> on first login.
            </span>
          </li>
          <li className="flex gap-2">
            <span className="font-bold text-brand">4.</span>
            <span>
              To promote an existing TAPRENT user instead, use{" "}
              <span className="font-semibold text-charcoal">User Management → Update Role</span>.
            </span>
          </li>
        </ul>
      </div>
    </div>
  );
}

