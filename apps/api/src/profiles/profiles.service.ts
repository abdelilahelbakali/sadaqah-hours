import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  Profile as ProfileDTO,
  CreateProfile as CreateProfileDTO,
  UpdateProfile as UpdateProfileDTO,
} from '@shared/client';

type AnyPrisma = { profile?: any; user?: any; prisma?: any; client?: any; db?: any };

@Injectable()
export class ProfilesService {
  constructor(private readonly prisma: PrismaService) {}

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
      acceptedPaymentModes: [],
      createdAt: this.toIso(p.createdAt),
      updatedAt: this.toIso(p.updatedAt),
    } as ProfileDTO;
  }

  /** Soft-ensure the user exists, or throw a clean 404 (prevents FK crash). */
  private async ensureUserExists(userId: string) {
    if (!userId) throw new BadRequestException('Missing userId');
    const user = await (this.client as any).user?.findUnique?.({ where: { id: userId } });
    if (!user) {
      // If you prefer auto-create instead of 404, swap the next line with a create().
      throw new NotFoundException(`User ${userId} not found`);
      // Example auto-create (only if your User schema allows id-only):
      // await (this.client as any).user.create({ data: { id: userId } });
    }
  }

  async createProfile(userId: string, data: CreateProfileDTO): Promise<ProfileDTO> {
    await this.ensureUserExists(userId);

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
      },
    });

    return this.toDto(created);
  }

  async getMyProfile(userId: string): Promise<ProfileDTO | null> {
    const p = await (this.client as any).profile.findUnique({ where: { userId } });
    return p ? this.toDto(p) : null;
  }

  async updateProfile(userId: string, data: UpdateProfileDTO): Promise<ProfileDTO> {
    await this.ensureUserExists(userId);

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
      },
    });

    return this.toDto(updated);
  }
}