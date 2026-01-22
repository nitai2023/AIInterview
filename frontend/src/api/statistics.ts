import api from './axios';

// 统计数据类型定义
export interface OverviewData {
  totalInterviews: number;
  completedInterviews: number;
  pendingInterviews: number;
  inProgressInterviews: number;
  totalPositions: number;
  activePositions: number;
  totalCandidates: number;
  completionRate: number;
}

export interface TrendItem {
  date: string;
  total: number;
  completed: number;
}

export interface ScoreDistribution {
  excellent: number;
  good: number;
  qualified: number;
  average: number;
  poor: number;
}

export interface RecommendationDistribution {
  stronglyRecommend: number;
  recommend: number;
  pending: number;
  notRecommend: number;
}

export interface PositionStat {
  id: number;
  title: string;
  department?: string;
  status: string;
  interviewCount: number;
  questionCount: number;
  completedCount: number;
  avgScore: number | null;
  passRate: number | null;
}

export interface DimensionScores {
  technical: number;
  communication: number;
  logic: number;
  teamwork: number;
  potential: number;
}

export interface DurationStats {
  avg: number;
  min: number;
  max: number;
  total: number;
}

export interface RecentInterview {
  id: number;
  status: string;
  candidateName?: string;
  candidateEmail?: string;
  createdAt: string;
  position: {
    id: number;
    title: string;
  };
  candidate?: {
    id: number;
    username: string;
    email: string;
  };
  report?: {
    overallScore?: number;
    recommendation?: string;
  };
}

export interface FullStatistics {
  overview: OverviewData;
  trend: TrendItem[];
  scoreDistribution: ScoreDistribution;
  recommendationDistribution: RecommendationDistribution;
  positionStats: PositionStat[];
  dimensionScores: DimensionScores;
  durationStats: DurationStats;
  recentInterviews: RecentInterview[];
}

export const statisticsApi = {
  // 获取综合概览
  getOverview: (): Promise<OverviewData> => {
    return api.get('/statistics/overview');
  },

  // 获取面试趋势
  getTrend: (days?: number): Promise<TrendItem[]> => {
    return api.get('/statistics/trend', { params: { days } });
  },

  // 获取评分分布
  getScoreDistribution: (): Promise<ScoreDistribution> => {
    return api.get('/statistics/score-distribution');
  },

  // 获取录用建议分布
  getRecommendationDistribution: (): Promise<RecommendationDistribution> => {
    return api.get('/statistics/recommendation-distribution');
  },

  // 获取岗位统计
  getPositionStats: (): Promise<PositionStat[]> => {
    return api.get('/statistics/positions');
  },

  // 获取能力维度评分
  getDimensionScores: (): Promise<DimensionScores> => {
    return api.get('/statistics/dimensions');
  },

  // 获取面试时长统计
  getDurationStats: (): Promise<DurationStats> => {
    return api.get('/statistics/duration');
  },

  // 获取最近面试
  getRecentInterviews: (limit?: number): Promise<RecentInterview[]> => {
    return api.get('/statistics/recent', { params: { limit } });
  },

  // 获取完整统计数据
  getFullStatistics: (): Promise<FullStatistics> => {
    return api.get('/statistics/full');
  },
};
