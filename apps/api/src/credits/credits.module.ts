import { Module } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreditsService } from './credits.service';
import { CreditsController } from './credits.controller';

@Module({
  controllers: [CreditsController],
  providers: [CreditsService, PrismaService],
  exports: [CreditsService],
})
export class CreditsModule {}