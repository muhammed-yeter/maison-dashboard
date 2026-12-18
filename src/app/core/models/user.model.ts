export type UserRole = 'customer' | 'admin';

export interface UserModel {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  phone: string;
  role: UserRole;
  created_at: string;
  preferences?: {
    newsletter: boolean;
    sizes: { letter?: string; waist?: string };
  };
}

export interface AuthResultModel {
  user: UserModel;
  token: string;
  expires_at: string;
}

export interface LoginModel {
  email: string;
  password: string;
}
