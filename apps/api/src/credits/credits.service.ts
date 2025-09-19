import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CreditsService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Idempotent: writes a ledger row for this booking once.
   * If a row with (userId, source='booking', related_id=bookingId) already exists, it does nothing.
   * Assumes Booking.credits_logged is already computed by the booking completion flow.
   */
  async logForBooking(bookingId: string): Promise<void> {
    const booking = await this.prisma.booking.findUnique({
      where: { id: bookingId },
      include: { match: true },
    });
    if (!booking || !booking.match) return;

    const proId = booking.match.proId;
    // Prisma Decimal → Number; field in DB is `credits_logged`
    const credits =
      booking.credits_logged != null ? Number(booking.credits_logged as any) : 0;

    // Don’t log 0-credit rows
    if (!proId || credits <= 0) return;

    const exists = await this.prisma.creditsLedger.findFirst({
      where: { userId: proId, source: 'booking', related_id: bookingId },
    });
    if (exists) return;

    await this.prisma.creditsLedger.create({
      data: {
        userId: proId,
        credits_delta: credits, // Decimal in Prisma, Number here is OK
        source: 'booking',
        reason: `Completed booking (${booking.effort_band ?? 'standard'})`,
        related_id: bookingId,
      },
    });
  }

  /** Return recent ledger entries for the current user (default 20). */
  async getLedgerForUser(userId: string, limit = 20) {
    return this.prisma.creditsLedger.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' }, // field name is `createdAt` in model
      take: Math.max(1, Math.min(100, limit)),
    });
  }

  /** Simple 90-day credits sum for the user. */
  async getSummaryForUser(userId: string) {
    const since = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);
    const agg = await this.prisma.creditsLedger.aggregate({
      _sum: { credits_delta: true },
      where: { userId, createdAt: { gte: since } },
    });
    return { creditsLast90: Number(agg._sum.credits_delta ?? 0) };
  }
}
