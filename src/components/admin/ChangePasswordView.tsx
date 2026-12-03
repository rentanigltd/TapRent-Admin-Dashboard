"use client";

import React, { useState } from "react";
import { AlertTriangle, CheckCircle2, Eye, EyeOff, KeyRound, Loader2, Lock } from "lucide-react";
import { useAuth } from "@/providers/AuthProvider";

interface ChangePasswordViewProps {
  onSuccessToast: (message: string) => void;
  onErrorToast: (message: string) => void;
}

export function ChangePasswordView({ onSuccessToast, onErrorToast }: ChangePasswordViewProps) {
  const { user, changePassword } = useAuth();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!currentPassword.trim()) {
      setErrorMsg("Please enter your current password.");
      return;
    }
    if (newPassword.length < 8) {
      setErrorMsg("New password must be at least 8 characters long.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg("New password and confirmation do not match.");
      return;
    }
    if (currentPassword === newPassword) {
      setErrorMsg("New password must be different from your current password.");
      return;
    }

    setIsSubmitting(true);
    try {
      const message = await changePassword({
        current_password: currentPassword,
        new_password: newPassword,
        confirm_password: confirmPassword,
      });
      setSuccessMsg(message);
      onSuccessToast(message);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to update password.";
      setErrorMsg(message);
      onErrorToast(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-xl bg-card rounded-2xl border border-hairline shadow-xs overflow-hidden">
      <div className="px-6 py-5 border-b border-hairline flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-brand-dark/10 flex items-center justify-center">
          <KeyRound className="w-5 h-5 text-brand-dark" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-ink">Change Account Password</h3>
          <p className="text-xs text-ash">
            Update your password for {user?.email}. Your active session will rotate automatically.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
        {user?.must_change_password && (
          <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-2.5 text-amber-900">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <p className="font-medium">
              Your account was provisioned with a temporary password. Please set a personal password
              now to secure your session.
            </p>
          </div>
        )}

        {errorMsg && (
          <div role="alert" className="p-3.5 bg-red-50 border border-red-200 rounded-xl text-red-700 font-medium">
            {errorMsg}
          </div>
        )}

        {successMsg && (
          <div className="p-3.5 bg-brand-pale border border-brand/25 rounded-xl flex items-center gap-2 text-brand-dark font-medium">
            <CheckCircle2 className="w-4 h-4 text-brand shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        <div>
          <label className="block font-semibold text-charcoal mb-1.5">Current Password</label>
          <div className="relative">
            <Lock className="w-4 h-4 text-silver absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type={showCurrent ? "text" : "password"}
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Enter current password"
              required
              disabled={isSubmitting}
              className="w-full bg-canvas border border-hairline text-ink rounded-lg pl-9 pr-10 py-2.5 focus:outline-none focus:border-[#1A5C3A]"
            />
            <button
              type="button"
              onClick={() => setShowCurrent((p) => !p)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-silver hover:text-charcoal cursor-pointer"
            >
              {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <div>
          <label className="block font-semibold text-charcoal mb-1.5">New Password</label>
          <div className="relative">
            <Lock className="w-4 h-4 text-silver absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type={showNew ? "text" : "password"}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Minimum 8 characters"
              required
              minLength={8}
              disabled={isSubmitting}
              className="w-full bg-canvas border border-hairline text-ink rounded-lg pl-9 pr-10 py-2.5 focus:outline-none focus:border-[#1A5C3A]"
            />
            <button
              type="button"
              onClick={() => setShowNew((p) => !p)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-silver hover:text-charcoal cursor-pointer"
            >
              {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <div>
          <label className="block font-semibold text-charcoal mb-1.5">Confirm New Password</label>
          <div className="relative">
            <Lock className="w-4 h-4 text-silver absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type={showConfirm ? "text" : "password"}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter new password"
              required
              minLength={8}
              disabled={isSubmitting}
              className="w-full bg-canvas border border-hairline text-ink rounded-lg pl-9 pr-10 py-2.5 focus:outline-none focus:border-[#1A5C3A]"
            />
            <button
              type="button"
              onClick={() => setShowConfirm((p) => !p)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-silver hover:text-charcoal cursor-pointer"
            >
              {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-5 py-2.5 bg-brand hover:bg-brand-dark text-white font-bold rounded-lg shadow-xs transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Updating Password...</span>
              </>
            ) : (
              <span>Update Password</span>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

