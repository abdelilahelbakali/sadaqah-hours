// apps/api/src/profiles/profiles.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  Profile as ProfileDTO,
  CreateProfile as CreateProfileDTO,
  UpdateProfile as UpdateProfileDTO,
} from '@shared/client';

type AnyPrisma = { profile?: any; prisma?: any; client?: any; db?: any };

@Injectable()
export class ProfilesService {
  constructor(private readonly prisma: PrismaService) {}

  /** Resolve the actual Prisma client regardless of wrapper shape */
  private get client(): AnyPrisma {
    const p: any = this.prisma as any;
    if (p.profile) return p;
    if (p.prisma?.profile) return p.prisma;
    if (p.client?.profile) return p.client;
    if (p.db?.profile) return p.db;
    return p;
  }

  private toIso(d: any) {
    return d && typeof d.toISOString === 'function' ? d.toISOString() : d ?? null;
  }

  /** Map DB → DTO (payments removed: always []) */
  private toDto(p: any): ProfileDTO {
    return {
      id: p.id,
      userId: p.userId,
      bio: p.bio ?? undefined,
      skillsTags: p.skills_tags ?? [],
      languages: p.languages ?? [],
      availabilitySlots: (p.availability as any) ?? [],
      serviceAreaKm: p.service_area_km ?? 0,
      crossGenderPolicy: p.cross_gender_policy,
      mahramPreference: p.mahram_preference,
      // strip payments for now
      acceptedPaymentModes: [],
      createdAt: this.toIso(p.createdAt),
      updatedAt: this.toIso(p.updatedAt),
    } as ProfileDTO;
  }

  /** Create or update my profile (no payments touched) */
  async createProfile(userId: string, data: CreateProfileDTO): Promise<ProfileDTO> {
    const created = await (this.client as any).profile.upsert({
      where: { userId },
      update: {
        bio: data.bio ?? null,
        skills_tags: data.skillsTags ?? [],
        languages: data.languages ?? [],
        availability: (data as any).availabilitySlots ?? [],
        service_area_km: (data as any).serviceAreaKm ?? 0,
        cross_gender_policy: (data as any).crossGenderPolicy ?? 'same_only',
        mahram_preference: (data as any).mahramPreference ?? 'not_required',
        // NOTE: intentionally DO NOT set accepted_payment_modes
      },
      create: {
        userId,
        bio: data.bio ?? null,
        skills_tags: data.skillsTags ?? [],
        languages: data.languages ?? [],
        availability: (data as any).availabilitySlots ?? [],
        service_area_km: (data as any).serviceAreaKm ?? 0,
        cross_gender_policy: (data as any).crossGenderPolicy ?? 'same_only',
        mahram_preference: (data as any).mahramPreference ?? 'not_required',
        // NOTE: intentionally DO NOT set accepted_payment_modes
      },
    });

    return this.toDto(created);
  }

  async getMyProfile(userId: string): Promise<ProfileDTO | null> {
    const p = await (this.client as any).profile.findUnique({ where: { userId } });
    return p ? this.toDto(p) : null;
  }

  async updateProfile(userId: string, data: UpdateProfileDTO): Promise<ProfileDTO> {
    const existing = await (this.client as any).profile.findUnique({ where: { userId } });
    if (!existing) throw new NotFoundException('Profile not found');

    const updated = await (this.client as any).profile.update({
      where: { userId },
      data: {
        bio: data.bio ?? existing.bio ?? null,
        skills_tags: data.skillsTags ?? existing.skills_tags ?? [],
        languages: data.languages ?? existing.languages ?? [],
        availability:
          (data as any).availabilitySlots ?? existing.availability ?? [],
        service_area_km:
          (data as any).serviceAreaKm ?? existing.service_area_km ?? 0,
        cross_gender_policy:
          (data as any).crossGenderPolicy ?? existing.cross_gender_policy,
        mahram_preference:
          (data as any).mahramPreference ?? existing.mahram_preference,
        // NOTE: intentionally DO NOT set accepted_payment_modes
      },
    });

    return this.toDto(updated);
  }
}
