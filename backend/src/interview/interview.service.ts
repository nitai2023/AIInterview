import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateInterviewDto, PublicInterviewDto } from './dto/create-interview.dto';
import { InterviewStatus } from '@prisma/client';
import { randomBytes } from 'crypto';

@Injectable()
export class InterviewService {
  constructor(private prisma: PrismaService) {}

  // HR 创建面试（指定候选人）
  async create(dto: CreateInterviewDto) {
    const inviteCode = randomBytes(5).toString('hex');
    const inviteExpireAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7天后过期

    return this.prisma.interview.create({
      data: {
        positionId: dto.positionId,
        candidateId: dto.candidateId,
        candidateName: dto.candidateName,
        candidateEmail: dto.candidateEmail,
        candidatePhone: dto.candidatePhone,
        inviteCode,
        inviteExpireAt,
      },
      include: {
        position: { select: { id: true, title: true } },
        candidate: { select: { id: true, username: true, email: true } },
      },
    });
  }

  // 公开链接：候选人自助创建面试
  async createPublic(dto: PublicInterviewDto) {
    // 通过邀请码找岗位
    const position = await this.prisma.position.findUnique({
      where: { inviteCode: dto.positionInviteCode },
      include: { _count: { select: { questions: true } } },
    });

    if (!position) {
      throw new NotFoundException('邀请链接无效');
    }

    if (position.status !== 'ACTIVE') {
      throw new BadRequestException('该岗位已关闭招聘');
    }

    if (position._count.questions === 0) {
      throw new BadRequestException('该岗位尚未配置面试题目');
    }

    // 检查是否已存在该邮箱的面试记录（避免重复）
    const existing = await this.prisma.interview.findFirst({
      where: {
        positionId: position.id,
        candidateEmail: dto.email,
        status: { in: ['PENDING', 'IN_PROGRESS'] },
      },
    });

    if (existing) {
      // 返回已存在的面试
      return this.findOne(existing.id);
    }

    const inviteCode = randomBytes(5).toString('hex');

    const interview = await this.prisma.interview.create({
      data: {
        positionId: position.id,
        candidateName: dto.name,
        candidateEmail: dto.email,
        candidatePhone: dto.phone,
        inviteCode,
      },
      include: {
        position: { select: { id: true, title: true, department: true } },
      },
    });

    return interview;
  }

  // HR 获取面试列表
  async findAll(userId: number, status?: InterviewStatus) {
    return this.prisma.interview.findMany({
      where: {
        position: { createdBy: userId },
        ...(status && { status }),
      },
      include: {
        position: { select: { id: true, title: true } },
        candidate: { select: { id: true, username: true, email: true } },
        report: { select: { id: true, overallScore: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  // 候选人获取自己的面试列表
  async findByCandidate(candidateId: number) {
    return this.prisma.interview.findMany({
      where: { candidateId },
      include: {
        position: { select: { id: true, title: true, department: true } },
        report: { select: { id: true, overallScore: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: number) {
    const interview = await this.prisma.interview.findUnique({
      where: { id },
      include: {
        position: {
          include: {
            questions: { orderBy: { orderNum: 'asc' } },
          },
        },
        candidate: { select: { id: true, username: true, email: true } },
        answers: {
          include: { question: true },
          orderBy: { createdAt: 'asc' },
        },
        report: true,
      },
    });

    if (!interview) {
      throw new NotFoundException('面试不存在');
    }

    return interview;
  }

  async findByInviteCode(code: string) {
    const interview = await this.prisma.interview.findUnique({
      where: { inviteCode: code },
      include: {
        position: {
          select: { id: true, title: true, department: true },
        },
        candidate: { select: { id: true, username: true } },
      },
    });

    if (!interview) {
      throw new NotFoundException('面试邀请不存在');
    }

    if (interview.inviteExpireAt && interview.inviteExpireAt < new Date()) {
      throw new BadRequestException('面试邀请已过期');
    }

    return interview;
  }

  async start(id: number) {
    const interview = await this.findOne(id);

    if (interview.status !== InterviewStatus.PENDING) {
      throw new BadRequestException('面试状态不正确');
    }

    return this.prisma.interview.update({
      where: { id },
      data: {
        status: InterviewStatus.IN_PROGRESS,
        startTime: new Date(),
      },
    });
  }

  async complete(id: number) {
    const interview = await this.findOne(id);

    if (interview.status !== InterviewStatus.IN_PROGRESS) {
      throw new BadRequestException('面试状态不正确');
    }

    const endTime = new Date();
    const duration = interview.startTime
      ? Math.floor((endTime.getTime() - interview.startTime.getTime()) / 1000)
      : 0;

    return this.prisma.interview.update({
      where: { id },
      data: {
        status: InterviewStatus.COMPLETED,
        endTime,
        duration,
      },
    });
  }

  async cancel(id: number) {
    return this.prisma.interview.update({
      where: { id },
      data: { status: InterviewStatus.CANCELLED },
    });
  }

  async getStatistics(userId: number) {
    const [total, pending, inProgress, completed] = await Promise.all([
      this.prisma.interview.count({ where: { position: { createdBy: userId } } }),
      this.prisma.interview.count({ where: { position: { createdBy: userId }, status: 'PENDING' } }),
      this.prisma.interview.count({ where: { position: { createdBy: userId }, status: 'IN_PROGRESS' } }),
      this.prisma.interview.count({ where: { position: { createdBy: userId }, status: 'COMPLETED' } }),
    ]);

    return { total, pending, inProgress, completed };
  }
}
