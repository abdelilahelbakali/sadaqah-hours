import { Controller, Post, Patch, Get, Param, Body, Request } from '@nestjs/common';
import { ApiTags, ApiOkResponse, ApiSecurity } from '@nestjs/swagger';
import { z } from 'zod';
import { OffersService } from './offers.service';
import { CreateOfferSchema, UpdateOfferSchema } from '@shared/client';

@ApiTags('offers')
@ApiSecurity('x-user-id')
@Controller('offers')
export class OffersController {
  constructor(private readonly svc: OffersService) {}

  @ApiOkResponse({ description: 'OK' })
  @Post()
  async createOffer(@Request() req, @Body() data: z.infer<typeof CreateOfferSchema>) {
    return this.svc.createOffer(req.user?.id ?? 'dev-user', data);
  }

  @ApiOkResponse({ description: 'OK' })
  @Patch(':id')
  async updateOffer(@Param('id') id: string, @Request() req, @Body() data: z.infer<typeof UpdateOfferSchema>) {
    return this.svc.updateOffer(id, req.user?.id ?? 'dev-user', data);
  }

  @ApiOkResponse({ description: 'OK' })
  @Get('me')
  async myOffer(@Request() req) {
    return this.svc.getMyOffer(req.user?.id ?? 'dev-user');
  }

  @ApiOkResponse({ description: 'OK', isArray: true })
  @Get()
  async listActive() {
    return this.svc.listActive();
  }
}
