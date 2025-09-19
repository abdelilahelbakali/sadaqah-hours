import { CreditsService } from '../credits/credits.service';

import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateBooking,
  UpdateBookingTime,
  CompleteBooking,
  Booking,
} from '@shared/client';
import { NotificationsService } from '../notifications/notifications.service';

type AnyPrisma = {
  booking?: any;
  match?: any;
  request?: any;
  creditsLedger?: any;
  // common wrappers:
  prisma?: AnyPrisma;
  client?: AnyPrisma;
  db?: AnyPrisma;
};

@Injectable()
export class BookingsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly creditsService: CreditsService, // <-- inject credits service
    private readonly notifications: NotificationsService,
  ) {}

  /** Resolve the actual Prisma client regardless of PrismaService wrapping style. */
  private get client(): AnyPrisma {
    const p = this.prisma as unknown as AnyPrisma;
    if (p.booking && p.match) return p;
    if (p.prisma?.booking) return p.prisma;
    if (p.client?.booking) return p.client;
    if (p.db?.booking) return p.db;
    return p;
  }

  /** Normalize Prisma Booking → shared DTO (string timestamps, camelCase). */
  private toBookingDto(b: any): Booking {
    const toIso = (d: any) =>
      d && typeof d.toISOString === 'function' ? d.toISOString() : d ?? null;

    const derivedStatus =
      !b.startedAt ? 'scheduled' : !b.endedAt ? 'in_progress' : 'completed';

    const toNumber = (x: any) =>
      typeof x === 'object' && x !== null && 'toNumber' in x ? x.toNumber() : x;

    return {
      id: b.id,
      matchId: b.matchId,
      agreedSlots: b.agreed_slots ?? b.agreedSlots ?? null,
      location: b.location ?? null,
      checklist: b.checklist ?? null,
      startedAt: toIso(b.startedAt),
      endedAt: toIso(b.endedAt),
      actualHours: b.actual_hours ?? b.actualHours ?? null,
      effortBand: b.effort_band ?? b.effortBand,
      creditsLogged: toNumber(b.credits_logged ?? b.creditsLogged ?? 0),
      paymentPlan: b.payment_plan ?? null,
      paymentStatus: b.payment_status ?? 'none',
      createdAt: toIso(b.createdAt),
      updatedAt: toIso(b.updatedAt),
      // @ts-ignore
      proId: b.match?.proId,
      // @ts-ignore
      requestId: b.match?.requestId,
      // @ts-ignore
      status: derivedStatus,
    } as unknown as Booking;
  }

  async createBooking(userId: string, data: CreateBooking): Promise<Booking> {
    const match = await this.client.match.findUnique({
      where: { id: data.matchId },
      include: { request: true },
    });

    if (!match) throw new NotFoundException('Match not found');
    if (match.request.requesterId !== userId)
      throw new ForbiddenException('Access denied');

    const existing = await this.client.booking.findUnique({
      where: { matchId: data.matchId },
    });
    if (existing) return this.toBookingDto(existing);

    const created = await this.client.booking.create({
      data: {
        matchId: data.matchId,
        agreed_slots: (data as any).agreedSlots ?? null,
        location: data.location ?? null,
        checklist: data.checklist ?? null,
        effort_band: (data as any).effortBand ?? 'standard',
        payment_plan: (data as any).paymentPlan ?? null,
      },
      include: {
        match: { include: { request: true } },
      },
    });

    // NEW: notify both sides
    const requesterId = created.match.request.requesterId;
    const proId = created.match.proId;
    await Promise.all([
      this.notifications.notify(requesterId, 'booking.created', { bookingId: created.id }),
      this.notifications.notify(proId, 'booking.created', { bookingId: created.id }),
    ]);

    return this.toBookingDto(created);
  }

  async updateBookingTime(
    id: string,
    userId: string,
    data: UpdateBookingTime,
  ): Promise<Booking> {
    const booking = await this.client.booking.findUnique({
      where: { id },
      include: { match: { include: { request: true } } },
    });

    if (!booking) throw new NotFoundException('Booking not found');

    const requesterId = booking.match.request.requesterId;
    const proId = booking.match.proId;
    if (requesterId !== userId && proId !== userId)
      throw new ForbiddenException('Access denied');

    const updateData: any = {};
    const now = new Date((data as any).timestamp ?? Date.now());

    if (data.action === 'start') {
      if (booking.startedAt)
        throw new BadRequestException('Booking already started');
      updateData.startedAt = now;
    } else if (data.action === 'stop') {
      if (!booking.startedAt)
        throw new BadRequestException('Booking has not started');
      if (booking.endedAt)
        throw new BadRequestException('Booking already stopped');

      updateData.endedAt = now;

      const startTime = new Date(booking.startedAt);
      const diffMs = now.getTime() - startTime.getTime();
      const diffHours = diffMs / (1000 * 60 * 60);
      const blocks = Math.ceil(diffHours / 0.5);
      updateData.actual_hours = blocks * 0.5;
    } else {
      throw new BadRequestException('Unknown action');
    }

    const updated = await this.client.booking.update({
      where: { id },
      data: updateData,
      include: { match: { include: { request: true } } },
    });

    // NEW: notify both sides about start/stop
    if (data.action === 'start') {
      await Promise.all([
        this.notifications.notify(requesterId, 'booking.started', { bookingId: updated.id }),
        this.notifications.notify(proId, 'booking.started', { bookingId: updated.id }),
      ]);
    } else if (data.action === 'stop') {
      await Promise.all([
        this.notifications.notify(requesterId, 'booking.stopped', { bookingId: updated.id }),
        this.notifications.notify(proId, 'booking.stopped', { bookingId: updated.id }),
      ]);
    }

    return this.toBookingDto(updated);
  }

  async completeBooking(
    id: string,
    userId: string,
    data: CompleteBooking,
  ): Promise<Booking> {
    const booking = await this.client.booking.findUnique({
      where: { id },
      include: { match: { include: { request: true } } },
    });

    if (!booking) throw new NotFoundException('Booking not found');

    const requesterId = booking.match.request.requesterId;
    const proId = booking.match.proId;
    if (requesterId !== userId && proId !== userId)
      throw new ForbiddenException('Access denied');

    if (!booking.startedAt)
      throw new BadRequestException('Booking has not started');

    const effortBand = booking.effort_band ?? 'standard';
    const multipliers: Record<'light' | 'standard' | 'specialist', number> = {
      light: 0.75,
      standard: 1.0,
      specialist: 1.4,
    };

    const actualHours =
      (data as any).actualHours ??
      (booking.startedAt &&
      (!booking.endedAt || isNaN(new Date(booking.endedAt).getTime()))
        ? (() => {
            const end = new Date();
            const diff =
              (end.getTime() - new Date(booking.startedAt).getTime()) /
              (1000 * 60 * 60);
            return Math.ceil(diff / 0.5) * 0.5;
          })()
        : booking.actual_hours ?? 0);

    const credits = (actualHours || 0) * multipliers[effortBand as any];

    const updated = await this.client.booking.update({
      where: { id },
      data: {
        actual_hours: actualHours,
        checklist: (data as any).finalChecklist ?? booking.checklist ?? null,
        credits_logged: credits,
        endedAt: booking.endedAt ? booking.endedAt : new Date(),
      },
      include: { match: { include: { request: true } } },
    });

    await this.creditsService.logForBooking(updated.id);

    // NEW: notify both sides about completion
    await Promise.all([
      this.notifications.notify(requesterId, 'booking.completed', { bookingId: updated.id }),
      this.notifications.notify(proId, 'booking.completed', { bookingId: updated.id }),
    ]);

    return this.toBookingDto(updated);
  }

  async getUserBookings(userId: string): Promise<Booking[]> {
    const bookings = await this.client.booking.findMany({
      where: {
        OR: [
          { match: { request: { requesterId: userId } } },
          { match: { proId: userId } },
        ],
      },
      include: { match: { include: { request: true } } },
      orderBy: { createdAt: 'desc' },
    });

    return bookings.map((b) => this.toBookingDto(b));
  }

  async getBooking(id: string, userId: string): Promise<Booking> {
    const booking = await this.client.booking.findUnique({
      where: { id },
      include: { match: { include: { request: true } } },
    });

    if (!booking) throw new NotFoundException('Booking not found');

    const requesterId = booking.match.request.requesterId;
    const proId = booking.match.proId;
    if (requesterId !== userId && proId !== userId)
      throw new ForbiddenException('Access denied');

    return this.toBookingDto(booking);
  }
}

