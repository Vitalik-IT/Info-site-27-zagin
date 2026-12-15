import apiClient from './client';

export interface ActivityResultListItem {
  id: number;
  inspectorId: number;
  inspectorFullName: string;
  subdivisionId: number;
  subdivisionName: string;
  periodStart: string;
  periodEnd: string;
  receivedInfoCount: number;
  verifiedInfoCount: number;
  realizedInfoCount: number;
  totalDetentions: number;
  updatedAt: string;
}

export interface DetentionResultItem {
  id: number;
  articleId: number;
  articleCode: string;
  articleDescription: string;
  count: number;
}

export interface ActivityResultDetail extends ActivityResultListItem {
  nonRealizationReasons?: string;
  otherWork?: string;
  preventiveWork?: string;
  createdAt: string;
  detentionResults: DetentionResultItem[];
}

export interface ActivityResultCreateData {
  inspectorId: number;
  subdivisionId: number;
  periodStart: string;
  periodEnd: string;
  receivedInfoCount: number;
  verifiedInfoCount: number;
  realizedInfoCount: number;
  nonRealizationReasons?: string;
  otherWork?: string;
  preventiveWork?: string;
  detentionResults: { articleId: number; count: number }[];
}

export interface ArticleItem {
  id: number;
  code: string;
  description: string;
  isActive: boolean;
}

export interface PaginatedResponse<T> {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export const activityResultsApi = {
  getAll: async (params?: {
    subdivisionId?: number;
    inspectorId?: number;
    from?: string;
    to?: string;
  }): Promise<ActivityResultListItem[]> => {
    const response = await apiClient.get<ActivityResultListItem[]>('/activityresults', { params });
    return response.data;
  },

  getAllPaginated: async (params: {
    subdivisionId?: number;
    inspectorId?: number;
    from?: string;
    to?: string;
    page: number;
    pageSize?: number;
  }): Promise<PaginatedResponse<ActivityResultListItem>> => {
    const response = await apiClient.get<PaginatedResponse<ActivityResultListItem>>('/activityresults', {
      params: { ...params, pageSize: params.pageSize || 20 },
    });
    return response.data;
  },

  getById: async (id: number): Promise<ActivityResultDetail> => {
    const response = await apiClient.get<ActivityResultDetail>(`/activityresults/${id}`);
    return response.data;
  },

  create: async (data: ActivityResultCreateData): Promise<{ id: number }> => {
    const response = await apiClient.post<{ id: number }>('/activityresults', data);
    return response.data;
  },

  update: async (id: number, data: ActivityResultCreateData): Promise<void> => {
    await apiClient.put(`/activityresults/${id}`, data);
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/activityresults/${id}`);
  },
};

export const articlesApi = {
  getAll: async (): Promise<ArticleItem[]> => {
    const response = await apiClient.get<ArticleItem[]>('/articles');
    return response.data;
  },

  create: async (data: { code: string; description: string }): Promise<{ id: number }> => {
    const response = await apiClient.post<{ id: number }>('/articles', data);
    return response.data;
  },

  update: async (id: number, data: { code: string; description: string }): Promise<void> => {
    await apiClient.put(`/articles/${id}`, data);
  },

  toggle: async (id: number): Promise<void> => {
    await apiClient.put(`/articles/${id}/toggle`);
  },
};

export const reportsApi = {
  bySubdivision: async (from: string, to: string) => {
    const response = await apiClient.get('/reports/by-subdivision', { params: { from, to } });
    return response.data;
  },

  byInspector: async (subdivisionId: number, from: string, to: string) => {
    const response = await apiClient.get('/reports/by-inspector', { params: { subdivisionId, from, to } });
    return response.data;
  },

  detentionsByArticle: async (from: string, to: string) => {
    const response = await apiClient.get('/reports/detentions-by-article', { params: { from, to } });
    return response.data;
  },

  staffingSummary: async () => {
    const response = await apiClient.get('/reports/staffing-summary');
    return response.data;
  },

  // Excel export helpers — trigger file download
  exportBySubdivision: (from: string, to: string) =>
    downloadExcel(`/reports/export/by-subdivision?from=${from}&to=${to}`),

  exportByInspector: (subdivisionId: number, from: string, to: string) =>
    downloadExcel(`/reports/export/by-inspector?subdivisionId=${subdivisionId}&from=${from}&to=${to}`),

  exportDetentionsByArticle: (from: string, to: string) =>
    downloadExcel(`/reports/export/detentions-by-article?from=${from}&to=${to}`),

  exportStaffingSummary: () =>
    downloadExcel('/reports/export/staffing-summary'),

  // Word export helpers
  exportWordBySubdivision: (from: string, to: string) =>
    downloadFile(`/reports/export-word/by-subdivision?from=${from}&to=${to}`),

  exportWordByInspector: (subdivisionId: number, from: string, to: string) =>
    downloadFile(`/reports/export-word/by-inspector?subdivisionId=${subdivisionId}&from=${from}&to=${to}`),

  exportWordDetentionsByArticle: (from: string, to: string) =>
    downloadFile(`/reports/export-word/detentions-by-article?from=${from}&to=${to}`),

  exportWordStaffingSummary: () =>
    downloadFile('/reports/export-word/staffing-summary'),

  // 27 PRIKZ summary
  prikzSummary: async (from: string, to: string) => {
    const response = await apiClient.get('/reports/27prikz-summary', { params: { from, to } });
    return response.data;
  },

  exportPrikzSummary: (from: string, to: string) =>
    downloadExcel(`/reports/export/27prikz-summary?from=${from}&to=${to}`),

  exportWordPrikzSummary: (from: string, to: string) =>
    downloadFile(`/reports/export-word/27prikz-summary?from=${from}&to=${to}`),

  // Inspector results (Section 2)
  inspectorResults: async (subdivisionId: number | null, from: string, to: string) => {
    const params: Record<string, string | number> = { from, to };
    if (subdivisionId) params.subdivisionId = subdivisionId;
    const response = await apiClient.get('/reports/inspector-results', { params });
    return response.data;
  },

  // Comparative dynamics (Section 4)
  comparative: async (subdivisionId: number | null, from: string, to: string) => {
    const params: Record<string, string | number> = { from, to };
    if (subdivisionId) params.subdivisionId = subdivisionId;
    const response = await apiClient.get('/reports/comparative', { params });
    return response.data;
  },

  // Report notes (Section 5)
  getReportNote: async (subdivisionId: number | null, from: string, to: string) => {
    const params: Record<string, string | number> = { from, to };
    if (subdivisionId) params.subdivisionId = subdivisionId;
    const response = await apiClient.get('/reports/report-notes', { params });
    return response.data;
  },

  saveReportNote: async (data: { subdivisionId: number | null; periodStart: string; periodEnd: string; content: string }) => {
    const response = await apiClient.put('/reports/report-notes', data);
    return response.data;
  },
};

async function downloadFile(url: string, fallbackName = 'report') {
  const response = await apiClient.get(url, { responseType: 'blob' });
  const contentDisposition = response.headers['content-disposition'] as string | undefined;
  let fileName = fallbackName;
  if (contentDisposition) {
    const match = contentDisposition.match(/filename\*?=(?:UTF-8'')?([^;\n]+)/i);
    if (match) fileName = decodeURIComponent(match[1].replace(/"/g, ''));
  }
  const blob = new Blob([response.data]);
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(link.href);
}

async function downloadExcel(url: string) {
  const response = await apiClient.get(url, { responseType: 'blob' });
  const contentDisposition = response.headers['content-disposition'] as string | undefined;
  let fileName = 'report.xlsx';
  if (contentDisposition) {
    const match = contentDisposition.match(/filename\*?=(?:UTF-8'')?([^;\n]+)/i);
    if (match) fileName = decodeURIComponent(match[1].replace(/"/g, ''));
  }
  const blob = new Blob([response.data], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(link.href);
}
