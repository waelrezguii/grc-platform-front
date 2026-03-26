export interface User {
  id: string;
  email: string;
  firstname: string;
  lastname: string;
  role: string;
  active: boolean;
  phone_number?: string;
  organisation_name?: string;
  grade_name?: string;
  created_at?: string;
  updated_at?: string;
}

export interface CreateUserRequest {
  firstname: string;
  lastname: string;
  email: string;
  password: string;
  role: string;
  permissions?: string[];
}

export interface UpdateUserRequest {
  id: string;
  firstname?: string;
  lastname?: string;
  email?: string;
  phone_number?: string;
}

export interface Role {
  id: number;
  name: string;
  description?: string;
  permission_names?: string[];
}
export interface Permission {
  id: number;
  name: string;
}