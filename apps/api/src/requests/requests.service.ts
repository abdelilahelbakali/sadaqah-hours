import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateRequest as CreateRequestDTO,
  UpdateRequest as UpdateRequestDTO,
  Request as RequestDTO,
} from '@shared/client';

type AnyPrisma = {
  request?: any;
  user?: any;
  prisma?: AnyPrisma;
  client?: AnyPrisma;
  db?: AnyPrisma;
};

@Injectable()
export class RequestsService {
  constructor(private readonly prisma: PrismaService) {}

  private get client(): AnyPrisma {
    const p: any = this.prisma as any;
    if (p.request) return p;
    if (p.prisma?.request) return p.prisma;
    if (p.client?.request) return p.client;
    if (p.db?.request) return p.db;
    return p;
  }

  private toIso(d: any) {
    return d && typeof d.toISOString === 'function' ? d.toISOString() : d ?? null;
  }

  private toDto(r: any): RequestDTO {
    return {
      id: r.id,
      requesterId: r.requesterId,
      category: r.category,
      description: r.description ?? undefined,
      mode: r.mode,
      urgency: r.urgency ?? undefined,
      location: r.location ?? undefined,
      preferredSlots: (r.preferred_slots as any) ?? [],
      safeguardingFlags: r.safeguarding_flags ?? [],
      genderPairing: r.gender_pairing,
      realNeedOverride: r.real_need_override ?? false,
      mahramOption: r.mahram_option ?? false,
      paymentPreference: r.payment_preference ?? undefined,
      weightsJson: (r.weights_json as any) ?? {},
      status: r.status,
      createdAt: this.toIso(r.createdAt) as string,
      updatedAt: this.toIso(r.updatedAt) as string,
    } as RequestDTO;
  }

  private async ensureUserExists(userId: string) {
    const u = await (this.client as any).user?.findUnique?.({ where: { id: userId } });
    if (!u) throw new NotFoundException(`User ${userId} not found`);
  }

  async createRequest(userId: string, data: CreateRequestDTO): Promise<RequestDTO> {
    await this.ensureUserExists(userId);

    if (!(data as any)?.category) {
      throw new BadRequestException('category is required');
    }
    if (!(data as any)?.mode) {
      throw new BadRequestException('mode is required');
    }

    const created = await (this.client as any).request.create({
      data: {
        requesterId: userId,
        category: (data as any).category,
        description: data.description ?? null,
        mode: (data as any).mode,
        urgency: (data as any).urgency ?? null,
        location: data.location ?? null,
        preferred_slots: (data as any).preferredSlots ?? [],
        safeguarding_flags: (data as any).safeguardingFlags ?? [],
        gender_pairing: (data as any).genderPairing ?? 'require',
        real_need_override: (data as any).realNeedOverride ?? false,
        mahram_option: (data as any).mahramOption ?? false,
        payment_preference: (data as any).paymentPreference ?? null,
        weights_json: (data as any).weightsJson ?? {},
        status: 'open',
      },
    });

    return this.toDto(created);
  }

  async getRequest(id: string, userId: string): Promise<RequestDTO> {
    const row = await (this.client as any).request.findUnique({ where: { id } });
    if (!row) throw new NotFoundException('Request not found');
    if (row.requesterId !== userId) throw new ForbiddenException('Access denied');
    return this.toDto(row);
  }

  async listMyRequests(userId: string): Promise<RequestDTO[]> {
    const rows = await (this.client as any).request.findMany({
      where: { requesterId: userId },
      orderBy: { createdAt: 'desc' },
    });
    return rows.map((r: any) => this.toDto(r));
  }

  async updateRequest(id: string, userId: string, data: UpdateRequestDTO): Promise<RequestDTO> {
    const existing = await (this.client as any).request.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Request not found');
    if (existing.requesterId !== userId) throw new ForbiddenException('Access denied');

    const updated = await (this.client as any).request.update({
      where: { id },
      data: {
        category: (data as any).category ?? existing.category,
        description: data.description ?? existing.description ?? null,
        mode: (data as any).mode ?? existing.mode,
        urgency: (data as any).urgency ?? existing.urgency ?? null,
        location: data.location ?? existing.location ?? null,
        preferred_slots: (data as any).preferredSlots ?? existing.preferred_slots ?? [],
        safeguarding_flags: (data as any).safeguardingFlags ?? existing.safeguarding_flags ?? [],
        gender_pairing: (data as any).genderPairing ?? existing.gender_pairing ?? 'require',
        real_need_override:
          (data as any).realNeedOverride ?? existing.real_need_override ?? false,
        mahram_option: (data as any).mahramOption ?? existing.mahram_option ?? false,
        payment_preference:
          (data as any).paymentPreference ?? existing.payment_preference ?? null,
        weights_json: (data as any).weightsJson ?? existing.weights_json ?? {},
      },
    });

    return this.toDto(updated);
  }
}
