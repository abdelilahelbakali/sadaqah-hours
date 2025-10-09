import { Worker, Queue, Job } from 'bullmq';
import { PrismaClient } from '@prisma/client';

interface InviteWaveJob {
  requestId: string;
  proIds: string[];
  waveNumber: number;
}

export class InviteWaveDispatcher {
  private worker: Worker;
  private queue: Queue;
  private prisma: PrismaClient;

  constructor(connection: any, prisma: PrismaClient) {
    this.prisma = prisma;
    this.queue = new Queue('invite-waves', { connection });
    this.worker = new Worker('invite-waves', this.processInviteWave.bind(this), { connection });
  }

  async start() {
    console.log('📧 Invite Wave Dispatcher started');

    this.worker.on('completed', (job) => {
      console.log(`✅ Invite wave ${job.id} completed`);
    });

    this.worker.on('failed', (job, err) => {
      console.error(`❌ Invite wave ${job?.id} failed:`, err);
    });
  }

  async stop() {
    await this.worker.close();
    await this.queue.close();
  }

  async dispatchInviteWave(requestId: string, proIds: string[]) {
    const waveSize = 10;
    const waves: InviteWaveJob[] = [];

    for (let i = 0; i < proIds.length; i += waveSize) {
      const waveProIds = proIds.slice(i, i + waveSize);
      const waveNumber = Math.floor(i / waveSize) + 1;
      waves.push({ requestId, proIds: waveProIds, waveNumber });
    }

    for (let i = 0; i < waves.length; i++) {
      const delay = i * 15 * 60 * 1000;
      await this.queue.add('invite-wave', waves[i], {
        delay,
        attempts: 3,
        backoff: { type: 'exponential', delay: 2000 },
      });
    }

    console.log(`📤 Scheduled ${waves.length} invite waves for request ${requestId}`);
  }

  private async processInviteWave(job: Job<InviteWaveJob>) {
    const { requestId, proIds, waveNumber } = job.data;

    console.log(`📧 Processing invite wave ${waveNumber} for request ${requestId}`);

    const request = await this.prisma.request.findUnique({
      where: { id: requestId },
    });

    if (!request || request.status !== 'open') {
      console.log(`⏹️ Request ${requestId} is no longer open, skipping wave`);
      return;
    }

    const acceptedInvite = await this.prisma.invite.findFirst({
      where: {
        requestId,
        status: 'accepted',
      },
    });

    if (acceptedInvite) {
      console.log(`✅ Request ${requestId} already has accepted invite, cancelling wave`);
      return;
    }

    const invites = await Promise.all(
      proIds.map(async (proId) => {
        const existingInvite = await this.prisma.invite.findUnique({
          where: {
            requestId_proId: { requestId, proId },
          },
        });

        if (existingInvite) return existingInvite;

        return this.prisma.invite.create({
          data: {
            requestId,
            proId,
            status: 'invited',
            expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
          },
        });
      })
    );

    console.log(`📤 Created ${invites.length} invites for wave ${waveNumber}`);
    invites.forEach((invite) => {
      console.log(`📧 Invite sent to professional ${invite.proId} for request ${requestId}`);
    });
  }
}
