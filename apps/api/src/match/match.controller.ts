import { Controller, Post, Body, Request } from '@nestjs/common';
import { ApiTags, ApiOkResponse, ApiSecurity } from '@nestjs/swagger';
import { z } from 'zod';
import { MatchService } from './match.service';
import { MatchRequestSchema } from '@shared/client';

@ApiTags('match')
@ApiSecurity('x-user-id')
@Controller('match')
export class MatchController {
  constructor(private readonly svc: MatchService) {}

  @ApiOkResponse({ description: 'OK' })
  @Post()
  async findMatches(@Request() req, @Body() data: z.infer<typeof MatchRequestSchema>) {
    return this.svc.findMatches(req.user?.id ?? 'dev-user', data);
  }
}
