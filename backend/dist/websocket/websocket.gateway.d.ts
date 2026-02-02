import { OnGatewayConnection, OnGatewayDisconnect } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { AiService } from '../ai/ai.service';
import { PrismaService } from '../prisma/prisma.service';
export declare class WebsocketGateway implements OnGatewayConnection, OnGatewayDisconnect {
    private aiService;
    private prisma;
    server: Server;
    private connectedClients;
    private interviewSessions;
    constructor(aiService: AiService, prisma: PrismaService);
    handleConnection(client: Socket): void;
    handleDisconnect(client: Socket): void;
    handleJoinInterview(client: Socket, payload: {
        interviewId: number;
    }): Promise<void>;
    handleStartInterview(client: Socket): Promise<void>;
    handleCandidateAnswer(client: Socket, payload: {
        content: string;
        audioUrl?: string;
    }): Promise<void>;
    handleSkipFollowUp(client: Socket): void;
    handleRequestNextQuestion(client: Socket): void;
    private moveToNextQuestion;
    private endInterview;
    private saveAnswer;
    handleLeaveInterview(client: Socket): void;
    handleMessage(client: Socket, payload: {
        room?: string;
        message: string;
    }): void;
    handleJoinRoom(client: Socket, room: string): void;
    handleLeaveRoom(client: Socket, room: string): void;
    broadcast(event: string, data: unknown): void;
    broadcastToRoom(room: string, event: string, data: unknown): void;
}
