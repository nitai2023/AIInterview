import { PrismaService } from '../prisma/prisma.service';
export declare class StatisticsService {
    private prisma;
    constructor(prisma: PrismaService);
    getOverview(userId: number): Promise<{
        totalInterviews: number;
        completedInterviews: number;
        pendingInterviews: number;
        inProgressInterviews: number;
        totalPositions: number;
        activePositions: number;
        totalCandidates: number;
        completionRate: number;
    }>;
    getInterviewTrend(userId: number, days?: number): Promise<{
        total: number;
        completed: number;
        date: string;
    }[]>;
    getScoreDistribution(userId: number): Promise<{
        excellent: number;
        good: number;
        qualified: number;
        average: number;
        poor: number;
    }>;
    getRecommendationDistribution(userId: number): Promise<{
        stronglyRecommend: number;
        recommend: number;
        pending: number;
        notRecommend: number;
    }>;
    getPositionStats(userId: number): Promise<{
        id: number;
        title: string;
        department: string | null;
        status: import("@prisma/client").$Enums.PositionStatus;
        interviewCount: number;
        questionCount: number;
        completedCount: number;
        avgScore: number | null;
        passRate: number | null;
    }[]>;
    getDimensionScores(userId: number): Promise<{
        technical: number;
        communication: number;
        logic: number;
        teamwork: number;
        potential: number;
    }>;
    getDurationStats(userId: number): Promise<{
        avg: number;
        min: number;
        max: number;
        total: number;
    }>;
    getRecentInterviews(userId: number, limit?: number): Promise<{
        position: {
            id: number;
            title: string;
        };
        report: {
            recommendation: string | null;
            overallScore: number | null;
        } | null;
        id: number;
        createdAt: Date;
        status: import("@prisma/client").$Enums.InterviewStatus;
        candidate: {
            email: string;
            username: string;
            id: number;
        } | null;
        candidateName: string | null;
        candidateEmail: string | null;
    }[]>;
    getFullStatistics(userId: number): Promise<{
        overview: {
            totalInterviews: number;
            completedInterviews: number;
            pendingInterviews: number;
            inProgressInterviews: number;
            totalPositions: number;
            activePositions: number;
            totalCandidates: number;
            completionRate: number;
        };
        trend: {
            total: number;
            completed: number;
            date: string;
        }[];
        scoreDistribution: {
            excellent: number;
            good: number;
            qualified: number;
            average: number;
            poor: number;
        };
        recommendationDistribution: {
            stronglyRecommend: number;
            recommend: number;
            pending: number;
            notRecommend: number;
        };
        positionStats: {
            id: number;
            title: string;
            department: string | null;
            status: import("@prisma/client").$Enums.PositionStatus;
            interviewCount: number;
            questionCount: number;
            completedCount: number;
            avgScore: number | null;
            passRate: number | null;
        }[];
        dimensionScores: {
            technical: number;
            communication: number;
            logic: number;
            teamwork: number;
            potential: number;
        };
        durationStats: {
            avg: number;
            min: number;
            max: number;
            total: number;
        };
        recentInterviews: {
            position: {
                id: number;
                title: string;
            };
            report: {
                recommendation: string | null;
                overallScore: number | null;
            } | null;
            id: number;
            createdAt: Date;
            status: import("@prisma/client").$Enums.InterviewStatus;
            candidate: {
                email: string;
                username: string;
                id: number;
            } | null;
            candidateName: string | null;
            candidateEmail: string | null;
        }[];
    }>;
}
