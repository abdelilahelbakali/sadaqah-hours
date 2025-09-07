import { Controller, Get, Post, UseGuards, Request, Body, Param } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { ReviewsService } from './reviews.service';
import { CreateReviewSchema, ReviewSchema } from '@shared/client';

@ApiTags('reviews')
@Controller('reviews')
@UseGuards(AuthGuard('jwt'))
@ApiBearerAuth()
export class ReviewsController {
  constructor(private reviewsService: ReviewsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new review' })
  @ApiResponse({ 
    status: 201, 
    description: 'Review created successfully',
    schema: ReviewSchema
  })
  async createReview(@Request() req, @Body() data: CreateReviewSchema) {
    return this.reviewsService.createReview(req.user.id, data);
  }

  @Get('me')
  @ApiOperation({ summary: 'Get reviews for current user' })
  @ApiResponse({ 
    status: 200, 
    description: 'User reviews',
    type: [ReviewSchema]
  })
  async getMyReviews(@Request() req) {
    return this.reviewsService.getUserReviews(req.user.id);
  }

  @Get('given')
  @ApiOperation({ summary: 'Get reviews given by current user' })
  @ApiResponse({ 
    status: 200, 
    description: 'Reviews given by user',
    type: [ReviewSchema]
  })
  async getReviewsGiven(@Request() req) {
    return this.reviewsService.getReviewsGiven(req.user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get review by ID' })
  @ApiResponse({ 
    status: 200, 
    description: 'Review details',
    schema: ReviewSchema
  })
  async getReview(@Param('id') id: string, @Request() req) {
    return this.reviewsService.getReview(id, req.user.id);
  }
}
