// apps/api/src/public-api.module.ts
import { Module } from '@nestjs/common';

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
    AuthModule,
    ProfilesModule,
    RequestsModule,
    OffersModule,
    InvitesModule,
    MatchModule,
    BookingsModule,
    ReviewsModule,
  ],
})
export class PublicApiModule {}
