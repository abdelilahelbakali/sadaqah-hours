import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

type AnyPrisma = {
  request?: any;
  invite?: any;
  match?: any;
  booking?: any;
  review?: any;
  creditsLedger?: any;
  notification?: any;
  offer?: any;
  prisma?: AnyPrisma;
  client?: AnyPrisma;
  db?: AnyPrisma;
  $transaction?: any;
};

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  private get client(): AnyPrisma {
    const p = this.prisma as unknown as AnyPrisma;
    if ((p as any).request) return p;
    if (p.prisma?.request) return p.prisma;
    if (p.client?.request) return p.client;
    if (p.db?.request) return p.db;
    return p;
  }

  private get db(): AnyPrisma {
    const p = this.prisma as unknown as AnyPrisma;
    if (typeof (p as any).$transaction === 'function') return p;
    if (typeof p.prisma?.$transaction === 'function') return p.prisma!;
    if (typeof p.client?.$transaction === 'function') return p.client!;
    if (typeof p.db?.$transaction === 'function') return p.db!;
    return p;
  }

  async listRequests(
    filters: { requesterId?: string; category?: string; status?: string; mode?: 'online' | 'in_person' },
    limit = 20,
  ) {
    const where: any = {};
    if (filters.requesterId) where.requesterId = filters.requesterId;
    if (filters.category) where.category = filters.category;
    if (filters.status) where.status = filters.status;
    if (filters.mode) where.mode = filters.mode;

    const rows = await (this.client as any).request.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: Math.min(Math.max(limit, 1), 100),
    });

    return rows.map((r: any) => ({
      id: r.id,
      requesterId: r.requesterId,
      category: r.category,
      description: r.description,
      mode: r.mode,
      urgency: r.urgency,
      location: r.location,
      preferred_slots: r.preferred_slots ?? [],
      safeguarding_flags: r.safeguarding_flags ?? [],
      gender_pairing: r.gender_pairing,
      real_need_override: r.real_need_override ?? false,
      mahram_option: r.mahram_option ?? false,
      payment_preference: r.payment_preference ?? null,
      weights_json: r.weights_json ?? {},
      status: r.status,
      createdAt: r.createdAt,
      updatedAt: r.updatedAt ?? null,
    }));
  }

  async listInvites(filters: { requestId?: string; proId?: string; status?: string }, limit = 50) {
    const where: any = {};
    if (filters.requestId) where.requestId = filters.requestId;
    if (filters.proId) where.proId = filters.proId;
    if (filters.status) where.status = filters.status;

    const rows = await (this.client as any).invite.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: Math.min(Math.max(limit, 1), 100),
    });
    return rows.map((i: any) => ({
      id: i.id,
      requestId: i.requestId,
      proId: i.proId,
      status: i.status,
      createdAt: i.createdAt,
      updatedAt: i.updatedAt,
      expiresAt: i.expiresAt,
    }));
  }

  async listMatches(filters: { requestId?: string; proId?: string; status?: string }, limit = 50) {
    const where: any = {};
    if (filters.requestId) where.requestId = filters.requestId;
    if (filters.proId) where.proId = filters.proId;
    if (filters.status) where.status = filters.status;

    const rows = await (this.client as any).match.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: Math.min(Math.max(limit, 1), 100),
    });
    return rows.map((m: any) => ({
      id: m.id,
      requestId: m.requestId,
      proId: m.proId,
      status: m.status,
      match_score: (m.match_score as any)?.toString?.() ?? m.match_score ?? null,
      createdAt: m.createdAt,
      updatedAt: m.updatedAt,
    }));
  }

  async listBookings(filters: { requestId?: string; proId?: string; requesterId?: string }, limit = 50) {
    const where: any = {};
    if (filters.requestId) where.match = { ...(where.match ?? {}), requestId: filters.requestId };
    if (filters.proId) where.match = { ...(where.match ?? {}), proId: filters.proId };
    if (filters.requesterId)
      where.match = {
        ...(where.match ?? {}),
        request: { requesterId: filters.requesterId },
      };

    const rows = await (this.client as any).booking.findMany({
      where,
      include: { match: { include: { request: true } } },
      orderBy: { createdAt: 'desc' },
      take: Math.min(Math.max(limit, 1), 100),
    });

    return rows.map((b: any) => {
      const toNumber = (x: any) =>
        typeof x === 'object' && x !== null && 'toNumber' in x ? x.toNumber() : x;
      const status = !b.startedAt ? 'scheduled' : !b.endedAt ? 'in_progress' : 'completed';

      return {
        id: b.id,
        matchId: b.matchId,
        proId: b.match?.proId ?? null,
        requesterId: b.match?.request?.requesterId ?? null,
        status,
        agreed_slots: b.agreed_slots ?? null,
        location: b.location ?? null,
        checklist: b.checklist ?? null,
        startedAt: b.startedAt ?? null,
        endedAt: b.endedAt ?? null,
        actual_hours: b.actual_hours ?? null,
        effort_band: b.effort_band ?? null,
        credits_logged: (toNumber(b.credits_logged) as any) ?? 0,
        payment_plan: b.payment_plan ?? null,
        payment_status: b.payment_status ?? 'none',
        createdAt: b.createdAt,
        updatedAt: b.updatedAt,
      };
    });
  }

  async listReviews(filters: { fromId?: string; toId?: string }, limit = 50) {
    const where: any = {};
    if (filters.fromId) where.fromId = filters.fromId;
    if (filters.toId) where.toId = filters.toId;

    const rows = await (this.client as any).review.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: Math.min(Math.max(limit, 1), 100),
    });
    return rows.map((r: any) => ({
      id: r.id,
      fromId: r.fromId,
      toId: r.toId,
      stars: r.stars,
      tags: r.tags ?? [],
      comment: r.comment ?? null,
      createdAt: r.createdAt,
    }));
  }

  async listCreditsLedger(filters: { userId?: string }, limit = 50) {
    const where: any = {};
    if (filters.userId) where.userId = filters.userId;

    const rows = await (this.client as any).creditsLedger.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: Math.min(Math.max(limit, 1), 100),
    });

    return rows.map((l: any) => ({
      id: l.id,
      userId: l.userId,
      credits_delta: (l.credits_delta as any)?.toString?.() ?? l.credits_delta,
      source: l.source,
      reason: l.reason ?? null,
      related_id: l.related_id ?? null,
      createdAt: l.createdAt,
    }));
  }

  async listNotifications(filters: { userId?: string; seen?: boolean }, limit = 50) {
    const where: any = {};
    if (filters.userId) where.userId = filters.userId;
    if (typeof filters.seen === 'boolean') where.seenAt = filters.seen ? { not: null } : null;

    const rows = await (this.client as any).notification.findMany({
      where,
      orderBy: [{ seenAt: 'asc' }, { createdAt: 'desc' }],
      take: Math.min(Math.max(limit, 1), 100),
    });

    return rows.map((n: any) => ({
      id: n.id,
      userId: n.userId,
      type: n.type,
      data: n.data_json ?? null,
      seenAt: n.seenAt ?? null,
      createdAt: n.createdAt,
      updatedAt: n.updatedAt,
    }));
  }

  async stats() {
    const now = new Date();
    const d7 = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const d30 = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const toNumber = (x: any) =>
      typeof x === 'object' && x !== null && 'toNumber' in x ? x.toNumber() : x ?? 0;

    const [reqTotal, reqOpen, reqMatched, reqClosed, reqCancelled] = await this.db.$transaction([
      (this.client as any).request.count({}),
      (this.client as any).request.count({ where: { status: 'open' } }),
      (this.client as any).request.count({ where: { status: 'matched' } }),
      (this.client as any).request.count({ where: { status: 'closed' } }),
      (this.client as any).request.count({ where: { status: 'cancelled' } }),
    ]);

    const [invTotal, invInvited, invAccepted, invDeclined, invFilled] = await this.db.$transaction([
      (this.client as any).invite.count({}),
      (this.client as any).invite.count({ where: { status: 'invited' } }),
      (this.client as any).invite.count({ where: { status: 'accepted' } }),
      (this.client as any).invite.count({ where: { status: 'declined' } }),
      (this.client as any).invite.count({ where: { status: 'filled' } }),
    ]);

    const [matchTotal] = await this.db.$transaction([
      (this.client as any).match.count({}),
    ]);

    const bookingsAgg = await (this.client as any).booking.aggregate({
      _count: { _all: true },
      _sum: { actual_hours: true, credits_logged: true },
    });
    const bookingsCompleted = await (this.client as any).booking.count({
      where: { endedAt: { not: null } },
    });

    const reviewsAgg = await (this.client as any).review.aggregate({
      _count: { _all: true },
      _avg: { stars: true },
    });

    const activeOffersDistinct = await (this.client as any).offer.findMany({
      where: { active: true },
      select: { proId: true },
      distinct: ['proId'],
    });

    const last7 = await this.windowStats(d7);
    const last30 = await this.windowStats(d30);

    return {
      overall: {
        requests: {
          total: reqTotal,
          open: reqOpen,
          matched: reqMatched,
          closed: reqClosed,
          cancelled: reqCancelled,
        },
        invites: {
          total: invTotal,
          invited: invInvited,
          accepted: invAccepted,
          declined: invDeclined,
          filled: invFilled,
        },
        matches: { total: matchTotal },
        bookings: {
          total: bookingsAgg._count._all ?? 0,
          completed: bookingsCompleted,
          hours: toNumber(bookingsAgg._sum.actual_hours),
          credits: toNumber(bookingsAgg._sum.credits_logged),
        },
        reviews: {
          total: reviewsAgg._count._all ?? 0,
          avgStars: reviewsAgg._avg.stars ?? null,
        },
        prosActiveOffers: activeOffersDistinct.length,
        generatedAt: now.toISOString(),
      },
      last7d: last7,
      last30d: last30,
    };
  }

  private async windowStats(since: Date) {
    const toNumber = (x: any) =>
      typeof x === 'object' && x !== null && 'toNumber' in x ? x.toNumber() : x ?? 0;

    const [req, inv, match, bookingAgg, reviews] = await this.db.$transaction([
      (this.client as any).request.count({ where: { createdAt: { gte: since } } }),
      (this.client as any).invite.count({ where: { createdAt: { gte: since } } }),
      (this.client as any).match.count({ where: { createdAt: { gte: since } } }),
      (this.client as any).booking.aggregate({
        where: { createdAt: { gte: since } },
        _count: { _all: true },
        _sum: { actual_hours: true, credits_logged: true },
      }),
      (this.client as any).review.aggregate({
        where: { createdAt: { gte: since } },
        _count: { _all: true },
        _avg: { stars: true },
      }),
    ]);

    return {
      since: since.toISOString(),
      requestsCreated: req,
      invitesCreated: inv,
      matchesCreated: match,
      bookingsCreated: bookingAgg._count._all ?? 0,
      hoursLogged: toNumber(bookingAgg._sum.actual_hours),
      creditsLogged: toNumber(bookingAgg._sum.credits_logged),
      reviews: { total: reviews._count._all ?? 0, avgStars: reviews._avg.stars ?? null },
    };
  }
}
