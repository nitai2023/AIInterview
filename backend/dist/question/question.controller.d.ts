import { QuestionService } from './question.service';
import { CreateQuestionDto } from './dto/create-question.dto';
import { UpdateQuestionDto } from './dto/update-question.dto';
import { AiService } from '../ai/ai.service';
import { PrismaService } from '../prisma/prisma.service';
export declare class QuestionController {
    private questionService;
    private aiService;
    private prisma;
    constructor(questionService: QuestionService, aiService: AiService, prisma: PrismaService);
    create(positionId: number, dto: CreateQuestionDto): Promise<{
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
    }>;
    createMany(positionId: number, dto: {
        questions: CreateQuestionDto[];
    }): Promise<import("@prisma/client").Prisma.BatchPayload>;
    generateByAi(positionId: number, dto: {
        count?: number;
    }): Promise<{
        taskId: string;
        status: string;
    }>;
    private executeGenerate;
    getGenerateStatus(positionId: number): Promise<{
        status: string;
        questions?: undefined;
        error?: undefined;
    } | {
        status: string;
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
        error?: undefined;
    } | {
        status: string;
        error: string | undefined;
        questions?: undefined;
    }>;
    findAll(positionId: number): Promise<{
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
    }[]>;
    reorder(positionId: number, dto: {
        questionIds: number[];
    }): Promise<{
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
    }[]>;
}
export declare class QuestionDetailController {
    private questionService;
    constructor(questionService: QuestionService);
    findOne(id: number): Promise<{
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
    } & {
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
    }>;
    update(id: number, dto: UpdateQuestionDto): Promise<{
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
    }>;
    remove(id: number): Promise<{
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
    }>;
}
