import { UserRole } from './auth.model';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  companyId: string;
  createdAt: string;
}

export interface UserPayload {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  companyId: string;
}

export interface UpdateUserPayload extends Partial<UserPayload> {}
