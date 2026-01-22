import { Controller, Get, UseGuards, Request, Query } from '@nestjs/common';
import { StatisticsService } from './statistics.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';

@Controller('statistics')
@UseGuards(JwtAuthGuard, RolesGuard)
export class StatisticsController {
  constructor(private statisticsService: StatisticsService) {}

  // 获取综合概览数据
  @Get('overview')
  @Roles('HR', 'ADMIN')
  getOverview(@Request() req: { user: { userId: number } }) {
    return this.statisticsService.getOverview(req.user.userId);
  }

  // 获取面试趋势
  @Get('trend')
  @Roles('HR', 'ADMIN')
  getTrend(
    @Request() req: { user: { userId: number } },
    @Query('days') days?: string,
  ) {
    return this.statisticsService.getInterviewTrend(
      req.user.userId,
      days ? parseInt(days) : 30,
    );
  }

  // 获取评分分布
  @Get('score-distribution')
  @Roles('HR', 'ADMIN')
  getScoreDistribution(@Request() req: { user: { userId: number } }) {
    return this.statisticsService.getScoreDistribution(req.user.userId);
  }

  // 获取录用建议分布
  @Get('recommendation-distribution')
  @Roles('HR', 'ADMIN')
  getRecommendationDistribution(@Request() req: { user: { userId: number } }) {
    return this.statisticsService.getRecommendationDistribution(req.user.userId);
  }

  // 获取岗位统计
  @Get('positions')
  @Roles('HR', 'ADMIN')
  getPositionStats(@Request() req: { user: { userId: number } }) {
    return this.statisticsService.getPositionStats(req.user.userId);
  }

  // 获取能力维度评分
  @Get('dimensions')
  @Roles('HR', 'ADMIN')
  getDimensionScores(@Request() req: { user: { userId: number } }) {
    return this.statisticsService.getDimensionScores(req.user.userId);
  }

  // 获取面试时长统计
  @Get('duration')
  @Roles('HR', 'ADMIN')
  getDurationStats(@Request() req: { user: { userId: number } }) {
    return this.statisticsService.getDurationStats(req.user.userId);
  }

  // 获取最近面试
  @Get('recent')
  @Roles('HR', 'ADMIN')
  getRecentInterviews(
    @Request() req: { user: { userId: number } },
    @Query('limit') limit?: string,
  ) {
    return this.statisticsService.getRecentInterviews(
      req.user.userId,
      limit ? parseInt(limit) : 5,
    );
  }

  // 获取完整统计数据
  @Get('full')
  @Roles('HR', 'ADMIN')
  getFullStatistics(@Request() req: { user: { userId: number } }) {
    return this.statisticsService.getFullStatistics(req.user.userId);
  }
}
