import { PrismaService } from '../prisma/prisma.service';
import { UserRole } from '@prisma/client';
export declare class UserService {
    private prisma;
    constructor(prisma: PrismaService);
    findById(id: number): Promise<{
        email: string;
        username: string;
        role: import("@prisma/client").$Enums.UserRole;
        company: string | null;
        id: number;
        avatar: string | null;
        phone: string | null;
        createdAt: Date;
    } | null>;
    findByEmail(email: string): Promise<{
        email: string;
        username: string;
        password: string;
        role: import("@prisma/client").$Enums.UserRole;
        company: string | null;
        id: number;
        avatar: string | null;
        phone: string | null;
        createdAt: Date;
        updatedAt: Date;
    } | null>;
    findByUsername(username: string): Promise<{
        email: string;
        username: string;
        password: string;
        role: import("@prisma/client").$Enums.UserRole;
        company: string | null;
        id: number;
        avatar: string | null;
        phone: string | null;
        createdAt: Date;
        updatedAt: Date;
    } | null>;
    findAll(role?: UserRole): Promise<{
        email: string;
        username: string;
        role: import("@prisma/client").$Enums.UserRole;
        company: string | null;
        id: number;
        avatar: string | null;
        createdAt: Date;
    }[]>;
    updateProfile(id: number, data: {
        avatar?: string;
        company?: string;
        phone?: string;
    }): Promise<{
        email: string;
        username: string;
        role: import("@prisma/client").$Enums.UserRole;
        company: string | null;
        id: number;
        avatar: string | null;
        phone: string | null;
    }>;
}
