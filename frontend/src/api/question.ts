import api from './axios';
import type { Question, QuestionType } from '../types';

export interface CreateQuestionParams {
  content: string;
  type: QuestionType;
  difficulty?: number;
  category?: string;
  followUps?: string[];
  orderNum?: number;
}

export interface UpdateQuestionParams extends Partial<CreateQuestionParams> {}

export const questionApi = {
  // 获取岗位下的所有题目
  getByPosition: (positionId: number): Promise<Question[]> => {
    return api.get(`/positions/${positionId}/questions`);
  },

  // 创建题目
  create: (positionId: number, params: CreateQuestionParams): Promise<Question> => {
    return api.post(`/positions/${positionId}/questions`, params);
  },

  // 批量创建题目
  createMany: (positionId: number, questions: CreateQuestionParams[]): Promise<{ count: number }> => {
    return api.post(`/positions/${positionId}/questions/batch`, { questions });
  },

  // AI 生成题目（异步任务）
  generate: (positionId: number, count?: number): Promise<{ taskId: string; status: string }> => {
    return api.post(`/positions/${positionId}/questions/generate`, { count });
  },

  // 查询生成状态
  getGenerateStatus: (positionId: number): Promise<{
    status: 'idle' | 'processing' | 'completed' | 'failed';
    questions?: Question[];
    error?: string;
  }> => {
    return api.get(`/positions/${positionId}/questions/generate/status`);
  },

  // 获取题目详情
  getById: (id: number): Promise<Question> => {
    return api.get(`/questions/${id}`);
  },

  // 更新题目
  update: (id: number, params: UpdateQuestionParams): Promise<Question> => {
    return api.put(`/questions/${id}`, params);
  },

  // 删除题目
  delete: (id: number): Promise<void> => {
    return api.delete(`/questions/${id}`);
  },

  // 重新排序
  reorder: (positionId: number, questionIds: number[]): Promise<void> => {
    return api.put(`/positions/${positionId}/questions/reorder`, { questionIds });
  },
};
