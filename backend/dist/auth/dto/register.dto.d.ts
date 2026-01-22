import { UserRole } from '@prisma/client';
export declare class RegisterDto {
    email: string;
    username: string;
    password: string;
    role?: UserRole;
    company?: string;
}
