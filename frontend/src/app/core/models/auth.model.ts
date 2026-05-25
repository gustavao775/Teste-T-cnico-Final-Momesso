export type UserRole = 'ADMIN' | 'USER';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  companyId: string;
  createdAt: string;
}

export interface AuthResponse {
  accessToken?: string;
  access_token?: string;
  user: AuthUser;
}

export interface LoginPayload {
  email: string;
  password: string;
}
