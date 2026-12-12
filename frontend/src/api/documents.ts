import apiClient from './client';

export interface DocumentListItem {
  id: number;
  title: string;
  categoryId: number;
  categoryName: string;
  fileType: string;
  uploadedAt: string;
  uploadedByLogin: string;
}

export interface DocumentCategoryItem {
  id: number;
  name: string;
  sortOrder: number;
  documentCount: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export const documentsApi = {
  getAll: async (categoryId?: number): Promise<DocumentListItem[]> => {
    const params = categoryId ? { categoryId } : {};
    const response = await apiClient.get<DocumentListItem[]>('/documents', { params });
    return response.data;
  },

  getAllPaginated: async (params: { categoryId?: number; page: number; pageSize?: number }): Promise<PaginatedResponse<DocumentListItem>> => {
    const response = await apiClient.get<PaginatedResponse<DocumentListItem>>('/documents', {
      params: { ...params, pageSize: params.pageSize || 20 },
    });
    return response.data;
  },

  upload: async (title: string, categoryId: number, file: File): Promise<{ id: number }> => {
    const formData = new FormData();
    formData.append('title', title);
    formData.append('categoryId', categoryId.toString());
    formData.append('file', file);
    const response = await apiClient.post<{ id: number }>('/documents', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  update: async (id: number, data: { title: string; categoryId: number }): Promise<void> => {
    await apiClient.put(`/documents/${id}`, data);
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/documents/${id}`);
  },

  download: async (id: number, title: string, fileType: string): Promise<void> => {
    const response = await apiClient.get(`/documents/${id}/download`, { responseType: 'blob' });
    const blob = new Blob([response.data]);
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${title}.${fileType.toLowerCase()}`;
    link.click();
    URL.revokeObjectURL(link.href);
  },

  preview: async (id: number): Promise<string> => {
    const response = await apiClient.get(`/documents/${id}/preview`, { responseType: 'blob' });
    const blob = new Blob([response.data], { type: 'application/pdf' });
    return URL.createObjectURL(blob);
  },
};

export const documentCategoriesApi = {
  getAll: async (): Promise<DocumentCategoryItem[]> => {
    const response = await apiClient.get<DocumentCategoryItem[]>('/documentcategories');
    return response.data;
  },

  create: async (data: { name: string; sortOrder: number }): Promise<{ id: number }> => {
    const response = await apiClient.post<{ id: number }>('/documentcategories', data);
    return response.data;
  },

  update: async (id: number, data: { name: string; sortOrder: number }): Promise<void> => {
    await apiClient.put(`/documentcategories/${id}`, data);
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/documentcategories/${id}`);
  },
};
