import { UserRole } from '../types/user-role.type';

export interface User {
  id: number;
  fullName: string;
  email: string;
  password?: string;
  phone: string;
  address: string;
  role: UserRole;
  points: number;
  createdAt: string;
}