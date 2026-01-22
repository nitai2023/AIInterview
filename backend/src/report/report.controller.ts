import { Controller, Get, Post, Param, UseGuards, ParseIntPipe } from '@nestjs/common';
import { ReportService } from './report.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '@prisma/client';

@Controller('reports')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.HR, UserRole.ADMIN)
export class ReportController {
  constructor(private reportService: ReportService) {}

  @Post('generate/:interviewId')
  async generate(@Param('interviewId', ParseIntPipe) interviewId: number) {
    return this.reportService.generate(interviewId);
  }

  @Get(':interviewId')
  async findByInterview(@Param('interviewId', ParseIntPipe) interviewId: number) {
    return this.reportService.findByInterview(interviewId);
  }
}
