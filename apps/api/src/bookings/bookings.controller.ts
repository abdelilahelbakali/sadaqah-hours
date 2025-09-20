import { Controller, Post, Patch, Get, Param, Body, Request } from '@nestjs/common';
import { ApiOkResponse, ApiTags, ApiSecurity } from '@nestjs/swagger';
import { z } from 'zod';
import { BookingsService } from './bookings.service';
import { CreateBookingSchema, UpdateBookingTimeSchema, CompleteBookingSchema } from '@shared/client';

@ApiTags('bookings')
@ApiSecurity('x-user-id')
@Controller('bookings')
export class BookingsController {
  constructor(private readonly svc: BookingsService) {}

  @ApiOkResponse({ description: 'OK' })
  @Post()
  async createBooking(@Request() req, @Body() data: z.infer<typeof CreateBookingSchema>) {
    return this.svc.createBooking(req.user?.id ?? req.headers['x-user-id'] ?? 'dev-user', data);
  }

  @ApiOkResponse({ description: 'OK' })
  @Patch(':id/time')
  async updateBookingTime(
    @Param('id') id: string,
    @Request() req,
    @Body() data: z.infer<typeof UpdateBookingTimeSchema>,
  ) {
    return this.svc.updateBookingTime(id, req.user?.id ?? req.headers['x-user-id'] ?? 'dev-user', data);
  }

  @ApiOkResponse({ description: 'OK' })
  @Patch(':id/complete')
  async completeBooking(
    @Param('id') id: string,
    @Request() req,
    @Body() data: z.infer<typeof CompleteBookingSchema>,
  ) {
    return this.svc.completeBooking(id, req.user?.id ?? req.headers['x-user-id'] ?? 'dev-user', data);
  }

  @ApiOkResponse({ description: 'OK' })
  @Get(':id')
  async getOne(@Param('id') id: string, @Request() req) {
    return this.svc.getBooking(id, req.user?.id ?? req.headers['x-user-id'] ?? 'dev-user');
  }

  @ApiOkResponse({ description: 'OK' })
  @Get('me')
  async listMine(@Request() req) {
    return this.svc.getUserBookings(req.user?.id ?? req.headers['x-user-id'] ?? 'dev-user');
  }
}