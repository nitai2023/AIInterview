import { AnswerService } from './answer.service';
import { CreateAnswerDto } from './dto/create-answer.dto';
export declare class AnswerController {
    private answerService;
    constructor(answerService: AnswerService);
    create(interviewId: number, dto: CreateAnswerDto): Promise<{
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
    }>;
    findAll(interviewId: number): Promise<({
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
    })[]>;
    analyze(interviewId: number, answerId: number): Promise<{
        aiAnalysis: any;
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
    }>;
    submitFollowUp(interviewId: number, answerId: number, content: string): Promise<{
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
    }>;
}
