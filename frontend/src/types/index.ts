export interface User {
  id: number;
  login: string;
  role: string;
  roleId: number;
  subdivisionId?: number;
  subdivisionName?: string;
  inspectorId?: number;
}

export interface Role {
  id: number;
  name: string;
}

export interface Subdivision {
  id: number;
  name: string;
  type: string;
  sortOrder: number;
  isActive: boolean;
  inspectors?: Inspector[];
  staffings?: Staffing[];
}

export interface Position {
  id: number;
  title: string;
  sortOrder: number;
}

export interface Inspector {
  id: number;
  subdivisionId: number;
  positionId: number;
  position?: Position;
  militaryRank: string;
  lastName: string;
  firstName: string;
  patronymic: string;
  appointmentDate?: string;
  isVacant: boolean;
  userId?: number;
}

export interface Staffing {
  id: number;
  subdivisionId: number;
  resourceType: string;
  authorized: number;
  actual: number;
  percentage: number;
}

export interface ActivityResult {
  id: number;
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
  createdAt: string;
  updatedAt: string;
  detentionResults?: DetentionResult[];
}

export interface DetentionResult {
  id: number;
  activityResultId: number;
  articleId: number;
  article?: Article;
  count: number;
}

export interface Article {
  id: number;
  code: string;
  description: string;
  isActive: boolean;
}

export interface Vehicle {
  id: number;
  subdivisionId: number;
  vehicleTypeId: number;
  vehicleType?: VehicleType;
  brand: string;
  model: string;
  registrationNumber: string;
}

export interface VehicleType {
  id: number;
  name: string;
}

export interface Document {
  id: number;
  title: string;
  categoryId: number;
  category?: DocumentCategory;
  filePath: string;
  fileType: string;
  uploadedAt: string;
  uploadedByUserId: number;
}

export interface DocumentCategory {
  id: number;
  name: string;
  sortOrder: number;
}

export interface PageBackground {
  id: number;
  pageName: string;
  imagePath: string;
  isActive: boolean;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface LoginRequest {
  login: string;
  password: string;
}
