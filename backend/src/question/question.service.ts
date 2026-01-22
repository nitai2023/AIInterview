import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateQuestionDto } from './dto/create-question.dto';
import { UpdateQuestionDto } from './dto/update-question.dto';

@Injectable()
export class QuestionService {
  constructor(private prisma: PrismaService) {}

  async create(positionId: number, dto: CreateQuestionDto) {
    const maxOrder = await this.prisma.question.aggregate({
      where: { positionId },
      _max: { orderNum: true },
    });

    return this.prisma.question.create({
      data: {
        ...dto,
        followUps: dto.followUps ? JSON.stringify(dto.followUps) : null,
        positionId,
        orderNum: dto.orderNum ?? (maxOrder._max.orderNum ?? 0) + 1,
      },
    });
  }

  async createMany(positionId: number, questions: CreateQuestionDto[]) {
    const data = questions.map((q, index) => ({
      ...q,
      followUps: q.followUps ? JSON.stringify(q.followUps) : null,
      positionId,
      orderNum: q.orderNum ?? index + 1,
    }));

    return this.prisma.question.createMany({ data });
  }

  async findByPosition(positionId: number) {
    return this.prisma.question.findMany({
      where: { positionId },
      orderBy: { orderNum: 'asc' },
    });
  }

  async findOne(id: number) {
    const question = await this.prisma.question.findUnique({
      where: { id },
      include: { position: true },
    });

    if (!question) {
      throw new NotFoundException('题目不存在');
    }

    return question;
  }

  async update(id: number, dto: UpdateQuestionDto) {
    await this.findOne(id);

    const updateData: any = { ...dto };
    if (dto.followUps) {
      updateData.followUps = JSON.stringify(dto.followUps);
    }

    return this.prisma.question.update({
      where: { id },
      data: updateData,
    });
  }

  async remove(id: number) {
    await this.findOne(id);

    return this.prisma.question.delete({
      where: { id },
    });
  }

  async reorder(positionId: number, questionIds: number[]) {
    const updates = questionIds.map((id, index) =>
      this.prisma.question.update({
        where: { id },
        data: { orderNum: index + 1 },
      }),
    );

    return this.prisma.$transaction(updates);
  }
}
