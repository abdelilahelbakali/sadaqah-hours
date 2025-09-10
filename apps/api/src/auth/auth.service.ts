import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

type AnyPrisma = { user?: any; prisma?: any; client?: any; db?: any };

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService) {}

  private get client(): AnyPrisma {
    const p: any = this.prisma as any;
    if (p.user) return p;
    if (p.prisma?.user) return p.prisma;
    if (p.client?.user) return p.client;
    if (p.db?.user) return p.db;
    return p;
  }

  async getOrCreateByEmail(email: string) {
    const roles: ('beneficiary' | 'professional' | 'admin')[] = ['beneficiary'];
    const user = await (this.client as any).user.upsert({
      where: { email },
      update: {},
      create: { email, roles },
      select: { id: true, email: true, roles: true },
    });
    return user;
  }
}
