import { Injectable, ForbiddenException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Offer as OfferDTO, CreateOffer as CreateOfferDTO, UpdateOffer as UpdateOfferDTO } from '@shared/client';

type AnyPrisma = {
  offer?: any;
  // wrappers:
  prisma?: AnyPrisma;
  client?: AnyPrisma;
  db?: AnyPrisma;
};

@Injectable()
export class OffersService {
  constructor(private readonly prisma: PrismaService) {}

  private get client(): AnyPrisma {
    const p: any = this.prisma as any;
    if (p.offer) return p;
    if (p.prisma?.offer) return p.prisma;
    if (p.client?.offer) return p.client;
    if (p.db?.offer) return p.db;
    return p;
  }

  private toIso(d: any) {
    return d && typeof d.toISOString === 'function' ? d.toISOString() : d ?? null;
  }

  private toOfferDto(o: any): OfferDTO {
    return {
      id: o.id,
      proId: o.proId,
      categories: o.categories ?? [],
      freeHoursCap: o.free_hours_cap ?? 0,
      acceptedPaymentModes: o.accepted_payment_modes ? [o.accepted_payment_modes] : [],
      discountPolicy: o.discount_policy ?? undefined,
      materialsPolicy: o.materials_policy ?? undefined,
      active: !!o.active,
      createdAt: this.toIso(o.createdAt),
      updatedAt: this.toIso(o.updatedAt),
    } as OfferDTO;
  }

  async createOffer(userId: string, data: CreateOfferDTO): Promise<OfferDTO> {
    // Manual "upsert by proId" (since proId isn't unique in your schema)
    const payload = {
      categories: data.categories ?? [],
      free_hours_cap: (data as any).freeHoursCap ?? 0,
      accepted_payment_modes: (data as any).acceptedPaymentModes?.[0] ?? null, // enum: e.g. 'sadaqah'
      discount_policy: (data as any).discountPolicy ?? null,
      materials_policy: (data as any).materialsPolicy ?? null,
      active: true,
    };

    const existing = await this.client.offer.findFirst({
      where: { proId: userId },
    });

    const row = existing
      ? await this.client.offer.update({
          where: { id: existing.id },
          data: payload,
        })
      : await this.client.offer.create({
          data: { proId: userId, ...payload },
        });

    return this.toOfferDto(row);
  }

  async updateOffer(id: string, userId: string, data: UpdateOfferDTO): Promise<OfferDTO> {
    const offer = await this.client.offer.findUnique({ where: { id } });
    if (!offer) throw new NotFoundException('Offer not found');
    if (offer.proId !== userId) throw new ForbiddenException('Access denied');

    const updated = await this.client.offer.update({
      where: { id },
      data: {
        categories: data.categories ?? offer.categories,
        free_hours_cap: (data as any).freeHoursCap ?? offer.free_hours_cap ?? 0,
        accepted_payment_modes:
          (data as any).acceptedPaymentModes?.[0] ?? offer.accepted_payment_modes ?? null,
        discount_policy: (data as any).discountPolicy ?? offer.discount_policy ?? null,
        materials_policy: (data as any).materialsPolicy ?? offer.materials_policy ?? null,
      },
    });
    return this.toOfferDto(updated);
  }

  async getMyOffer(userId: string): Promise<OfferDTO | null> {
    const offer = await this.client.offer.findFirst({
      where: { proId: userId },
    });
    return offer ? this.toOfferDto(offer) : null;
  }

  async listActive(): Promise<OfferDTO[]> {
    const offers = await this.client.offer.findMany({
      where: { active: true },
      orderBy: { createdAt: 'desc' },
    });
    return offers.map((o: any) => this.toOfferDto(o));
  }
}