import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { AiService } from './ai.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('ai')
@UseGuards(JwtAuthGuard)
export class AiController {
  constructor(private aiService: AiService) {}

  @Post('generate-questions')
  async generateQuestions(@Body() dto: { jd: string; count?: number }) {
    return this.aiService.generateQuestions(dto.jd, dto.count);
  }

  @Post('analyze-answer')
  async analyzeAnswer(
    @Body() dto: { question: string; answer: string; context?: string },
  ) {
    return this.aiService.analyzeAnswer(dto.question, dto.answer, dto.context);
  }

  @Post('generate-report')
  async generateReport(
    @Body()
    dto: {
      position: string;
      answers: Array<{ question: string; answer: string; score: number }>;
    },
  ) {
    return this.aiService.generateReport(dto);
  }

  @Post('transcribe')
  async transcribe(@Body() dto: { audioUrl: string }) {
    return this.aiService.transcribe(dto.audioUrl);
  }
}
