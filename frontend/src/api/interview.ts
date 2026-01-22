import api from './axios';

export type InterviewStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';

export interface Question {
  id: number;
  content: string;
  type: 'TECHNICAL' | 'BEHAVIORAL' | 'SITUATIONAL';
  difficulty: number;
  category?: string;
}

export interface Answer {
  id: number;
  interviewId: number;
  questionId: number;
  content?: string;
  audioUrl?: string;
  score?: number;
  analysis?: string;
  followUps?: string;
  question: Question;
}

export interface InterviewDetail {
  id: number;
  positionId: number;
  candidateId?: number;
  candidateName?: string;
  candidateEmail?: string;
  status: InterviewStatus;
  startTime?: string;
  endTime?: string;
  duration?: number;
  position: {
    id: number;
    title: string;
    department?: string;
    jd: string;
    questions: Question[];
  };
  answers: Answer[];
  report?: {
    id: number;
    overallScore: number;
    summary?: string;
  };
}

export interface Interview {
  id: number;
  positionId: number;
  candidateId?: number;
  candidateName?: string;
  candidateEmail?: string;
  candidatePhone?: string;
  status: InterviewStatus;
  inviteCode: string;
  inviteExpireAt?: string;
  startTime?: string;
  endTime?: string;
  duration?: number;
  createdAt: string;
  position: {
    id: number;
    title: string;
    department?: string;
  };
  candidate?: {
    id: number;
    username: string;
    email: string;
  };
  report?: {
    id: number;
    overallScore: number;
  };
}

export interface CreateInterviewParams {
  positionId: number;
  candidateId?: number;
  candidateName?: string;
  candidateEmail?: string;
  candidatePhone?: string;
}

export interface PublicInterviewParams {
  positionInviteCode: string;
  name: string;
  email: string;
  phone?: string;
}

export const interviewApi = {
  // HR: 创建面试
  create: (params: CreateInterviewParams): Promise<Interview> => {
    return api.post('/interviews', params);
  },

  // HR: 获取面试列表
  getAll: (status?: InterviewStatus): Promise<Interview[]> => {
    return api.get('/interviews', { params: { status } });
  },

  // HR: 获取统计
  getStatistics: (): Promise<{ total: number; pending: number; inProgress: number; completed: number }> => {
    return api.get('/interviews/statistics');
  },

  // 候选人: 获取我的面试
  getMy: (): Promise<Interview[]> => {
    return api.get('/interviews/my');
  },

  // 获取面试详情（含题目和答案）
  getById: (id: number): Promise<InterviewDetail> => {
    return api.get(`/interviews/${id}`);
  },

  // 通过邀请码获取面试
  getByInviteCode: (code: string): Promise<Interview> => {
    return api.get(`/interviews/join/${code}`);
  },

  // 公开: 候选人创建面试
  createPublic: (params: PublicInterviewParams): Promise<Interview> => {
    return api.post('/interviews/public', params);
  },

  // 开始面试
  start: (id: number): Promise<Interview> => {
    return api.post(`/interviews/${id}/start`);
  },

  // 完成面试
  complete: (id: number): Promise<Interview> => {
    return api.post(`/interviews/${id}/complete`);
  },

  // 取消面试
  cancel: (id: number): Promise<Interview> => {
    return api.post(`/interviews/${id}/cancel`);
  },
};

// 答题相关
export const answerApi = {
  // 提交答案
  submit: (interviewId: number, data: { questionId: number; content: string }): Promise<Answer> => {
    return api.post(`/interviews/${interviewId}/answers`, data);
  },

  // 获取所有答案
  getAll: (interviewId: number): Promise<Answer[]> => {
    return api.get(`/interviews/${interviewId}/answers`);
  },

  // AI 分析答案
  analyze: (interviewId: number, answerId: number): Promise<Answer & { aiAnalysis: { score: number; analysis: string; followUp?: string; shouldFollowUp: boolean } }> => {
    return api.post(`/interviews/${interviewId}/answers/${answerId}/analyze`);
  },

  // 提交追问回答
  submitFollowUp: (interviewId: number, answerId: number, content: string): Promise<Answer> => {
    return api.post(`/interviews/${interviewId}/answers/${answerId}/follow-up`, { content });
  },
};

// 岗位相关
export const positionInviteApi = {
  // 获取岗位邀请码
  generateInviteCode: (positionId: number): Promise<{ inviteCode: string }> => {
    return api.post(`/positions/${positionId}/invite-code`);
  },

  // 公开: 通过邀请码获取岗位信息
  getByInviteCode: (code: string): Promise<{
    id: number;
    title: string;
    department?: string;
    jd: string;
    skills?: string;
    _count: { questions: number };
  }> => {
    return api.get(`/positions/invite/${code}`);
  },
};
