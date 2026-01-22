import { Module } from '@nestjs/common';
import { MulterModule } from '@nestjs/platform-express';
import { diskStorage, StorageEngine } from 'multer';
import { extname, join } from 'path';
import { existsSync, mkdirSync } from 'fs';
import { Request } from 'express';
import { UploadController } from './upload.controller';
import { UploadService } from './upload.service';

// 确保上传目录存在
const uploadDir = join(process.cwd(), 'uploads');
const videoDir = join(uploadDir, 'videos');
const audioDir = join(uploadDir, 'audio');

[uploadDir, videoDir, audioDir].forEach(dir => {
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true });
  }
});

@Module({
  imports: [
    MulterModule.register({
      storage: diskStorage({
        destination: (req: Request, file: Express.Multer.File, cb: (error: Error | null, destination: string) => void) => {
          // 根据文件类型选择目录
          if (file.mimetype.startsWith('video/')) {
            cb(null, videoDir);
          } else if (file.mimetype.startsWith('audio/')) {
            cb(null, audioDir);
          } else {
            cb(null, uploadDir);
          }
        },
        filename: (req: Request, file: Express.Multer.File, cb: (error: Error | null, filename: string) => void) => {
          // 生成唯一文件名
          const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
          const ext = extname(file.originalname) || '.webm';
          cb(null, `${uniqueSuffix}${ext}`);
        },
      }) as StorageEngine,
      limits: {
        fileSize: 500 * 1024 * 1024, // 500MB
      },
    }),
  ],
  controllers: [UploadController],
  providers: [UploadService],
  exports: [UploadService],
})
export class UploadModule {}
