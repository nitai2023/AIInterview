import { StatisticsService } from './statistics.service';
export declare class StatisticsController {
    private statisticsService;
    constructor(statisticsService: StatisticsService);
    getOverview(req: {
        user: {
            userId: number;
        };
    }): Promise<{
        totalInterviews: number;
        completedInterviews: number;
        pendingInterviews: number;
        inProgressInterviews: number;
        totalPositions: number;
        activePositions: number;
        totalCandidates: number;
        completionRate: number;
    }>;
    getTrend(req: {
        user: {
            userId: number;
        };
    }, days?: string): Promise<{
        total: number;
        completed: number;
        date: string;
    }[]>;
    getScoreDistribution(req: {
        user: {
            userId: number;
        };
    }): Promise<{
        excellent: number;
        good: number;
        qualified: number;
        average: number;
        poor: number;
    }>;
    getRecommendationDistribution(req: {
        user: {
            userId: number;
        };
    }): Promise<{
        stronglyRecommend: number;
        recommend: number;
        pending: number;
        notRecommend: number;
    }>;
    getPositionStats(req: {
        user: {
            userId: number;
        };
    }): Promise<{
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
    getDimensionScores(req: {
        user: {
            userId: number;
        };
    }): Promise<{
        technical: number;
        communication: number;
        logic: number;
        teamwork: number;
        potential: number;
    }>;
    getDurationStats(req: {
        user: {
            userId: number;
        };
    }): Promise<{
        avg: number;
        min: number;
        max: number;
        total: number;
    }>;
    getRecentInterviews(req: {
        user: {
            userId: number;
        };
    }, limit?: string): Promise<{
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
    getFullStatistics(req: {
        user: {
            userId: number;
        };
    }): Promise<{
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
