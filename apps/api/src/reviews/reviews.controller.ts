import { Controller, Post, Get, Body, Request } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { z } from 'zod';
import { ReviewsService } from './reviews.service';
import { CreateReviewSchema } from '@shared/client';

@ApiTags('reviews')
@Controller('reviews')
export class ReviewsController {
  constructor(private readonly svc: ReviewsService) {}

  @ApiOkResponse({ description: 'OK' })
  @Post()
  async createReview(@Request() req, @Body() data: z.infer<typeof CreateReviewSchema>) {
    return this.svc.create(req.user?.id ?? 'dev-user', data);
  }

  @ApiOkResponse({ description: 'OK', isArray: true })
  @Get('me/given')
  async listGiven(@Request() req) {
    return this.svc.listGiven(req.user?.id ?? 'dev-user');
  }

  @ApiOkResponse({ description: 'OK', isArray: true })
  @Get('me/received')
  async listReceived(@Request() req) {
    return this.svc.listReceived(req.user?.id ?? 'dev-user');
  }
}
