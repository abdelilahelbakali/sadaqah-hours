import { Injectable, ForbiddenException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

type AnyPrisma = {
  notification?: any;
  prisma?: AnyPrisma;
  client?: AnyPrisma;
  db?: AnyPrisma;
};

@Injectable()
export class NotificationsService {
  constructor(private readonly prisma: PrismaService) {}

  private get client(): AnyPrisma {
    const p = this.prisma as unknown as AnyPrisma;
    if ((p as any).notification) return p;
    if (p.prisma?.notification) return p.prisma;
    if (p.client?.notification) return p.client;
    if (p.db?.notification) return p.db;
    return p;
  }

  private toIso(d: any) {
    return d && typeof d.toISOString === 'function' ? d.toISOString() : d ?? null;
  }

  private toDto(n: any) {
    return {
      id: n.id,
      userId: n.userId,
      type: n.type,
      data: n.data_json ?? null,
      seenAt: this.toIso(n.seenAt),
      createdAt: this.toIso(n.createdAt),
      updatedAt: this.toIso(n.updatedAt),
    };
  }

  async notify(userId: string, type: string, data?: Record<string, any>) {
    const created = await (this.client as any).notification.create({
      data: { userId, type, data_json: data ?? {} },
    });
    return this.toDto(created);
  }

  async listForUser(userId: string, limit = 20) {
    const rows = await (this.client as any).notification.findMany({
      where: { userId },
      orderBy: [{ seenAt: 'asc' }, { createdAt: 'desc' }],
      take: Math.min(Math.max(limit, 1), 100),
    });
    return rows.map((r: any) => this.toDto(r));
  }

  async markSeen(id: string, userId: string) {
    const n = await (this.client as any).notification.findUnique({ where: { id } });
    if (!n) throw new NotFoundException('Notification not found');
    if (n.userId !== userId) throw new ForbiddenException('Access denied');
    const upd = await (this.client as any).notification.update({
      where: { id },
      data: { seenAt: new Date() },
    });
    return this.toDto(upd);
  }

  async markAllSeen(userId: string) {
    await (this.client as any).notification.updateMany({
      where: { userId, seenAt: null },
      data: { seenAt: new Date() },
    });
    return { ok: true };
  }
}
