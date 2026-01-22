import { IsInt, IsString, IsOptional } from 'class-validator';

export class CreateAnswerDto {
  @IsInt()
  questionId: number;

  @IsString()
  content: string;

  @IsOptional()
  @IsString()
  audioUrl?: string;
}

export class AnalyzeAnswerDto {
  @IsInt()
  answerId: number;
}
