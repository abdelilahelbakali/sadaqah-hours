import { Controller, Get, Query, Request } from '@nestjs/common';
import { CreditsService } from './credits.service';

@Controller('credits')
export class CreditsController {
  constructor(private readonly svc: CreditsService) {}

  @Get('ledger/me')
  async myLedger(@Request() req, @Query('limit') limit?: string) {
    const n = Math.max(1, Math.min(100, Number(limit) || 20));
    return this.svc.getLedgerForUser(req.user?.id ?? 'dev-user', n);
  }

  @Get('summary/me')
  async mySummary(@Request() req) {
    return this.svc.getSummaryForUser(req.user?.id ?? 'dev-user');
  }
}