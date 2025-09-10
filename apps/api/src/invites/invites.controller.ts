import { Controller, Post, Patch, Param, Body, Request } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { z } from 'zod';
import { InvitesService } from './invites.service';
import { CreateInviteSchema, UpdateInviteSchema } from '@shared/client';

@ApiTags('invites')
@Controller('invites')
export class InvitesController {
  constructor(private readonly svc: InvitesService) {}

  @ApiOkResponse({ description: 'OK' })
  @Post()
  async createInvites(@Request() req, @Body() data: z.infer<typeof CreateInviteSchema>) {
    return this.svc.createInvites(req.user?.id ?? 'dev-user', data);
  }

  @ApiOkResponse({ description: 'OK' })
  @Patch(':id')
  async updateInvite(@Param('id') id: string, @Request() req, @Body() data: z.infer<typeof UpdateInviteSchema>) {
    return this.svc.updateInvite(id, req.user?.id ?? 'dev-user', data);
  }
}
