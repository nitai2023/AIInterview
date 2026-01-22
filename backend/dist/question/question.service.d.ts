import { PrismaService } from '../prisma/prisma.service';
import { CreateQuestionDto } from './dto/create-question.dto';
import { UpdateQuestionDto } from './dto/update-question.dto';
export declare class QuestionService {
    private prisma;
    constructor(prisma: PrismaService);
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
    createMany(positionId: number, questions: CreateQuestionDto[]): Promise<import("@prisma/client").Prisma.BatchPayload>;
    findByPosition(positionId: number): Promise<{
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
    reorder(positionId: number, questionIds: number[]): Promise<{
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
