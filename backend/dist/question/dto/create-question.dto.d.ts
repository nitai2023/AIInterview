import { QuestionType } from '@prisma/client';
export declare class CreateQuestionDto {
    content: string;
    type: QuestionType;
    difficulty?: number;
    category?: string;
    followUps?: string[];
    orderNum?: number;
}
