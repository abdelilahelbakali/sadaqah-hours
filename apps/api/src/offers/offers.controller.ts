import { Controller, Get, Post, Put, UseGuards, Request, Body, Param } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { OffersService } from './offers.service';
import { CreateOfferSchema, UpdateOfferSchema, OfferSchema } from '@shared/client';

@ApiTags('offers')
@Controller('offers')
@UseGuards(AuthGuard('jwt'))
@ApiBearerAuth()
export class OffersController {
  constructor(private offersService: OffersService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new offer' })
  @ApiResponse({ 
    status: 201, 
    description: 'Offer created successfully',
    schema: OfferSchema
  })
  async createOffer(@Request() req, @Body() data: CreateOfferSchema) {
    return this.offersService.createOffer(req.user.id, data);
  }

  @Get('me')
  @ApiOperation({ summary: 'Get current user offers' })
  @ApiResponse({ 
    status: 200, 
    description: 'User offers',
    type: [OfferSchema]
  })
  async getMyOffers(@Request() req) {
    return this.offersService.getUserOffers(req.user.id);
  }

  @Get('active')
  @ApiOperation({ summary: 'Get all active offers' })
  @ApiResponse({ 
    status: 200, 
    description: 'Active offers',
    type: [OfferSchema]
  })
  async getActiveOffers() {
    return this.offersService.getActiveOffers();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get offer by ID' })
  @ApiResponse({ 
    status: 200, 
    description: 'Offer details',
    schema: OfferSchema
  })
  async getOffer(@Param('id') id: string) {
    return this.offersService.getOffer(id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update offer' })
  @ApiResponse({ 
    status: 200, 
    description: 'Offer updated successfully',
    schema: OfferSchema
  })
  async updateOffer(@Param('id') id: string, @Request() req, @Body() data: UpdateOfferSchema) {
    return this.offersService.updateOffer(id, req.user.id, data);
  }
}
