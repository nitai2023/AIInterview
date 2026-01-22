import { InterviewService } from './interview.service';
import { CreateInterviewDto, PublicInterviewDto } from './dto/create-interview.dto';
import { InterviewStatus } from '@prisma/client';
export declare class InterviewController {
    private interviewService;
    constructor(interviewService: InterviewService);
    create(dto: CreateInterviewDto): Promise<{
        position: {
            id: number;
            title: string;
        };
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
    }>;
    createPublic(dto: PublicInterviewDto): Promise<{
        position: {
            id: number;
            title: string;
            department: string | null;
        };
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
    }>;
    findAll(userId: number, status?: InterviewStatus): Promise<({
        position: {
            id: number;
            title: string;
        };
        report: {
            id: number;
            overallScore: number | null;
        } | null;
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
    })[]>;
    findMyInterviews(userId: number): Promise<({
        position: {
            id: number;
            title: string;
            department: string | null;
        };
        report: {
            id: number;
            overallScore: number | null;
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
    })[]>;
    getStatistics(userId: number): Promise<{
        total: number;
        pending: number;
        inProgress: number;
        completed: number;
    }>;
    joinByCode(code: string): Promise<{
        position: {
            id: number;
            title: string;
            department: string | null;
        };
        candidate: {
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
    }>;
    findOne(id: number): Promise<{
        position: {
            questions: {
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
            }[];
        } & {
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
        report: {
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
        } | null;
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
    }>;
    start(id: number): Promise<{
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
    }>;
    complete(id: number): Promise<{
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
    }>;
    cancel(id: number): Promise<{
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
    }>;
}
