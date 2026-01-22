import { IsNumber, IsOptional, IsString, IsEmail } from 'class-validator';

export class CreateInterviewDto {
  @IsNumber()
  positionId: number;

  @IsNumber()
  @IsOptional()
  candidateId?: number;

  @IsString()
  @IsOptional()
  candidateName?: string;

  @IsEmail()
  @IsOptional()
  candidateEmail?: string;

  @IsString()
  @IsOptional()
  candidatePhone?: string;
}

// 公开面试：候选人填写信息
export class PublicInterviewDto {
  @IsString()
  positionInviteCode: string;

  @IsString()
  name: string;

  @IsEmail()
  email: string;

  @IsString()
  @IsOptional()
  phone?: string;
}
