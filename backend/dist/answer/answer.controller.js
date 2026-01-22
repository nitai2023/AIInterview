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
exports.AnswerController = void 0;
const common_1 = require("@nestjs/common");
const answer_service_1 = require("./answer.service");
const create_answer_dto_1 = require("./dto/create-answer.dto");
let AnswerController = class AnswerController {
    answerService;
    constructor(answerService) {
        this.answerService = answerService;
    }
    async create(interviewId, dto) {
        return this.answerService.create(interviewId, dto);
    }
    async findAll(interviewId) {
        return this.answerService.findByInterview(interviewId);
    }
    async analyze(interviewId, answerId) {
        return this.answerService.analyze(interviewId, answerId);
    }
    async submitFollowUp(interviewId, answerId, content) {
        return this.answerService.submitFollowUp(interviewId, answerId, content);
    }
};
exports.AnswerController = AnswerController;
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Param)('interviewId', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, create_answer_dto_1.CreateAnswerDto]),
    __metadata("design:returntype", Promise)
], AnswerController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Param)('interviewId', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], AnswerController.prototype, "findAll", null);
__decorate([
    (0, common_1.Post)(':answerId/analyze'),
    __param(0, (0, common_1.Param)('interviewId', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Param)('answerId', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number]),
    __metadata("design:returntype", Promise)
], AnswerController.prototype, "analyze", null);
__decorate([
    (0, common_1.Post)(':answerId/follow-up'),
    __param(0, (0, common_1.Param)('interviewId', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Param)('answerId', common_1.ParseIntPipe)),
    __param(2, (0, common_1.Body)('content')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number, String]),
    __metadata("design:returntype", Promise)
], AnswerController.prototype, "submitFollowUp", null);
exports.AnswerController = AnswerController = __decorate([
    (0, common_1.Controller)('interviews/:interviewId/answers'),
    __metadata("design:paramtypes", [answer_service_1.AnswerService])
], AnswerController);
//# sourceMappingURL=answer.controller.js.map