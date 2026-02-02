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
exports.WebsocketGateway = void 0;
const websockets_1 = require("@nestjs/websockets");
const socket_io_1 = require("socket.io");
const ai_service_1 = require("../ai/ai.service");
const prisma_service_1 = require("../prisma/prisma.service");
let WebsocketGateway = class WebsocketGateway {
    aiService;
    prisma;
    server;
    connectedClients = new Map();
    interviewSessions = new Map();
    constructor(aiService, prisma) {
        this.aiService = aiService;
        this.prisma = prisma;
    }
    handleConnection(client) {
        console.log(`Client connected: ${client.id}`);
        this.connectedClients.set(client.id, client);
    }
    handleDisconnect(client) {
        console.log(`Client disconnected: ${client.id}`);
        this.connectedClients.delete(client.id);
        this.interviewSessions.delete(client.id);
    }
    async handleJoinInterview(client, payload) {
        const { interviewId } = payload;
        const roomId = `interview_${interviewId}`;
        try {
            const interview = await this.prisma.interview.findUnique({
                where: { id: interviewId },
                include: {
                    position: {
                        include: {
                            questions: {
                                orderBy: { orderNum: 'asc' },
                            },
                        },
                    },
                },
            });
            if (!interview) {
                client.emit('error', { message: '面试不存在' });
                return;
            }
            if (interview.position.questions.length === 0) {
                client.emit('error', { message: '该岗位暂无面试题目' });
                return;
            }
            void client.join(roomId);
            const session = {
                interviewId,
                candidateName: interview.candidateName || '候选人',
                positionTitle: interview.position.title,
                jd: interview.position.jd,
                questions: interview.position.questions.map((q) => ({
                    id: q.id,
                    content: q.content,
                    type: q.type,
                    difficulty: q.difficulty,
                })),
                currentQuestionIndex: 0,
                conversationHistory: [],
                followUpCount: 0,
                maxFollowUps: 2,
                startTime: new Date(),
            };
            this.interviewSessions.set(client.id, session);
            client.emit('joinedInterview', {
                interviewId,
                position: interview.position.title,
                totalQuestions: interview.position.questions.length,
                candidateName: session.candidateName,
            });
        }
        catch (error) {
            console.error('加入面试失败:', error);
            client.emit('error', { message: '加入面试失败' });
        }
    }
    async handleStartInterview(client) {
        const session = this.interviewSessions.get(client.id);
        if (!session) {
            client.emit('error', { message: '未加入面试' });
            return;
        }
        try {
            await this.prisma.interview.update({
                where: { id: session.interviewId },
                data: {
                    status: 'IN_PROGRESS',
                    startTime: new Date(),
                },
            });
            const opening = await this.aiService.generateOpening(session.positionTitle, session.candidateName);
            client.emit('aiMessage', {
                type: 'opening',
                content: opening,
            });
            setTimeout(() => {
                const firstQuestion = session.questions[0];
                session.conversationHistory = [];
                session.followUpCount = 0;
                client.emit('question', {
                    index: 0,
                    total: session.questions.length,
                    question: firstQuestion,
                });
                client.emit('aiMessage', {
                    type: 'question',
                    content: firstQuestion.content,
                });
            }, 2000);
        }
        catch (error) {
            console.error('开始面试失败:', error);
            client.emit('error', { message: '开始面试失败' });
        }
    }
    async handleCandidateAnswer(client, payload) {
        const session = this.interviewSessions.get(client.id);
        if (!session) {
            client.emit('error', { message: '未加入面试' });
            return;
        }
        const { content, audioUrl } = payload;
        const currentQuestion = session.questions[session.currentQuestionIndex];
        client.emit('processing', { type: 'analyzing' });
        try {
            session.conversationHistory.push({ role: 'candidate', content });
            const aiResponse = await this.aiService.interviewChat({
                positionTitle: session.positionTitle,
                jd: session.jd,
                currentQuestion: currentQuestion.content,
                conversationHistory: session.conversationHistory.slice(0, -1),
                candidateAnswer: content,
                maxFollowUps: session.maxFollowUps,
                currentFollowUpCount: session.followUpCount,
            });
            await this.saveAnswer(session.interviewId, currentQuestion.id, {
                content,
                audioUrl,
                score: aiResponse.score,
                analysis: aiResponse.feedback,
                followUp: aiResponse.shouldFollowUp ? aiResponse.followUpQuestion : null,
            });
            client.emit('aiAnalysis', {
                score: aiResponse.score,
                feedback: aiResponse.feedback,
            });
            if (aiResponse.shouldFollowUp && aiResponse.followUpQuestion) {
                session.followUpCount++;
                session.conversationHistory.push({
                    role: 'interviewer',
                    content: aiResponse.followUpQuestion,
                });
                client.emit('aiMessage', {
                    type: 'followUp',
                    content: aiResponse.response,
                    followUpQuestion: aiResponse.followUpQuestion,
                });
                client.emit('followUp', {
                    question: aiResponse.followUpQuestion,
                    count: session.followUpCount,
                    maxCount: session.maxFollowUps,
                });
            }
            else {
                client.emit('aiMessage', {
                    type: 'transition',
                    content: aiResponse.response,
                });
                setTimeout(() => {
                    void this.moveToNextQuestion(client, session);
                }, 1500);
            }
        }
        catch (error) {
            console.error('处理回答失败:', error);
            client.emit('error', { message: '处理回答失败，请重试' });
        }
    }
    handleSkipFollowUp(client) {
        const session = this.interviewSessions.get(client.id);
        if (!session)
            return;
        client.emit('aiMessage', {
            type: 'skip-transition',
            content: '好的，让我们继续下一个问题。',
        });
    }
    handleRequestNextQuestion(client) {
        const session = this.interviewSessions.get(client.id);
        if (!session)
            return;
        void this.moveToNextQuestion(client, session);
    }
    async moveToNextQuestion(client, session) {
        session.currentQuestionIndex++;
        session.conversationHistory = [];
        session.followUpCount = 0;
        if (session.currentQuestionIndex >= session.questions.length) {
            await this.endInterview(client, session);
        }
        else {
            const nextQuestion = session.questions[session.currentQuestionIndex];
            client.emit('question', {
                index: session.currentQuestionIndex,
                total: session.questions.length,
                question: nextQuestion,
            });
            client.emit('aiMessage', {
                type: 'question',
                content: nextQuestion.content,
            });
        }
    }
    async endInterview(client, session) {
        try {
            const endTime = new Date();
            const duration = Math.floor((endTime.getTime() - session.startTime.getTime()) / 1000);
            await this.prisma.interview.update({
                where: { id: session.interviewId },
                data: {
                    status: 'COMPLETED',
                    endTime,
                    duration,
                },
            });
            const closing = await this.aiService.generateClosing(session.candidateName);
            client.emit('aiMessage', {
                type: 'closing',
                content: closing,
            });
            client.emit('interviewCompleted', {
                interviewId: session.interviewId,
                duration,
                totalQuestions: session.questions.length,
            });
            this.interviewSessions.delete(client.id);
        }
        catch (error) {
            console.error('结束面试失败:', error);
        }
    }
    async saveAnswer(interviewId, questionId, data) {
        const existing = await this.prisma.answer.findFirst({
            where: { interviewId, questionId },
        });
        let followUps;
        if (data.followUp) {
            followUps =
                existing?.followUps && typeof existing.followUps === 'string'
                    ? `${existing.followUps}\n---\n追问：${data.followUp}`
                    : `追问：${data.followUp}`;
        }
        else if (existing?.followUps && typeof existing.followUps === 'string') {
            followUps = existing.followUps;
        }
        if (existing) {
            const newContent = existing.content
                ? `${existing.content}\n---\n${data.content}`
                : data.content;
            return this.prisma.answer.update({
                where: { id: existing.id },
                data: {
                    content: newContent,
                    audioUrl: data.audioUrl || existing.audioUrl,
                    score: data.score,
                    analysis: data.analysis,
                    followUps,
                },
            });
        }
        return this.prisma.answer.create({
            data: {
                interviewId,
                questionId,
                content: data.content,
                audioUrl: data.audioUrl,
                score: data.score,
                analysis: data.analysis,
                followUps,
            },
        });
    }
    handleLeaveInterview(client) {
        const session = this.interviewSessions.get(client.id);
        if (session) {
            void client.leave(`interview_${session.interviewId}`);
            this.interviewSessions.delete(client.id);
        }
        client.emit('leftInterview', {});
    }
    handleMessage(client, payload) {
        if (payload.room) {
            this.server.to(payload.room).emit('message', {
                clientId: client.id,
                message: payload.message,
                timestamp: new Date().toISOString(),
            });
        }
        else {
            this.server.emit('message', {
                clientId: client.id,
                message: payload.message,
                timestamp: new Date().toISOString(),
            });
        }
    }
    handleJoinRoom(client, room) {
        void client.join(room);
        client.emit('joinedRoom', { room });
    }
    handleLeaveRoom(client, room) {
        void client.leave(room);
        client.emit('leftRoom', { room });
    }
    broadcast(event, data) {
        this.server.emit(event, data);
    }
    broadcastToRoom(room, event, data) {
        this.server.to(room).emit(event, data);
    }
};
exports.WebsocketGateway = WebsocketGateway;
__decorate([
    (0, websockets_1.WebSocketServer)(),
    __metadata("design:type", socket_io_1.Server)
], WebsocketGateway.prototype, "server", void 0);
__decorate([
    (0, websockets_1.SubscribeMessage)('joinInterview'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", Promise)
], WebsocketGateway.prototype, "handleJoinInterview", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('startInterview'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket]),
    __metadata("design:returntype", Promise)
], WebsocketGateway.prototype, "handleStartInterview", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('candidateAnswer'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", Promise)
], WebsocketGateway.prototype, "handleCandidateAnswer", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('skipFollowUp'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket]),
    __metadata("design:returntype", void 0)
], WebsocketGateway.prototype, "handleSkipFollowUp", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('requestNextQuestion'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket]),
    __metadata("design:returntype", void 0)
], WebsocketGateway.prototype, "handleRequestNextQuestion", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('leaveInterview'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket]),
    __metadata("design:returntype", void 0)
], WebsocketGateway.prototype, "handleLeaveInterview", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('message'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", void 0)
], WebsocketGateway.prototype, "handleMessage", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('joinRoom'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, String]),
    __metadata("design:returntype", void 0)
], WebsocketGateway.prototype, "handleJoinRoom", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('leaveRoom'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, String]),
    __metadata("design:returntype", void 0)
], WebsocketGateway.prototype, "handleLeaveRoom", null);
exports.WebsocketGateway = WebsocketGateway = __decorate([
    (0, websockets_1.WebSocketGateway)({
        cors: {
            origin: '*',
        },
    }),
    __metadata("design:paramtypes", [ai_service_1.AiService,
        prisma_service_1.PrismaService])
], WebsocketGateway);
//# sourceMappingURL=websocket.gateway.js.map