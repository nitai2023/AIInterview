import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class UploadService {
  constructor(private prisma: PrismaService) {}

  // 保存面试视频并更新数据库
  async saveInterviewVideo(
    interviewId: number,
    file: Express.Multer.File,
  ): Promise<string> {
    const url = `/uploads/videos/${file.filename}`;

    await this.prisma.interview.update({
      where: { id: interviewId },
      data: { videoUrl: url },
    });

    return url;
  }

  // 保存回答音频并更新数据库
  async saveAnswerAudio(
    interviewId: number,
    questionId: number,
    file: Express.Multer.File,
  ): Promise<string> {
    const url = `/uploads/audio/${file.filename}`;

    // 查找或创建答案记录
    const existing = await this.prisma.answer.findFirst({
      where: { interviewId, questionId },
    });

    if (existing) {
      await this.prisma.answer.update({
        where: { id: existing.id },
        data: { audioUrl: url },
      });
    } else {
      await this.prisma.answer.create({
        data: {
          interviewId,
          questionId,
          audioUrl: url,
        },
      });
    }

    return url;
  }
}
