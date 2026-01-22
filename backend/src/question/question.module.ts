import { Module } from '@nestjs/common';
import { QuestionService } from './question.service';
import { QuestionController, QuestionDetailController } from './question.controller';
import { AiModule } from '../ai/ai.module';

@Module({
  imports: [AiModule],
  controllers: [QuestionController, QuestionDetailController],
  providers: [QuestionService],
  exports: [QuestionService],
})
export class QuestionModule {}
