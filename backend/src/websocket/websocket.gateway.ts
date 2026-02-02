import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { AiService } from '../ai/ai.service';
import { PrismaService } from '../prisma/prisma.service';

interface InterviewQuestion {
  id: number;
  content: string;
  type: string;
  difficulty: number;
}

interface ConversationMessage {
  role: 'interviewer' | 'candidate';
  content: string;
}

interface InterviewSession {
  interviewId: number;
  candidateName: string;
  positionTitle: string;
  jd: string;
  questions: InterviewQuestion[];
  currentQuestionIndex: number;
  conversationHistory: ConversationMessage[];
  followUpCount: number;
  maxFollowUps: number;
  startTime: Date;
}

interface AiChatResponse {
  score: number;
  feedback: string;
  shouldFollowUp: boolean;
  followUpQuestion: string | null;
  response: string;
}

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class WebsocketGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  private connectedClients = new Map<string, Socket>();
  private interviewSessions = new Map<string, InterviewSession>();

  constructor(
    private aiService: AiService,
    private prisma: PrismaService,
  ) {}

  handleConnection(client: Socket) {
    console.log(`Client connected: ${client.id}`);
    this.connectedClients.set(client.id, client);
  }

  handleDisconnect(client: Socket) {
    console.log(`Client disconnected: ${client.id}`);
    this.connectedClients.delete(client.id);
    this.interviewSessions.delete(client.id);
  }

  // 加入面试房间
  @SubscribeMessage('joinInterview')
  async handleJoinInterview(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { interviewId: number },
  ) {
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

      const session: InterviewSession = {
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
    } catch (error) {
      console.error('加入面试失败:', error);
      client.emit('error', { message: '加入面试失败' });
    }
  }

  // 开始面试
  @SubscribeMessage('startInterview')
  async handleStartInterview(@ConnectedSocket() client: Socket) {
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

      const opening = await this.aiService.generateOpening(
        session.positionTitle,
        session.candidateName,
      );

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
    } catch (error) {
      console.error('开始面试失败:', error);
      client.emit('error', { message: '开始面试失败' });
    }
  }

  // 候选人回答
  @SubscribeMessage('candidateAnswer')
  async handleCandidateAnswer(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { content: string; audioUrl?: string },
  ) {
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

      const aiResponse: AiChatResponse = await this.aiService.interviewChat({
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
      } else {
        client.emit('aiMessage', {
          type: 'transition',
          content: aiResponse.response,
        });

        setTimeout(() => {
          void this.moveToNextQuestion(client, session);
        }, 1500);
      }
    } catch (error) {
      console.error('处理回答失败:', error);
      client.emit('error', { message: '处理回答失败，请重试' });
    }
  }

  // 跳过追问
  @SubscribeMessage('skipFollowUp')
  handleSkipFollowUp(@ConnectedSocket() client: Socket) {
    const session = this.interviewSessions.get(client.id);
    if (!session) return;

    // 只发送过场话，等前端播放完后请求下一题
    client.emit('aiMessage', {
      type: 'skip-transition',
      content: '好的，让我们继续下一个问题。',
    });
  }

  // 前端过场话播放完毕，请求下一题
  @SubscribeMessage('requestNextQuestion')
  handleRequestNextQuestion(@ConnectedSocket() client: Socket) {
    const session = this.interviewSessions.get(client.id);
    if (!session) return;

    void this.moveToNextQuestion(client, session);
  }

  // 移动到下一题
  private async moveToNextQuestion(client: Socket, session: InterviewSession) {
    session.currentQuestionIndex++;
    session.conversationHistory = [];
    session.followUpCount = 0;

    if (session.currentQuestionIndex >= session.questions.length) {
      await this.endInterview(client, session);
    } else {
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

  // 结束面试
  private async endInterview(client: Socket, session: InterviewSession) {
    try {
      const endTime = new Date();
      const duration = Math.floor(
        (endTime.getTime() - session.startTime.getTime()) / 1000,
      );

      await this.prisma.interview.update({
        where: { id: session.interviewId },
        data: {
          status: 'COMPLETED',
          endTime,
          duration,
        },
      });

      const closing = await this.aiService.generateClosing(
        session.candidateName,
      );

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
    } catch (error) {
      console.error('结束面试失败:', error);
    }
  }

  // 保存答案
  private async saveAnswer(
    interviewId: number,
    questionId: number,
    data: {
      content: string;
      audioUrl?: string;
      score: number;
      analysis: string;
      followUp?: string | null;
    },
  ) {
    const existing = await this.prisma.answer.findFirst({
      where: { interviewId, questionId },
    });

    let followUps: string | undefined;
    if (data.followUp) {
      followUps =
        existing?.followUps && typeof existing.followUps === 'string'
          ? `${existing.followUps}\n---\n追问：${data.followUp}`
          : `追问：${data.followUp}`;
    } else if (existing?.followUps && typeof existing.followUps === 'string') {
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

  // 离开面试房间
  @SubscribeMessage('leaveInterview')
  handleLeaveInterview(@ConnectedSocket() client: Socket) {
    const session = this.interviewSessions.get(client.id);
    if (session) {
      void client.leave(`interview_${session.interviewId}`);
      this.interviewSessions.delete(client.id);
    }
    client.emit('leftInterview', {});
  }

  @SubscribeMessage('message')
  handleMessage(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { room?: string; message: string },
  ) {
    if (payload.room) {
      this.server.to(payload.room).emit('message', {
        clientId: client.id,
        message: payload.message,
        timestamp: new Date().toISOString(),
      });
    } else {
      this.server.emit('message', {
        clientId: client.id,
        message: payload.message,
        timestamp: new Date().toISOString(),
      });
    }
  }

  @SubscribeMessage('joinRoom')
  handleJoinRoom(@ConnectedSocket() client: Socket, @MessageBody() room: string) {
    void client.join(room);
    client.emit('joinedRoom', { room });
  }

  @SubscribeMessage('leaveRoom')
  handleLeaveRoom(@ConnectedSocket() client: Socket, @MessageBody() room: string) {
    void client.leave(room);
    client.emit('leftRoom', { room });
  }

  broadcast(event: string, data: unknown) {
    this.server.emit(event, data);
  }

  broadcastToRoom(room: string, event: string, data: unknown) {
    this.server.to(room).emit(event, data);
  }
}
