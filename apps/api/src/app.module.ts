import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';

import { PrismaModule } from './prisma/prisma.module';

// Import the feature modules that actually exist in your repo
import { AuthModule } from './auth/auth.module';
import { ProfilesModule } from './profiles/profiles.module';
import { RequestsModule } from './requests/requests.module';
import { OffersModule } from './offers/offers.module';
import { InvitesModule } from './invites/invites.module';
import { MatchModule } from './match/match.module';
import { BookingsModule } from './bookings/bookings.module';
import { ReviewsModule } from './reviews/reviews.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,            // Prisma is global → available in all feature modules
    AuthModule,
    ProfilesModule,
    RequestsModule,
    OffersModule,
    InvitesModule,
    MatchModule,
    BookingsModule,
    ReviewsModule,
  ],
  controllers: [AppController],
})
export class AppModule {}
