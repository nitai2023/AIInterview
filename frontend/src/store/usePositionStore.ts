import { create } from 'zustand';
import { positionApi } from '../api/position';
import type { Position } from '../types';
import type { CreatePositionParams, UpdatePositionParams, PositionStatistics } from '../api/position';

interface PositionState {
  positions: Position[];
  currentPosition: Position | null;
  statistics: PositionStatistics | null;
  isLoading: boolean;
  fetchPositions: () => Promise<void>;
  fetchPosition: (id: number) => Promise<void>;
  fetchStatistics: () => Promise<void>;
  createPosition: (params: CreatePositionParams) => Promise<Position>;
  updatePosition: (id: number, params: UpdatePositionParams) => Promise<void>;
  deletePosition: (id: number) => Promise<void>;
  setCurrentPosition: (position: Position | null) => void;
}

export const usePositionStore = create<PositionState>((set, get) => ({
  positions: [],
  currentPosition: null,
  statistics: null,
  isLoading: false,

  fetchPositions: async () => {
    set({ isLoading: true });
    try {
      const positions = await positionApi.getAll();
      set({ positions, isLoading: false });
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  fetchPosition: async (id: number) => {
    set({ isLoading: true });
    try {
      const position = await positionApi.getById(id);
      set({ currentPosition: position, isLoading: false });
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  fetchStatistics: async () => {
    try {
      const statistics = await positionApi.getStatistics();
      set({ statistics });
    } catch (error) {
      console.error('Failed to fetch statistics:', error);
    }
  },

  createPosition: async (params: CreatePositionParams) => {
    set({ isLoading: true });
    try {
      const position = await positionApi.create(params);
      set((state) => ({
        positions: [position, ...state.positions],
        isLoading: false,
      }));
      return position;
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  updatePosition: async (id: number, params: UpdatePositionParams) => {
    set({ isLoading: true });
    try {
      const updated = await positionApi.update(id, params);
      set((state) => ({
        positions: state.positions.map((p) => (p.id === id ? updated : p)),
        currentPosition: state.currentPosition?.id === id ? updated : state.currentPosition,
        isLoading: false,
      }));
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  deletePosition: async (id: number) => {
    set({ isLoading: true });
    try {
      await positionApi.delete(id);
      set((state) => ({
        positions: state.positions.filter((p) => p.id !== id),
        currentPosition: state.currentPosition?.id === id ? null : state.currentPosition,
        isLoading: false,
      }));
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  setCurrentPosition: (position) => {
    set({ currentPosition: position });
  },
}));
