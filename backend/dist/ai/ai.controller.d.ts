import { AiService } from './ai.service';
export declare class AiController {
    private aiService;
    constructor(aiService: AiService);
    generateQuestions(dto: {
        jd: string;
        count?: number;
    }): Promise<any>;
    analyzeAnswer(dto: {
        question: string;
        answer: string;
        context?: string;
    }): Promise<any>;
    generateReport(dto: {
        position: string;
        answers: Array<{
            question: string;
            answer: string;
            score: number;
        }>;
    }): Promise<any>;
    transcribe(dto: {
        audioUrl: string;
    }): Promise<{
        text: string;
        duration: number;
    }>;
}
