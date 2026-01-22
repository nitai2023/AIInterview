import { IsString, IsOptional, IsArray, IsEnum } from 'class-validator';
import { PositionStatus } from '@prisma/client';

export class CreatePositionDto {
  @IsString()
  title: string;

  @IsOptional()
  @IsString()
  department?: string;

  @IsString()
  jd: string;

  @IsOptional()
  @IsArray()
  skills?: string[];

  @IsOptional()
  @IsEnum(PositionStatus)
  status?: PositionStatus;
}
