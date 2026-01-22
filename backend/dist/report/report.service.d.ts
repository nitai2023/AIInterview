import { PrismaService } from '../prisma/prisma.service';
import { AiService } from '../ai/ai.service';
export declare class ReportService {
    private prisma;
    private aiService;
    constructor(prisma: PrismaService, aiService: AiService);
    generate(interviewId: number): Promise<{
        id: number;
        createdAt: Date;
        updatedAt: Date;
        interviewId: number;
        summary: string | null;
        scores: string | null;
        radar: string | null;
        highlights: string | null;
        recommendation: string | null;
        overallScore: number | null;
    }>;
    findByInterview(interviewId: number): Promise<{
        interview: {
            position: {
                id: number;
                createdAt: Date;
                updatedAt: Date;
                title: string;
                department: string | null;
                jd: string;
                skills: string | null;
                status: import("@prisma/client").$Enums.PositionStatus;
                inviteCode: string | null;
                createdBy: number;
            };
            answers: ({
                question: {
                    id: number;
                    createdAt: Date;
                    updatedAt: Date;
                    orderNum: number;
                    content: string;
                    type: import("@prisma/client").$Enums.QuestionType;
                    difficulty: number;
                    category: string | null;
                    followUps: string | null;
                    positionId: number;
                };
            } & {
                id: number;
                createdAt: Date;
                updatedAt: Date;
                content: string | null;
                followUps: string | null;
                duration: number | null;
                interviewId: number;
                questionId: number;
                audioUrl: string | null;
                score: number | null;
                analysis: string | null;
            })[];
            candidate: {
                email: string;
                username: string;
                id: number;
            } | null;
        } & {
            id: number;
            createdAt: Date;
            updatedAt: Date;
            status: import("@prisma/client").$Enums.InterviewStatus;
            inviteCode: string;
            positionId: number;
            candidateId: number | null;
            candidateName: string | null;
            candidateEmail: string | null;
            candidatePhone: string | null;
            inviteExpireAt: Date | null;
            startTime: Date | null;
            endTime: Date | null;
            duration: number | null;
            videoUrl: string | null;
        };
    } & {
        id: number;
        createdAt: Date;
        updatedAt: Date;
        interviewId: number;
        summary: string | null;
        scores: string | null;
        radar: string | null;
        highlights: string | null;
        recommendation: string | null;
        overallScore: number | null;
    }>;
}
