import { Worker } from 'bullmq';
import { PrismaClient } from '@prisma/client';
import { InviteWaveDispatcher } from './jobs/invite-wave-dispatcher';
import { NightlyAggregator } from './jobs/nightly-aggregator';

const prisma = new PrismaClient();

async function main() {
  console.log('🚀 Starting Sadaqah Hours Worker...');

  // Initialize Redis connection
  const connection = {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379'),
    password: process.env.REDIS_PASSWORD,
  };

  // Start invite wave dispatcher
  const inviteWaveDispatcher = new InviteWaveDispatcher(connection, prisma);
  await inviteWaveDispatcher.start();

  // Start nightly aggregator
  const nightlyAggregator = new NightlyAggregator(connection, prisma);
  await nightlyAggregator.start();

  console.log('✅ Worker started successfully');

  // Graceful shutdown
  process.on('SIGINT', async () => {
    console.log('🛑 Shutting down worker...');
    await inviteWaveDispatcher.stop();
    await nightlyAggregator.stop();
    await prisma.$disconnect();
    process.exit(0);
  });
}

main().catch(console.error);
