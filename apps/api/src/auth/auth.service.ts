import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UserRole } from '@shared/client';

@Injectable()
export class AuthService {
  constructor(private prisma: PrismaService) {}

  async validateUser(clerkId: string) {
    const user = await this.prisma.user.findUnique({
      where: { clerkId },
      select: {
        id: true,
        clerkId: true,
        email: true,
        roles: true,
      },
    });

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    return user;
  }

  async getCurrentUser(clerkId: string) {
    return this.prisma.user.findUnique({
      where: { clerkId },
      select: {
        id: true,
        email: true,
        roles: true,
      },
    });
  }

  async createOrUpdateUser(clerkId: string, email: string, roles: UserRole[] = [UserRole.BENEFICIARY]) {
    return this.prisma.user.upsert({
      where: { clerkId },
      update: { email, roles },
      create: { clerkId, email, roles },
    });
  }
}
