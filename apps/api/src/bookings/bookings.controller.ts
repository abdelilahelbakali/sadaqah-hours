import { Controller, Get, Post, Patch, UseGuards, Request, Body, Param } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { BookingsService } from './bookings.service';
import { CreateBookingSchema, UpdateBookingTimeSchema, CompleteBookingSchema, BookingSchema } from '@shared/client';

@ApiTags('bookings')
@Controller('bookings')
@UseGuards(AuthGuard('jwt'))
@ApiBearerAuth()
export class BookingsController {
  constructor(private bookingsService: BookingsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new booking' })
  @ApiResponse({ 
    status: 201, 
    description: 'Booking created successfully',
    schema: BookingSchema
  })
  async createBooking(@Request() req, @Body() data: CreateBookingSchema) {
    return this.bookingsService.createBooking(req.user.id, data);
  }

  @Get('me')
  @ApiOperation({ summary: 'Get current user bookings' })
  @ApiResponse({ 
    status: 200, 
    description: 'User bookings',
    type: [BookingSchema]
  })
  async getMyBookings(@Request() req) {
    return this.bookingsService.getUserBookings(req.user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get booking by ID' })
  @ApiResponse({ 
    status: 200, 
    description: 'Booking details',
    schema: BookingSchema
  })
  async getBooking(@Param('id') id: string, @Request() req) {
    return this.bookingsService.getBooking(id, req.user.id);
  }

  @Patch(':id/time')
  @ApiOperation({ summary: 'Start or stop booking time tracking' })
  @ApiResponse({ 
    status: 200, 
    description: 'Booking time updated successfully',
    schema: BookingSchema
  })
  async updateBookingTime(@Param('id') id: string, @Request() req, @Body() data: UpdateBookingTimeSchema) {
    return this.bookingsService.updateBookingTime(id, req.user.id, data);
  }

  @Patch(':id/complete')
  @ApiOperation({ summary: 'Complete booking and log credits' })
  @ApiResponse({ 
    status: 200, 
    description: 'Booking completed successfully',
    schema: BookingSchema
  })
  async completeBooking(@Param('id') id: string, @Request() req, @Body() data: CompleteBookingSchema) {
    return this.bookingsService.completeBooking(id, req.user.id, data);
  }
}
