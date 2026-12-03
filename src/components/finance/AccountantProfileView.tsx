"use client";

import React, { useState } from "react";
import { AlertCircle, BadgeCheck, Loader2, Save, UserCircle2 } from "lucide-react";
import { useFinanceProfile, useUpdateFinanceProfile } from "@/hooks/useFinanceApi";
import type { AccountantProfile } from "@/types/finance";

interface AccountantProfileViewProps {
  onSuccessToast: (message: string) => void;
  onErrorToast: (message: string) => void;
}

export function AccountantProfileView({
  onSuccessToast,
  onErrorToast,
}: AccountantProfileViewProps) {
  const profileQuery = useFinanceProfile(true);
  const updateMutation = useUpdateFinanceProfile();

  const data = profileQuery.data?.data;
  const [prevData, setPrevData] = useState<AccountantProfile | undefined>(undefined);
  const [fullName, setFullName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [staffId, setStaffId] = useState("");
  const [title, setTitle] = useState("");
  const [department, setDepartment] = useState("");
  const [certification, setCertification] = useState("");
  const [certNumber, setCertNumber] = useState("");
  const [officeLocation, setOfficeLocation] = useState("");

  if (data && data !== prevData) {
    setPrevData(data);
    setFullName(data.full_name || "");
    setPhoneNumber(data.phone_number || "");
    setStaffId(data.staff_id || "");
    setTitle(data.title || "");
    setDepartment(data.department || "");
    setCertification(data.professional_certification || "");
    setCertNumber(data.certification_number || "");
    setOfficeLocation(data.office_location || "");
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateMutation.mutateAsync({
        full_name: fullName.trim() || undefined,
        phone_number: phoneNumber.trim() || undefined,
        staff_id: staffId.trim() || undefined,
        title: title.trim() || undefined,
        department: department.trim() || undefined,
        professional_certification: certification.trim() || undefined,
        certification_number: certNumber.trim() || undefined,
        office_location: officeLocation.trim() || undefined,
      });
      onSuccessToast("Accountant profile updated successfully.");
    } catch (err: unknown) {
      onErrorToast(err instanceof Error ? err.message : "Failed to update accountant profile.");
    }
  };

  if (profileQuery.isLoading) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-10 flex items-center justify-center gap-2 text-xs text-slate-500">
        <Loader2 className="w-4 h-4 animate-spin text-[#1A5C3A]" />
        <span>Loading accountant profile...</span>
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
            : "Unable to load accountant profile."}
        </span>
      </div>
    );
  }

  return (
    <div className="max-w-2xl bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
      <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#0F3D26]/10 flex items-center justify-center">
            <UserCircle2 className="w-5 h-5 text-[#0F3D26]" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">Accountant Profile &amp; Credentials</h3>
            <p className="text-xs text-slate-500">{data?.email}</p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold">
          <BadgeCheck className="w-3.5 h-3.5" /> VERIFIED STAFF
        </span>
      </div>

      <form onSubmit={handleSave} className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
        <div>
          <label className="block font-semibold text-slate-700 mb-1">Full Name</label>
          <input
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 focus:outline-none focus:border-[#1A5C3A]"
          />
        </div>
        <div>
          <label className="block font-semibold text-slate-700 mb-1">Phone Number</label>
          <input
            type="tel"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 focus:outline-none focus:border-[#1A5C3A]"
          />
        </div>
        <div>
          <label className="block font-semibold text-slate-700 mb-1">Staff ID</label>
          <input
            type="text"
            value={staffId}
            onChange={(e) => setStaffId(e.target.value)}
            placeholder="e.g. ACC-001"
            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 focus:outline-none focus:border-[#1A5C3A]"
          />
        </div>
        <div>
          <label className="block font-semibold text-slate-700 mb-1">Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Senior Accountant"
            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 focus:outline-none focus:border-[#1A5C3A]"
          />
        </div>
        <div>
          <label className="block font-semibold text-slate-700 mb-1">Department</label>
          <input
            type="text"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            placeholder="Finance & Accounting"
            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 focus:outline-none focus:border-[#1A5C3A]"
          />
        </div>
        <div>
          <label className="block font-semibold text-slate-700 mb-1">Office Location</label>
          <input
            type="text"
            value={officeLocation}
            onChange={(e) => setOfficeLocation(e.target.value)}
            placeholder="Lagos, Nigeria"
            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 focus:outline-none focus:border-[#1A5C3A]"
          />
        </div>
        <div>
          <label className="block font-semibold text-slate-700 mb-1">
            Professional Certification
          </label>
          <input
            type="text"
            value={certification}
            onChange={(e) => setCertification(e.target.value)}
            placeholder="e.g. ICAN, ACCA"
            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 focus:outline-none focus:border-[#1A5C3A]"
          />
        </div>
        <div>
          <label className="block font-semibold text-slate-700 mb-1">Certification Number</label>
          <input
            type="text"
            value={certNumber}
            onChange={(e) => setCertNumber(e.target.value)}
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
            <span>Save Profile</span>
          </button>
        </div>
      </form>
    </div>
  );
}

