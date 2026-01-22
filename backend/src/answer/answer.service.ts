import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AiService } from '../ai/ai.service';
import { CreateAnswerDto } from './dto/create-answer.dto';

@Injectable()
export class AnswerService {
  constructor(
    private prisma: PrismaService,
    private aiService: AiService,
  ) {}

  // 提交答案
  async create(interviewId: number, dto: CreateAnswerDto) {
    // 检查面试是否存在且进行中
    const interview = await this.prisma.interview.findUnique({
      where: { id: interviewId },
      include: {
        position: {
          include: { questions: true },
        },
      },
    });

    if (!interview) {
      throw new NotFoundException('面试不存在');
    }

    if (interview.status !== 'IN_PROGRESS') {
      throw new BadRequestException('面试未在进行中');
    }

    // 检查题目是否属于该岗位
    const question = interview.position.questions.find(q => q.id === dto.questionId);
    if (!question) {
      throw new BadRequestException('题目不属于该面试');
    }

    // 检查是否已回答过该题目
    const existingAnswer = await this.prisma.answer.findFirst({
      where: {
        interviewId,
        questionId: dto.questionId,
      },
    });

    if (existingAnswer) {
      // 更新已有答案
      return this.prisma.answer.update({
        where: { id: existingAnswer.id },
        data: {
          content: dto.content,
          audioUrl: dto.audioUrl,
        },
        include: { question: true },
      });
    }

    // 创建新答案
    return this.prisma.answer.create({
      data: {
        interviewId,
        questionId: dto.questionId,
        content: dto.content,
        audioUrl: dto.audioUrl,
      },
      include: { question: true },
    });
  }

  // AI 分析答案
  async analyze(interviewId: number, answerId: number) {
    const answer = await this.prisma.answer.findUnique({
      where: { id: answerId },
      include: {
        question: true,
        interview: {
          include: {
            position: true,
          },
        },
      },
    });

    if (!answer) {
      throw new NotFoundException('答案不存在');
    }

    if (answer.interviewId !== interviewId) {
      throw new BadRequestException('答案不属于该面试');
    }

    if (!answer.content) {
      throw new BadRequestException('答案内容为空');
    }

    // 调用 AI 分析
    const context = `岗位：${answer.interview.position.title}\n岗位描述：${answer.interview.position.jd}`;
    const analysis = await this.aiService.analyzeAnswer(
      answer.question.content,
      answer.content,
      context,
    );

    // 更新答案记录
    const updatedAnswer = await this.prisma.answer.update({
      where: { id: answerId },
      data: {
        score: analysis.score,
        analysis: analysis.analysis,
        followUps: analysis.shouldFollowUp ? analysis.followUp : null,
      },
      include: { question: true },
    });

    return {
      ...updatedAnswer,
      aiAnalysis: analysis,
    };
  }

  // 获取面试的所有答案
  async findByInterview(interviewId: number) {
    return this.prisma.answer.findMany({
      where: { interviewId },
      include: { question: true },
      orderBy: { createdAt: 'asc' },
    });
  }

  // 提交追问的回答
  async submitFollowUp(interviewId: number, answerId: number, content: string) {
    const answer = await this.prisma.answer.findUnique({
      where: { id: answerId },
      include: { question: true },
    });

    if (!answer) {
      throw new NotFoundException('答案不存在');
    }

    if (answer.interviewId !== interviewId) {
      throw new BadRequestException('答案不属于该面试');
    }

    // 将追问回答追加到 followUps
    const followUpRecord = answer.followUps
      ? `${answer.followUps}\n---\n候选人回答：${content}`
      : `候选人回答：${content}`;

    return this.prisma.answer.update({
      where: { id: answerId },
      data: { followUps: followUpRecord },
      include: { question: true },
    });
  }
}
