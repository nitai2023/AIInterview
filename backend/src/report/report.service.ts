import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AiService } from '../ai/ai.service';

@Injectable()
export class ReportService {
  constructor(
    private prisma: PrismaService,
    private aiService: AiService,
  ) {}

  async generate(interviewId: number) {
    const interview = await this.prisma.interview.findUnique({
      where: { id: interviewId },
      include: {
        position: true,
        answers: {
          include: { question: true },
        },
      },
    });

    if (!interview) {
      throw new NotFoundException('面试不存在');
    }

    const answersData = interview.answers.map((a) => ({
      question: a.question.content,
      answer: a.content || '',
      score: a.score || 0,
    }));

    const reportData = await this.aiService.generateReport({
      position: interview.position.title,
      answers: answersData,
    });

    return this.prisma.report.upsert({
      where: { interviewId },
      create: {
        interviewId,
        summary: reportData.summary,
        scores: JSON.stringify(reportData.scores),
        radar: JSON.stringify(reportData.scores),
        highlights: JSON.stringify(reportData.highlights || []),
        recommendation: reportData.recommendation,
        overallScore: reportData.overallScore,
      },
      update: {
        summary: reportData.summary,
        scores: JSON.stringify(reportData.scores),
        radar: JSON.stringify(reportData.scores),
        highlights: JSON.stringify(reportData.highlights || []),
        recommendation: reportData.recommendation,
        overallScore: reportData.overallScore,
      },
    });
  }

  async findByInterview(interviewId: number) {
    const report = await this.prisma.report.findUnique({
      where: { interviewId },
      include: {
        interview: {
          include: {
            position: true,
            candidate: {
              select: { id: true, username: true, email: true },
            },
            answers: {
              include: { question: true },
              orderBy: { createdAt: 'asc' },
            },
          },
        },
      },
    });

    if (!report) {
      throw new NotFoundException('报告不存在');
    }

    return report;
  }
}
