import { PrismaService } from '../prisma/prisma.service';
export declare class UploadService {
    private prisma;
    constructor(prisma: PrismaService);
    saveInterviewVideo(interviewId: number, file: Express.Multer.File): Promise<string>;
    saveAnswerAudio(interviewId: number, questionId: number, file: Express.Multer.File): Promise<string>;
}
