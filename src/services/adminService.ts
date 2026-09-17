import { adminFetch } from '@/lib/api-client';
import {
  AdminStats,
  AdminUser,
  AdminUsersFilterParams,
  ApiResponse,
  AuditLogFilterParams,
  AuditLogItem,
  CreateBatchSlotsPayload,
  CreateSingleSlotPayload,
  UpdateRolePayload,
  UpdateStatusPayload,
  VerifyUserPayload,
} from '@/types/admin';

export const adminService = {
  /**
   * 1. GET /admin/users - Get All Users
   */
  async getUsers(params: AdminUsersFilterParams = {}): Promise<ApiResponse<AdminUser[]>> {
    const query = new URLSearchParams();
    if (params.role) query.append('role', params.role);
    if (params.status) query.append('status', params.status);
    if (params.search) query.append('search', params.search);
    if (params.page) query.append('page', String(params.page));
    if (params.limit) query.append('limit', String(params.limit));

    const queryStr = query.toString();
    return adminFetch<ApiResponse<AdminUser[]>>(`/admin/users${queryStr ? `?${queryStr}` : ''}`);
  },

  /**
   * 2. GET /admin/users/:user_id - Get User With User ID
   */
  async getUserById(userId: string): Promise<ApiResponse<AdminUser>> {
    return adminFetch<ApiResponse<AdminUser>>(`/admin/users/${userId}`);
  },

  /**
   * 3. PATCH /admin/users/:id/role - Update User Role
   */
  async updateUserRole(userId: string, rolePayload: UpdateRolePayload): Promise<ApiResponse<AdminUser>> {
    return adminFetch<ApiResponse<AdminUser>>(`/admin/users/${userId}/role`, {
      method: 'PATCH',
      body: JSON.stringify(rolePayload),
    });
  },

  /**
   * 4. PATCH /admin/users/:id/status - Update User Account Status
   */
  async updateUserStatus(userId: string, statusPayload: UpdateStatusPayload): Promise<ApiResponse<AdminUser>> {
    return adminFetch<ApiResponse<AdminUser>>(`/admin/users/${userId}/status`, {
      method: 'PATCH',
      body: JSON.stringify(statusPayload),
    });
  },

  /**
   * 5. POST /admin/users/:id/verify - Verify User Registration Application
   */
  async verifyUser(userId: string, verifyPayload: VerifyUserPayload): Promise<ApiResponse<AdminUser>> {
    return adminFetch<ApiResponse<AdminUser>>(`/admin/users/${userId}/verify`, {
      method: 'POST',
      body: JSON.stringify(verifyPayload),
    });
  },

  /**
   * 6. GET /admin/audit-logs - Audit Logs
   */
  async getAuditLogs(params: AuditLogFilterParams = {}): Promise<ApiResponse<AuditLogItem[]>> {
    const query = new URLSearchParams();
    if (params.admin_id) query.append('admin_id', params.admin_id);
    if (params.target_entity) query.append('target_entity', params.target_entity);
    if (params.target_id) query.append('target_id', params.target_id);
    if (params.action) query.append('action', params.action);
    if (params.page) query.append('page', String(params.page));
    if (params.limit) query.append('limit', String(params.limit));

    const queryStr = query.toString();
    return adminFetch<ApiResponse<AuditLogItem[]>>(`/admin/audit-logs${queryStr ? `?${queryStr}` : ''}`);
  },

  /**
   * 7. GET /admin/stats - Admin Dashboard Stats
   */
  async getStats(): Promise<ApiResponse<AdminStats>> {
    return adminFetch<ApiResponse<AdminStats>>('/admin/stats');
  },

  /**
   * 8. POST /properties/:property_id/inspection-slots - Create Single Slot
   */
  async createSingleSlot(propertyId: string, payload: CreateSingleSlotPayload): Promise<ApiResponse<void>> {
    return adminFetch<ApiResponse<void>>(`/properties/${propertyId}/inspection-slots`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  /**
   * 9. POST /properties/:property_id/inspection-slots/batch - Create Booking Slot Batch
   */
  async createBatchSlots(propertyId: string, payload: CreateBatchSlotsPayload): Promise<ApiResponse<void>> {
    return adminFetch<ApiResponse<void>>(`/properties/${propertyId}/inspection-slots/batch`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
};
