import { Controller, Post, Patch, Get, Param, Body, Request } from '@nestjs/common';
import { ApiOkResponse, ApiTags, ApiSecurity } from '@nestjs/swagger';
import { z } from 'zod';
import { RequestsService } from './requests.service';
import { CreateRequestSchema, UpdateRequestSchema } from '@shared/client';

@ApiTags('requests')
@ApiSecurity('x-user-id')
@Controller('requests')
export class RequestsController {
  constructor(private readonly svc: RequestsService) {}

  @ApiOkResponse({ description: 'OK' })
  @Post()
  async createRequest(@Request() req, @Body() data: z.infer<typeof CreateRequestSchema>) {
    return this.svc.createRequest(req.user?.id ?? req.headers['x-user-id'] ?? 'dev-user', data);
  }

  @ApiOkResponse({ description: 'OK' })
  @Patch(':id')
  async updateRequest(@Param('id') id: string, @Request() req, @Body() data: z.infer<typeof UpdateRequestSchema>) {
    return this.svc.updateRequest(id, req.user?.id ?? req.headers['x-user-id'] ?? 'dev-user', data);
  }

  @ApiOkResponse({ description: 'OK' })
  @Get(':id')
  async getOne(@Param('id') id: string, @Request() req) {
    return this.svc.getRequest(id, req.user?.id ?? req.headers['x-user-id'] ?? 'dev-user');
  }

  @ApiOkResponse({ description: 'OK' })
  @Get('me')
  async listMine(@Request() req) {
    return this.svc.listMyRequests(req.user?.id ?? req.headers['x-user-id'] ?? 'dev-user');
  }
}
