import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateRequest as CreateRequestDTO,
  UpdateRequest as UpdateRequestDTO,
  Request as RequestDTO,
} from '@shared/client';

type AnyPrisma = {
  request?: any;
  prisma?: AnyPrisma;
  client?: AnyPrisma;
  db?: AnyPrisma;
};

@Injectable()
export class RequestsService {
  constructor(private readonly prisma: PrismaService) {}

  /** unwrap client so we can call .request regardless of PrismaService shape */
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

  /** DB row (snake_case) → API DTO (camelCase) */
  private toDto(r: any): RequestDTO {
    return {
      id: r.id,
      requesterId: r.requesterId,
      category: r.category,
      description: r.description ?? undefined,
      mode: r.mode, // 'online' | 'in_person'
      urgency: r.urgency ?? undefined, // 'normal' | 'fast' | 'urgent' | undefined
      location: r.location ?? undefined,
      preferredSlots: (r.preferred_slots as any) ?? [],
      safeguardingFlags: r.safeguarding_flags ?? [],
      genderPairing: r.gender_pairing,
      realNeedOverride: r.real_need_override ?? false,
      mahramOption: r.mahram_option ?? false,
      paymentPreference: r.payment_preference ?? undefined,
      weightsJson: (r.weights_json as any) ?? {},
      status: r.status, // 'open' | 'matched' | 'closed' | 'cancelled'
      createdAt: this.toIso(r.createdAt) as string,
      updatedAt: this.toIso(r.updatedAt) as string,
    } as RequestDTO;
  }

  /** Create a request for the current user */
  async createRequest(
    userId: string,
    data: CreateRequestDTO,
  ): Promise<RequestDTO> {
    const created = await (this.client as any).request.create({
      data: {
        requesterId: userId,
        category: data.category,
        description: data.description ?? null,
        mode: data.mode, // 'online' | 'in_person'
        urgency: (data as any).urgency ?? null,
        location: data.location ?? null,

        // camelCase → snake_case
        preferred_slots: (data as any).preferredSlots ?? [],
        safeguarding_flags: (data as any).safeguardingFlags ?? [],
        gender_pairing: (data as any).genderPairing ?? 'require',
        real_need_override: (data as any).realNeedOverride ?? false,
        mahram_option: (data as any).mahramOption ?? false,
        payment_preference: (data as any).paymentPreference ?? null,
        weights_json: (data as any).weightsJson ?? {},

        // default status
        status: 'open',
      },
    });

    return this.toDto(created);
  }

  /** Get a single request (owned by user) */
  async getRequest(id: string, userId: string): Promise<RequestDTO> {
    const row = await (this.client as any).request.findUnique({
      where: { id },
    });
    if (!row) throw new NotFoundException('Request not found');
    if (row.requesterId !== userId) throw new ForbiddenException('Access denied');
    return this.toDto(row);
  }

  /** List all requests for current user */
  async listMyRequests(userId: string): Promise<RequestDTO[]> {
    const rows = await (this.client as any).request.findMany({
      where: { requesterId: userId },
      orderBy: { createdAt: 'desc' },
    });
    return rows.map((r: any) => this.toDto(r));
  }

  /** Update a request (owned by user) */
  async updateRequest(
    id: string,
    userId: string,
    data: UpdateRequestDTO,
  ): Promise<RequestDTO> {
    const existing = await (this.client as any).request.findUnique({
      where: { id },
    });
    if (!existing) throw new NotFoundException('Request not found');
    if (existing.requesterId !== userId) throw new ForbiddenException('Access denied');

    const updated = await (this.client as any).request.update({
      where: { id },
      data: {
        category: data.category ?? existing.category,
        description: data.description ?? existing.description ?? null,
        mode: (data as any).mode ?? existing.mode,
        urgency: (data as any).urgency ?? existing.urgency ?? null,
        location: data.location ?? existing.location ?? null,

        preferred_slots:
          (data as any).preferredSlots ?? existing.preferred_slots ?? [],
        safeguarding_flags:
          (data as any).safeguardingFlags ?? existing.safeguarding_flags ?? [],
        gender_pairing:
          (data as any).genderPairing ?? existing.gender_pairing ?? 'require',
        real_need_override:
          (data as any).realNeedOverride ?? existing.real_need_override ?? false,
        mahram_option:
          (data as any).mahramOption ?? existing.mahram_option ?? false,
        payment_preference:
          (data as any).paymentPreference ?? existing.payment_preference ?? null,
        weights_json:
          (data as any).weightsJson ?? existing.weights_json ?? {},
      },
    });

    return this.toDto(updated);
  }
}
