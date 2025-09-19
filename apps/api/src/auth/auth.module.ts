import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { APP_GUARD } from '@nestjs/core';

import { PrismaModule } from '../prisma/prisma.module';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtStrategy } from './jwt.strategy';
import { DevAuthGuard } from './dev.guard';

@Module({
  imports: [
    PrismaModule,        // <-- add so controller can inject PrismaService
    PassportModule,
    JwtModule.register({
      secret: process.env.CLERK_SECRET_KEY,
      signOptions: { expiresIn: '1h' },
    }),
  ],
  providers: [
    AuthService,
    JwtStrategy,
    { provide: APP_GUARD, useClass: DevAuthGuard }, // fine to keep
  ],
  controllers: [AuthController],
  exports: [AuthService],
})
export class AuthModule {}
