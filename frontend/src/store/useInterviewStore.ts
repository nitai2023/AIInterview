import { create } from 'zustand';
import { interviewApi } from '../api/interview';
import type { Interview, InterviewStatus } from '../types';
import type { CreateInterviewParams, InterviewStatistics } from '../api/interview';

interface InterviewState {
  interviews: Interview[];
  currentInterview: Interview | null;
  statistics: InterviewStatistics | null;
  isLoading: boolean;
  fetchInterviews: (status?: InterviewStatus) => Promise<void>;
  fetchInterview: (id: number) => Promise<void>;
  fetchByInviteCode: (code: string) => Promise<Interview>;
  fetchStatistics: () => Promise<void>;
  createInterview: (params: CreateInterviewParams) => Promise<Interview>;
  startInterview: (id: number) => Promise<void>;
  completeInterview: (id: number) => Promise<void>;
  cancelInterview: (id: number) => Promise<void>;
  setCurrentInterview: (interview: Interview | null) => void;
}

export const useInterviewStore = create<InterviewState>((set, get) => ({
  interviews: [],
  currentInterview: null,
  statistics: null,
  isLoading: false,

  fetchInterviews: async (status?: InterviewStatus) => {
    set({ isLoading: true });
    try {
      const interviews = await interviewApi.getAll(status);
      set({ interviews, isLoading: false });
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  fetchInterview: async (id: number) => {
    set({ isLoading: true });
    try {
      const interview = await interviewApi.getById(id);
      set({ currentInterview: interview, isLoading: false });
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  fetchByInviteCode: async (code: string) => {
    set({ isLoading: true });
    try {
      const interview = await interviewApi.getByInviteCode(code);
      set({ currentInterview: interview, isLoading: false });
      return interview;
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  fetchStatistics: async () => {
    try {
      const statistics = await interviewApi.getStatistics();
      set({ statistics });
    } catch (error) {
      console.error('Failed to fetch statistics:', error);
    }
  },

  createInterview: async (params: CreateInterviewParams) => {
    set({ isLoading: true });
    try {
      const interview = await interviewApi.create(params);
      set((state) => ({
        interviews: [interview, ...state.interviews],
        isLoading: false,
      }));
      return interview;
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  startInterview: async (id: number) => {
    try {
      const updated = await interviewApi.start(id);
      set((state) => ({
        interviews: state.interviews.map((i) => (i.id === id ? updated : i)),
        currentInterview: state.currentInterview?.id === id ? updated : state.currentInterview,
      }));
    } catch (error) {
      throw error;
    }
  },

  completeInterview: async (id: number) => {
    try {
      const updated = await interviewApi.complete(id);
      set((state) => ({
        interviews: state.interviews.map((i) => (i.id === id ? updated : i)),
        currentInterview: state.currentInterview?.id === id ? updated : state.currentInterview,
      }));
    } catch (error) {
      throw error;
    }
  },

  cancelInterview: async (id: number) => {
    try {
      const updated = await interviewApi.cancel(id);
      set((state) => ({
        interviews: state.interviews.map((i) => (i.id === id ? updated : i)),
        currentInterview: state.currentInterview?.id === id ? updated : state.currentInterview,
      }));
    } catch (error) {
      throw error;
    }
  },

  setCurrentInterview: (interview) => {
    set({ currentInterview: interview });
  },
}));
