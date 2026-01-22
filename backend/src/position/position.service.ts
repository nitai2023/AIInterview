import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePositionDto } from './dto/create-position.dto';
import { UpdatePositionDto } from './dto/update-position.dto';
import { randomBytes } from 'crypto';

@Injectable()
export class PositionService {
  constructor(private prisma: PrismaService) {}

  async create(userId: number, dto: CreatePositionDto) {
    return this.prisma.position.create({
      data: {
        ...dto,
        skills: dto.skills ? JSON.stringify(dto.skills) : null,
        createdBy: userId,
      },
      include: {
        creator: {
          select: { id: true, username: true },
        },
      },
    });
  }

  async findAll(userId: number) {
    return this.prisma.position.findMany({
      where: { createdBy: userId },
      include: {
        _count: {
          select: { questions: true, interviews: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: number, userId: number) {
    const position = await this.prisma.position.findUnique({
      where: { id },
      include: {
        creator: {
          select: { id: true, username: true },
        },
        questions: {
          orderBy: { orderNum: 'asc' },
        },
        _count: {
          select: { interviews: true },
        },
      },
    });

    if (!position) {
      throw new NotFoundException('岗位不存在');
    }

    if (position.createdBy !== userId) {
      throw new ForbiddenException('无权访问此岗位');
    }

    return position;
  }

  async update(id: number, userId: number, dto: UpdatePositionDto) {
    await this.findOne(id, userId);

    const updateData: any = { ...dto };
    if (dto.skills) {
      updateData.skills = JSON.stringify(dto.skills);
    }

    return this.prisma.position.update({
      where: { id },
      data: updateData,
    });
  }

  async remove(id: number, userId: number) {
    await this.findOne(id, userId);

    return this.prisma.position.delete({
      where: { id },
    });
  }

  async getStatistics(userId: number) {
    const [total, active, closed] = await Promise.all([
      this.prisma.position.count({ where: { createdBy: userId } }),
      this.prisma.position.count({ where: { createdBy: userId, status: 'ACTIVE' } }),
      this.prisma.position.count({ where: { createdBy: userId, status: 'CLOSED' } }),
    ]);

    return { total, active, closed };
  }

  // 生成或获取面试邀请码
  async generateInviteCode(id: number, userId: number) {
    const position = await this.findOne(id, userId);

    if (position.inviteCode) {
      return { inviteCode: position.inviteCode };
    }

    const inviteCode = randomBytes(5).toString('hex');
    await this.prisma.position.update({
      where: { id },
      data: { inviteCode },
    });

    return { inviteCode };
  }

  // 通过邀请码获取岗位信息（公开）
  async findByInviteCode(code: string) {
    const position = await this.prisma.position.findUnique({
      where: { inviteCode: code },
      select: {
        id: true,
        title: true,
        department: true,
        jd: true,
        skills: true,
        status: true,
        _count: { select: { questions: true } },
      },
    });

    if (!position) {
      throw new NotFoundException('邀请链接无效');
    }

    if (position.status !== 'ACTIVE') {
      throw new ForbiddenException('该岗位已关闭招聘');
    }

    return position;
  }
}
