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
exports.PositionService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const crypto_1 = require("crypto");
let PositionService = class PositionService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(userId, dto) {
        return this.prisma.position.create({
            data: {
                ...dto,
                skills: dto.skills ? JSON.stringify(dto.skills) : null,
                createdBy: userId,
            },
            include: {
                creator: {
                    select: { id: true, username: true },
                },
            },
        });
    }
    async findAll(userId) {
        return this.prisma.position.findMany({
            where: { createdBy: userId },
            include: {
                _count: {
                    select: { questions: true, interviews: true },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
    }
    async findOne(id, userId) {
        const position = await this.prisma.position.findUnique({
            where: { id },
            include: {
                creator: {
                    select: { id: true, username: true },
                },
                questions: {
                    orderBy: { orderNum: 'asc' },
                },
                _count: {
                    select: { interviews: true },
                },
            },
        });
        if (!position) {
            throw new common_1.NotFoundException('岗位不存在');
        }
        if (position.createdBy !== userId) {
            throw new common_1.ForbiddenException('无权访问此岗位');
        }
        return position;
    }
    async update(id, userId, dto) {
        await this.findOne(id, userId);
        const updateData = { ...dto };
        if (dto.skills) {
            updateData.skills = JSON.stringify(dto.skills);
        }
        return this.prisma.position.update({
            where: { id },
            data: updateData,
        });
    }
    async remove(id, userId) {
        await this.findOne(id, userId);
        return this.prisma.position.delete({
            where: { id },
        });
    }
    async getStatistics(userId) {
        const [total, active, closed] = await Promise.all([
            this.prisma.position.count({ where: { createdBy: userId } }),
            this.prisma.position.count({ where: { createdBy: userId, status: 'ACTIVE' } }),
            this.prisma.position.count({ where: { createdBy: userId, status: 'CLOSED' } }),
        ]);
        return { total, active, closed };
    }
    async generateInviteCode(id, userId) {
        const position = await this.findOne(id, userId);
        if (position.inviteCode) {
            return { inviteCode: position.inviteCode };
        }
        const inviteCode = (0, crypto_1.randomBytes)(5).toString('hex');
        await this.prisma.position.update({
            where: { id },
            data: { inviteCode },
        });
        return { inviteCode };
    }
    async findByInviteCode(code) {
        const position = await this.prisma.position.findUnique({
            where: { inviteCode: code },
            select: {
                id: true,
                title: true,
                department: true,
                jd: true,
                skills: true,
                status: true,
                _count: { select: { questions: true } },
            },
        });
        if (!position) {
            throw new common_1.NotFoundException('邀请链接无效');
        }
        if (position.status !== 'ACTIVE') {
            throw new common_1.ForbiddenException('该岗位已关闭招聘');
        }
        return position;
    }
};
exports.PositionService = PositionService;
exports.PositionService = PositionService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], PositionService);
//# sourceMappingURL=position.service.js.map