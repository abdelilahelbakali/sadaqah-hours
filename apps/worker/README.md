# Sadaqah Hours Worker

Background job processor for the Sadaqah Hours platform using BullMQ and Redis.

## Features

- **Invite Wave Dispatcher**: Sends invites in waves of 10 every 15-20 minutes
- **Nightly Aggregator**: Calculates user metrics and health scores
- **Job Processing**: Reliable job processing with retries and error handling

## Tech Stack

- **Queue**: BullMQ with Redis
- **Database**: PostgreSQL with Prisma ORM
- **Language**: TypeScript

## Getting Started

### Prerequisites

- Node.js 18+
- Redis 6+
- PostgreSQL 14+
- pnpm

### Installation

1. Install dependencies:
```bash
pnpm install
```

2. Set up environment variables:
```bash
cp env.example .env
# Edit .env with your configuration
```

3. Start the worker:
```bash
pnpm dev
```

## Jobs

### Invite Wave Dispatcher

Manages the invitation system for service requests:

- Sends invites in waves of 10 professionals
- 15-20 minute intervals between waves
- Stops when first invite is accepted
- Auto-cancels remaining invites on acceptance

**Job Data:**
```typescript
{
  requestId: string;
  proIds: string[];
  waveNumber: number;
}
```

### Nightly Aggregator

Calculates user metrics and health scores:

- **Given_90**: Credits given in last 90 days
- **Received_90**: Credits received in last 90 days
- **UBS**: User Behavior Score (0-100)
- **Reliability Score**: Based on booking completion rate
- **Transparency Label**: HIGH/MEDIUM/LOW based on ratings and reliability

Runs daily at 2 AM.

**Job Data:**
```typescript
{
  date: string;
}
```

## Configuration

### Environment Variables

- `DATABASE_URL`: PostgreSQL connection string
- `REDIS_HOST`: Redis host (default: localhost)
- `REDIS_PORT`: Redis port (default: 6379)
- `REDIS_PASSWORD`: Redis password (optional)
- `FEATURE_PAYMENTS`: Feature flag (default: false)

### Redis Connection

The worker connects to Redis for job queuing. Make sure Redis is running and accessible.

## Development

### Scripts
- `pnpm dev` - Start development worker with watch mode
- `pnpm build` - Build for production
- `pnpm start` - Start production worker

### Code Structure
```
src/
├── jobs/
│   ├── invite-wave-dispatcher.ts
│   └── nightly-aggregator.ts
└── index.ts
```

## Job Processing

### Retry Logic
- Jobs are retried up to 3 times
- Exponential backoff with 2-second base delay
- Failed jobs are logged for debugging

### Error Handling
- Comprehensive error logging
- Graceful shutdown on SIGINT
- Database connection management

## Monitoring

- Job completion/failure logging
- Performance metrics
- Error tracking
- Health monitoring ready

## Deployment

The worker should be deployed alongside the API:

1. Build the worker:
```bash
pnpm build
```

2. Start the worker:
```bash
pnpm start
```

3. Monitor logs for job processing

## Scaling

- Multiple worker instances can be run for horizontal scaling
- Redis handles job distribution
- Database connections are managed per worker instance

## Contributing

1. Follow the existing code structure
2. Add proper error handling
3. Include comprehensive logging
4. Test job processing thoroughly
5. Update this README as needed
