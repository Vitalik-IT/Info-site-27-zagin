import apiClient from './client';
import type { AuthResponse, LoginRequest, User } from '../types';

export interface AvailableInspector {
  id: number;
  fullName: string;
  positionTitle: string;
  subdivisionName: string;
}

export const authApi = {
  login: async (data: LoginRequest): Promise<AuthResponse> => {
    const response = await apiClient.post<AuthResponse>('/auth/login', data);
    return response.data;
  },

  me: async (): Promise<User> => {
    const response = await apiClient.get<User>('/auth/me');
    return response.data;
  },

  getAvailableInspectors: async (): Promise<AvailableInspector[]> => {
    const response = await apiClient.get<AvailableInspector[]>('/auth/available-inspectors');
    return response.data;
  },

  linkInspector: async (inspectorId: number): Promise<User> => {
    const response = await apiClient.post<User>('/auth/link-inspector', { inspectorId });
    return response.data;
  },

  changeCredentials: async (data: { currentPassword: string; newLogin?: string; newPassword?: string }): Promise<AuthResponse> => {
    const response = await apiClient.put<AuthResponse>('/auth/change-credentials', data);
    return response.data;
  },
};
