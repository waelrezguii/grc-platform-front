export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  message: string;
  code: string;
  token: string;
  user: {
    id: string;
    email: string;
    firstname: string;
    lastname: string;
    role: string;
    active: boolean;
    mustChangePassword: boolean;
  };
}