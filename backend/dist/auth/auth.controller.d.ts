import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { SwitchRoleDto } from './dto/switch-role.dto';
export declare class AuthController {
    private authService;
    constructor(authService: AuthService);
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
    getProfile(req: any): Promise<{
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
    switchRole(req: any, dto: SwitchRoleDto): Promise<{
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
