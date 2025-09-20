import { Injectable, BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';

type AnyPrisma = {
  conversation?: any;
  message?: any;
  match?: any;
  request?: any;
  prisma?: AnyPrisma;
  client?: AnyPrisma;
  db?: AnyPrisma;
};

@Injectable()
export class MessagesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notifications: NotificationsService,
  ) {}

  private get client(): AnyPrisma {
    const p = this.prisma as unknown as AnyPrisma;
    if ((p as any).conversation && (p as any).message) return p;
    if (p.prisma?.conversation) return p.prisma;
    if (p.client?.conversation) return p.client;
    if (p.db?.conversation) return p.db;
    return p;
  }

  private toIso(d: any) {
    return d && typeof d.toISOString === 'function' ? d.toISOString() : d ?? null;
  }

  private msgDto(m: any) {
    return {
      id: m.id,
      conversationId: m.conversationId,
      senderId: m.senderId,
      body: m.body,
      createdAt: this.toIso(m.createdAt),
      seenAt: this.toIso(m.seenAt),
    };
  }

  private convDto(c: any, opts?: { includeMessages?: boolean; messages?: any[]; unreadFor?: string }) {
    const base = {
      id: c.id,
      matchId: c.matchId,
      participantA: c.participantA,
      participantB: c.participantB,
      createdAt: this.toIso(c.createdAt),
      updatedAt: this.toIso(c.updatedAt),
    } as any;
    if (opts?.includeMessages && opts.messages) {
      base.messages = opts.messages.map((m) => this.msgDto(m));
    }
    if (opts?.unreadFor) {
      base.unreadCount = c._unreadCount ?? 0;
    }
    return base;
  }

  private async ensureConversationForMatch(matchId: string) {
    let conv = await (this.client as any).conversation.findUnique({ where: { matchId } });
    if (conv) return conv;

    const match = await (this.client as any).match.findUnique({
      where: { id: matchId },
      include: { request: true },
    });
    if (!match) throw new NotFoundException('Match not found');

    conv = await (this.client as any).conversation.create({
      data: {
        matchId,
        participantA: match.request.requesterId,
        participantB: match.proId,
      },
    });
    return conv;
  }

  private isParticipant(conv: any, userId: string) {
    return conv.participantA === userId || conv.participantB === userId;
  }

  private otherParticipant(conv: any, userId: string) {
    return conv.participantA === userId ? conv.participantB : conv.participantA;
  }

  async postMessage(userId: string, payload: { matchId?: string; conversationId?: string; text?: string; body?: string }) {
    const body = (payload.body ?? payload.text ?? '').trim();
    if (!body) throw new BadRequestException('matchId and text are required');

    let conv: any | null = null;
    if (payload.conversationId) {
      conv = await (this.client as any).conversation.findUnique({ where: { id: payload.conversationId } });
      if (!conv) throw new NotFoundException('Conversation not found');
    } else if (payload.matchId) {
      conv = await this.ensureConversationForMatch(payload.matchId);
    } else {
      throw new BadRequestException('matchId or conversationId is required');
    }

    if (!this.isParticipant(conv, userId)) throw new ForbiddenException('Access denied');

    const msg = await (this.client as any).message.create({
      data: {
        conversationId: conv.id,
        senderId: userId,
        body,
      },
    });

    const recipientId = this.otherParticipant(conv, userId);
    await this.notifications.notify(recipientId, 'message.new', {
      conversationId: conv.id,
      matchId: conv.matchId,
    });

    return this.msgDto(msg);
    }

  async listMyConversations(userId: string) {
    const convs = await (this.client as any).conversation.findMany({
      where: { OR: [{ participantA: userId }, { participantB: userId }] },
      orderBy: { updatedAt: 'desc' },
    });

    const withUnread = await Promise.all(
      convs.map(async (c: any) => {
        const unread = await (this.client as any).message.count({
          where: { conversationId: c.id, seenAt: null, senderId: { not: userId } },
        });
        return this.convDto({ ...c, _unreadCount: unread }, { unreadFor: userId });
      }),
    );

    return withUnread;
  }

  async getConversation(userId: string, conversationId: string, limit = 50) {
    const conv = await (this.client as any).conversation.findUnique({ where: { id: conversationId } });
    if (!conv) throw new NotFoundException('Conversation not found');
    if (!this.isParticipant(conv, userId)) throw new ForbiddenException('Access denied');

    const msgs = await (this.client as any).message.findMany({
      where: { conversationId },
      orderBy: { createdAt: 'asc' },
      take: Math.min(Math.max(limit, 1), 200),
    });

    return this.convDto(conv, { includeMessages: true, messages: msgs });
  }

  async getThreadByMatch(userId: string, matchId: string, limit = 50) {
    const conv = await (this.client as any).conversation.findUnique({ where: { matchId } })
      ?? await this.ensureConversationForMatch(matchId);
    if (!this.isParticipant(conv, userId)) throw new ForbiddenException('Access denied');

    const msgs = await (this.client as any).message.findMany({
      where: { conversationId: conv.id },
      orderBy: { createdAt: 'asc' },
      take: Math.min(Math.max(limit, 1), 200),
    });

    return this.convDto(conv, { includeMessages: true, messages: msgs });
  }

  async markRead(userId: string, conversationId: string) {
    const conv = await (this.client as any).conversation.findUnique({ where: { id: conversationId } });
    if (!conv) throw new NotFoundException('Conversation not found');
    if (!this.isParticipant(conv, userId)) throw new ForbiddenException('Access denied');

    await (this.client as any).message.updateMany({
      where: { conversationId, seenAt: null, senderId: { not: userId } },
      data: { seenAt: new Date() },
    });

    return { ok: true };
  }
}