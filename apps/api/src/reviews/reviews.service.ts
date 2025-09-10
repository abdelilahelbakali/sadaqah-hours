import { Injectable, ForbiddenException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Review as ReviewDTO, CreateReview as CreateReviewDTO } from '@shared/client';

type AnyPrisma = { review?: any; prisma?: any; client?: any; db?: any };

@Injectable()
export class ReviewsService {
  constructor(private readonly prisma: PrismaService) {}
  private get client(): AnyPrisma {
    const p: any = this.prisma as any;
    return p.review ? p : p.prisma?.review ? p.prisma : p.client?.review ? p.client : p.db?.review ? p.db : p;
  }
  private toIso(d: any) { return d && typeof d.toISOString === 'function' ? d.toISOString() : d ?? null; }

  private toDto(r: any): ReviewDTO {
    return {
      id: r.id,
      fromId: r.fromId,
      toId: r.toId,
      stars: r.stars,
      tags: r.tags ?? [],
      comment: r.comment ?? undefined,
      createdAt: this.toIso(r.createdAt),
    } as ReviewDTO;
  }

  async create(userId: string, data: CreateReviewDTO): Promise<ReviewDTO> {
    if ((data as any).fromId && (data as any).fromId !== userId) {
      throw new ForbiddenException('Cannot review as another user');
    }
    const created = await (this.client as any).review.create({
      data: {
        fromId: userId,
        toId: (data as any).toId,
        stars: (data as any).stars,
        tags: (data as any).tags ?? [],
        comment: (data as any).comment ?? null,
      },
    });
    return this.toDto(created);
  }

  async listGiven(userId: string): Promise<ReviewDTO[]> {
    const rows = await (this.client as any).review.findMany({ where: { fromId: userId } });
    return rows.map((r: any) => this.toDto(r));
  }

  async listReceived(userId: string): Promise<ReviewDTO[]> {
    const rows = await (this.client as any).review.findMany({ where: { toId: userId } });
    return rows.map((r: any) => this.toDto(r));
  }
}
