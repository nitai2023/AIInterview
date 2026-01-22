// 用户相关类型
export type UserRole = 'ADMIN' | 'HR' | 'CANDIDATE';

export interface User {
  id: number;
  email: string;
  username: string;
  role: UserRole;
  currentRole?: UserRole; // 当前选择的身份
  avatar?: string;
  company?: string;
  phone?: string;
  createdAt: string;
  updatedAt: string;
}

// 岗位相关类型
export type PositionStatus = 'DRAFT' | 'ACTIVE' | 'CLOSED';

export interface Position {
  id: number;
  title: string;
  department?: string;
  jd: string;
  skills?: string[];
  status: PositionStatus;
  createdBy: number;
  createdAt: string;
  updatedAt: string;
  creator?: Pick<User, 'id' | 'username'>;
  questions?: Question[];
  _count?: {
    questions: number;
    interviews: number;
  };
}

// 题目相关类型
export type QuestionType = 'TECHNICAL' | 'BEHAVIORAL' | 'SITUATIONAL';

export interface Question {
  id: number;
  positionId: number;
  content: string;
  type: QuestionType;
  difficulty: number;
  category?: string;
  followUps?: string[];
  orderNum: number;
  createdAt: string;
}

// 面试相关类型
export type InterviewStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';

export interface Interview {
  id: number;
  positionId: number;
  candidateId: number;
  status: InterviewStatus;
  inviteCode: string;
  inviteExpireAt?: string;
  startTime?: string;
  endTime?: string;
  duration?: number;
  videoUrl?: string;
  createdAt: string;
  position?: Pick<Position, 'id' | 'title' | 'department'>;
  candidate?: Pick<User, 'id' | 'username' | 'email'>;
  answers?: Answer[];
  report?: Report;
}

// 回答相关类型
export interface Answer {
  id: number;
  interviewId: number;
  questionId: number;
  content?: string;
  audioUrl?: string;
  followUps?: Array<{ q: string; a: string }>;
  score?: number;
  analysis?: string;
  duration?: number;
  question?: Question;
}

// 报告相关类型
export interface Report {
  id: number;
  interviewId: number;
  summary?: string;
  scores?: {
    technical: number;
    communication: number;
    logic: number;
    teamwork: number;
    potential: number;
  };
  radar?: Record<string, number>;
  highlights?: Array<{ time: number; content: string }>;
  recommendation?: string;
  overallScore?: number;
  createdAt: string;
}

// API响应类型
export interface ApiResponse<T> {
  code: number;
  data: T;
  message: string;
}

// 分页类型
export interface PaginationParams {
  page?: number;
  limit?: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}
