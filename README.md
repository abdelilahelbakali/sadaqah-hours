# Sadaqah Hours

A platform connecting beneficiaries with professionals for community service, built with modern web technologies.

## Architecture

This is a monorepo containing:

- **`/apps/api`** - NestJS API with Fastify, TypeScript, Swagger, Zod validation, Prisma (Postgres + pgvector), Clerk auth
- **`/apps/worker`** - BullMQ + Redis worker for invite wave dispatcher and nightly aggregations
- **`/packages/shared`** - Zod schemas + OpenAPI 3 spec + generated TS client used by web & mobile
- **`/prisma`** - Prisma schema + migrations

## Features

### Core Functionality
- **User Management**: Role-based access (beneficiary, professional, admin)
- **Profiles**: Skills, availability, preferences, and service areas
- **Requests**: Service requests with matching criteria and weights
- **Offers**: Professional service offerings with categories and policies
- **Matching**: Intelligent algorithm with hard filters and feature scores
- **Invites**: Wave-based invitation system (10 pros every 15-20 min)
- **Bookings**: Time tracking, effort bands, and credit management
- **Reviews**: Rating and feedback system

### Matching Algorithm
- **Hard Filters**: Mode, languages, competency, safeguarding, radius, availability, gender pairing
- **Feature Scores**: Skill match, availability overlap, distance, language, competency tier
- **Weighted Scoring**: User-defined preferences with normalized weights
- **Ranked Results**: Top matches with explanations

### Background Jobs
- **Invite Wave Dispatcher**: Manages invitation waves with auto-cancellation
- **Nightly Aggregator**: Calculates user metrics (Given_90, Received_90, UBS, reliability, transparency)

## Tech Stack

- **Backend**: NestJS, Fastify, TypeScript
- **Database**: PostgreSQL with Prisma ORM
- **Queue**: BullMQ with Redis
- **Auth**: Clerk JWT verification
- **Validation**: Zod schemas
- **Documentation**: Swagger/OpenAPI
- **Security**: Helmet, CORS, rate limiting

## Getting Started

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- Redis 6+
- pnpm

### Installation

1. Clone and install dependencies:
```bash
git clone <repository>
cd sadaqah-hours
pnpm install
```

2. Set up environment variables:
```bash
# API
cp apps/api/env.example apps/api/.env
# Edit apps/api/.env with your configuration

# Worker
cp apps/worker/env.example apps/worker/.env
# Edit apps/worker/.env with your configuration
```

3. Set up the database:
```bash
pnpm prisma:migrate
pnpm prisma:generate
```

4. (Optional) Seed the database:
```bash
pnpm prisma:seed
```

5. Start development servers:
```bash
pnpm dev
```

This will start both the API (port 3001) and worker in parallel.

## API Documentation

Once running, visit:
- **API**: http://localhost:3001
- **Swagger Docs**: http://localhost:3001/docs
- **Health Check**: http://localhost:3001/health

## Project Structure

```
sadaqah-hours/
├── apps/
│   ├── api/                 # NestJS API
│   │   ├── src/
│   │   │   ├── auth/        # Authentication
│   │   │   ├── health/      # Health checks
│   │   │   ├── profiles/    # User profiles
│   │   │   ├── requests/    # Service requests
│   │   │   ├── offers/      # Professional offers
│   │   │   ├── match/       # Matching algorithm
│   │   │   ├── invites/     # Invitation system
│   │   │   ├── bookings/    # Booking management
│   │   │   ├── reviews/     # Review system
│   │   │   └── prisma/      # Database service
│   │   └── prisma/          # Seed script
│   └── worker/              # Background jobs
│       └── src/
│           └── jobs/        # Job processors
├── packages/
│   └── shared/              # Shared schemas and client
│       └── src/
│           └── schemas/     # Zod schemas
└── prisma/                  # Database schema
    └── schema.prisma
```

## Key Endpoints

### Authentication
- `GET /auth/me` - Get current user info

### Profiles
- `GET /profiles/me` - Get current user profile
- `POST /profiles/me` - Create user profile
- `PUT /profiles/me` - Update user profile

### Requests
- `POST /requests` - Create a new request
- `GET /requests/me` - Get user's requests
- `PATCH /requests/:id/activate` - Activate request

### Matching
- `POST /match` - Find matching professionals

### Invites
- `POST /invites/create` - Create invites for professionals
- `PATCH /invites/:id` - Accept/decline invite

### Bookings
- `POST /bookings` - Create a new booking
- `PATCH /bookings/:id/time` - Start/stop time tracking
- `PATCH /bookings/:id/complete` - Complete booking

## Database Schema

### Core Entities
- **User**: Authentication and roles
- **Profile**: User profiles with skills and preferences
- **Request**: Service requests with matching criteria
- **Offer**: Professional service offerings
- **Match**: Matching results with scores
- **Invite**: Invitation system
- **Booking**: Service bookings with time tracking
- **Review**: Rating and feedback
- **CreditsLedger**: Credit tracking
- **DemandLog**: Demand analytics

### Key Features
- **No Payment Tables**: V1 focuses on sadaqah (volunteer) work
- **Gender Pairing**: Configurable same-gender preferences
- **Safeguarding**: Built-in safety flags and policies
- **Mahram Options**: Islamic compliance features
- **Effort Bands**: Light/Standard/Specialist with different credit multipliers

## Development

### Scripts
- `pnpm dev` - Start API and worker in development
- `pnpm build` - Build all packages
- `pnpm prisma:migrate` - Run database migrations
- `pnpm prisma:generate` - Generate Prisma client
- `pnpm prisma:seed` - Seed database with demo data

### Environment Variables

#### API (.env)
```env
DATABASE_URL="postgresql://..."
CLERK_SECRET_KEY="your_clerk_secret_key"
PORT=3001
CORS_ORIGIN="http://localhost:3000"
FEATURE_PAYMENTS=false
```

#### Worker (.env)
```env
DATABASE_URL="postgresql://..."
REDIS_HOST=localhost
REDIS_PORT=6379
FEATURE_PAYMENTS=false
```

## Security

- JWT authentication with Clerk
- Role-based access control
- Input validation with Zod
- Rate limiting
- CORS protection
- Helmet security headers
- Audit logging for sensitive operations

## Monitoring

- Health check endpoints
- Structured logging
- Error handling
- Performance monitoring ready
- Background job monitoring

## Contributing

1. Follow the existing code structure
2. Add proper TypeScript types
3. Include API documentation
4. Write tests for new features
5. Update documentation as needed

## License

[Add your license here]
