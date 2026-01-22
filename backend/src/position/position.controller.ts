import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import { PositionService } from './position.service';
import { CreatePositionDto } from './dto/create-position.dto';
import { UpdatePositionDto } from './dto/update-position.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { UserRole } from '@prisma/client';

@Controller('positions')
export class PositionController {
  constructor(private positionService: PositionService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.HR, UserRole.ADMIN)
  async create(@CurrentUser('id') userId: number, @Body() dto: CreatePositionDto) {
    return this.positionService.create(userId, dto);
  }

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.HR, UserRole.ADMIN)
  async findAll(@CurrentUser('id') userId: number) {
    return this.positionService.findAll(userId);
  }

  @Get('statistics')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.HR, UserRole.ADMIN)
  async getStatistics(@CurrentUser('id') userId: number) {
    return this.positionService.getStatistics(userId);
  }

  // 公开接口：通过邀请码获取岗位信息
  @Get('invite/:code')
  async findByInviteCode(@Param('code') code: string) {
    return this.positionService.findByInviteCode(code);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.HR, UserRole.ADMIN)
  async findOne(@Param('id', ParseIntPipe) id: number, @CurrentUser('id') userId: number) {
    return this.positionService.findOne(id, userId);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.HR, UserRole.ADMIN)
  async update(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser('id') userId: number,
    @Body() dto: UpdatePositionDto,
  ) {
    return this.positionService.update(id, userId, dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.HR, UserRole.ADMIN)
  async remove(@Param('id', ParseIntPipe) id: number, @CurrentUser('id') userId: number) {
    return this.positionService.remove(id, userId);
  }

  // 生成面试邀请链接
  @Post(':id/invite-code')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.HR, UserRole.ADMIN)
  async generateInviteCode(@Param('id', ParseIntPipe) id: number, @CurrentUser('id') userId: number) {
    return this.positionService.generateInviteCode(id, userId);
  }
}
