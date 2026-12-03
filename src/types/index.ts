export interface User {
  id: number;
  full_name: string;
  phone: string;
  email: string | null;
}

export interface AuthResponse {
  user: User;
  access: string;
  refresh: string;
}
