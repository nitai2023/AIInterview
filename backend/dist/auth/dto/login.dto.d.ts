import { UserRole } from '@prisma/client';
export declare class LoginDto {
    username: string;
    password: string;
    role?: UserRole;
}
