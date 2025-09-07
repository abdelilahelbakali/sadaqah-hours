import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBooking, UpdateBookingTime, CompleteBooking, Booking } from '@shared/client';

@Injectable()
export class BookingsService {
  constructor(private prisma: PrismaService) {}

  async createBooking(userId: string, data: CreateBooking): Promise<Booking> {
    // Verify the match exists and user has access
    const match = await this.prisma.match.findUnique({
      where: { id: data.matchId },
      include: { request: true },
    });

    if (!match) {
      throw new NotFoundException('Match not found');
    }

    if (match.request.requesterId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    // Create booking
    const booking = await this.prisma.booking.create({
      data: {
        matchId: data.matchId,
        requestId: match.requestId,
        proId: match.proId,
        agreedSlots: data.agreedSlots,
        location: data.location,
        checklist: data.checklist,
        effortBand: data.effortBand,
        paymentPlan: data.paymentPlan,
        status: 'SCHEDULED',
      },
    });

    return booking as Booking;
  }

  async updateBookingTime(id: string, userId: string, data: UpdateBookingTime): Promise<Booking> {
    const booking = await this.prisma.booking.findUnique({
      where: { id },
      include: { match: true },
    });

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    // Check if user has access (either requester or professional)
    if (booking.match.request.requesterId !== userId && booking.proId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    const updateData: any = {};

    if (data.action === 'start') {
      if (booking.status !== 'SCHEDULED') {
        throw new BadRequestException('Booking must be scheduled to start');
      }
      updateData.startedAt = new Date(data.timestamp);
      updateData.status = 'IN_PROGRESS';
    } else if (data.action === 'stop') {
      if (booking.status !== 'IN_PROGRESS') {
        throw new BadRequestException('Booking must be in progress to stop');
      }
      updateData.endedAt = new Date(data.timestamp);
      
      // Calculate actual hours (30-minute blocks)
      if (booking.startedAt) {
        const startTime = new Date(booking.startedAt);
        const endTime = new Date(data.timestamp);
        const diffMs = endTime.getTime() - startTime.getTime();
        const diffHours = diffMs / (1000 * 60 * 60);
        const blocks = Math.ceil(diffHours / 0.5); // 30-minute blocks
        updateData.actualHours = blocks * 0.5;
      }
    }

    const updatedBooking = await this.prisma.booking.update({
      where: { id },
      data: updateData,
    });

    return updatedBooking as Booking;
  }

  async completeBooking(id: string, userId: string, data: CompleteBooking): Promise<Booking> {
    const booking = await this.prisma.booking.findUnique({
      where: { id },
      include: { match: true },
    });

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    // Check if user has access (either requester or professional)
    if (booking.match.request.requesterId !== userId && booking.proId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    if (booking.status !== 'IN_PROGRESS') {
      throw new BadRequestException('Booking must be in progress to complete');
    }

    // Calculate credits based on effort band
    const effortMultipliers = {
      LIGHT: 0.75,
      STANDARD: 1.0,
      SPECIALIST: 1.40,
    };

    const credits = data.actualHours * effortMultipliers[booking.effortBand];

    // Update booking
    const updatedBooking = await this.prisma.booking.update({
      where: { id },
      data: {
        actualHours: data.actualHours,
        checklist: data.finalChecklist,
        creditsLogged: credits,
        status: 'COMPLETED',
        endedAt: new Date(),
        paymentStatus: 'NONE', // V1 fixed to 'none'
      },
    });

    // Create credits ledger entry
    await this.prisma.creditsLedger.create({
      data: {
        userId: booking.proId,
        creditsDelta: credits,
        source: 'BOOKING',
        reason: `Completed booking for ${booking.effortBand} effort`,
        relatedId: booking.id,
      },
    });

    return updatedBooking as Booking;
  }

  async getUserBookings(userId: string): Promise<Booking[]> {
    const bookings = await this.prisma.booking.findMany({
      where: {
        OR: [
          { match: { request: { requesterId: userId } } },
          { proId: userId },
        ],
      },
      include: {
        match: {
          include: {
            request: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return bookings as Booking[];
  }

  async getBooking(id: string, userId: string): Promise<Booking> {
    const booking = await this.prisma.booking.findUnique({
      where: { id },
      include: {
        match: {
          include: {
            request: true,
          },
        },
      },
    });

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    // Check if user has access
    if (booking.match.request.requesterId !== userId && booking.proId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    return booking as Booking;
  }
}
