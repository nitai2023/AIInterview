import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import { QuestionService } from './question.service';
import { CreateQuestionDto } from './dto/create-question.dto';
import { UpdateQuestionDto } from './dto/update-question.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '@prisma/client';
import { AiService } from '../ai/ai.service';
import { PrismaService } from '../prisma/prisma.service';

// 内存存储生成任务状态（生产环境可改用 Redis）
interface GenerateTask {
  status: 'pending' | 'processing' | 'completed' | 'failed';
  positionId: number;
  count: number;
  error?: string;
  createdAt: Date;
}

const generateTasks = new Map<string, GenerateTask>();

@Controller('positions/:positionId/questions')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.HR, UserRole.ADMIN)
export class QuestionController {
  constructor(
    private questionService: QuestionService,
    private aiService: AiService,
    private prisma: PrismaService,
  ) {}

  @Post()
  async create(
    @Param('positionId', ParseIntPipe) positionId: number,
    @Body() dto: CreateQuestionDto,
  ) {
    return this.questionService.create(positionId, dto);
  }

  @Post('batch')
  async createMany(
    @Param('positionId', ParseIntPipe) positionId: number,
    @Body() dto: { questions: CreateQuestionDto[] },
  ) {
    return this.questionService.createMany(positionId, dto.questions);
  }

  // 创建生成任务（异步）
  @Post('generate')
  async generateByAi(
    @Param('positionId', ParseIntPipe) positionId: number,
    @Body() dto: { count?: number },
  ) {
    // 检查是否有正在进行的任务
    const existingTask = generateTasks.get(String(positionId));
    if (existingTask && (existingTask.status === 'pending' || existingTask.status === 'processing')) {
      return { taskId: String(positionId), status: existingTask.status };
    }

    // 获取岗位信息
    const position = await this.prisma.position.findUnique({
      where: { id: positionId },
    });

    if (!position) {
      throw new Error('岗位不存在');
    }

    const count = dto.count || 5;

    // 创建任务
    const task: GenerateTask = {
      status: 'processing',
      positionId,
      count,
      createdAt: new Date(),
    };
    generateTasks.set(String(positionId), task);

    // 异步执行生成
    this.executeGenerate(positionId, position, count).catch((err) => {
      console.error('AI生成题目失败:', err);
    });

    return { taskId: String(positionId), status: 'processing' };
  }

  // 异步执行生成逻辑
  private async executeGenerate(positionId: number, position: any, count: number) {
    const task = generateTasks.get(String(positionId));
    if (!task) return;

    try {
      const jdInfo = `
岗位：${position.title}
部门：${position.department || '未指定'}
职位描述：${position.jd}
技能要求：${position.skills || '未指定'}
      `.trim();

      const questions = await this.aiService.generateQuestions(jdInfo, count);
      await this.questionService.createMany(positionId, questions);

      task.status = 'completed';
    } catch (error) {
      task.status = 'failed';
      task.error = error instanceof Error ? error.message : '生成失败';
    }
  }

  // 查询生成状态
  @Get('generate/status')
  async getGenerateStatus(@Param('positionId', ParseIntPipe) positionId: number) {
    const task = generateTasks.get(String(positionId));

    if (!task) {
      return { status: 'idle' };
    }

    if (task.status === 'completed') {
      // 完成后清除任务，返回题目列表
      generateTasks.delete(String(positionId));
      const questions = await this.questionService.findByPosition(positionId);
      return { status: 'completed', questions };
    }

    if (task.status === 'failed') {
      generateTasks.delete(String(positionId));
      return { status: 'failed', error: task.error };
    }

    return { status: task.status };
  }

  @Get()
  async findAll(@Param('positionId', ParseIntPipe) positionId: number) {
    return this.questionService.findByPosition(positionId);
  }

  @Put('reorder')
  async reorder(
    @Param('positionId', ParseIntPipe) positionId: number,
    @Body() dto: { questionIds: number[] },
  ) {
    return this.questionService.reorder(positionId, dto.questionIds);
  }
}

@Controller('questions')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.HR, UserRole.ADMIN)
export class QuestionDetailController {
  constructor(private questionService: QuestionService) {}

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.questionService.findOne(id);
  }

  @Put(':id')
  async update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateQuestionDto) {
    return this.questionService.update(id, dto);
  }

  @Delete(':id')
  async remove(@Param('id', ParseIntPipe) id: number) {
    return this.questionService.remove(id);
  }
}
