import { Controller, Post, Patch, Param, Body, Request } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { z } from 'zod';
import { RequestsService } from './requests.service';
import { CreateRequestSchema, UpdateRequestSchema } from '@shared/client';

@ApiTags('requests')
@Controller('requests')
export class RequestsController {
  constructor(private readonly svc: RequestsService) {}

  @ApiOkResponse({ description: 'OK' })
  @Post()
  async createRequest(@Request() req, @Body() data: z.infer<typeof CreateRequestSchema>) {
    return this.svc.createRequest(req.user?.id ?? 'dev-user', data);
  }

  @ApiOkResponse({ description: 'OK' })
  @Patch(':id')
  async updateRequest(@Param('id') id: string, @Request() req, @Body() data: z.infer<typeof UpdateRequestSchema>) {
    return this.svc.updateRequest(id, req.user?.id ?? 'dev-user', data);
  }
}

