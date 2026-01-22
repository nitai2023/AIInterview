import { PositionStatus } from '@prisma/client';
export declare class CreatePositionDto {
    title: string;
    department?: string;
    jd: string;
    skills?: string[];
    status?: PositionStatus;
}
