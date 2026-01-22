import {
  Controller,
  Post,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
  Param,
  ParseIntPipe,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { UploadService } from './upload.service';

@Controller('upload')
export class UploadController {
  constructor(private uploadService: UploadService) {}

  // 上传面试视频
  @Post('interview/:id/video')
  @UseInterceptors(FileInterceptor('file'))
  async uploadInterviewVideo(
    @Param('id', ParseIntPipe) interviewId: number,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException('未上传文件');
    }

    const url = await this.uploadService.saveInterviewVideo(interviewId, file);
    return { url, message: '视频上传成功' };
  }

  // 上传回答音频
  @Post('answer/:interviewId/:questionId/audio')
  @UseInterceptors(FileInterceptor('file'))
  async uploadAnswerAudio(
    @Param('interviewId', ParseIntPipe) interviewId: number,
    @Param('questionId', ParseIntPipe) questionId: number,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException('未上传文件');
    }

    const url = await this.uploadService.saveAnswerAudio(
      interviewId,
      questionId,
      file,
    );
    return { url, message: '音频上传成功' };
  }
}
