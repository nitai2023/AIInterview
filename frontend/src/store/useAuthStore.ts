import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { authApi } from '../api/auth';
import type { User, UserRole } from '../types';
import type { LoginParams, RegisterParams } from '../api/auth';

interface AuthState {
  user: User | null;
  token: string | null;
  currentRole: UserRole | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (params: LoginParams) => Promise<void>;
  register: (params: RegisterParams) => Promise<void>;
  logout: () => void;
  fetchProfile: () => Promise<void>;
  switchRole: (role: UserRole) => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      currentRole: null,
      isLoading: false,
      isAuthenticated: false,

      login: async (params: LoginParams) => {
        set({ isLoading: true });
        try {
          const response = await authApi.login(params);
          localStorage.setItem('token', response.accessToken);
          set({
            user: response.user,
            token: response.accessToken,
            currentRole: response.user.currentRole || params.role || 'CANDIDATE',
            isAuthenticated: true,
            isLoading: false,
          });
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      register: async (params: RegisterParams) => {
        set({ isLoading: true });
        try {
          await authApi.register(params);
          set({ isLoading: false });
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      logout: () => {
        localStorage.removeItem('token');
        set({
          user: null,
          token: null,
          currentRole: null,
          isAuthenticated: false,
        });
      },

      fetchProfile: async () => {
        const token = get().token;
        if (!token) return;

        set({ isLoading: true });
        try {
          const user = await authApi.getProfile();
          set({ user, isAuthenticated: true, isLoading: false });
        } catch (error) {
          set({ isLoading: false });
          get().logout();
        }
      },

      switchRole: async (role: UserRole) => {
        set({ isLoading: true });
        try {
          const response = await authApi.switchRole(role);
          localStorage.setItem('token', response.accessToken);
          set({
            user: response.user,
            token: response.accessToken,
            currentRole: role,
            isLoading: false,
          });
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ token: state.token, currentRole: state.currentRole }),
    }
  )
);
