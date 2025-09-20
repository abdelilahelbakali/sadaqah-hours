import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { AppController } from './app.controller';

// Prisma (global)
import { PrismaModule } from './prisma/prisma.module';

// Credits module
import { CreditsModule } from './credits/credits.module';

// feature modules
import { AuthModule } from './auth/auth.module';
import { ProfilesModule } from './profiles/profiles.module';
import { RequestsModule } from './requests/requests.module';
import { OffersModule } from './offers/offers.module';
import { InvitesModule } from './invites/invites.module';
import { MatchModule } from './match/match.module';
import { BookingsModule } from './bookings/bookings.module';
import { ReviewsModule } from './reviews/reviews.module';
import { NotificationsModule } from './notifications/notifications.module';
import { AdminModule } from './admin/admin.module';
import { MiddlewareConsumer, NestModule } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { ScheduleModule } from '@nestjs/schedule';
import { WavesModule } from './waves/waves.module';
import { RequestIdMiddleware } from './common/request-id.middleware';
import { RateLimitInterceptor } from './common/rate-limit.interceptor';
import { IdempotencyInterceptor } from './common/idempotency.interceptor';
import { IdempotencyStore } from './common/idempotency.store';
import { MessagesModule } from './messages/messages.module';


@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    CreditsModule,
    AuthModule,
    ProfilesModule,
    RequestsModule,
    OffersModule,
    InvitesModule,
    MatchModule,
    BookingsModule,
    ReviewsModule,
    NotificationsModule,
    AdminModule,
    ScheduleModule.forRoot(),
    WavesModule,
    MessagesModule,
  ],
  controllers: [AppController],
  providers: [
    IdempotencyStore,
    { provide: APP_INTERCEPTOR, useClass: IdempotencyInterceptor },
    { provide: APP_INTERCEPTOR, useClass: RateLimitInterceptor },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestIdMiddleware).forRoutes('*');
  }}

