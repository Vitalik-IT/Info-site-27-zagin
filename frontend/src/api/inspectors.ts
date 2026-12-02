import apiClient from './client';
import type { InspectorListItem } from './subdivisions';

export interface InspectorDetail extends InspectorListItem {
  userId?: number;
  driverLicenses: { id: number; category: string; obtainedDate: string; status: string; trainingUntil?: string }[];
}

export interface InspectorCreateData {
  subdivisionId: number;
  positionId: number;
  militaryRank: string;
  lastName: string;
  firstName: string;
  patronymic: string;
  appointmentDate?: string;
  isVacant: boolean;
}

export interface PositionItem {
  id: number;
  title: string;
  sortOrder: number;
}

export const inspectorsApi = {
  getAll: async (subdivisionId?: number): Promise<InspectorListItem[]> => {
    const params = subdivisionId ? { subdivisionId } : {};
    const response = await apiClient.get<InspectorListItem[]>('/inspectors', { params });
    return response.data;
  },

  getById: async (id: number): Promise<InspectorDetail> => {
    const response = await apiClient.get<InspectorDetail>(`/inspectors/${id}`);
    return response.data;
  },

  create: async (data: InspectorCreateData): Promise<{ id: number }> => {
    const response = await apiClient.post<{ id: number }>('/inspectors', data);
    return response.data;
  },

  update: async (id: number, data: InspectorCreateData): Promise<void> => {
    await apiClient.put(`/inspectors/${id}`, data);
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/inspectors/${id}`);
  },
};

export const positionsApi = {
  getAll: async (): Promise<PositionItem[]> => {
    const response = await apiClient.get<PositionItem[]>('/positions');
    return response.data;
  },
};
