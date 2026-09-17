'use client';

import React from 'react';
import { CheckCircle2, Activity, UserCheck, UserX } from 'lucide-react';
import { AccountRole, AccountStatus, AdminUser } from '@/types/admin';

interface UserManagementTableProps {
  usersList: AdminUser[];
  isLoadingUsers: boolean;
  roleFilter: AccountRole | '';
  setRoleFilter: (role: AccountRole | '') => void;
  onRoleChange: (userId: string, newRole: AccountRole) => void;
  onStatusChange: (userId: string, newStatus: AccountStatus) => void;
  onKycVerification: (userId: string, status: 'approved' | 'rejected') => void;
}

export function UserManagementTable({
  usersList,
  isLoadingUsers,
  roleFilter,
  setRoleFilter,
  onRoleChange,
  onStatusChange,
  onKycVerification,
}: UserManagementTableProps) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
      <div className="p-5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-bold text-slate-900">Registered Users (`GET /admin/users`)</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage roles, account statuses (`PATCH /admin/users/:id/status`), and verification flags.
          </p>
        </div>

        {/* Role Filter Selector */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-500">Filter Role:</span>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value as AccountRole | '')}
            className="bg-slate-50 text-slate-800 text-xs font-medium rounded-lg border border-slate-300 px-3 py-1.5 focus:outline-none focus:border-emerald-600 cursor-pointer"
          >
            <option value="">All Roles</option>
            <option value="tenant">Tenant</option>
            <option value="landlord">Landlord</option>
            <option value="agent">Agent</option>
            <option value="service_provider">Service Provider</option>
            <option value="admin">Admin</option>
          </select>
        </div>
      </div>

      {/* Data Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider">
              <th className="p-4">User Details</th>
              <th className="p-4">Role (`PATCH /role`)</th>
              <th className="p-4">KYC Status</th>
              <th className="p-4">Account Status (`PATCH /status`)</th>
              <th className="p-4 text-right">Actions (`POST /verify`)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-medium">
            {isLoadingUsers ? (
              <tr>
                <td colSpan={5} className="p-8 text-center text-slate-400">
                  Loading user accounts...
                </td>
              </tr>
            ) : usersList.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-8 text-center text-slate-400">
                  No user records found matching criteria.
                </td>
              </tr>
            ) : (
              usersList.map((user) => (
                <tr key={user.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="p-4">
                    <p className="font-semibold text-slate-900">{user.full_name}</p>
                    <p className="text-[11px] text-slate-500">{user.email}</p>
                    <p className="text-[10px] text-slate-400">{user.phone_number}</p>
                  </td>
                  <td className="p-4">
                    <select
                      value={user.role}
                      onChange={(e) => onRoleChange(user.id, e.target.value as AccountRole)}
                      className="px-2.5 py-1 rounded-md font-bold text-[11px] border border-slate-200 bg-white text-slate-800 cursor-pointer"
                    >
                      <option value="tenant">Tenant</option>
                      <option value="landlord">Landlord</option>
                      <option value="agent">Agent</option>
                      <option value="service_provider">Service Provider</option>
                      <option value="admin">Admin</option>
                    </select>
                  </td>
                  <td className="p-4">
                    {user.kyc?.verification_status === 'verified' ? (
                      <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Verified ({user.kyc.id_type || 'ID'})
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-amber-600 font-semibold">
                        <Activity className="w-3.5 h-3.5 text-amber-500 animate-spin" /> Pending Review
                      </span>
                    )}
                  </td>
                  <td className="p-4">
                    <button
                      onClick={() =>
                        onStatusChange(user.id, user.status === 'active' ? 'suspended' : 'active')
                      }
                      className={`px-2.5 py-1 rounded border font-semibold text-[11px] transition-colors cursor-pointer ${
                        user.status === 'active'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-amber-50 hover:text-amber-700'
                          : 'bg-red-50 text-red-700 border-red-200 hover:bg-emerald-50 hover:text-emerald-700'
                      }`}
                    >
                      {user.status.toUpperCase()}
                    </button>
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => onKycVerification(user.id, 'approved')}
                        title="Approve Verification"
                        className="p-1.5 bg-emerald-100 hover:bg-emerald-200 text-emerald-800 rounded-md transition-colors cursor-pointer"
                      >
                        <UserCheck className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onKycVerification(user.id, 'rejected')}
                        title="Reject Verification"
                        className="p-1.5 bg-red-100 hover:bg-red-200 text-red-800 rounded-md transition-colors cursor-pointer"
                      >
                        <UserX className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
