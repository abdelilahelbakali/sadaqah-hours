import { Worker, Queue, Job } from 'bullmq';
import { PrismaClient } from '@prisma/client';

interface NightlyAggregationJob {
  date: string;
}

export class NightlyAggregator {
  private worker: Worker;
  private queue: Queue;
  private prisma: PrismaClient;

  constructor(connection: any, prisma: PrismaClient) {
    this.prisma = prisma;
    this.queue = new Queue('nightly-aggregations', { connection });
    this.worker = new Worker(
      'nightly-aggregations',
      this.processNightlyAggregation.bind(this),
      { connection }
    );
  }

  async start() {
    console.log('🌙 Nightly Aggregator started');

    await this.queue.add(
      'nightly-aggregation',
      { date: new Date().toISOString() },
      {
        repeat: { pattern: '0 2 * * *' },
        attempts: 3,
        backoff: { type: 'exponential', delay: 2000 },
      }
    );

    this.worker.on('completed', (job) => {
      console.log(`✅ Nightly aggregation ${job.id} completed`);
    });

    this.worker.on('failed', (job, err) => {
      console.error(`❌ Nightly aggregation ${job?.id} failed:`, err);
    });
  }

  async stop() {
    await this.worker.close();
    await this.queue.close();
  }

  private async processNightlyAggregation(job: Job<NightlyAggregationJob>) {
    const { date } = job.data;
    console.log(`🌙 Processing nightly aggregation for ${date}`);

    try {
      const users = await this.prisma.user.findMany({ select: { id: true } });
      for (const user of users) {
        await this.aggregateUserMetrics(user.id);
      }
      console.log(`✅ Nightly aggregation completed for ${users.length} users`);
    } catch (error) {
      console.error('❌ Nightly aggregation failed:', error);
      throw error;
    }
  }

  private async aggregateUserMetrics(userId: string) {
    const now = new Date();
    const ninetyDaysAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);

    const ledger = await this.prisma.creditsLedger.findMany({
      where: { userId, createdAt: { gte: ninetyDaysAgo } },
      select: { credits_delta: true },
    });

    const toNum = (x: any) =>
      x && typeof x === 'object' && 'toNumber' in x ? x.toNumber() : Number(x ?? 0);

    const givenCredits = ledger
      .map((e) => toNum(e.credits_delta))
      .filter((n) => n > 0)
      .reduce((a, b) => a + b, 0);

    const receivedCredits = ledger
      .map((e) => toNum(e.credits_delta))
      .filter((n) => n < 0)
      .reduce((a, b) => a + Math.abs(b), 0);

    const completedBookings = await this.prisma.booking.count({
      where: {
        endedAt: { not: null },
        createdAt: { gte: ninetyDaysAgo },
        OR: [
          { match: { request: { requesterId: userId } } },
          { match: { proId: userId } },
        ],
      },
    });

    const reviews = await this.prisma.review.findMany({
      where: { toId: userId, createdAt: { gte: ninetyDaysAgo } },
      select: { stars: true },
    });

    const averageRating =
      reviews.length > 0
        ? reviews.reduce((s, r) => s + r.stars, 0) / reviews.length
        : 0;

    const totalBookings = await this.prisma.booking.count({
      where: {
        createdAt: { gte: ninetyDaysAgo },
        OR: [
          { match: { request: { requesterId: userId } } },
          { match: { proId: userId } },
        ],
      },
    });

    const cancelledBookings = 0;
    const reliabilityScore =
      totalBookings > 0 ? 1 - cancelledBookings / totalBookings : 1;

    const ubs = Math.min(100, completedBookings * 10 + averageRating * 10);

    const transparencyLabel = this.calculateTransparencyLabel(
      averageRating,
      reliabilityScore
    );

    console.log(`📊 User ${userId} metrics:`, {
      given_90: givenCredits,
      received_90: receivedCredits,
      ubs,
      reliability_score: reliabilityScore,
      transparency_label: transparencyLabel,
    });
  }

  private calculateTransparencyLabel(
    averageRating: number,
    reliabilityScore: number
  ): string {
    if (averageRating >= 4.5 && reliabilityScore >= 0.9) return 'HIGH_TRANSPARENCY';
    if (averageRating >= 3.5 && reliabilityScore >= 0.7) return 'MEDIUM_TRANSPARENCY';
    return 'LOW_TRANSPARENCY';
  }
}
