"use client";

import React, { useState } from "react";
import { X, CheckCircle2, XCircle, ZoomIn, ZoomOut, RotateCcw, ShieldCheck, Loader2 } from "lucide-react";
import { AdminUser, VerifyUserPayload } from "@/types/admin";
import { useAdminUser } from "@/hooks/useAdminApi";

interface KycReviewModalProps {
  user: AdminUser | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirmVerification: (userId: string, payload: VerifyUserPayload) => Promise<void>;
}

export function KycReviewModal({
  user: initialUser,
  isOpen,
  onClose,
  onConfirmVerification,
}: KycReviewModalProps) {
  const [action, setAction] = useState<"approve" | "reject">("approve");
  const [rejectionPreset, setRejectionPreset] = useState("Unreadable or blurry document image");
  const [customReason, setCustomReason] = useState("");
  const [zoomLevel, setZoomLevel] = useState(1);
  const [selfieZoomLevel, setSelfieZoomLevel] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [imageError, setImageError] = useState(false);
  const [selfieError, setSelfieError] = useState(false);

  const modalKey = isOpen && initialUser ? initialUser.id : "";
  const [prevModalKey, setPrevModalKey] = useState("");
  if (modalKey !== prevModalKey) {
    setPrevModalKey(modalKey);
    if (isOpen && initialUser) {
      setAction("approve");
      setCustomReason("");
      setZoomLevel(1);
      setSelfieZoomLevel(1);
      setErrorMsg("");
      setImageError(false);
      setSelfieError(false);
    }
  }

  const { data: detailRes, isLoading: isLoadingDetail } = useAdminUser(
    isOpen && initialUser ? initialUser.id : ""
  );

  if (!isOpen || !initialUser) return null;

  const user: AdminUser = detailRes?.data
    ? {
        ...initialUser,
        ...detailRes.data,
        kyc: detailRes.data.kyc ?? initialUser.kyc,
      }
    : initialUser;

  const rejectionPresets = [
    "Unreadable or blurry document image",
    "Expired identity document",
    "Name does not match registration profile",
    "Suspected altered or fraudulent document",
    "Unsupported or invalid ID type",
    "Custom reason",
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setIsSubmitting(true);

    try {
      const finalRejectionReason =
        rejectionPreset === "Custom reason"
          ? customReason.trim()
          : customReason.trim()
          ? `${rejectionPreset}: ${customReason.trim()}`
          : rejectionPreset;

      if (action === "reject" && !finalRejectionReason) {
        setErrorMsg("Please specify a reason for rejecting this verification application.");
        setIsSubmitting(false);
        return;
      }

      await onConfirmVerification(user.id, {
        action,
        rejection_reason: action === "reject" ? finalRejectionReason : undefined,
      });

      onClose();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      setErrorMsg(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-deep/55 backdrop-blur-xs backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-card rounded-2xl shadow-2xl w-full max-w-3xl overflow-hidden border border-hairline flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-hairline bg-canvas/70">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 text-brand-dark flex items-center justify-center font-bold">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-ink leading-tight">
                Review KYC Identity Application
              </h3>
              <p className="text-[11px] text-ash">
                Applicant: <strong className="text-charcoal">{user.full_name}</strong> ({user.email} • {user.phone_number})
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={isSubmitting}
            className="text-silver hover:text-charcoal p-1.5 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body: Two Columns */}
        <div className="p-6 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
          {/* Left Column: Document Image Viewer */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-bold text-charcoal uppercase tracking-wider text-[11px]">
                Uploaded Identity Document
              </span>
              <div className="flex items-center gap-1 bg-subtle p-1 rounded-lg border border-hairline">
                <button
                  type="button"
                  onClick={() => setZoomLevel((z) => Math.max(1, z - 0.25))}
                  className="p-1 text-slate hover:text-ink cursor-pointer"
                  title="Zoom Out"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <span className="text-[10px] font-mono font-bold px-1">{Math.round(zoomLevel * 100)}%</span>
                <button
                  type="button"
                  onClick={() => setZoomLevel((z) => Math.min(2.5, z + 0.25))}
                  className="p-1 text-slate hover:text-ink cursor-pointer"
                  title="Zoom In"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setZoomLevel(1)}
                  className="p-1 text-slate hover:text-ink cursor-pointer"
                  title="Reset Zoom"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="h-56 rounded-xl border border-hairline bg-subtle overflow-hidden flex items-center justify-center relative shadow-inner">
              {isLoadingDetail && !user.kyc ? (
                <div className="flex items-center gap-2 text-ash text-xs font-medium">
                  <Loader2 className="w-4 h-4 animate-spin text-brand" />
                  <span>Loading KYC document...</span>
                </div>
              ) : user.kyc?.id_image_url && !imageError ? (
                <div className="overflow-auto w-full h-full flex items-center justify-center p-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={user.kyc.id_image_url}
                    alt="KYC ID Document"
                    onError={() => setImageError(true)}
                    style={{ transform: `scale(${zoomLevel})`, transition: "transform 0.15s ease-out" }}
                    className="max-h-full max-w-full object-contain rounded-md select-none"
                  />
                </div>
              ) : imageError ? (
                <div className="text-center p-6 text-amber-700 bg-amber-50/50 m-4 rounded-xl border border-amber-200 font-medium space-y-1">
                  <p className="font-bold text-xs">Document Image Failed to Load</p>
                  <p className="text-[11px] text-amber-600">The remote document URL may be broken, expired, or require authenticated storage access.</p>
                </div>
              ) : (
                <div className="text-center p-6 text-silver font-medium">
                  <p>No document image attached to this verification application.</p>
                </div>
              )}
            </div>

            {/* Selfie Comparison Viewer */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-charcoal uppercase tracking-wider text-[11px]">
                  Submitted Selfie Photo (Compare with ID)
                </span>
                <div className="flex items-center gap-1 bg-subtle p-1 rounded-lg border border-hairline">
                  <button
                    type="button"
                    onClick={() => setSelfieZoomLevel((z) => Math.max(1, z - 0.25))}
                    className="p-1 text-slate hover:text-ink cursor-pointer"
                    title="Zoom Out Selfie"
                  >
                    <ZoomOut className="w-3.5 h-3.5" />
                  </button>
                  <span className="text-[10px] font-mono font-bold px-1">
                    {Math.round(selfieZoomLevel * 100)}%
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelfieZoomLevel((z) => Math.min(2.5, z + 0.25))}
                    className="p-1 text-slate hover:text-ink cursor-pointer"
                    title="Zoom In Selfie"
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelfieZoomLevel(1)}
                    className="p-1 text-slate hover:text-ink cursor-pointer"
                    title="Reset Selfie Zoom"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <div className="h-44 rounded-xl border border-hairline bg-subtle overflow-hidden flex items-center justify-center relative shadow-inner">
                {isLoadingDetail && !user.kyc ? (
                  <div className="flex items-center gap-2 text-ash text-xs font-medium">
                    <Loader2 className="w-4 h-4 animate-spin text-brand" />
                    <span>Loading selfie...</span>
                  </div>
                ) : user.kyc?.avatar_url && !selfieError ? (
                  <div className="overflow-auto w-full h-full flex items-center justify-center p-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={user.kyc.avatar_url}
                      alt="Applicant Selfie"
                      onError={() => setSelfieError(true)}
                      style={{
                        transform: `scale(${selfieZoomLevel})`,
                        transition: "transform 0.15s ease-out",
                      }}
                      className="max-h-full max-w-full object-contain rounded-md select-none"
                    />
                  </div>
                ) : (
                  <div className="text-center p-4 text-silver font-medium">
                    <p>No selfie image submitted by this applicant.</p>
                  </div>
                )}
              </div>
            </div>

            <div className="p-3 bg-canvas border border-hairline rounded-xl space-y-1.5 text-[11px]">
              <div className="flex justify-between">
                <span className="text-ash">Document Type:</span>
                <span className="font-bold text-ink uppercase">{user.kyc?.id_type || "N/A"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ash">ID Number:</span>
                <span className="font-mono font-bold text-ink">{user.kyc?.id_number || "N/A"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ash">State / LGA:</span>
                <span className="font-medium text-ink">{user.kyc?.state || "N/A"} {user.kyc?.lga ? `(${user.kyc.lga})` : ""}</span>
              </div>
            </div>
          </div>

          {/* Right Column: Decision & Reasons Form */}
          <form onSubmit={handleSubmit} className="space-y-4 flex flex-col justify-between">
            <div className="space-y-4">
              {errorMsg && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-xs font-medium">
                  {errorMsg}
                </div>
              )}

              <div>
                <label className="block font-bold text-charcoal mb-2 uppercase tracking-wider text-[11px]">
                  Verification Decision <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setAction("approve")}
                    className={`flex items-center justify-center gap-2 p-3 rounded-xl border font-bold text-xs transition-all cursor-pointer ${
                      action === "approve"
                        ? "bg-brand-pale border-emerald-500 text-brand-dark ring-2 ring-emerald-500/20 shadow-xs"
                        : "border-hairline text-slate hover:bg-subtle"
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    Approve ID
                  </button>

                  <button
                    type="button"
                    onClick={() => setAction("reject")}
                    className={`flex items-center justify-center gap-2 p-3 rounded-xl border font-bold text-xs transition-all cursor-pointer ${
                      action === "reject"
                        ? "bg-red-50 border-red-500 text-red-800 ring-2 ring-red-500/20 shadow-xs"
                        : "border-hairline text-slate hover:bg-subtle"
                    }`}
                  >
                    <XCircle className="w-4 h-4 text-red-600" />
                    Reject Application
                  </button>
                </div>
              </div>

              {action === "approve" && (
                <div className="p-4 bg-brand-pale/60 border border-brand/25 rounded-xl space-y-2 text-emerald-950">
                  <p className="font-bold text-xs flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Confirm Approval
                  </p>
                  <p className="text-[11px] leading-relaxed text-brand-dark">
                    Approving marks the user as <strong>Verified</strong> on the TapRent platform. This unlocks listings, rental bookings, and escrow transactions.
                  </p>
                </div>
              )}

              {action === "reject" && (
                <div className="space-y-3 p-4 bg-red-50/50 border border-red-200 rounded-xl">
                  <div>
                    <label className="block font-bold text-charcoal mb-1 text-[11px]">
                      Rejection Preset Reason <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={rejectionPreset}
                      onChange={(e) => setRejectionPreset(e.target.value)}
                      className="w-full bg-card border border-input-border rounded-lg p-2 text-xs font-medium focus:outline-none focus:border-red-500 cursor-pointer"
                    >
                      {rejectionPresets.map((preset) => (
                        <option key={preset} value={preset}>
                          {preset}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-charcoal mb-1 text-[11px]">
                      Additional Reason Details / Feedback
                    </label>
                    <textarea
                      rows={3}
                      placeholder="Explain to the applicant what needs to be corrected..."
                      value={customReason}
                      onChange={(e) => setCustomReason(e.target.value)}
                      className="w-full bg-card border border-input-border rounded-lg p-2 text-xs focus:outline-none focus:border-red-500"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Decision Submit Button */}
            <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-hairline">
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                className="px-4 py-2 rounded-lg border border-hairline text-slate hover:bg-subtle font-medium transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className={`px-5 py-2 rounded-lg font-bold text-white transition-all shadow-xs cursor-pointer disabled:opacity-50 ${
                  action === "approve"
                    ? "bg-brand hover:bg-brand-dark"
                    : "bg-red-600 hover:bg-red-700"
                }`}
              >
                {isSubmitting
                  ? "Submitting..."
                  : action === "approve"
                  ? "Confirm KYC Approval"
                  : "Submit Rejection"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
