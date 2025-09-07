import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateReview, Review } from '@shared/client';

@Injectable()
export class ReviewsService {
  constructor(private prisma: PrismaService) {}

  async createReview(userId: string, data: CreateReview): Promise<Review> {
    // Check if user exists
    const targetUser = await this.prisma.user.findUnique({
      where: { id: data.toId },
    });

    if (!targetUser) {
      throw new NotFoundException('User not found');
    }

    // Check if review already exists
    const existingReview = await this.prisma.review.findUnique({
      where: {
        fromId_toId: {
          fromId: userId,
          toId: data.toId,
        },
      },
    });

    if (existingReview) {
      throw new BadRequestException('Review already exists for this user');
    }

    // Create review
    const review = await this.prisma.review.create({
      data: {
        fromId: userId,
        toId: data.toId,
        stars: data.stars,
        tags: data.tags,
        comment: data.comment,
      },
    });

    return review as Review;
  }

  async getUserReviews(userId: string): Promise<Review[]> {
    const reviews = await this.prisma.review.findMany({
      where: { toId: userId },
      include: {
        from: {
          select: {
            id: true,
            email: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return reviews as Review[];
  }

  async getReviewsGiven(userId: string): Promise<Review[]> {
    const reviews = await this.prisma.review.findMany({
      where: { fromId: userId },
      include: {
        to: {
          select: {
            id: true,
            email: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return reviews as Review[];
  }

  async getReview(id: string, userId: string): Promise<Review> {
    const review = await this.prisma.review.findUnique({
      where: { id },
      include: {
        from: {
          select: {
            id: true,
            email: true,
          },
        },
        to: {
          select: {
            id: true,
            email: true,
          },
        },
      },
    });

    if (!review) {
      throw new NotFoundException('Review not found');
    }

    // Check if user has access (either reviewer or reviewee)
    if (review.fromId !== userId && review.toId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    return review as Review;
  }
}
