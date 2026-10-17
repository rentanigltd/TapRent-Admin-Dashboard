"use client";

import React, { useEffect, useState } from "react";
import { Search, X, Filter } from "lucide-react";
import { AccountRole, AccountStatus, KycVerificationStatus } from "@/types/admin";

interface UserFiltersBarProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  roleFilter: AccountRole | "";
  setRoleFilter: (role: AccountRole | "") => void;
  statusFilter: AccountStatus | "";
  setStatusFilter: (status: AccountStatus | "") => void;
  verificationFilter?: KycVerificationStatus | "";
  setVerificationFilter?: (status: KycVerificationStatus | "") => void;
  onReset: () => void;
}

export function UserFiltersBar({
  searchQuery,
  setSearchQuery,
  roleFilter,
  setRoleFilter,
  statusFilter,
  setStatusFilter,
  verificationFilter,
  setVerificationFilter,
  onReset,
}: UserFiltersBarProps) {
  const [localSearch, setLocalSearch] = useState(searchQuery);
  const [prevSearch, setPrevSearch] = useState(searchQuery);

  if (searchQuery !== prevSearch) {
    setPrevSearch(searchQuery);
    setLocalSearch(searchQuery);
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchQuery(localSearch);
    }, 350);
    return () => clearTimeout(timer);
  }, [localSearch, setSearchQuery]);

  const hasActiveFilters = Boolean(
    localSearch || roleFilter || statusFilter || verificationFilter
  );

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-white border border-slate-200 rounded-xl shadow-2xs">
      <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[300px]">
        {/* Search Input */}
        <div className="relative flex-1 min-w-[220px] max-w-md">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by name, email, or phone..."
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            className="w-full bg-slate-50 text-slate-800 text-xs rounded-lg pl-8 pr-3 py-2 border border-slate-200 focus:outline-none focus:border-emerald-600 transition-colors"
          />
          {localSearch && (
            <button
              onClick={() => {
                setLocalSearch("");
                setSearchQuery("");
              }}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Role Filter Dropdown */}
        <div className="flex items-center gap-1.5">
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value as AccountRole | "")}
            aria-label="Filter by Role"
            className="bg-slate-50 border border-slate-200 text-slate-700 text-xs rounded-lg px-2.5 py-2 font-medium focus:outline-none focus:border-emerald-600 cursor-pointer"
          >
            <option value="">All Roles</option>
            <option value="tenant">Tenant</option>
            <option value="landlord">Landlord</option>
            <option value="agent">Agent</option>
            <option value="service_provider">Service Provider</option>
            <option value="admin">Admin</option>
          </select>
        </div>

        {/* Status Filter Dropdown */}
        <div className="flex items-center gap-1.5">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as AccountStatus | "")}
            aria-label="Filter by Status"
            className="bg-slate-50 border border-slate-200 text-slate-700 text-xs rounded-lg px-2.5 py-2 font-medium focus:outline-none focus:border-emerald-600 cursor-pointer"
          >
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
            <option value="pending">Pending</option>
            <option value="deactivated">Deactivated</option>
            <option value="flagged">Flagged</option>
            <option value="banned">Banned</option>
          </select>
        </div>

        {/* Optional Verification Status Filter */}
        {setVerificationFilter && (
          <div className="flex items-center gap-1.5">
            <select
              value={verificationFilter || ""}
              onChange={(e) =>
                setVerificationFilter(e.target.value as KycVerificationStatus | "")
              }
              aria-label="Filter by Verification Status"
              className="bg-slate-50 border border-slate-200 text-slate-700 text-xs rounded-lg px-2.5 py-2 font-medium focus:outline-none focus:border-emerald-600 cursor-pointer"
            >
              <option value="">All Verification</option>
              <option value="verified">Verified</option>
              <option value="unverified">Unverified / Pending</option>
            </select>
          </div>
        )}
      </div>

      {/* Reset Filter Button */}
      {hasActiveFilters && (
        <button
          onClick={() => {
            setLocalSearch("");
            onReset();
          }}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg border border-red-200 transition-colors cursor-pointer font-medium"
        >
          <Filter className="w-3 h-3" /> Clear Filters
        </button>
      )}
    </div>
  );
}
