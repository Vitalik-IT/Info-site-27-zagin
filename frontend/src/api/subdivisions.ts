import apiClient from './client';

export interface SubdivisionListItem {
  id: number;
  name: string;
  type: string;
  sortOrder: number;
  isActive: boolean;
  parentId: number | null;
  inspectorCount: number;
  vacantCount: number;
  staffings: { id: number; resourceType: string; authorized: number; actual: number; percentage: number }[];
  children: SubdivisionListItem[];
}

export interface SubdivisionVehicle {
  id: number;
  subdivisionId: number;
  vehicleTypeId: number;
  vehicleTypeName: string;
  brand: string;
  model: string;
  registrationNumber: string;
  color: string;
  year: number | null;
  assignedInspectors: { inspectorVehicleId: number; inspectorId: number; fullName: string }[];
}

export interface SubdivisionDetail {
  id: number;
  name: string;
  type: string;
  sortOrder: number;
  isActive: boolean;
  parentId: number | null;
  parentName: string | null;
  children: SubdivisionListItem[];
  inspectors: InspectorListItem[];
  staffings: { id: number; resourceType: string; authorized: number; actual: number; percentage: number }[];
  vehicles: SubdivisionVehicle[];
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

export interface SubdivisionFlatItem {
  id: number;
  name: string;
  type: string;
  sortOrder: number;
  parentId: number | null;
  parentName: string | null;
}

export const subdivisionsApi = {
  getAll: async (): Promise<SubdivisionListItem[]> => {
    const response = await apiClient.get<SubdivisionListItem[]>('/subdivisions');
    return response.data;
  },

  getAllFlat: async (): Promise<SubdivisionFlatItem[]> => {
    const response = await apiClient.get<SubdivisionFlatItem[]>('/subdivisions/all');
    return response.data;
  },

  getById: async (id: number): Promise<SubdivisionDetail> => {
    const response = await apiClient.get<SubdivisionDetail>(`/subdivisions/${id}`);
    return response.data;
  },

  create: async (data: { name: string; type: string; sortOrder: number; parentId?: number | null }): Promise<{ id: number }> => {
    const response = await apiClient.post<{ id: number }>('/subdivisions', data);
    return response.data;
  },

  update: async (id: number, data: { name: string; type: string; sortOrder: number; isActive: boolean; parentId?: number | null }): Promise<void> => {
    await apiClient.put(`/subdivisions/${id}`, data);
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/subdivisions/${id}`);
  },
};
