import { Injectable, ForbiddenException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Profile as ProfileDTO, CreateProfile as CreateProfileDTO, UpdateProfile as UpdateProfileDTO } from '@shared/client';

type AnyPrisma = { profile?: any; prisma?: any; client?: any; db?: any };

@Injectable()
export class ProfilesService {
  constructor(private readonly prisma: PrismaService) {}
  private get client(): AnyPrisma {
    const p: any = this.prisma as any;
    return p.profile ? p : p.prisma?.profile ? p.prisma : p.client?.profile ? p.client : p.db?.profile ? p.db : p;
  }
  private toIso(d: any) { return d && typeof d.toISOString === 'function' ? d.toISOString() : d ?? null; }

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
      acceptedPaymentModes: p.accepted_payment_modes ? [p.accepted_payment_modes] : [],
      createdAt: this.toIso(p.createdAt),
      updatedAt: this.toIso(p.updatedAt),
    } as ProfileDTO;
  }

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
        accepted_payment_modes: (data as any).acceptedPaymentModes?.[0] ?? null,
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
        accepted_payment_modes: (data as any).acceptedPaymentModes?.[0] ?? null,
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
        availability: (data as any).availabilitySlots ?? existing.availability ?? [],
        service_area_km: (data as any).serviceAreaKm ?? existing.service_area_km ?? 0,
        cross_gender_policy: (data as any).crossGenderPolicy ?? existing.cross_gender_policy,
        mahram_preference: (data as any).mahramPreference ?? existing.mahram_preference,
        accepted_payment_modes: (data as any).acceptedPaymentModes?.[0] ?? existing.accepted_payment_modes ?? null,
      },
    });
    return this.toDto(updated);
  }
}
