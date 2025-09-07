import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateRequest, UpdateRequest, Request } from '@shared/client';

@Injectable()
export class RequestsService {
  constructor(private prisma: PrismaService) {}

  async createRequest(userId: string, data: CreateRequest): Promise<Request> {
    const request = await this.prisma.request.create({
      data: {
        requesterId: userId,
        ...data,
        status: 'DRAFT',
      },
    });

    return request as Request;
  }

  async getRequest(id: string, userId?: string): Promise<Request> {
    const request = await this.prisma.request.findUnique({
      where: { id },
    });

    if (!request) {
      throw new NotFoundException('Request not found');
    }

    // Check if user can access this request
    if (userId && request.requesterId !== userId) {
      // TODO: Add logic to check if user is a professional who can see this request
      // For now, only the requester can see their own requests
      throw new ForbiddenException('Access denied');
    }

    return request as Request;
  }

  async updateRequest(id: string, userId: string, data: UpdateRequest): Promise<Request> {
    const existingRequest = await this.getRequest(id, userId);
    
    if (existingRequest.requesterId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    const request = await this.prisma.request.update({
      where: { id },
      data,
    });

    return request as Request;
  }

  async getUserRequests(userId: string): Promise<Request[]> {
    const requests = await this.prisma.request.findMany({
      where: { requesterId: userId },
      orderBy: { createdAt: 'desc' },
    });

    return requests as Request[];
  }

  async activateRequest(id: string, userId: string): Promise<Request> {
    const existingRequest = await this.getRequest(id, userId);
    
    if (existingRequest.requesterId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    const request = await this.prisma.request.update({
      where: { id },
      data: { status: 'ACTIVE' },
    });

    return request as Request;
  }
}
