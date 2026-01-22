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
exports.StatisticsController = void 0;
const common_1 = require("@nestjs/common");
const statistics_service_1 = require("./statistics.service");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const roles_guard_1 = require("../common/guards/roles.guard");
const roles_decorator_1 = require("../common/decorators/roles.decorator");
let StatisticsController = class StatisticsController {
    statisticsService;
    constructor(statisticsService) {
        this.statisticsService = statisticsService;
    }
    getOverview(req) {
        return this.statisticsService.getOverview(req.user.userId);
    }
    getTrend(req, days) {
        return this.statisticsService.getInterviewTrend(req.user.userId, days ? parseInt(days) : 30);
    }
    getScoreDistribution(req) {
        return this.statisticsService.getScoreDistribution(req.user.userId);
    }
    getRecommendationDistribution(req) {
        return this.statisticsService.getRecommendationDistribution(req.user.userId);
    }
    getPositionStats(req) {
        return this.statisticsService.getPositionStats(req.user.userId);
    }
    getDimensionScores(req) {
        return this.statisticsService.getDimensionScores(req.user.userId);
    }
    getDurationStats(req) {
        return this.statisticsService.getDurationStats(req.user.userId);
    }
    getRecentInterviews(req, limit) {
        return this.statisticsService.getRecentInterviews(req.user.userId, limit ? parseInt(limit) : 5);
    }
    getFullStatistics(req) {
        return this.statisticsService.getFullStatistics(req.user.userId);
    }
};
exports.StatisticsController = StatisticsController;
__decorate([
    (0, common_1.Get)('overview'),
    (0, roles_decorator_1.Roles)('HR', 'ADMIN'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], StatisticsController.prototype, "getOverview", null);
__decorate([
    (0, common_1.Get)('trend'),
    (0, roles_decorator_1.Roles)('HR', 'ADMIN'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Query)('days')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], StatisticsController.prototype, "getTrend", null);
__decorate([
    (0, common_1.Get)('score-distribution'),
    (0, roles_decorator_1.Roles)('HR', 'ADMIN'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], StatisticsController.prototype, "getScoreDistribution", null);
__decorate([
    (0, common_1.Get)('recommendation-distribution'),
    (0, roles_decorator_1.Roles)('HR', 'ADMIN'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], StatisticsController.prototype, "getRecommendationDistribution", null);
__decorate([
    (0, common_1.Get)('positions'),
    (0, roles_decorator_1.Roles)('HR', 'ADMIN'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], StatisticsController.prototype, "getPositionStats", null);
__decorate([
    (0, common_1.Get)('dimensions'),
    (0, roles_decorator_1.Roles)('HR', 'ADMIN'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], StatisticsController.prototype, "getDimensionScores", null);
__decorate([
    (0, common_1.Get)('duration'),
    (0, roles_decorator_1.Roles)('HR', 'ADMIN'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], StatisticsController.prototype, "getDurationStats", null);
__decorate([
    (0, common_1.Get)('recent'),
    (0, roles_decorator_1.Roles)('HR', 'ADMIN'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], StatisticsController.prototype, "getRecentInterviews", null);
__decorate([
    (0, common_1.Get)('full'),
    (0, roles_decorator_1.Roles)('HR', 'ADMIN'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], StatisticsController.prototype, "getFullStatistics", null);
exports.StatisticsController = StatisticsController = __decorate([
    (0, common_1.Controller)('statistics'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    __metadata("design:paramtypes", [statistics_service_1.StatisticsService])
], StatisticsController);
//# sourceMappingURL=statistics.controller.js.map