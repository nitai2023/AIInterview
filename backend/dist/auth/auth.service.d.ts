import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
export declare class AuthService {
    private prisma;
    private jwtService;
    constructor(prisma: PrismaService, jwtService: JwtService);
    register(registerDto: RegisterDto): Promise<{
        message: string;
        user: {
            email: string;
            username: string;
            role: import("@prisma/client").$Enums.UserRole;
            company: string | null;
            id: number;
            avatar: string | null;
            phone: string | null;
            createdAt: Date;
            updatedAt: Date;
        };
    }>;
    login(loginDto: LoginDto): Promise<{
        message: string;
        accessToken: string;
        user: {
            currentRole: import("@prisma/client").$Enums.UserRole;
            email: string;
            username: string;
            role: import("@prisma/client").$Enums.UserRole;
            company: string | null;
            id: number;
            avatar: string | null;
            phone: string | null;
            createdAt: Date;
            updatedAt: Date;
        };
    }>;
    getProfile(userId: number): Promise<{
        email: string;
        username: string;
        role: import("@prisma/client").$Enums.UserRole;
        company: string | null;
        id: number;
        avatar: string | null;
        phone: string | null;
        createdAt: Date;
        updatedAt: Date;
    }>;
    switchRole(userId: number, role: string): Promise<{
        message: string;
        accessToken: string;
        user: {
            currentRole: string;
            email: string;
            username: string;
            role: import("@prisma/client").$Enums.UserRole;
            company: string | null;
            id: number;
            avatar: string | null;
            phone: string | null;
            createdAt: Date;
            updatedAt: Date;
        };
    }>;
}
