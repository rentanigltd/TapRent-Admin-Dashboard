'use client';

import React, { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import {
  useAdminStats,
  useAdminUsers,
  useAuditLogs,
  useUpdateUserRole,
  useUpdateUserStatus,
  useVerifyUserKyc,
  useCreateBatchSlots,
} from '@/hooks/useAdminApi';
import { AccountRole, AccountStatus } from '@/types/admin';
import { Sidebar, DashboardTab } from '@/components/admin/Sidebar';
import { Header } from '@/components/admin/Header';
import { StatsGrid } from '@/components/admin/StatsGrid';
import { UserManagementTable } from '@/components/admin/UserManagementTable';
import { InspectionSlotsForm } from '@/components/admin/InspectionSlotsForm';
import { AuditLogsView } from '@/components/admin/AuditLogsView';

export default function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [roleFilter, setRoleFilter] = useState<AccountRole | ''>('');
  const [searchQuery, setSearchQuery] = useState('');

  // Slots Batch Form State
  const [propertyId, setPropertyId] = useState('prop-101');
  const [slotDate, setSlotDate] = useState('2026-09-25');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('15:00');
  const [slotDuration, setSlotDuration] = useState(30);

  // React Query Hooks
  const { data: statsData, isLoading: isLoadingStats, refetch: refetchStats } = useAdminStats();
  const { data: usersData, isLoading: isLoadingUsers, refetch: refetchUsers } = useAdminUsers({
    role: roleFilter || undefined,
    search: searchQuery || undefined,
  });
  const { data: auditLogsData, isLoading: isLoadingLogs } = useAuditLogs();

  const updateUserRoleMutation = useUpdateUserRole();
  const updateUserStatusMutation = useUpdateUserStatus();
  const verifyUserKycMutation = useVerifyUserKyc();
  const createBatchSlotsMutation = useCreateBatchSlots();

  const stats = statsData?.data || {
    total_users: 14280,
    active_landlords: 2840,
    active_tenants: 9850,
    active_agents: 1120,
    service_providers: 470,
    total_properties: 3892,
    pending_kyc_count: 128,
    escrow_volume_naira: 42800000,
  };

  const usersList = usersData?.data || [];
  const auditLogs = auditLogsData?.data || [];

  const handleRoleChange = async (userId: string, newRole: AccountRole) => {
    try {
      await updateUserRoleMutation.mutateAsync({ userId, role: newRole });
      alert(`User role updated to ${newRole}`);
    } catch (err: any) {
      alert(`Failed to update role: ${err.message}`);
    }
  };

  const handleStatusChange = async (userId: string, newStatus: AccountStatus) => {
    try {
      await updateUserStatusMutation.mutateAsync({ userId, status: newStatus });
      alert(`User status changed to ${newStatus}`);
    } catch (err: any) {
      alert(`Failed to update status: ${err.message}`);
    }
  };

  const handleKycVerification = async (userId: string, status: 'approved' | 'rejected') => {
    try {
      await verifyUserKycMutation.mutateAsync({ userId, status });
      alert(`KYC application ${status}`);
    } catch (err: any) {
      alert(`Failed to process KYC: ${err.message}`);
    }
  };

  const handleCreateBatchSlots = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createBatchSlotsMutation.mutateAsync({
        propertyId,
        payload: {
          date: slotDate,
          start_time: startTime,
          end_time: endTime,
          slot_duration_minutes: slotDuration,
          break_duration_minutes: 0,
        },
      });
      alert('Inspection slots batch created successfully!');
    } catch (err: any) {
      alert(`Error creating inspection slots: ${err.message}`);
    }
  };

  const handleRefresh = () => {
    refetchStats();
    refetchUsers();
  };

  return (
    <div className="flex min-h-screen bg-[#F8FAFC]">
      {/* Left Navigation Sidebar Component */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        pendingKycCount={stats.pending_kyc_count}
      />

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col">
        {/* Top Header Navbar Component */}
        <Header
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          onRefresh={handleRefresh}
        />

        {/* Dashboard Body */}
        <div className="p-8 space-y-8 flex-1">
          {/* Top Banner */}
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Super Admin Control Center</h2>
              <p className="text-xs text-slate-500 mt-1">
                Connected to Renta Platform REST API Endpoints (`/admin/users`, `/admin/audit-logs`, `/admin/stats`).
              </p>
            </div>
            <div className="flex gap-3">
              <button className="flex items-center gap-2 px-4 py-2 bg-[#0F3D26] hover:bg-[#0A2A1A] rounded-lg text-xs font-semibold text-white shadow-sm transition-all cursor-pointer">
                <ArrowUpRight className="w-3.5 h-3.5" /> Download System Audit Report
              </button>
            </div>
          </div>

          {/* Metric Stats Cards Grid Component */}
          <StatsGrid stats={stats} isLoading={isLoadingStats} />

          {/* User Management Data Table Component */}
          {(activeTab === 'overview' || activeTab === 'users' || activeTab === 'verifications') && (
            <UserManagementTable
              usersList={usersList}
              isLoadingUsers={isLoadingUsers}
              roleFilter={roleFilter}
              setRoleFilter={setRoleFilter}
              onRoleChange={handleRoleChange}
              onStatusChange={handleStatusChange}
              onKycVerification={handleKycVerification}
            />
          )}

          {/* Inspection Slots Batch Creation Form Component */}
          {activeTab === 'slots' && (
            <InspectionSlotsForm
              propertyId={propertyId}
              setPropertyId={setPropertyId}
              slotDate={slotDate}
              setSlotDate={setSlotDate}
              startTime={startTime}
              setStartTime={setStartTime}
              endTime={endTime}
              setEndTime={setEndTime}
              slotDuration={slotDuration}
              setSlotDuration={setSlotDuration}
              onSubmit={handleCreateBatchSlots}
              isPending={createBatchSlotsMutation.isPending}
            />
          )}

          {/* System Audit Logs List Component */}
          {(activeTab === 'overview' || activeTab === 'audit') && (
            <AuditLogsView auditLogs={auditLogs} isLoadingLogs={isLoadingLogs} />
          )}
        </div>
      </main>
    </div>
  );
}
