import { Controller, Get, Query, Req, ForbiddenException } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { AdminService } from './admin.service';

@ApiTags('admin')
@Controller('admin')
export class AdminController {
  constructor(private readonly svc: AdminService) {}

  private assertAdmin(req: any) {
    if (req?.headers?.['x-admin'] !== '1') throw new ForbiddenException('Admin only');
  }

  @ApiOkResponse({ description: 'OK' })
  @Get('requests')
  async requests(
    @Req() req: any,
    @Query('requesterId') requesterId?: string,
    @Query('category') category?: string,
    @Query('status') status?: string,
    @Query('mode') mode?: 'online' | 'in_person',
    @Query('limit') limit?: string,
  ) {
    this.assertAdmin(req);
    const lim = Number.isFinite(Number(limit)) ? Number(limit) : 20;
    return this.svc.listRequests({ requesterId, category, status, mode }, lim);
  }

  @ApiOkResponse({ description: 'OK' })
  @Get('invites')
  async invites(
    @Req() req: any,
    @Query('requestId') requestId?: string,
    @Query('proId') proId?: string,
    @Query('status') status?: string,
    @Query('limit') limit?: string,
  ) {
    this.assertAdmin(req);
    const lim = Number.isFinite(Number(limit)) ? Number(limit) : 50;
    return this.svc.listInvites({ requestId, proId, status }, lim);
  }

  @ApiOkResponse({ description: 'OK' })
  @Get('matches')
  async matches(
    @Req() req: any,
    @Query('requestId') requestId?: string,
    @Query('proId') proId?: string,
    @Query('status') status?: string,
    @Query('limit') limit?: string,
  ) {
    this.assertAdmin(req);
    const lim = Number.isFinite(Number(limit)) ? Number(limit) : 50;
    return this.svc.listMatches({ requestId, proId, status }, lim);
  }

  @ApiOkResponse({ description: 'OK' })
  @Get('bookings')
  async bookings(
    @Req() req: any,
    @Query('requestId') requestId?: string,
    @Query('proId') proId?: string,
    @Query('requesterId') requesterId?: string,
    @Query('limit') limit?: string,
  ) {
    this.assertAdmin(req);
    const lim = Number.isFinite(Number(limit)) ? Number(limit) : 50;
    return this.svc.listBookings({ requestId, proId, requesterId }, lim);
  }

  @ApiOkResponse({ description: 'OK' })
  @Get('reviews')
  async reviews(
    @Req() req: any,
    @Query('fromId') fromId?: string,
    @Query('toId') toId?: string,
    @Query('limit') limit?: string,
  ) {
    this.assertAdmin(req);
    const lim = Number.isFinite(Number(limit)) ? Number(limit) : 50;
    return this.svc.listReviews({ fromId, toId }, lim);
  }

  @ApiOkResponse({ description: 'OK' })
  @Get('credits/ledger')
  async creditsLedger(
    @Req() req: any,
    @Query('userId') userId?: string,
    @Query('limit') limit?: string,
  ) {
    this.assertAdmin(req);
    const lim = Number.isFinite(Number(limit)) ? Number(limit) : 50;
    return this.svc.listCreditsLedger({ userId }, lim);
  }

  @ApiOkResponse({ description: 'OK' })
  @Get('notifications')
  async notifications(
    @Req() req: any,
    @Query('userId') userId?: string,
    @Query('seen') seen?: 'true' | 'false',
    @Query('limit') limit?: string,
  ) {
    this.assertAdmin(req);
    const lim = Number.isFinite(Number(limit)) ? Number(limit) : 50;
    const seenBool = seen === 'true' ? true : seen === 'false' ? false : undefined;
    return this.svc.listNotifications({ userId, seen: seenBool }, lim);
  }

  @ApiOkResponse({ description: 'OK' })
  @Get('stats')
  async stats(@Req() req: any) {
    this.assertAdmin(req);
    return this.svc.stats();
  }
}