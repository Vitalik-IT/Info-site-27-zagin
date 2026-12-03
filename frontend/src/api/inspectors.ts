import apiClient from './client';
import type { InspectorListItem } from './subdivisions';

export interface InspectorVehicleInfo {
  id: number;
  vehicleId: number;
  brand: string;
  model: string;
  registrationNumber: string;
  vehicleTypeName: string;
}

export interface InspectorDetail extends InspectorListItem {
  userId?: number;
  driverLicenses: { id: number; category: string; obtainedDate: string; status: string; trainingUntil?: string }[];
  vehicles: InspectorVehicleInfo[];
}

export interface DriverLicenseCreateData {
  category: string;
  obtainedDate: string;
  status: string;
  trainingUntil?: string;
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

  addDriverLicense: async (inspectorId: number, data: DriverLicenseCreateData): Promise<{ id: number }> => {
    const response = await apiClient.post<{ id: number }>(`/inspectors/${inspectorId}/driver-licenses`, data);
    return response.data;
  },

  removeDriverLicense: async (inspectorId: number, licenseId: number): Promise<void> => {
    await apiClient.delete(`/inspectors/${inspectorId}/driver-licenses/${licenseId}`);
  },
};

export const positionsApi = {
  getAll: async (): Promise<PositionItem[]> => {
    const response = await apiClient.get<PositionItem[]>('/positions');
    return response.data;
  },
};
