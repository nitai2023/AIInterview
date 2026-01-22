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
exports.QuestionService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let QuestionService = class QuestionService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(positionId, dto) {
        const maxOrder = await this.prisma.question.aggregate({
            where: { positionId },
            _max: { orderNum: true },
        });
        return this.prisma.question.create({
            data: {
                ...dto,
                followUps: dto.followUps ? JSON.stringify(dto.followUps) : null,
                positionId,
                orderNum: dto.orderNum ?? (maxOrder._max.orderNum ?? 0) + 1,
            },
        });
    }
    async createMany(positionId, questions) {
        const data = questions.map((q, index) => ({
            ...q,
            followUps: q.followUps ? JSON.stringify(q.followUps) : null,
            positionId,
            orderNum: q.orderNum ?? index + 1,
        }));
        return this.prisma.question.createMany({ data });
    }
    async findByPosition(positionId) {
        return this.prisma.question.findMany({
            where: { positionId },
            orderBy: { orderNum: 'asc' },
        });
    }
    async findOne(id) {
        const question = await this.prisma.question.findUnique({
            where: { id },
            include: { position: true },
        });
        if (!question) {
            throw new common_1.NotFoundException('题目不存在');
        }
        return question;
    }
    async update(id, dto) {
        await this.findOne(id);
        const updateData = { ...dto };
        if (dto.followUps) {
            updateData.followUps = JSON.stringify(dto.followUps);
        }
        return this.prisma.question.update({
            where: { id },
            data: updateData,
        });
    }
    async remove(id) {
        await this.findOne(id);
        return this.prisma.question.delete({
            where: { id },
        });
    }
    async reorder(positionId, questionIds) {
        const updates = questionIds.map((id, index) => this.prisma.question.update({
            where: { id },
            data: { orderNum: index + 1 },
        }));
        return this.prisma.$transaction(updates);
    }
};
exports.QuestionService = QuestionService;
exports.QuestionService = QuestionService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], QuestionService);
//# sourceMappingURL=question.service.js.map