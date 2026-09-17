import { adminService } from '@/services/adminService';
import {
  AccountRole,
  AccountStatus,
  AdminUsersFilterParams,
  AuditLogFilterParams,
  CreateBatchSlotsPayload,
  CreateSingleSlotPayload,
} from '@/types/admin';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

// Query Keys
export const ADMIN_QUERY_KEYS = {
  users: (params?: AdminUsersFilterParams) => ['admin', 'users', params],
  user: (userId: string) => ['admin', 'user', userId],
  auditLogs: (params?: AuditLogFilterParams) => ['admin', 'audit-logs', params],
  stats: ['admin', 'stats'],
};

/** Hook to fetch users with filters */
export function useAdminUsers(params: AdminUsersFilterParams = {}) {
  return useQuery({
    queryKey: ADMIN_QUERY_KEYS.users(params),
    queryFn: () => adminService.getUsers(params),
  });
}

/** Hook to fetch single user details */
export function useAdminUser(userId: string) {
  return useQuery({
    queryKey: ADMIN_QUERY_KEYS.user(userId),
    queryFn: () => adminService.getUserById(userId),
    enabled: Boolean(userId),
  });
}

/** Hook to update user role */
export function useUpdateUserRole() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, role }: { userId: string; role: AccountRole }) =>
      adminService.updateUserRole(userId, { role }),
    onSuccess: (_, { userId }) => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
      queryClient.invalidateQueries({ queryKey: ADMIN_QUERY_KEYS.user(userId) });
    },
  });
}

/** Hook to update user account status (active/suspended/banned) */
export function useUpdateUserStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, status, reason }: { userId: string; status: AccountStatus; reason?: string }) =>
      adminService.updateUserStatus(userId, { status, reason }),
    onSuccess: (_, { userId }) => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
      queryClient.invalidateQueries({ queryKey: ADMIN_QUERY_KEYS.user(userId) });
    },
  });
}

/** Hook to approve/reject user KYC application */
export function useVerifyUserKyc() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      userId,
      status,
      rejection_reason,
    }: {
      userId: string;
      status: 'approved' | 'rejected';
      rejection_reason?: string;
    }) => adminService.verifyUser(userId, { status, rejection_reason }),
    onSuccess: (_, { userId }) => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'stats'] });
      queryClient.invalidateQueries({ queryKey: ADMIN_QUERY_KEYS.user(userId) });
    },
  });
}

/** Hook to fetch audit logs */
export function useAuditLogs(params: AuditLogFilterParams = {}) {
  return useQuery({
    queryKey: ADMIN_QUERY_KEYS.auditLogs(params),
    queryFn: () => adminService.getAuditLogs(params),
  });
}

/** Hook to fetch overall admin dashboard statistics */
export function useAdminStats() {
  return useQuery({
    queryKey: ADMIN_QUERY_KEYS.stats,
    queryFn: () => adminService.getStats(),
  });
}

/** Hook to create single inspection slot */
export function useCreateSingleSlot() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ propertyId, payload }: { propertyId: string; payload: CreateSingleSlotPayload }) =>
      adminService.createSingleSlot(propertyId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin'] });
    },
  });
}

/** Hook to create batch inspection slots */
export function useCreateBatchSlots() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ propertyId, payload }: { propertyId: string; payload: CreateBatchSlotsPayload }) =>
      adminService.createBatchSlots(propertyId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin'] });
    },
  });
}
