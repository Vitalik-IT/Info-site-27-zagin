import apiClient from './client';

export interface StaffingItem {
  id: number;
  subdivisionId: number;
  resourceType: string;
  authorized: number;
  actual: number;
  percentage: number;
}

export const staffingApi = {
  getBySubdivision: async (subdivisionId: number): Promise<StaffingItem[]> => {
    const response = await apiClient.get<StaffingItem[]>('/staffing', { params: { subdivisionId } });
    return response.data;
  },

  update: async (id: number, data: { authorized: number; actual: number }): Promise<void> => {
    await apiClient.put(`/staffing/${id}`, data);
  },

  create: async (data: { subdivisionId: number; resourceType: string; authorized: number; actual: number }): Promise<{ id: number }> => {
    const response = await apiClient.post<{ id: number }>('/staffing', data);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/staffing/${id}`);
  },
};
