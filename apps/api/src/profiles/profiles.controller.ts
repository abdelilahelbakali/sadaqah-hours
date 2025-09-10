import { Controller, Post, Put, Get, Body, Request } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { z } from 'zod';
import { ProfilesService } from './profiles.service';
import { CreateProfileSchema, UpdateProfileSchema } from '@shared/client';

@ApiTags('profiles')
@Controller('profiles')
export class ProfilesController {
  constructor(private readonly svc: ProfilesService) {}

  @ApiOkResponse({ description: 'OK' })
  @Post('me')
  async createProfile(@Request() req, @Body() data: z.infer<typeof CreateProfileSchema>) {
    return this.svc.createProfile(req.user?.id ?? 'dev-user', data);
  }

  @ApiOkResponse({ description: 'OK' })
  @Put('me')
  async updateProfile(@Request() req, @Body() data: z.infer<typeof UpdateProfileSchema>) {
    return this.svc.updateProfile(req.user?.id ?? 'dev-user', data);
  }

  @ApiOkResponse({ description: 'OK' })
  @Get('me')
  async getMyProfile(@Request() req) {
    return this.svc.getMyProfile(req.user?.id ?? 'dev-user');
  }
}
