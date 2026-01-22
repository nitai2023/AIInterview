import { ConfigService } from '@nestjs/config';
export declare class AiService {
    private configService;
    private apiKey;
    private baseUrl;
    constructor(configService: ConfigService);
    private chat;
    generateQuestions(jd: string, count?: number): Promise<any>;
    private getDefaultQuestions;
    analyzeAnswer(question: string, answer: string, context?: string): Promise<any>;
    generateReport(interviewData: {
        position: string;
        answers: Array<{
            question: string;
            answer: string;
            score: number;
        }>;
    }): Promise<any>;
    transcribe(audioUrl: string): Promise<{
        text: string;
        duration: number;
    }>;
    interviewChat(params: {
        positionTitle: string;
        jd: string;
        currentQuestion: string;
        conversationHistory: Array<{
            role: 'interviewer' | 'candidate';
            content: string;
        }>;
        candidateAnswer: string;
        maxFollowUps?: number;
        currentFollowUpCount?: number;
    }): Promise<any>;
    generateOpening(positionTitle: string, candidateName: string): Promise<string>;
    generateClosing(candidateName: string): Promise<string>;
}
