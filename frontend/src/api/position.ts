import api from './axios';
import type { Position } from '../types';

export interface CreatePositionParams {
  title: string;
  department?: string;
  jd: string;
  skills?: string[];
  status?: 'DRAFT' | 'ACTIVE' | 'CLOSED';
}

export interface UpdatePositionParams extends Partial<CreatePositionParams> {}

export interface PositionStatistics {
  total: number;
  active: number;
  closed: number;
}

export const positionApi = {
  create: (params: CreatePositionParams): Promise<Position> => {
    return api.post('/positions', params);
  },

  getAll: (): Promise<Position[]> => {
    return api.get('/positions');
  },

  getById: (id: number): Promise<Position> => {
    return api.get(`/positions/${id}`);
  },

  update: (id: number, params: UpdatePositionParams): Promise<Position> => {
    return api.put(`/positions/${id}`, params);
  },

  delete: (id: number): Promise<void> => {
    return api.delete(`/positions/${id}`);
  },

  getStatistics: (): Promise<PositionStatistics> => {
    return api.get('/positions/statistics');
  },
};
