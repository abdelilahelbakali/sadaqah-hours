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
    // Send invites in waves of 10 every 15-20 minutes
    const waveSize = 10;
    const waves = [];
    
    for (let i = 0; i < proIds.length; i += waveSize) {
      const waveProIds = proIds.slice(i, i + waveSize);
      const waveNumber = Math.floor(i / waveSize) + 1;
      
      waves.push({
        requestId,
        proIds: waveProIds,
        waveNumber,
      });
    }

    // Schedule waves with delays
    for (let i = 0; i < waves.length; i++) {
      const delay = i * 15 * 60 * 1000; // 15 minutes between waves
      
      await this.queue.add('invite-wave', waves[i], {
        delay,
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 2000,
        },
      });
    }

    console.log(`📤 Scheduled ${waves.length} invite waves for request ${requestId}`);
  }

  private async processInviteWave(job: Job<InviteWaveJob>) {
    const { requestId, proIds, waveNumber } = job.data;
    
    console.log(`📧 Processing invite wave ${waveNumber} for request ${requestId}`);

    // Check if request is still active
    const request = await this.prisma.request.findUnique({
      where: { id: requestId },
    });

    if (!request || request.status !== 'ACTIVE') {
      console.log(`⏹️ Request ${requestId} is no longer active, skipping wave`);
      return;
    }

    // Check if any invites have been accepted
    const acceptedInvite = await this.prisma.invite.findFirst({
      where: {
        requestId,
        status: 'ACCEPTED',
      },
    });

    if (acceptedInvite) {
      console.log(`✅ Request ${requestId} already has accepted invite, cancelling wave`);
      return;
    }

    // Create invites for this wave
    const invites = await Promise.all(
      proIds.map(async (proId) => {
        // Check if invite already exists
        const existingInvite = await this.prisma.invite.findUnique({
          where: {
            requestId_proId: {
              requestId,
              proId,
            },
          },
        });

        if (existingInvite) {
          return existingInvite;
        }

        // Create new invite
        return this.prisma.invite.create({
          data: {
            requestId,
            proId,
            status: 'INVITED',
            expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
          },
        });
      })
    );

    console.log(`📤 Created ${invites.length} invites for wave ${waveNumber}`);

    // TODO: Send actual notifications (email, push, etc.)
    // For now, just log the invites
    invites.forEach(invite => {
      console.log(`📧 Invite sent to professional ${invite.proId} for request ${requestId}`);
    });
  }
}
