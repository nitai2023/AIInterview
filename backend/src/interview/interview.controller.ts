import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import { InterviewService } from './interview.service';
import { CreateInterviewDto, PublicInterviewDto } from './dto/create-interview.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { UserRole, InterviewStatus } from '@prisma/client';

@Controller('interviews')
export class InterviewController {
  constructor(private interviewService: InterviewService) {}

  // HR 创建面试
  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.HR, UserRole.ADMIN)
  async create(@Body() dto: CreateInterviewDto) {
    return this.interviewService.create(dto);
  }

  // 公开接口：候选人通过链接创建面试
  @Post('public')
  async createPublic(@Body() dto: PublicInterviewDto) {
    return this.interviewService.createPublic(dto);
  }

  // HR 获取面试列表
  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.HR, UserRole.ADMIN)
  async findAll(
    @CurrentUser('id') userId: number,
    @Query('status') status?: InterviewStatus,
  ) {
    return this.interviewService.findAll(userId, status);
  }

  // 候选人获取自己的面试
  @Get('my')
  @UseGuards(JwtAuthGuard)
  async findMyInterviews(@CurrentUser('id') userId: number) {
    return this.interviewService.findByCandidate(userId);
  }

  @Get('statistics')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.HR, UserRole.ADMIN)
  async getStatistics(@CurrentUser('id') userId: number) {
    return this.interviewService.getStatistics(userId);
  }

  // 公开接口：通过邀请码进入面试
  @Get('join/:code')
  async joinByCode(@Param('code') code: string) {
    return this.interviewService.findByInviteCode(code);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.interviewService.findOne(id);
  }

  @Post(':id/start')
  @UseGuards(JwtAuthGuard)
  async start(@Param('id', ParseIntPipe) id: number) {
    return this.interviewService.start(id);
  }

  @Post(':id/complete')
  @UseGuards(JwtAuthGuard)
  async complete(@Param('id', ParseIntPipe) id: number) {
    return this.interviewService.complete(id);
  }

  @Post(':id/cancel')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.HR, UserRole.ADMIN)
  async cancel(@Param('id', ParseIntPipe) id: number) {
    return this.interviewService.cancel(id);
  }
}
