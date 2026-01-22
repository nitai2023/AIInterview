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
exports.InterviewService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const client_1 = require("@prisma/client");
const crypto_1 = require("crypto");
let InterviewService = class InterviewService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(dto) {
        const inviteCode = (0, crypto_1.randomBytes)(5).toString('hex');
        const inviteExpireAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
        return this.prisma.interview.create({
            data: {
                positionId: dto.positionId,
                candidateId: dto.candidateId,
                candidateName: dto.candidateName,
                candidateEmail: dto.candidateEmail,
                candidatePhone: dto.candidatePhone,
                inviteCode,
                inviteExpireAt,
            },
            include: {
                position: { select: { id: true, title: true } },
                candidate: { select: { id: true, username: true, email: true } },
            },
        });
    }
    async createPublic(dto) {
        const position = await this.prisma.position.findUnique({
            where: { inviteCode: dto.positionInviteCode },
            include: { _count: { select: { questions: true } } },
        });
        if (!position) {
            throw new common_1.NotFoundException('邀请链接无效');
        }
        if (position.status !== 'ACTIVE') {
            throw new common_1.BadRequestException('该岗位已关闭招聘');
        }
        if (position._count.questions === 0) {
            throw new common_1.BadRequestException('该岗位尚未配置面试题目');
        }
        const existing = await this.prisma.interview.findFirst({
            where: {
                positionId: position.id,
                candidateEmail: dto.email,
                status: { in: ['PENDING', 'IN_PROGRESS'] },
            },
        });
        if (existing) {
            return this.findOne(existing.id);
        }
        const inviteCode = (0, crypto_1.randomBytes)(5).toString('hex');
        const interview = await this.prisma.interview.create({
            data: {
                positionId: position.id,
                candidateName: dto.name,
                candidateEmail: dto.email,
                candidatePhone: dto.phone,
                inviteCode,
            },
            include: {
                position: { select: { id: true, title: true, department: true } },
            },
        });
        return interview;
    }
    async findAll(userId, status) {
        return this.prisma.interview.findMany({
            where: {
                position: { createdBy: userId },
                ...(status && { status }),
            },
            include: {
                position: { select: { id: true, title: true } },
                candidate: { select: { id: true, username: true, email: true } },
                report: { select: { id: true, overallScore: true } },
            },
            orderBy: { createdAt: 'desc' },
        });
    }
    async findByCandidate(candidateId) {
        return this.prisma.interview.findMany({
            where: { candidateId },
            include: {
                position: { select: { id: true, title: true, department: true } },
                report: { select: { id: true, overallScore: true } },
            },
            orderBy: { createdAt: 'desc' },
        });
    }
    async findOne(id) {
        const interview = await this.prisma.interview.findUnique({
            where: { id },
            include: {
                position: {
                    include: {
                        questions: { orderBy: { orderNum: 'asc' } },
                    },
                },
                candidate: { select: { id: true, username: true, email: true } },
                answers: {
                    include: { question: true },
                    orderBy: { createdAt: 'asc' },
                },
                report: true,
            },
        });
        if (!interview) {
            throw new common_1.NotFoundException('面试不存在');
        }
        return interview;
    }
    async findByInviteCode(code) {
        const interview = await this.prisma.interview.findUnique({
            where: { inviteCode: code },
            include: {
                position: {
                    select: { id: true, title: true, department: true },
                },
                candidate: { select: { id: true, username: true } },
            },
        });
        if (!interview) {
            throw new common_1.NotFoundException('面试邀请不存在');
        }
        if (interview.inviteExpireAt && interview.inviteExpireAt < new Date()) {
            throw new common_1.BadRequestException('面试邀请已过期');
        }
        return interview;
    }
    async start(id) {
        const interview = await this.findOne(id);
        if (interview.status !== client_1.InterviewStatus.PENDING) {
            throw new common_1.BadRequestException('面试状态不正确');
        }
        return this.prisma.interview.update({
            where: { id },
            data: {
                status: client_1.InterviewStatus.IN_PROGRESS,
                startTime: new Date(),
            },
        });
    }
    async complete(id) {
        const interview = await this.findOne(id);
        if (interview.status !== client_1.InterviewStatus.IN_PROGRESS) {
            throw new common_1.BadRequestException('面试状态不正确');
        }
        const endTime = new Date();
        const duration = interview.startTime
            ? Math.floor((endTime.getTime() - interview.startTime.getTime()) / 1000)
            : 0;
        return this.prisma.interview.update({
            where: { id },
            data: {
                status: client_1.InterviewStatus.COMPLETED,
                endTime,
                duration,
            },
        });
    }
    async cancel(id) {
        return this.prisma.interview.update({
            where: { id },
            data: { status: client_1.InterviewStatus.CANCELLED },
        });
    }
    async getStatistics(userId) {
        const [total, pending, inProgress, completed] = await Promise.all([
            this.prisma.interview.count({ where: { position: { createdBy: userId } } }),
            this.prisma.interview.count({ where: { position: { createdBy: userId }, status: 'PENDING' } }),
            this.prisma.interview.count({ where: { position: { createdBy: userId }, status: 'IN_PROGRESS' } }),
            this.prisma.interview.count({ where: { position: { createdBy: userId }, status: 'COMPLETED' } }),
        ]);
        return { total, pending, inProgress, completed };
    }
};
exports.InterviewService = InterviewService;
exports.InterviewService = InterviewService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], InterviewService);
//# sourceMappingURL=interview.service.js.map