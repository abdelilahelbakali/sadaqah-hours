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
    this.worker = new Worker('nightly-aggregations', this.processNightlyAggregation.bind(this), { connection });
  }

  async start() {
    console.log('🌙 Nightly Aggregator started');
    
    // Schedule nightly job at 2 AM
    await this.queue.add('nightly-aggregation', { date: new Date().toISOString() }, {
      repeat: { cron: '0 2 * * *' }, // 2 AM daily
      attempts: 3,
      backoff: {
        type: 'exponential',
        delay: 2000,
      },
    });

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
      // Get all users
      const users = await this.prisma.user.findMany({
        include: {
          creditsLedger: {
            where: {
              createdAt: {
                gte: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000), // Last 90 days
              },
            },
          },
          bookings: {
            where: {
              status: 'COMPLETED',
              createdAt: {
                gte: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000), // Last 90 days
              },
            },
          },
          reviewsReceived: {
            where: {
              createdAt: {
                gte: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000), // Last 90 days
              },
            },
          },
        },
      });

      for (const user of users) {
        await this.aggregateUserMetrics(user);
      }

      console.log(`✅ Nightly aggregation completed for ${users.length} users`);
    } catch (error) {
      console.error('❌ Nightly aggregation failed:', error);
      throw error;
    }
  }

  private async aggregateUserMetrics(user: any) {
    const now = new Date();
    const ninetyDaysAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);

    // Calculate Given_90 (credits given in last 90 days)
    const givenCredits = user.creditsLedger
      .filter((entry: any) => entry.creditsDelta > 0)
      .reduce((sum: number, entry: any) => sum + entry.creditsDelta, 0);

    // Calculate Received_90 (credits received in last 90 days)
    const receivedCredits = user.creditsLedger
      .filter((entry: any) => entry.creditsDelta < 0)
      .reduce((sum: number, entry: any) => sum + Math.abs(entry.creditsDelta), 0);

    // Calculate UBS (User Behavior Score) - simplified version
    const completedBookings = user.bookings.length;
    const averageRating = user.reviewsReceived.length > 0 
      ? user.reviewsReceived.reduce((sum: number, review: any) => sum + review.stars, 0) / user.reviewsReceived.length
      : 0;

    // Simple UBS calculation (0-100)
    const ubs = Math.min(100, (completedBookings * 10) + (averageRating * 10));

    // Calculate reliability score (0-1)
    const totalBookings = await this.prisma.booking.count({
      where: {
        OR: [
          { match: { request: { requesterId: user.id } } },
          { proId: user.id },
        ],
        createdAt: {
          gte: ninetyDaysAgo,
        },
      },
    });

    const cancelledBookings = await this.prisma.booking.count({
      where: {
        OR: [
          { match: { request: { requesterId: user.id } } },
          { proId: user.id },
        ],
        status: 'CANCELLED',
        createdAt: {
          gte: ninetyDaysAgo,
        },
      },
    });

    const reliabilityScore = totalBookings > 0 ? 1 - (cancelledBookings / totalBookings) : 1;

    // Determine transparency label
    const transparencyLabel = this.calculateTransparencyLabel(user, averageRating, reliabilityScore);

    // Log the aggregated metrics (in a real system, these would be stored in a separate metrics table)
    console.log(`📊 User ${user.id} metrics:`, {
      given_90: givenCredits,
      received_90: receivedCredits,
      ubs,
      reliability_score: reliabilityScore,
      transparency_label: transparencyLabel,
    });

    // TODO: Store these metrics in a separate table for efficient querying
    // For now, we'll just log them
  }

  private calculateTransparencyLabel(user: any, averageRating: number, reliabilityScore: number): string {
    // Simple transparency label calculation
    if (averageRating >= 4.5 && reliabilityScore >= 0.9) {
      return 'HIGH_TRANSPARENCY';
    } else if (averageRating >= 3.5 && reliabilityScore >= 0.7) {
      return 'MEDIUM_TRANSPARENCY';
    } else {
      return 'LOW_TRANSPARENCY';
    }
  }
}
