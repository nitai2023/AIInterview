import api from './axios';
import type { User, UserRole } from '../types';

export interface LoginParams {
  username: string;
  password: string;
  role?: UserRole; // 登录时选择的身份
}

export interface RegisterParams {
  email: string;
  username: string;
  password: string;
  role?: UserRole;
  company?: string;
}

export interface LoginResponse {
  message: string;
  accessToken: string;
  user: User;
}

export interface RegisterResponse {
  message: string;
  user: User;
}

export interface SwitchRoleResponse {
  message: string;
  accessToken: string;
  user: User;
}

export const authApi = {
  login: (params: LoginParams): Promise<LoginResponse> => {
    return api.post('/auth/login', params);
  },

  register: (params: RegisterParams): Promise<RegisterResponse> => {
    return api.post('/auth/register', params);
  },

  getProfile: (): Promise<User> => {
    return api.get('/auth/profile');
  },

  switchRole: (role: UserRole): Promise<SwitchRoleResponse> => {
    return api.post('/auth/switch-role', { role });
  },
};
