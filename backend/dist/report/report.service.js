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
exports.ReportService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const ai_service_1 = require("../ai/ai.service");
let ReportService = class ReportService {
    prisma;
    aiService;
    constructor(prisma, aiService) {
        this.prisma = prisma;
        this.aiService = aiService;
    }
    async generate(interviewId) {
        const interview = await this.prisma.interview.findUnique({
            where: { id: interviewId },
            include: {
                position: true,
                answers: {
                    include: { question: true },
                },
            },
        });
        if (!interview) {
            throw new common_1.NotFoundException('面试不存在');
        }
        const answersData = interview.answers.map((a) => ({
            question: a.question.content,
            answer: a.content || '',
            score: a.score || 0,
        }));
        const reportData = await this.aiService.generateReport({
            position: interview.position.title,
            answers: answersData,
        });
        return this.prisma.report.upsert({
            where: { interviewId },
            create: {
                interviewId,
                summary: reportData.summary,
                scores: JSON.stringify(reportData.scores),
                radar: JSON.stringify(reportData.scores),
                highlights: JSON.stringify(reportData.highlights || []),
                recommendation: reportData.recommendation,
                overallScore: reportData.overallScore,
            },
            update: {
                summary: reportData.summary,
                scores: JSON.stringify(reportData.scores),
                radar: JSON.stringify(reportData.scores),
                highlights: JSON.stringify(reportData.highlights || []),
                recommendation: reportData.recommendation,
                overallScore: reportData.overallScore,
            },
        });
    }
    async findByInterview(interviewId) {
        const report = await this.prisma.report.findUnique({
            where: { interviewId },
            include: {
                interview: {
                    include: {
                        position: true,
                        candidate: {
                            select: { id: true, username: true, email: true },
                        },
                        answers: {
                            include: { question: true },
                            orderBy: { createdAt: 'asc' },
                        },
                    },
                },
            },
        });
        if (!report) {
            throw new common_1.NotFoundException('报告不存在');
        }
        return report;
    }
};
exports.ReportService = ReportService;
exports.ReportService = ReportService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        ai_service_1.AiService])
], ReportService);
//# sourceMappingURL=report.service.js.map