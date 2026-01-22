import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  ParseIntPipe,
} from '@nestjs/common';
import { AnswerService } from './answer.service';
import { CreateAnswerDto } from './dto/create-answer.dto';

@Controller('interviews/:interviewId/answers')
export class AnswerController {
  constructor(private answerService: AnswerService) {}

  // 提交答案
  @Post()
  async create(
    @Param('interviewId', ParseIntPipe) interviewId: number,
    @Body() dto: CreateAnswerDto,
  ) {
    return this.answerService.create(interviewId, dto);
  }

  // 获取面试的所有答案
  @Get()
  async findAll(@Param('interviewId', ParseIntPipe) interviewId: number) {
    return this.answerService.findByInterview(interviewId);
  }

  // AI 分析答案
  @Post(':answerId/analyze')
  async analyze(
    @Param('interviewId', ParseIntPipe) interviewId: number,
    @Param('answerId', ParseIntPipe) answerId: number,
  ) {
    return this.answerService.analyze(interviewId, answerId);
  }

  // 提交追问回答
  @Post(':answerId/follow-up')
  async submitFollowUp(
    @Param('interviewId', ParseIntPipe) interviewId: number,
    @Param('answerId', ParseIntPipe) answerId: number,
    @Body('content') content: string,
  ) {
    return this.answerService.submitFollowUp(interviewId, answerId, content);
  }
}
