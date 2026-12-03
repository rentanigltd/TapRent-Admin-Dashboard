"use client";

import React, { useState } from "react";
import { AlertCircle, BadgeCheck, Loader2, Save, Scale } from "lucide-react";
import { useLegalProfile, useUpdateLegalProfile } from "@/hooks/useLegalApi";
import type { LegalPractitionerProfile } from "@/types/legal";

interface LegalProfileViewProps {
  onSuccessToast: (message: string) => void;
  onErrorToast: (message: string) => void;
}

export function LegalProfileView({ onSuccessToast, onErrorToast }: LegalProfileViewProps) {
  const profileQuery = useLegalProfile(true);
  const updateMutation = useUpdateLegalProfile();

  const data = profileQuery.data?.data;
  const [prevData, setPrevData] = useState<LegalPractitionerProfile | undefined>(undefined);
  const [fullName, setFullName] = useState("");
  const [barNumber, setBarNumber] = useState("");
  const [lawFirm, setLawFirm] = useState("");
  const [jurisdictionState, setJurisdictionState] = useState("");
  const [officeAddress, setOfficeAddress] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [signatureUrl, setSignatureUrl] = useState("");
  const [stampSealUrl, setStampSealUrl] = useState("");

  if (data && data !== prevData) {
    setPrevData(data);
    setFullName(data.full_name || "");
    setBarNumber(data.bar_number || "");
    setLawFirm(data.law_firm || "");
    setJurisdictionState(data.jurisdiction_state || "");
    setOfficeAddress(data.office_address || "");
    setPhoneNumber(data.phone_number || "");
    setSignatureUrl(data.signature_url || "");
    setStampSealUrl(data.stamp_seal_url || "");
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !barNumber.trim() || !lawFirm.trim()) {
      onErrorToast("Full Name, NBA Bar Number, and Law Firm are required.");
      return;
    }

    try {
      await updateMutation.mutateAsync({
        full_name: fullName.trim(),
        bar_number: barNumber.trim(),
        law_firm: lawFirm.trim(),
        office_address: officeAddress.trim(),
        jurisdiction_state: jurisdictionState.trim(),
        phone_number: phoneNumber.trim(),
        signature_url: signatureUrl.trim() || undefined,
        stamp_seal_url: stampSealUrl.trim() || undefined,
      });
      onSuccessToast("Legal practitioner credentials updated successfully.");
    } catch (err: unknown) {
      onErrorToast(
        err instanceof Error ? err.message : "Failed to update legal practitioner profile."
      );
    }
  };

  if (profileQuery.isLoading) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-10 flex items-center justify-center gap-2 text-xs text-slate-500">
        <Loader2 className="w-4 h-4 animate-spin text-[#1A5C3A]" />
        <span>Loading legal practitioner credentials...</span>
      </div>
    );
  }

  if (profileQuery.error) {
    return (
      <div className="bg-white rounded-2xl border border-red-200 p-6 text-xs text-red-700 flex items-center gap-2">
        <AlertCircle className="w-4 h-4 shrink-0" />
        <span>
          {profileQuery.error instanceof Error
            ? profileQuery.error.message
            : "Unable to load legal practitioner profile."}
        </span>
      </div>
    );
  }

  return (
    <div className="max-w-2xl bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
      <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#0F3D26]/10 flex items-center justify-center">
            <Scale className="w-5 h-5 text-[#0F3D26]" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Legal Practitioner Credentials &amp; Stamp Assets
            </h3>
            <p className="text-xs text-slate-500">
              Embedded automatically onto approved legal notices and tenancy documents
            </p>
          </div>
        </div>
        {data?.is_verified && (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold">
            <BadgeCheck className="w-3.5 h-3.5" /> VERIFIED COUNSEL
          </span>
        )}
      </div>

      <form onSubmit={handleSave} className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
        <div>
          <label className="block font-semibold text-slate-700 mb-1">Full Name *</label>
          <input
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="e.g. Barrister Adewale Bello SAN"
            required
            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 focus:outline-none focus:border-[#1A5C3A]"
          />
        </div>
        <div>
          <label className="block font-semibold text-slate-700 mb-1">NBA Bar Number *</label>
          <input
            type="text"
            value={barNumber}
            onChange={(e) => setBarNumber(e.target.value)}
            placeholder="e.g. SCN/048192"
            required
            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 focus:outline-none focus:border-[#1A5C3A]"
          />
        </div>
        <div>
          <label className="block font-semibold text-slate-700 mb-1">Law Firm *</label>
          <input
            type="text"
            value={lawFirm}
            onChange={(e) => setLawFirm(e.target.value)}
            placeholder="e.g. Adewale Bello & Co."
            required
            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 focus:outline-none focus:border-[#1A5C3A]"
          />
        </div>
        <div>
          <label className="block font-semibold text-slate-700 mb-1">Jurisdiction State</label>
          <input
            type="text"
            value={jurisdictionState}
            onChange={(e) => setJurisdictionState(e.target.value)}
            placeholder="e.g. Lagos State"
            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 focus:outline-none focus:border-[#1A5C3A]"
          />
        </div>
        <div>
          <label className="block font-semibold text-slate-700 mb-1">Phone Number</label>
          <input
            type="tel"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
            placeholder="+2348031112233"
            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 focus:outline-none focus:border-[#1A5C3A]"
          />
        </div>
        <div>
          <label className="block font-semibold text-slate-700 mb-1">Office Address</label>
          <input
            type="text"
            value={officeAddress}
            onChange={(e) => setOfficeAddress(e.target.value)}
            placeholder="Plot 14, Victoria Island, Lagos"
            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 focus:outline-none focus:border-[#1A5C3A]"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block font-semibold text-slate-700 mb-1">
            Digital Signature Image URL
          </label>
          <input
            type="url"
            value={signatureUrl}
            onChange={(e) => setSignatureUrl(e.target.value)}
            placeholder="https://res.cloudinary.com/..."
            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 focus:outline-none focus:border-[#1A5C3A]"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block font-semibold text-slate-700 mb-1">
            NBA Stamp Seal Image URL
          </label>
          <input
            type="url"
            value={stampSealUrl}
            onChange={(e) => setStampSealUrl(e.target.value)}
            placeholder="https://res.cloudinary.com/..."
            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 focus:outline-none focus:border-[#1A5C3A]"
          />
        </div>

        <div className="sm:col-span-2 flex justify-end pt-2">
          <button
            type="submit"
            disabled={updateMutation.isPending}
            className="px-5 py-2.5 bg-[#0F3D26] hover:bg-[#1A5C3A] text-white font-bold rounded-lg flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {updateMutation.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            <span>Save Legal Credentials</span>
          </button>
        </div>
      </form>
    </div>
  );
}
