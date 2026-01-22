import { PositionService } from './position.service';
import { CreatePositionDto } from './dto/create-position.dto';
import { UpdatePositionDto } from './dto/update-position.dto';
export declare class PositionController {
    private positionService;
    constructor(positionService: PositionService);
    create(userId: number, dto: CreatePositionDto): Promise<{
        creator: {
            username: string;
            id: number;
        };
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
    }>;
    findAll(userId: number): Promise<({
        _count: {
            interviews: number;
            questions: number;
        };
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
    })[]>;
    getStatistics(userId: number): Promise<{
        total: number;
        active: number;
        closed: number;
    }>;
    findByInviteCode(code: string): Promise<{
        id: number;
        _count: {
            questions: number;
        };
        title: string;
        department: string | null;
        jd: string;
        skills: string | null;
        status: import("@prisma/client").$Enums.PositionStatus;
    }>;
    findOne(id: number, userId: number): Promise<{
        _count: {
            interviews: number;
        };
        creator: {
            username: string;
            id: number;
        };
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
    }>;
    update(id: number, userId: number, dto: UpdatePositionDto): Promise<{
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
    }>;
    remove(id: number, userId: number): Promise<{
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
    }>;
    generateInviteCode(id: number, userId: number): Promise<{
        inviteCode: string;
    }>;
}
