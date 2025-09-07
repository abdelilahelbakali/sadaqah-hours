import { Controller, Get, Post, Put, UseGuards, Request, Body } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { ProfilesService } from './profiles.service';
import { CreateProfileSchema, UpdateProfileSchema, ProfileSchema } from '@shared/client';

@ApiTags('profiles')
@Controller('profiles')
@UseGuards(AuthGuard('jwt'))
@ApiBearerAuth()
export class ProfilesController {
  constructor(private profilesService: ProfilesService) {}

  @Get('me')
  @ApiOperation({ summary: 'Get current user profile' })
  @ApiResponse({ 
    status: 200, 
    description: 'Current user profile',
    schema: ProfileSchema
  })
  async getMyProfile(@Request() req) {
    return this.profilesService.getMyProfile(req.user.id);
  }

  @Post('me')
  @ApiOperation({ summary: 'Create current user profile' })
  @ApiResponse({ 
    status: 201, 
    description: 'Profile created successfully',
    schema: ProfileSchema
  })
  async createProfile(@Request() req, @Body() data: CreateProfileSchema) {
    return this.profilesService.createProfile(req.user.id, data);
  }

  @Put('me')
  @ApiOperation({ summary: 'Update current user profile' })
  @ApiResponse({ 
    status: 200, 
    description: 'Profile updated successfully',
    schema: ProfileSchema
  })
  async updateProfile(@Request() req, @Body() data: UpdateProfileSchema) {
    return this.profilesService.updateProfile(req.user.id, data);
  }
}
