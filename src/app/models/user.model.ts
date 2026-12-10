export type UserRole = 'Admin' | 'Manager' | 'Staff';

export interface UserModel {
  id: number;
  fullName: string;
  email: string;
  role: UserRole;
  department: string;
  active: boolean;
}
