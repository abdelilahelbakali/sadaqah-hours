# Sadaqah Hours API

NestJS API for the Sadaqah Hours platform - connecting beneficiaries with professionals for community service.

## Features

- **Authentication**: Clerk JWT verification with role-based access
- **Profiles**: User profiles with skills, availability, and preferences
- **Requests**: Service requests with matching criteria
- **Offers**: Professional service offerings
- **Matching**: Intelligent matching algorithm with hard filters and feature scores
- **Invites**: Wave-based invitation system
- **Bookings**: Time tracking and credit management
- **Reviews**: Rating and feedback system

## Tech Stack

- **Framework**: NestJS with Fastify adapter
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: Clerk JWT
- **Validation**: Zod schemas
- **Documentation**: Swagger/OpenAPI
- **Security**: Helmet, CORS, rate limiting

## Getting Started

### Prerequisites

- Node.js 18+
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

3. Set up the database:
```bash
pnpm prisma:migrate
pnpm prisma:generate
```

4. (Optional) Seed the database:
```bash
pnpm prisma:seed
```

5. Start the development server:
```bash
pnpm dev
```

The API will be available at `http://localhost:3001` and Swagger documentation at `http://localhost:3001/docs`.

## API Endpoints

### Health
- `GET /health` - Health check

### Authentication
- `GET /auth/me` - Get current user info

### Profiles
- `GET /profiles/me` - Get current user profile
- `POST /profiles/me` - Create user profile
- `PUT /profiles/me` - Update user profile

### Requests
- `POST /requests` - Create a new request
- `GET /requests/me` - Get user's requests
- `GET /requests/:id` - Get request by ID
- `PUT /requests/:id` - Update request
- `PATCH /requests/:id/activate` - Activate request

### Offers
- `POST /offers` - Create a new offer
- `GET /offers/me` - Get user's offers
- `GET /offers/active` - Get all active offers
- `GET /offers/:id` - Get offer by ID
- `PUT /offers/:id` - Update offer

### Matching
- `POST /match` - Find matching professionals

### Invites
- `POST /invites/create` - Create invites for professionals
- `GET /invites/me` - Get user's invites
- `GET /invites/:id` - Get invite by ID
- `PATCH /invites/:id` - Accept/decline invite

### Bookings
- `POST /bookings` - Create a new booking
- `GET /bookings/me` - Get user's bookings
- `GET /bookings/:id` - Get booking by ID
- `PATCH /bookings/:id/time` - Start/stop time tracking
- `PATCH /bookings/:id/complete` - Complete booking

### Reviews
- `POST /reviews` - Create a new review
- `GET /reviews/me` - Get reviews for current user
- `GET /reviews/given` - Get reviews given by current user
- `GET /reviews/:id` - Get review by ID

## Matching Algorithm

The matching system uses a two-stage approach:

### Hard Filters
- Mode compatibility (online vs in-person)
- Required languages
- Minimum competency level
- Safeguarding flags
- Maximum radius (for in-person)
- Required availability
- Provider has free hours
- Gender pairing (default same-gender unless Real-Need + pro allows real_need_ok)

### Feature Scores (0-1)
- **SkillMatch**: Tags overlap
- **AvailabilityOverlap**: Time slot compatibility
- **DistanceScore**: Geographic proximity
- **LanguageMatch**: Language requirements
- **CompetencyTier**: Professional competency level

### Scoring
- Requester provides tri-state (Require/Prefer/Ignore)
- Only "Prefer" items get weights
- Weights are normalized and used to compute final score
- Returns ranked list with match_score and top 3 drivers

## Database Schema

The database includes the following main entities:
- **User**: Authentication and roles
- **Profile**: User profiles with skills and preferences
- **Request**: Service requests
- **Offer**: Professional service offerings
- **Match**: Matching results
- **Invite**: Invitation system
- **Booking**: Service bookings with time tracking
- **Review**: Rating and feedback
- **CreditsLedger**: Credit tracking
- **DemandLog**: Demand analytics

## Development

### Scripts
- `pnpm dev` - Start development server
- `pnpm build` - Build for production
- `pnpm start` - Start production server
- `pnpm prisma:migrate` - Run database migrations
- `pnpm prisma:generate` - Generate Prisma client
- `pnpm prisma:studio` - Open Prisma Studio

### Code Structure
```
src/
├── auth/           # Authentication module
├── health/         # Health check module
├── profiles/       # User profiles
├── requests/       # Service requests
├── offers/         # Professional offers
├── match/          # Matching algorithm
├── invites/        # Invitation system
├── bookings/       # Booking management
├── reviews/        # Review system
├── prisma/         # Database service
└── main.ts         # Application entry point
```

## Security

- JWT authentication with Clerk
- Role-based access control
- Input validation with Zod
- Rate limiting
- CORS protection
- Helmet security headers

## Monitoring

- Health check endpoint
- Structured logging
- Error handling
- Performance monitoring ready

## Contributing

1. Follow the existing code structure
2. Add proper TypeScript types
3. Include API documentation
4. Write tests for new features
5. Update this README as needed
