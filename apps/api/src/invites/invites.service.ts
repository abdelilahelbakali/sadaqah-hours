import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateInvite, UpdateInvite, Invite } from '@shared/client';

type AnyPrisma = {
  invite?: any;
  request?: any;
  // common wrappers:
  prisma?: AnyPrisma;
  client?: AnyPrisma;
  db?: AnyPrisma;
};

@Injectable()
export class InvitesService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Resolve the actual Prisma client regardless of how PrismaService is implemented.
   * - If PrismaService extends PrismaClient → it already has .invite/.request
   * - If PrismaService wraps client as `.prisma` | `.client` | `.db` → unwrap it.
   */
  private get client(): AnyPrisma {
    const p = this.prisma as unknown as AnyPrisma;
    if (p.invite && p.request) return p;
    if (p.prisma?.invite) return p.prisma;
    if (p.client?.invite) return p.client;
    if (p.db?.invite) return p.db;
    // last resort — return whatever we got (prevents TS errors; will throw at runtime if invalid)
    return p;
  }

  /** Normalize Prisma Invite → shared DTO shape (string timestamps). */
  private toInviteDto(i: any): Invite {
    const toIso = (d: any) =>
      d && typeof d.toISOString === 'function' ? d.toISOString() : d ?? null;

    return {
      id: i.id,
      requestId: i.requestId,
      proId: i.proId,
      status: i.status, // already lowercase enum in Prisma
      createdAt: toIso(i.createdAt),
      updatedAt: toIso(i.updatedAt),
      expiresAt: toIso(i.expiresAt),
    } as Invite;
  }

  async createInvites(userId: string, data: CreateInvite): Promise<Invite[]> {
    // Ensure request exists and belongs to requester
    const request = await this.client.request.findUnique({
      where: { id: data.requestId },
      select: { id: true, requesterId: true, status: true },
    });

    if (!request) {
      throw new NotFoundException('Request not found');
    }
    if (request.requesterId !== userId) {
      throw new ForbiddenException('Access denied');
    }
    // v1 schema uses "open" → can invite
    if (request.status !== 'open') {
      throw new BadRequestException('Request must be open to send invites');
    }

    // Create invites for each professional, or return existing one
    const invites = await Promise.all(
      data.proIds.map(async (proId) => {
        // Check composite unique (@@unique([requestId, proId], name: "requestId_proId"))
        const existing = await this.client.invite.findUnique({
          where: { requestId_proId: { requestId: data.requestId, proId } },
        });
        if (existing) return this.toInviteDto(existing);

        const created = await this.client.invite.create({
          data: {
            requestId: data.requestId,
            proId,
            status: 'invited',
            expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24h
          },
        });
        return this.toInviteDto(created);
      }),
    );

    return invites;
  }

  async updateInvite(id: string, userId: string, data: UpdateInvite): Promise<Invite> {
    // Normalize incoming status to lowercase (defensive)
    const nextStatus =
      typeof (data as any).status === 'string'
        ? ((data as any).status as string).toLowerCase()
        : (data as any).status;

    const invite = await this.client.invite.findUnique({
      where: { id },
      include: { request: true },
    });

    if (!invite) throw new NotFoundException('Invite not found');
    if (invite.proId !== userId) throw new ForbiddenException('Access denied');

    if (invite.status !== 'invited') {
      throw new BadRequestException('Invite is no longer active');
    }
    if (invite.expiresAt && new Date() > invite.expiresAt) {
      throw new BadRequestException('Invite has expired');
    }

    const updated = await this.client.invite.update({
      where: { id },
      data: { status: nextStatus },
    });

    // On acceptance → fill siblings & mark request matched
    if (nextStatus === 'accepted') {
      await this.client.invite.updateMany({
        where: {
          requestId: invite.requestId,
          id: { not: id },
          status: 'invited',
        },
        data: { status: 'filled' },
      });

      await this.client.request.update({
        where: { id: invite.requestId },
        data: { status: 'matched' },
      });
    }

    return this.toInviteDto(updated);
  }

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
      orderBy: { createdAt: 'desc' }, // valid after adding timestamps to Invite
    });

    return invites.map((i) => this.toInviteDto(i));
  }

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
