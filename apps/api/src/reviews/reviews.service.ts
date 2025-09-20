import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

type AnyPrisma = {
  review?: any;
  prisma?: AnyPrisma;
  client?: AnyPrisma;
  db?: AnyPrisma;
};

@Injectable()
export class ReviewsService {
  constructor(private readonly prisma: PrismaService) {}

  private get client(): AnyPrisma {
    const p = this.prisma as unknown as AnyPrisma;
    if ((p as any).review) return p;
    if (p.prisma?.review) return p.prisma;
    if (p.client?.review) return p.client;
    if (p.db?.review) return p.db;
    return p;
  }

  private toIso(d: any) {
    return d && typeof d.toISOString === 'function' ? d.toISOString() : d ?? null;
  }

  private toDto(r: any) {
    return {
      id: r.id,
      fromId: r.fromId,
      toId: r.toId,
      stars: r.stars,
      tags: (r.tags as any) ?? [],
      comment: r.comment ?? null,
      createdAt: this.toIso(r.createdAt),
    };
  }

  async createReview(userId: string, data: { toId: string; stars: number; tags?: string[]; comment?: string }) {
    const created = await (this.client as any).review.create({
      data: {
        fromId: userId,
        toId: data.toId,
        stars: data.stars,
        tags: data.tags ?? [],
        comment: data.comment ?? null,
      },
    });
    return this.toDto(created);
  }

  async listGiven(userId: string) {
    const rows = await (this.client as any).review.findMany({
      where: { fromId: userId },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    return rows.map((r: any) => this.toDto(r));
  }

  async listReceived(userId: string) {
    const rows = await (this.client as any).review.findMany({
      where: { toId: userId },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    return rows.map((r: any) => this.toDto(r));
  }
}