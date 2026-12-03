import { api } from './client';
import { AuthResponse, User } from '../types';

export interface RegisterPayload {
  full_name: string;
  phone: string;
  email?: string;
  password: string;
}

export const authApi = {
  register: (payload: RegisterPayload) =>
    api.post<AuthResponse>('/auth/register/', payload).then((r) => r.data),

  // identifier = phone number or email
  login: (identifier: string, password: string) =>
    api.post<AuthResponse>('/auth/login/', { identifier, password }).then((r) => r.data),

  me: () => api.get<User>('/auth/me/').then((r) => r.data),
};
