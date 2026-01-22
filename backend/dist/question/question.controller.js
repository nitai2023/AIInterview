"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.QuestionDetailController = exports.QuestionController = void 0;
const common_1 = require("@nestjs/common");
const question_service_1 = require("./question.service");
const create_question_dto_1 = require("./dto/create-question.dto");
const update_question_dto_1 = require("./dto/update-question.dto");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const roles_guard_1 = require("../common/guards/roles.guard");
const roles_decorator_1 = require("../common/decorators/roles.decorator");
const client_1 = require("@prisma/client");
const ai_service_1 = require("../ai/ai.service");
const prisma_service_1 = require("../prisma/prisma.service");
const generateTasks = new Map();
let QuestionController = class QuestionController {
    questionService;
    aiService;
    prisma;
    constructor(questionService, aiService, prisma) {
        this.questionService = questionService;
        this.aiService = aiService;
        this.prisma = prisma;
    }
    async create(positionId, dto) {
        return this.questionService.create(positionId, dto);
    }
    async createMany(positionId, dto) {
        return this.questionService.createMany(positionId, dto.questions);
    }
    async generateByAi(positionId, dto) {
        const existingTask = generateTasks.get(String(positionId));
        if (existingTask && (existingTask.status === 'pending' || existingTask.status === 'processing')) {
            return { taskId: String(positionId), status: existingTask.status };
        }
        const position = await this.prisma.position.findUnique({
            where: { id: positionId },
        });
        if (!position) {
            throw new Error('岗位不存在');
        }
        const count = dto.count || 5;
        const task = {
            status: 'processing',
            positionId,
            count,
            createdAt: new Date(),
        };
        generateTasks.set(String(positionId), task);
        this.executeGenerate(positionId, position, count).catch((err) => {
            console.error('AI生成题目失败:', err);
        });
        return { taskId: String(positionId), status: 'processing' };
    }
    async executeGenerate(positionId, position, count) {
        const task = generateTasks.get(String(positionId));
        if (!task)
            return;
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
        }
        catch (error) {
            task.status = 'failed';
            task.error = error instanceof Error ? error.message : '生成失败';
        }
    }
    async getGenerateStatus(positionId) {
        const task = generateTasks.get(String(positionId));
        if (!task) {
            return { status: 'idle' };
        }
        if (task.status === 'completed') {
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
    async findAll(positionId) {
        return this.questionService.findByPosition(positionId);
    }
    async reorder(positionId, dto) {
        return this.questionService.reorder(positionId, dto.questionIds);
    }
};
exports.QuestionController = QuestionController;
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Param)('positionId', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, create_question_dto_1.CreateQuestionDto]),
    __metadata("design:returntype", Promise)
], QuestionController.prototype, "create", null);
__decorate([
    (0, common_1.Post)('batch'),
    __param(0, (0, common_1.Param)('positionId', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object]),
    __metadata("design:returntype", Promise)
], QuestionController.prototype, "createMany", null);
__decorate([
    (0, common_1.Post)('generate'),
    __param(0, (0, common_1.Param)('positionId', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object]),
    __metadata("design:returntype", Promise)
], QuestionController.prototype, "generateByAi", null);
__decorate([
    (0, common_1.Get)('generate/status'),
    __param(0, (0, common_1.Param)('positionId', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], QuestionController.prototype, "getGenerateStatus", null);
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Param)('positionId', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], QuestionController.prototype, "findAll", null);
__decorate([
    (0, common_1.Put)('reorder'),
    __param(0, (0, common_1.Param)('positionId', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object]),
    __metadata("design:returntype", Promise)
], QuestionController.prototype, "reorder", null);
exports.QuestionController = QuestionController = __decorate([
    (0, common_1.Controller)('positions/:positionId/questions'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.UserRole.HR, client_1.UserRole.ADMIN),
    __metadata("design:paramtypes", [question_service_1.QuestionService,
        ai_service_1.AiService,
        prisma_service_1.PrismaService])
], QuestionController);
let QuestionDetailController = class QuestionDetailController {
    questionService;
    constructor(questionService) {
        this.questionService = questionService;
    }
    async findOne(id) {
        return this.questionService.findOne(id);
    }
    async update(id, dto) {
        return this.questionService.update(id, dto);
    }
    async remove(id) {
        return this.questionService.remove(id);
    }
};
exports.QuestionDetailController = QuestionDetailController;
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], QuestionDetailController.prototype, "findOne", null);
__decorate([
    (0, common_1.Put)(':id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, update_question_dto_1.UpdateQuestionDto]),
    __metadata("design:returntype", Promise)
], QuestionDetailController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], QuestionDetailController.prototype, "remove", null);
exports.QuestionDetailController = QuestionDetailController = __decorate([
    (0, common_1.Controller)('questions'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.UserRole.HR, client_1.UserRole.ADMIN),
    __metadata("design:paramtypes", [question_service_1.QuestionService])
], QuestionDetailController);
//# sourceMappingURL=question.controller.js.map