import api from './axios';
import type { QuestionType } from '../types';

export interface GeneratedQuestion {
  content: string;
  type: QuestionType;
  difficulty: number;
  category: string;
}

export interface AnswerAnalysis {
  score: number;
  analysis: string;
  followUp: string;
  shouldFollowUp: boolean;
}

export interface GeneratedReport {
  summary: string;
  scores: {
    technical: number;
    communication: number;
    logic: number;
    teamwork: number;
    potential: number;
  };
  recommendation: string;
  overallScore: number;
}

export const aiApi = {
  generateQuestions: (jd: string, count?: number): Promise<GeneratedQuestion[]> => {
    return api.post('/ai/generate-questions', { jd, count });
  },

  analyzeAnswer: (
    question: string,
    answer: string,
    context?: string
  ): Promise<AnswerAnalysis> => {
    return api.post('/ai/analyze-answer', { question, answer, context });
  },

  generateReport: (
    position: string,
    answers: Array<{ question: string; answer: string; score: number }>
  ): Promise<GeneratedReport> => {
    return api.post('/ai/generate-report', { position, answers });
  },

  transcribe: (audioUrl: string): Promise<{ text: string; duration: number }> => {
    return api.post('/ai/transcribe', { audioUrl });
  },
};
