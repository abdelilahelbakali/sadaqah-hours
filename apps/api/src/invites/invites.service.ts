import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateInvite, UpdateInvite, Invite } from '@shared/client';

@Injectable()
export class InvitesService {
  constructor(private prisma: PrismaService) {}

  async createInvites(userId: string, data: CreateInvite): Promise<Invite[]> {
    const request = await this.prisma.request.findUnique({
      where: { id: data.requestId },
    });

    if (!request) {
      throw new NotFoundException('Request not found');
    }

    if (request.requesterId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    if (request.status !== 'ACTIVE') {
      throw new BadRequestException('Request must be active to send invites');
    }

    // Create invites for each professional
    const invites = await Promise.all(
      data.proIds.map(async (proId) => {
        // Check if invite already exists
        const existingInvite = await this.prisma.invite.findUnique({
          where: {
            requestId_proId: {
              requestId: data.requestId,
              proId,
            },
          },
        });

        if (existingInvite) {
          return existingInvite;
        }

        // Create new invite
        const invite = await this.prisma.invite.create({
          data: {
            requestId: data.requestId,
            proId,
            status: 'INVITED',
            expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
          },
        });

        return invite;
      })
    );

    return invites as Invite[];
  }

  async updateInvite(id: string, userId: string, data: UpdateInvite): Promise<Invite> {
    const invite = await this.prisma.invite.findUnique({
      where: { id },
      include: { request: true },
    });

    if (!invite) {
      throw new NotFoundException('Invite not found');
    }

    if (invite.proId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    if (invite.status !== 'INVITED') {
      throw new BadRequestException('Invite is no longer active');
    }

    if (new Date() > invite.expiresAt) {
      throw new BadRequestException('Invite has expired');
    }

    const updatedInvite = await this.prisma.invite.update({
      where: { id },
      data: { status: data.status },
    });

    // If accepted, cancel other invites and mark request as matched
    if (data.status === 'ACCEPTED') {
      await this.prisma.invite.updateMany({
        where: {
          requestId: invite.requestId,
          id: { not: id },
          status: 'INVITED',
        },
        data: { status: 'FILLED' },
      });

      await this.prisma.request.update({
        where: { id: invite.requestId },
        data: { status: 'MATCHED' },
      });
    }

    return updatedInvite as Invite;
  }

  async getUserInvites(userId: string): Promise<Invite[]> {
    const invites = await this.prisma.invite.findMany({
      where: { proId: userId },
      include: {
        request: {
          include: {
            requester: {
              include: {
                profile: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return invites as Invite[];
  }

  async getInvite(id: string, userId: string): Promise<Invite> {
    const invite = await this.prisma.invite.findUnique({
      where: { id },
      include: {
        request: {
          include: {
            requester: {
              include: {
                profile: true,
              },
            },
          },
        },
      },
    });

    if (!invite) {
      throw new NotFoundException('Invite not found');
    }

    if (invite.proId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    return invite as Invite;
  }
}
