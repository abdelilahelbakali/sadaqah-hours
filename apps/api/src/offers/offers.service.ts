import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateOffer, UpdateOffer, Offer } from '@shared/client';

@Injectable()
export class OffersService {
  constructor(private prisma: PrismaService) {}

  async createOffer(userId: string, data: CreateOffer): Promise<Offer> {
    const offer = await this.prisma.offer.create({
      data: {
        proId: userId,
        ...data,
      },
    });

    return offer as Offer;
  }

  async getOffer(id: string): Promise<Offer> {
    const offer = await this.prisma.offer.findUnique({
      where: { id },
    });

    if (!offer) {
      throw new NotFoundException('Offer not found');
    }

    return offer as Offer;
  }

  async updateOffer(id: string, userId: string, data: UpdateOffer): Promise<Offer> {
    const existingOffer = await this.getOffer(id);
    
    if (existingOffer.proId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    const offer = await this.prisma.offer.update({
      where: { id },
      data,
    });

    return offer as Offer;
  }

  async getUserOffers(userId: string): Promise<Offer[]> {
    const offers = await this.prisma.offer.findMany({
      where: { proId: userId },
      orderBy: { createdAt: 'desc' },
    });

    return offers as Offer[];
  }

  async getActiveOffers(): Promise<Offer[]> {
    const offers = await this.prisma.offer.findMany({
      where: { active: true },
      orderBy: { createdAt: 'desc' },
    });

    return offers as Offer[];
  }
}
