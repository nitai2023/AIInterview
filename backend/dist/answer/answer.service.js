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
Object.defineProperty(exports, "__esModule", { value: true });
exports.AnswerService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const ai_service_1 = require("../ai/ai.service");
let AnswerService = class AnswerService {
    prisma;
    aiService;
    constructor(prisma, aiService) {
        this.prisma = prisma;
        this.aiService = aiService;
    }
    async create(interviewId, dto) {
        const interview = await this.prisma.interview.findUnique({
            where: { id: interviewId },
            include: {
                position: {
                    include: { questions: true },
                },
            },
        });
        if (!interview) {
            throw new common_1.NotFoundException('面试不存在');
        }
        if (interview.status !== 'IN_PROGRESS') {
            throw new common_1.BadRequestException('面试未在进行中');
        }
        const question = interview.position.questions.find(q => q.id === dto.questionId);
        if (!question) {
            throw new common_1.BadRequestException('题目不属于该面试');
        }
        const existingAnswer = await this.prisma.answer.findFirst({
            where: {
                interviewId,
                questionId: dto.questionId,
            },
        });
        if (existingAnswer) {
            return this.prisma.answer.update({
                where: { id: existingAnswer.id },
                data: {
                    content: dto.content,
                    audioUrl: dto.audioUrl,
                },
                include: { question: true },
            });
        }
        return this.prisma.answer.create({
            data: {
                interviewId,
                questionId: dto.questionId,
                content: dto.content,
                audioUrl: dto.audioUrl,
            },
            include: { question: true },
        });
    }
    async analyze(interviewId, answerId) {
        const answer = await this.prisma.answer.findUnique({
            where: { id: answerId },
            include: {
                question: true,
                interview: {
                    include: {
                        position: true,
                    },
                },
            },
        });
        if (!answer) {
            throw new common_1.NotFoundException('答案不存在');
        }
        if (answer.interviewId !== interviewId) {
            throw new common_1.BadRequestException('答案不属于该面试');
        }
        if (!answer.content) {
            throw new common_1.BadRequestException('答案内容为空');
        }
        const context = `岗位：${answer.interview.position.title}\n岗位描述：${answer.interview.position.jd}`;
        const analysis = await this.aiService.analyzeAnswer(answer.question.content, answer.content, context);
        const updatedAnswer = await this.prisma.answer.update({
            where: { id: answerId },
            data: {
                score: analysis.score,
                analysis: analysis.analysis,
                followUps: analysis.shouldFollowUp ? analysis.followUp : null,
            },
            include: { question: true },
        });
        return {
            ...updatedAnswer,
            aiAnalysis: analysis,
        };
    }
    async findByInterview(interviewId) {
        return this.prisma.answer.findMany({
            where: { interviewId },
            include: { question: true },
            orderBy: { createdAt: 'asc' },
        });
    }
    async submitFollowUp(interviewId, answerId, content) {
        const answer = await this.prisma.answer.findUnique({
            where: { id: answerId },
            include: { question: true },
        });
        if (!answer) {
            throw new common_1.NotFoundException('答案不存在');
        }
        if (answer.interviewId !== interviewId) {
            throw new common_1.BadRequestException('答案不属于该面试');
        }
        const followUpRecord = answer.followUps
            ? `${answer.followUps}\n---\n候选人回答：${content}`
            : `候选人回答：${content}`;
        return this.prisma.answer.update({
            where: { id: answerId },
            data: { followUps: followUpRecord },
            include: { question: true },
        });
    }
};
exports.AnswerService = AnswerService;
exports.AnswerService = AnswerService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        ai_service_1.AiService])
], AnswerService);
//# sourceMappingURL=answer.service.js.map