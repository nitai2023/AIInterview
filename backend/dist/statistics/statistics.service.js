"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.StatisticsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let StatisticsService = class StatisticsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getOverview(userId) {
        const [totalInterviews, completedInterviews, pendingInterviews, inProgressInterviews, totalPositions, activePositions, totalCandidates,] = await Promise.all([
            this.prisma.interview.count({
                where: { position: { createdBy: userId } },
            }),
            this.prisma.interview.count({
                where: { position: { createdBy: userId }, status: 'COMPLETED' },
            }),
            this.prisma.interview.count({
                where: { position: { createdBy: userId }, status: 'PENDING' },
            }),
            this.prisma.interview.count({
                where: { position: { createdBy: userId }, status: 'IN_PROGRESS' },
            }),
            this.prisma.position.count({
                where: { createdBy: userId },
            }),
            this.prisma.position.count({
                where: { createdBy: userId, status: 'ACTIVE' },
            }),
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
    async getInterviewTrend(userId, days = 30) {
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
        const trendMap = new Map();
        for (let i = 0; i < days; i++) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];
            trendMap.set(dateStr, { total: 0, completed: 0 });
        }
        interviews.forEach((interview) => {
            const dateStr = interview.createdAt.toISOString().split('T')[0];
            const current = trendMap.get(dateStr) || { total: 0, completed: 0 };
            current.total++;
            if (interview.status === 'COMPLETED') {
                current.completed++;
            }
            trendMap.set(dateStr, current);
        });
        return Array.from(trendMap.entries())
            .map(([date, data]) => ({ date, ...data }))
            .sort((a, b) => a.date.localeCompare(b.date));
    }
    async getScoreDistribution(userId) {
        const reports = await this.prisma.report.findMany({
            where: {
                interview: { position: { createdBy: userId } },
                overallScore: { not: null },
            },
            select: {
                overallScore: true,
            },
        });
        const distribution = {
            excellent: 0,
            good: 0,
            qualified: 0,
            average: 0,
            poor: 0,
        };
        reports.forEach((report) => {
            const score = report.overallScore || 0;
            if (score >= 90)
                distribution.excellent++;
            else if (score >= 80)
                distribution.good++;
            else if (score >= 70)
                distribution.qualified++;
            else if (score >= 60)
                distribution.average++;
            else
                distribution.poor++;
        });
        return distribution;
    }
    async getRecommendationDistribution(userId) {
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
            stronglyRecommend: 0,
            recommend: 0,
            pending: 0,
            notRecommend: 0,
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
    async getPositionStats(userId) {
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
            const completedInterviews = position.interviews.filter((i) => i.status === 'COMPLETED');
            const scores = completedInterviews
                .map((i) => i.report?.overallScore)
                .filter((s) => s !== null && s !== undefined);
            const passedCount = completedInterviews.filter((i) => i.report?.recommendation === '强烈推荐' || i.report?.recommendation === '推荐').length;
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
    async getDimensionScores(userId) {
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
            technical: [],
            communication: [],
            logic: [],
            teamwork: [],
            potential: [],
        };
        reports.forEach((report) => {
            try {
                const scores = JSON.parse(report.scores || '{}');
                if (scores.technical)
                    dimensions.technical.push(scores.technical);
                if (scores.communication)
                    dimensions.communication.push(scores.communication);
                if (scores.logic)
                    dimensions.logic.push(scores.logic);
                if (scores.teamwork)
                    dimensions.teamwork.push(scores.teamwork);
                if (scores.potential)
                    dimensions.potential.push(scores.potential);
            }
            catch {
            }
        });
        const calcAvg = (arr) => arr.length > 0 ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : 0;
        return {
            technical: calcAvg(dimensions.technical),
            communication: calcAvg(dimensions.communication),
            logic: calcAvg(dimensions.logic),
            teamwork: calcAvg(dimensions.teamwork),
            potential: calcAvg(dimensions.potential),
        };
    }
    async getDurationStats(userId) {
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
            .filter((d) => d !== null);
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
    async getRecentInterviews(userId, limit = 5) {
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
    async getFullStatistics(userId) {
        const [overview, trend, scoreDistribution, recommendationDistribution, positionStats, dimensionScores, durationStats, recentInterviews,] = await Promise.all([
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
};
exports.StatisticsService = StatisticsService;
exports.StatisticsService = StatisticsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], StatisticsService);
//# sourceMappingURL=statistics.service.js.map