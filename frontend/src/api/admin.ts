import apiClient from './client';

export interface UserItem {
  id: number;
  login: string;
  roleId: number;
  roleName: string;
  subdivisionId: number | null;
  subdivisionName: string | null;
  isActive: boolean;
}

export interface RoleItem {
  id: number;
  name: string;
}

export interface AuditLogItem {
  id: number;
  userId: number;
  userLogin: string;
  action: string;
  entityType: string;
  entityId: number | null;
  details: string | null;
  timestamp: string;
}

export interface AuditLogResponse {
  items: AuditLogItem[];
  total: number;
  page: number;
  pageSize: number;
}

export interface PageBackgroundItem {
  id: number;
  pageName: string;
  imagePath: string;
  isActive: boolean;
}

export const adminApi = {
  // Users
  getUsers: async (): Promise<UserItem[]> => {
    const response = await apiClient.get<UserItem[]>('/admin/users');
    return response.data;
  },

  createUser: async (data: { login: string; password: string; roleId: number; subdivisionId?: number | null }): Promise<{ id: number }> => {
    const response = await apiClient.post<{ id: number }>('/admin/users', data);
    return response.data;
  },

  updateUser: async (id: number, data: { login: string; roleId: number; subdivisionId?: number | null }): Promise<void> => {
    await apiClient.put(`/admin/users/${id}`, data);
  },

  toggleUser: async (id: number): Promise<void> => {
    await apiClient.put(`/admin/users/${id}/toggle`);
  },

  resetPassword: async (id: number, newPassword: string): Promise<void> => {
    await apiClient.put(`/admin/users/${id}/reset-password`, { newPassword });
  },

  // Roles
  getRoles: async (): Promise<RoleItem[]> => {
    const response = await apiClient.get<RoleItem[]>('/admin/roles');
    return response.data;
  },

  // Audit Log
  getAuditLog: async (params?: { userId?: number; entityType?: string; page?: number; pageSize?: number }): Promise<AuditLogResponse> => {
    const response = await apiClient.get<AuditLogResponse>('/admin/audit-log', { params });
    return response.data;
  },

  // Page Backgrounds
  getBackgrounds: async (): Promise<PageBackgroundItem[]> => {
    const response = await apiClient.get<PageBackgroundItem[]>('/pagebackgrounds');
    return response.data;
  },

  uploadBackground: async (pageName: string, image: File): Promise<{ id: number }> => {
    const formData = new FormData();
    formData.append('pageName', pageName);
    formData.append('image', image);
    const response = await apiClient.post<{ id: number }>('/pagebackgrounds', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  toggleBackground: async (id: number): Promise<void> => {
    await apiClient.put(`/pagebackgrounds/${id}/toggle`);
  },

  deleteBackground: async (id: number): Promise<void> => {
    await apiClient.delete(`/pagebackgrounds/${id}`);
  },
};
