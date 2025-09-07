import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProfile, UpdateProfile, Profile } from '@shared/client';

@Injectable()
export class ProfilesService {
  constructor(private prisma: PrismaService) {}

  async getMyProfile(userId: string): Promise<Profile> {
    const profile = await this.prisma.profile.findUnique({
      where: { userId },
    });

    if (!profile) {
      throw new NotFoundException('Profile not found');
    }

    return profile as Profile;
  }

  async createProfile(userId: string, data: CreateProfile): Promise<Profile> {
    const existingProfile = await this.prisma.profile.findUnique({
      where: { userId },
    });

    if (existingProfile) {
      throw new ForbiddenException('Profile already exists');
    }

    const profile = await this.prisma.profile.create({
      data: {
        userId,
        ...data,
      },
    });

    return profile as Profile;
  }

  async updateProfile(userId: string, data: UpdateProfile): Promise<Profile> {
    const profile = await this.prisma.profile.update({
      where: { userId },
      data,
    });

    return profile as Profile;
  }

  async getProfileByUserId(userId: string): Promise<Profile> {
    const profile = await this.prisma.profile.findUnique({
      where: { userId },
    });

    if (!profile) {
      throw new NotFoundException('Profile not found');
    }

    return profile as Profile;
  }
}
