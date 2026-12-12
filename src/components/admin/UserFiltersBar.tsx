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
    <div className="tr-card flex flex-wrap items-center justify-between gap-3 p-4">
      <div className="flex flex-wrap items-center gap-3 flex-1 min-w-0">
        {/* Search Input */}
        <div className="relative flex-1 min-w-[200px] max-w-md">
          <Search className="w-4 h-4 text-ash absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Search by name, email, or phone..."
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            className="tr-input h-10 w-full text-xs sm:text-sm pl-10 pr-9"
          />
          {localSearch && (
            <button
              type="button"
              onClick={() => {
                setLocalSearch("");
                setSearchQuery("");
              }}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ash hover:text-ink p-1 rounded-md cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Role Filter Dropdown */}
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value as AccountRole | "")}
          aria-label="Filter by Role"
          className="tr-input h-10 text-xs sm:text-sm px-3 font-medium cursor-pointer"
        >
          <option value="">All Roles</option>
          <option value="tenant">Tenant</option>
          <option value="landlord">Landlord</option>
          <option value="agent">Agent</option>
          <option value="service_provider">Service Provider</option>
          <option value="customer_support">Customer Support</option>
          <option value="accountant">Accountant</option>
          <option value="legal_practitioner">Legal Practitioner</option>
          <option value="admin">Admin</option>
        </select>

        {/* Status Filter Dropdown */}
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as AccountStatus | "")}
          aria-label="Filter by Status"
          className="tr-input h-10 text-xs sm:text-sm px-3 font-medium cursor-pointer"
        >
          <option value="">All Statuses</option>
          <option value="active">Active</option>
          <option value="suspended">Suspended</option>
          <option value="pending">Pending</option>
          <option value="deactivated">Deactivated</option>
          <option value="flagged">Flagged</option>
          <option value="banned">Banned</option>
        </select>

        {/* Optional Verification Status Filter */}
        {setVerificationFilter && (
          <select
            value={verificationFilter || ""}
            onChange={(e) =>
              setVerificationFilter(e.target.value as KycVerificationStatus | "")
            }
            aria-label="Filter by Verification Status"
            className="tr-input h-10 text-xs sm:text-sm px-3 font-medium cursor-pointer"
          >
            <option value="">All Verification</option>
            <option value="verified">Verified</option>
            <option value="unverified">Unverified / Pending</option>
          </select>
        )}
      </div>

      {/* Reset Filter Button */}
      {hasActiveFilters && (
        <button
          type="button"
          onClick={() => {
            setLocalSearch("");
            onReset();
          }}
          className="inline-flex h-10 items-center gap-1.5 px-3.5 text-xs text-error hover:bg-error-bg rounded-xl border border-error/25 transition-colors cursor-pointer font-medium"
        >
          <Filter className="w-3.5 h-3.5" /> Clear Filters
        </button>
      )}
    </div>
  );
}
