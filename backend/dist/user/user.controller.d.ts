import { UserService } from './user.service';
export declare class UserController {
    private userService;
    constructor(userService: UserService);
    getProfile(userId: number): Promise<{
        email: string;
        username: string;
        role: import("@prisma/client").$Enums.UserRole;
        company: string | null;
        id: number;
        avatar: string | null;
        phone: string | null;
        createdAt: Date;
    } | null>;
    updateProfile(userId: number, data: {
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
    getUser(id: number): Promise<{
        email: string;
        username: string;
        role: import("@prisma/client").$Enums.UserRole;
        company: string | null;
        id: number;
        avatar: string | null;
        phone: string | null;
        createdAt: Date;
    } | null>;
}
