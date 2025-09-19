// apps/api/src/invites/invites.service.ts
import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateInvite, UpdateInvite, Invite } from '@shared/client';
import { NotificationsService } from '../notifications/notifications.service';

type AnyPrisma = {
  invite?: any;
  request?: any;
  match?: any;
  // common wrappers:
  prisma?: AnyPrisma;
  client?: AnyPrisma;
  db?: AnyPrisma;
};

@Injectable()
export class InvitesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notifications: NotificationsService,
  ) {}

  /** Resolve the actual Prisma client regardless of PrismaService shape. */
  private get client(): AnyPrisma {
    const p = this.prisma as unknown as AnyPrisma;
    if (p.invite || p.request || p.match) return p;
    if (p.prisma?.invite || p.prisma?.request || p.prisma?.match) return p.prisma!;
    if (p.client?.invite || p.client?.request || p.client?.match) return p.client!;
    if (p.db?.invite || p.db?.request || p.db?.match) return p.db!;
    return p;
  }

  private toIso(d: any) {
    return d && typeof d.toISOString === 'function' ? d.toISOString() : d ?? null;
  }

  /** Normalize Prisma Invite → shared DTO shape. */
  private toInviteDto(i: any): Invite {
    return {
      id: i.id,
      requestId: i.requestId,
      proId: i.proId,
      status: i.status,
      createdAt: this.toIso(i.createdAt),
      updatedAt: this.toIso(i.updatedAt),
      expiresAt: this.toIso(i.expiresAt),
    } as Invite;
  }

  /**
   * Create invites for one or many pros.
   * Accepts body with either { requestId, proId } or { requestId, proIds: [] }.
   */
  async createInvites(userId: string, data: CreateInvite): Promise<Invite[]> {
    // Normalize input
    const anyData = data as any;
    const proIds: string[] = Array.isArray(anyData.proIds)
      ? anyData.proIds
      : anyData.proId
      ? [anyData.proId]
      : [];

    if (!anyData.requestId || proIds.length === 0) {
      throw new BadRequestException('requestId and proId(s) are required');
    }

    // Ensure request exists and belongs to requester
    const request = await this.client.request.findUnique({
      where: { id: anyData.requestId },
      select: { id: true, requesterId: true, status: true },
    });

    if (!request) throw new NotFoundException('Request not found');
    if (request.requesterId !== userId) throw new ForbiddenException('Access denied');
    if (request.status !== 'open') {
      throw new BadRequestException('Request must be open to send invites');
    }

    // Create invites (skip if composite already exists)
    const invites = await Promise.all(
      proIds.map(async (proId) => {
        const existing = await this.client.invite.findUnique({
          // assumes @@unique([requestId, proId], name: "requestId_proId")
          where: { requestId_proId: { requestId: request.id, proId } },
        });
        if (existing) return this.toInviteDto(existing);

        const created = await this.client.invite.create({
          data: {
            requestId: request.id,
            proId,
            status: 'invited',
            expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24h
          },
        });

        // NEW: notify the professional about the new invite
        await this.notifications.notify(proId, 'invite.created', {
          inviteId: created.id,
          requestId: request.id,
        });

        return this.toInviteDto(created);
      }),
    );

    return invites;
  }

  /**
   * Update an invite.
   * Accepts { action: "accept" | "decline" } OR { status: "accepted" | "declined" }.
   * Returns Invite DTO; if accepted, also includes { matchId }.
   */
  async updateInvite(id: string, userId: string, data: UpdateInvite): Promise<any> {
    const anyData = data as any;

    // Map action → status; also accept status directly.
    const intentRaw: string | undefined =
      typeof anyData.action === 'string'
        ? anyData.action
        : typeof anyData.status === 'string'
        ? anyData.status
        : undefined;

    if (!intentRaw) {
      throw new BadRequestException('Provide action or status');
    }

    const intent = intentRaw.toLowerCase();
    const statusMap: Record<string, 'accepted' | 'declined'> = {
      accept: 'accepted',
      accepted: 'accepted',
      decline: 'declined',
      declined: 'declined',
    };
    const nextStatus = statusMap[intent];
    if (!nextStatus) throw new BadRequestException('Unsupported action/status');

    // Load invite
    const invite = await this.client.invite.findUnique({
      where: { id },
      include: { request: true },
    });
    if (!invite) throw new NotFoundException('Invite not found');
    if (invite.proId !== userId) throw new ForbiddenException('Access denied');

    // Guard current state
    if (invite.status !== 'invited') {
      throw new BadRequestException('Invite is no longer active');
    }
    if (invite.expiresAt && new Date() > invite.expiresAt) {
      throw new BadRequestException('Invite has expired');
    }

    // Apply transition
    const updated = await this.client.invite.update({
      where: { id },
      data: { status: nextStatus },
    });

    // If declined, notify requester and return DTO
    if (nextStatus === 'declined') {
      await this.notifications.notify(invite.request.requesterId, 'invite.declined', {
        inviteId: id,
        requestId: invite.requestId,
        proId: invite.proId,
      });
      return this.toInviteDto(updated);
    }

    // ACCEPTED:
    // 1) fill sibling invites
    await this.client.invite.updateMany({
      where: {
        requestId: invite.requestId,
        id: { not: id },
        status: 'invited',
      },
      data: { status: 'filled' },
    });

    // 2) mark request as matched
    await this.client.request.update({
      where: { id: invite.requestId },
      data: { status: 'matched' },
    });

    // 3) ensure a Match exists (schemas may require match_score)
    let matchId: string | undefined;

    const existing = await this.client.match?.findFirst?.({
      where: { requestId: invite.requestId, proId: invite.proId },
      select: { id: true },
    });

    if (existing?.id) {
      matchId = existing.id;
    } else if (this.client.match?.create) {
      try {
        const created = await this.client.match.create({
          data: {
            requestId: invite.requestId,
            proId: invite.proId,
            status: 'accepted',
          },
          select: { id: true },
        });
        matchId = created.id;
      } catch (err: any) {
        const msg = String(err?.message || '');
        if (msg.includes('match_score')) {
          const created = await this.client.match.create({
            data: {
              requestId: invite.requestId,
              proId: invite.proId,
              status: 'accepted',
              match_score: 0,
              match_score_breakdown_json: { via: 'invite_accept' } as any,
            },
            select: { id: true },
          });
          matchId = created.id;
        } else {
          throw err;
        }
      }
    }

    // NEW: notify requester about acceptance (include matchId for UI flow)
    await this.notifications.notify(invite.request.requesterId, 'invite.accepted', {
      inviteId: id,
      requestId: invite.requestId,
      proId: invite.proId,
      matchId,
    });

    // Return DTO + matchId (handy for the next booking step)
    return { ...this.toInviteDto(updated), matchId };
  }

  /** List invites for the pro (current user). */
  async getUserInvites(userId: string): Promise<Invite[]> {
    const invites = await this.client.invite.findMany({
      where: { proId: userId },
      include: {
        request: {
          include: {
            requester: { include: { profile: true } },
          },
        },
      },
      orderBy: { createdAt: 'asc' }, // ascending so unseen show first
    });
    return invites.map((i) => this.toInviteDto(i));
  }

  /** Get a specific invite (pro must own it). */
  async getInvite(id: string, userId: string): Promise<Invite> {
    const invite = await this.client.invite.findUnique({
      where: { id },
      include: {
        request: {
          include: {
            requester: { include: { profile: true } },
          },
        },
      },
    });

    if (!invite) throw new NotFoundException('Invite not found');
    if (invite.proId !== userId) throw new ForbiddenException('Access denied');

    return this.toInviteDto(invite);
  }
}
