import { UploadService } from './upload.service';
export declare class UploadController {
    private uploadService;
    constructor(uploadService: UploadService);
    uploadInterviewVideo(interviewId: number, file: Express.Multer.File): Promise<{
        url: string;
        message: string;
    }>;
    uploadAnswerAudio(interviewId: number, questionId: number, file: Express.Multer.File): Promise<{
        url: string;
        message: string;
    }>;
}
