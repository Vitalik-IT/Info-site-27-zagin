import apiClient from './client';

export interface VehicleAssignedInspector {
  inspectorVehicleId: number;
  inspectorId: number;
  fullName: string;
}

export interface VehicleItem {
  id: number;
  subdivisionId: number;
  vehicleTypeId: number;
  vehicleTypeName: string;
  brand: string;
  model: string;
  registrationNumber: string;
  color: string;
  year: number | null;
  assignedInspectors: VehicleAssignedInspector[];
}

export interface VehicleCreateData {
  subdivisionId: number;
  vehicleTypeId: number;
  brand: string;
  model: string;
  registrationNumber: string;
  color: string;
  year: number | null;
}

export interface VehicleUpdateData {
  vehicleTypeId: number;
  brand: string;
  model: string;
  registrationNumber: string;
  color: string;
  year: number | null;
}

export const vehiclesApi = {
  getBySubdivision: async (subdivisionId: number): Promise<VehicleItem[]> => {
    const response = await apiClient.get<VehicleItem[]>('/vehicles', { params: { subdivisionId } });
    return response.data;
  },

  getById: async (id: number): Promise<VehicleItem> => {
    const response = await apiClient.get<VehicleItem>(`/vehicles/${id}`);
    return response.data;
  },

  create: async (data: VehicleCreateData): Promise<{ id: number }> => {
    const response = await apiClient.post<{ id: number }>('/vehicles', data);
    return response.data;
  },

  update: async (id: number, data: VehicleUpdateData): Promise<void> => {
    await apiClient.put(`/vehicles/${id}`, data);
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/vehicles/${id}`);
  },

  assign: async (vehicleId: number, inspectorId: number): Promise<{ id: number }> => {
    const response = await apiClient.post<{ id: number }>(`/vehicles/${vehicleId}/assign`, { inspectorId });
    return response.data;
  },

  unassign: async (vehicleId: number, inspectorId: number): Promise<void> => {
    await apiClient.delete(`/vehicles/${vehicleId}/unassign/${inspectorId}`);
  },
};
