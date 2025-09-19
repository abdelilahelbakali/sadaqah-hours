import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { PrismaService } from '../prisma/prisma.service';
import { InvitesService } from '../invites/invites.service';

@Injectable()
export class WavesService {
  private readonly logger = new Logger('Waves');

  constructor(
    private readonly prisma: PrismaService,
    private readonly invites: InvitesService,
  ) {}

  @Cron('*/15 * * * *')
  async dispatch() {
    const since = new Date(Date.now() - 15 * 60 * 1000);

    const openRequests = await this.prisma.request.findMany({
      where: { status: 'open' },
      select: { id: true, requesterId: true, category: true },
      take: 50,
    });

    const acceptedByRequest = new Set(
      (
        await this.prisma.invite.findMany({
          where: { status: 'accepted' },
          select: { requestId: true },
          distinct: ['requestId'],
        })
      ).map((x) => x.requestId),
    );

    for (const req of openRequests) {
      if (acceptedByRequest.has(req.id)) continue;

      const lastInvite = await this.prisma.invite.findFirst({
        where: { requestId: req.id },
        orderBy: { createdAt: 'desc' },
        select: { createdAt: true },
      });
      if (lastInvite && lastInvite.createdAt > since) continue;

      const alreadyInvited = new Set(
        (
          await this.prisma.invite.findMany({
            where: { requestId: req.id },
            select: { proId: true },
          })
        ).map((x) => x.proId),
      );

      const candidates = await this.prisma.offer.findMany({
        where: {
          active: true,
          categories: { has: req.category },
        },
        select: { proId: true },
        take: 50,
      });

      const proIds = candidates
        .map((c) => c.proId)
        .filter((pid) => !alreadyInvited.has(pid))
        .slice(0, 10);

      if (proIds.length === 0) continue;

      try {
        await this.invites.createInvites(req.requesterId, {
          requestId: req.id,
          proIds,
        } as any);
        this.logger.log(`Wave: request ${req.id} → invited ${proIds.length} pros`);
      } catch (e) {
        this.logger.warn(`Wave: request ${req.id} invite error: ${(e as Error).message}`);
      }
    }
  }
}