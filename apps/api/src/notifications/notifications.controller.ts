import { Controller, Get, Post, Param, Query, Request } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { NotificationsService } from './notifications.service';

@ApiTags('notifications')
@Controller('notifications')
export class NotificationsController {
  constructor(private readonly svc: NotificationsService) {}

  @ApiOkResponse({ description: 'OK' })
  @Get('me')
  async listMine(@Request() req, @Query('limit') limit?: string) {
    const n = Number.isFinite(Number(limit)) ? Number(limit) : 20;
    return this.svc.listForUser(req.user?.id ?? 'dev-user', n);
  }

  @ApiOkResponse({ description: 'OK' })
  @Post(':id/seen')
  async seen(@Param('id') id: string, @Request() req) {
    return this.svc.markSeen(id, req.user?.id ?? 'dev-user');
  }

  @ApiOkResponse({ description: 'OK' })
  @Post('seen-all')
  async seenAll(@Request() req) {
    return this.svc.markAllSeen(req.user?.id ?? 'dev-user');
  }
}
