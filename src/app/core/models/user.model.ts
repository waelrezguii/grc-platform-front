export interface UserResponse {
  id: string;
  email: string;
  firstname: string;
  lastname: string;
  phoneNumber: string;
  isActive: boolean;
  mustChangePassword: boolean;
  mfaEnabled: boolean;
  role: string;
  organisationName: string;
  gradeName: string;
  permissions: string[];
  preferences: Record<string, any>;
  lastLogin: string;
  createdAt: string;
  updatedAt: string;
}

export interface RegisterRequest {
  email: string;
  firstname: string;
  lastname: string;
  role: string;
  password?: string;
  phoneNumber?: string;
  organisationId?: string;
  gradeId?: string;
  permissions?: string[];
}

export interface User {
  id: string;
  email: string;
  firstname: string;
  lastname: string;
  phoneNumber?: string;
  isActive: boolean;
  mustChangePassword: boolean;
  mfaEnabled: boolean;
  preferences?: Record<string, any>;
  lastLogin?: string;
  role: string;
  organisationName?: string;
  gradeName?: string;
  permissions?: string[];
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateUserRequest {
  firstname: string;
  lastname: string;
  email: string;
  password: string;
  roleId: string;
  organisationId?: string;
  gradeId?: string;
  permissions?: string[];
}

export interface UpdateUserRequest {
  email: string;           // identifies the user — required
  firstname?: string;
  lastname?: string;
  password?: string;
  phoneNumber?: string;
  role?: string;
  gradeId?: string;
  permissions?: string[];
  preferences?: Record<string, any>;
}

export interface Role {
  id: number;
  name: string;
  description?: string;
  permissions?: Permission[];
  createdAt?: string;
  updatedAt?: string;
}

export interface Permission {
  id: number;
  name: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface UserSummary {
  id: string;
  firstname: string;
  lastname: string;
  email: string;
}
