import { Module } from '@nestjs/common';
import { WavesService } from './waves.service';
import { PrismaModule } from '../prisma/prisma.module';
import { InvitesModule } from '../invites/invites.module';

@Module({
  imports: [
    PrismaModule,
    InvitesModule,
  ],
  providers: [WavesService],
})
export class WavesModule {}