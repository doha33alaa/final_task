import { UserRole } from '../types/user-role.type';

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  points?: number;
}