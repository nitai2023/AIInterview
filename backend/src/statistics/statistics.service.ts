import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class StatisticsService {
  constructor(private prisma: PrismaService) {}

  // 获取综合统计数据
  async getOverview(userId: number) {
    const [
      totalInterviews,
      completedInterviews,
      pendingInterviews,
      inProgressInterviews,
      totalPositions,
      activePositions,
      totalCandidates,
    ] = await Promise.all([
      // 面试总数
      this.prisma.interview.count({
        where: { position: { createdBy: userId } },
      }),
      // 已完成面试
      this.prisma.interview.count({
        where: { position: { createdBy: userId }, status: 'COMPLETED' },
      }),
      // 待面试
      this.prisma.interview.count({
        where: { position: { createdBy: userId }, status: 'PENDING' },
      }),
      // 进行中
      this.prisma.interview.count({
        where: { position: { createdBy: userId }, status: 'IN_PROGRESS' },
      }),
      // 岗位总数
      this.prisma.position.count({
        where: { createdBy: userId },
      }),
      // 活跃岗位
      this.prisma.position.count({
        where: { createdBy: userId, status: 'ACTIVE' },
      }),
      // 候选人数（去重）
      this.prisma.interview.groupBy({
        by: ['candidateEmail'],
        where: {
          position: { createdBy: userId },
          candidateEmail: { not: null },
        },
      }),
    ]);

    return {
      totalInterviews,
      completedInterviews,
      pendingInterviews,
      inProgressInterviews,
      totalPositions,
      activePositions,
      totalCandidates: totalCandidates.length,
      completionRate: totalInterviews > 0 
        ? Math.round((completedInterviews / totalInterviews) * 100) 
        : 0,
    };
  }

  // 获取面试趋势（按日统计，最近30天）
  async getInterviewTrend(userId: number, days: number = 30) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    startDate.setHours(0, 0, 0, 0);

    const interviews = await this.prisma.interview.findMany({
      where: {
        position: { createdBy: userId },
        createdAt: { gte: startDate },
      },
      select: {
        createdAt: true,
        status: true,
      },
    });

    // 按日期分组
    const trendMap = new Map<string, { total: number; completed: number }>();
    
    // 初始化所有日期
    for (let i = 0; i < days; i++) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      trendMap.set(dateStr, { total: 0, completed: 0 });
    }

    // 统计数据
    interviews.forEach((interview) => {
      const dateStr = interview.createdAt.toISOString().split('T')[0];
      const current = trendMap.get(dateStr) || { total: 0, completed: 0 };
      current.total++;
      if (interview.status === 'COMPLETED') {
        current.completed++;
      }
      trendMap.set(dateStr, current);
    });

    // 转换为数组并排序
    return Array.from(trendMap.entries())
      .map(([date, data]) => ({ date, ...data }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }

  // 获取评分分布
  async getScoreDistribution(userId: number) {
    const reports = await this.prisma.report.findMany({
      where: {
        interview: { position: { createdBy: userId } },
        overallScore: { not: null },
      },
      select: {
        overallScore: true,
      },
    });

    // 分数段统计
    const distribution = {
      excellent: 0,  // 90-100
      good: 0,       // 80-89
      qualified: 0,  // 70-79
      average: 0,    // 60-69
      poor: 0,       // 0-59
    };

    reports.forEach((report) => {
      const score = report.overallScore || 0;
      if (score >= 90) distribution.excellent++;
      else if (score >= 80) distribution.good++;
      else if (score >= 70) distribution.qualified++;
      else if (score >= 60) distribution.average++;
      else distribution.poor++;
    });

    return distribution;
  }

  // 获取录用建议分布
  async getRecommendationDistribution(userId: number) {
    const reports = await this.prisma.report.findMany({
      where: {
        interview: { position: { createdBy: userId } },
        recommendation: { not: null },
      },
      select: {
        recommendation: true,
      },
    });

    const distribution = {
      stronglyRecommend: 0,  // 强烈推荐
      recommend: 0,          // 推荐
      pending: 0,            // 待定
      notRecommend: 0,       // 不推荐
    };

    reports.forEach((report) => {
      switch (report.recommendation) {
        case '强烈推荐':
          distribution.stronglyRecommend++;
          break;
        case '推荐':
          distribution.recommend++;
          break;
        case '待定':
          distribution.pending++;
          break;
        case '不推荐':
          distribution.notRecommend++;
          break;
      }
    });

    return distribution;
  }

  // 获取各岗位面试统计
  async getPositionStats(userId: number) {
    const positions = await this.prisma.position.findMany({
      where: { createdBy: userId },
      select: {
        id: true,
        title: true,
        department: true,
        status: true,
        _count: {
          select: { interviews: true, questions: true },
        },
        interviews: {
          select: {
            status: true,
            report: {
              select: { overallScore: true, recommendation: true },
            },
          },
        },
      },
    });

    return positions.map((position) => {
      const completedInterviews = position.interviews.filter(
        (i) => i.status === 'COMPLETED',
      );
      const scores = completedInterviews
        .map((i) => i.report?.overallScore)
        .filter((s): s is number => s !== null && s !== undefined);
      
      const passedCount = completedInterviews.filter(
        (i) => i.report?.recommendation === '强烈推荐' || i.report?.recommendation === '推荐',
      ).length;

      return {
        id: position.id,
        title: position.title,
        department: position.department,
        status: position.status,
        interviewCount: position._count.interviews,
        questionCount: position._count.questions,
        completedCount: completedInterviews.length,
        avgScore: scores.length > 0
          ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
          : null,
        passRate: completedInterviews.length > 0
          ? Math.round((passedCount / completedInterviews.length) * 100)
          : null,
      };
    });
  }

  // 获取能力维度平均分
  async getDimensionScores(userId: number) {
    const reports = await this.prisma.report.findMany({
      where: {
        interview: { position: { createdBy: userId } },
        scores: { not: null },
      },
      select: {
        scores: true,
      },
    });

    const dimensions = {
      technical: [] as number[],
      communication: [] as number[],
      logic: [] as number[],
      teamwork: [] as number[],
      potential: [] as number[],
    };

    reports.forEach((report) => {
      try {
        const scores = JSON.parse(report.scores || '{}');
        if (scores.technical) dimensions.technical.push(scores.technical);
        if (scores.communication) dimensions.communication.push(scores.communication);
        if (scores.logic) dimensions.logic.push(scores.logic);
        if (scores.teamwork) dimensions.teamwork.push(scores.teamwork);
        if (scores.potential) dimensions.potential.push(scores.potential);
      } catch {
        // 忽略解析错误
      }
    });

    const calcAvg = (arr: number[]) =>
      arr.length > 0 ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : 0;

    return {
      technical: calcAvg(dimensions.technical),
      communication: calcAvg(dimensions.communication),
      logic: calcAvg(dimensions.logic),
      teamwork: calcAvg(dimensions.teamwork),
      potential: calcAvg(dimensions.potential),
    };
  }

  // 获取面试时长统计
  async getDurationStats(userId: number) {
    const interviews = await this.prisma.interview.findMany({
      where: {
        position: { createdBy: userId },
        status: 'COMPLETED',
        duration: { not: null },
      },
      select: {
        duration: true,
      },
    });

    const durations = interviews
      .map((i) => i.duration)
      .filter((d): d is number => d !== null);

    if (durations.length === 0) {
      return { avg: 0, min: 0, max: 0, total: 0 };
    }

    return {
      avg: Math.round(durations.reduce((a, b) => a + b, 0) / durations.length),
      min: Math.min(...durations),
      max: Math.max(...durations),
      total: durations.length,
    };
  }

  // 获取最近面试列表
  async getRecentInterviews(userId: number, limit: number = 5) {
    return this.prisma.interview.findMany({
      where: { position: { createdBy: userId } },
      orderBy: { createdAt: 'desc' },
      take: limit,
      select: {
        id: true,
        status: true,
        candidateName: true,
        candidateEmail: true,
        createdAt: true,
        position: {
          select: { id: true, title: true },
        },
        candidate: {
          select: { id: true, username: true, email: true },
        },
        report: {
          select: { overallScore: true, recommendation: true },
        },
      },
    });
  }

  // 获取完整统计数据（汇总）
  async getFullStatistics(userId: number) {
    const [
      overview,
      trend,
      scoreDistribution,
      recommendationDistribution,
      positionStats,
      dimensionScores,
      durationStats,
      recentInterviews,
    ] = await Promise.all([
      this.getOverview(userId),
      this.getInterviewTrend(userId, 30),
      this.getScoreDistribution(userId),
      this.getRecommendationDistribution(userId),
      this.getPositionStats(userId),
      this.getDimensionScores(userId),
      this.getDurationStats(userId),
      this.getRecentInterviews(userId, 5),
    ]);

    return {
      overview,
      trend,
      scoreDistribution,
      recommendationDistribution,
      positionStats,
      dimensionScores,
      durationStats,
      recentInterviews,
    };
  }
}
