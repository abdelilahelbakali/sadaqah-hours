import { Controller, Get, Post, Patch, UseGuards, Request, Body, Param } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { InvitesService } from './invites.service';
import { CreateInviteSchema, UpdateInviteSchema, InviteSchema } from '@shared/client';

@ApiTags('invites')
@Controller('invites')
@UseGuards(AuthGuard('jwt'))
@ApiBearerAuth()
export class InvitesController {
  constructor(private invitesService: InvitesService) {}

  @Post('create')
  @ApiOperation({ summary: 'Create invites for professionals' })
  @ApiResponse({ 
    status: 201, 
    description: 'Invites created successfully',
    type: [InviteSchema]
  })
  async createInvites(@Request() req, @Body() data: CreateInviteSchema) {
    return this.invitesService.createInvites(req.user.id, data);
  }

  @Get('me')
  @ApiOperation({ summary: 'Get current user invites' })
  @ApiResponse({ 
    status: 200, 
    description: 'User invites',
    type: [InviteSchema]
  })
  async getMyInvites(@Request() req) {
    return this.invitesService.getUserInvites(req.user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get invite by ID' })
  @ApiResponse({ 
    status: 200, 
    description: 'Invite details',
    schema: InviteSchema
  })
  async getInvite(@Param('id') id: string, @Request() req) {
    return this.invitesService.getInvite(id, req.user.id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Accept or decline invite' })
  @ApiResponse({ 
    status: 200, 
    description: 'Invite updated successfully',
    schema: InviteSchema
  })
  async updateInvite(@Param('id') id: string, @Request() req, @Body() data: UpdateInviteSchema) {
    return this.invitesService.updateInvite(id, req.user.id, data);
  }
}
