import { IsString, IsEnum, IsOptional, IsInt, IsArray, Min, Max } from 'class-validator';
import { QuestionType } from '@prisma/client';

export class CreateQuestionDto {
  @IsString()
  content: string;

  @IsEnum(QuestionType)
  type: QuestionType;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(5)
  difficulty?: number;

  @IsOptional()
  @IsString()
  category?: string;

  @IsOptional()
  @IsArray()
  followUps?: string[];

  @IsOptional()
  @IsInt()
  orderNum?: number;
}
