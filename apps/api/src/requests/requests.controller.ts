import { Controller, Get, Post, Put, Patch, UseGuards, Request, Body, Param } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { RequestsService } from './requests.service';
import { CreateRequestSchema, UpdateRequestSchema, RequestSchema } from '@shared/client';

@ApiTags('requests')
@Controller('requests')
@UseGuards(AuthGuard('jwt'))
@ApiBearerAuth()
export class RequestsController {
  constructor(private requestsService: RequestsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new request' })
  @ApiResponse({ 
    status: 201, 
    description: 'Request created successfully',
    schema: RequestSchema
  })
  async createRequest(@Request() req, @Body() data: CreateRequestSchema) {
    return this.requestsService.createRequest(req.user.id, data);
  }

  @Get('me')
  @ApiOperation({ summary: 'Get current user requests' })
  @ApiResponse({ 
    status: 200, 
    description: 'User requests',
    type: [RequestSchema]
  })
  async getMyRequests(@Request() req) {
    return this.requestsService.getUserRequests(req.user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get request by ID' })
  @ApiResponse({ 
    status: 200, 
    description: 'Request details',
    schema: RequestSchema
  })
  async getRequest(@Param('id') id: string, @Request() req) {
    return this.requestsService.getRequest(id, req.user.id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update request' })
  @ApiResponse({ 
    status: 200, 
    description: 'Request updated successfully',
    schema: RequestSchema
  })
  async updateRequest(@Param('id') id: string, @Request() req, @Body() data: UpdateRequestSchema) {
    return this.requestsService.updateRequest(id, req.user.id, data);
  }

  @Patch(':id/activate')
  @ApiOperation({ summary: 'Activate request' })
  @ApiResponse({ 
    status: 200, 
    description: 'Request activated successfully',
    schema: RequestSchema
  })
  async activateRequest(@Param('id') id: string, @Request() req) {
    return this.requestsService.activateRequest(id, req.user.id);
  }
}
