import apiClient from './client';
import type { Subdivision } from '../types';

export interface SubdivisionListItem {
  id: number;
  name: string;
  type: string;
  sortOrder: number;
  isActive: boolean;
  inspectorCount: number;
  vacantCount: number;
  staffings: { id: number; resourceType: string; authorized: number; actual: number; percentage: number }[];
}

export interface SubdivisionDetail {
  id: number;
  name: string;
  type: string;
  sortOrder: number;
  isActive: boolean;
  inspectors: InspectorListItem[];
  staffings: { id: number; resourceType: string; authorized: number; actual: number; percentage: number }[];
}

export interface InspectorListItem {
  id: number;
  subdivisionId: number;
  subdivisionName: string;
  positionId: number;
  positionTitle: string;
  militaryRank: string;
  lastName: string;
  firstName: string;
  patronymic: string;
  fullName: string;
  appointmentDate?: string;
  isVacant: boolean;
}

export const subdivisionsApi = {
  getAll: async (): Promise<SubdivisionListItem[]> => {
    const response = await apiClient.get<SubdivisionListItem[]>('/subdivisions');
    return response.data;
  },

  getById: async (id: number): Promise<SubdivisionDetail> => {
    const response = await apiClient.get<SubdivisionDetail>(`/subdivisions/${id}`);
    return response.data;
  },

  create: async (data: Pick<Subdivision, 'name' | 'type' | 'sortOrder'>): Promise<{ id: number }> => {
    const response = await apiClient.post<{ id: number }>('/subdivisions', data);
    return response.data;
  },

  update: async (id: number, data: { name: string; type: string; sortOrder: number; isActive: boolean }): Promise<void> => {
    await apiClient.put(`/subdivisions/${id}`, data);
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/subdivisions/${id}`);
  },
};
