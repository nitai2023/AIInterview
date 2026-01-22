import api from './axios';
import type { Report } from '../types';

export const reportApi = {
  generate: (interviewId: number): Promise<Report> => {
    return api.post(`/reports/generate/${interviewId}`);
  },

  getByInterview: (interviewId: number): Promise<Report> => {
    return api.get(`/reports/${interviewId}`);
  },
};
