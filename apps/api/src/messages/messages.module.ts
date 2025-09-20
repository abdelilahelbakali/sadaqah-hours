import { Module } from '@nestjs/common';
import { MessagesService } from './messages.service';
import { MessagesController } from './messages.controller';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';

@Module({
  controllers: [MessagesController],
  providers: [MessagesService, PrismaService, NotificationsService],
  exports: [MessagesService],
})
export class MessagesModule {}