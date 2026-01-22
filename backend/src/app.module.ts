import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UserModule } from './user/user.module';
import { PositionModule } from './position/position.module';
import { QuestionModule } from './question/question.module';
import { InterviewModule } from './interview/interview.module';
import { AnswerModule } from './answer/answer.module';
import { AiModule } from './ai/ai.module';
import { ReportModule } from './report/report.module';
import { WebsocketModule } from './websocket/websocket.module';
import { UploadModule } from './upload/upload.module';
import { StatisticsModule } from './statistics/statistics.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    // 静态文件服务 - 用于访问上传的视频/音频
    ServeStaticModule.forRoot({
      rootPath: join(process.cwd(), 'uploads'),
      serveRoot: '/uploads',
    }),
    PrismaModule,
    AuthModule,
    UserModule,
    PositionModule,
    QuestionModule,
    InterviewModule,
    AnswerModule,
    AiModule,
    ReportModule,
    WebsocketModule,
    UploadModule,
    StatisticsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
