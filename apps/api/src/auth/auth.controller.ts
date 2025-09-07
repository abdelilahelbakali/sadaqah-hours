import { Controller, Get, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { AuthService } from './auth.service';
import { AuthMeResponseSchema } from '@shared/client';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Get('me')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current user information' })
  @ApiResponse({ 
    status: 200, 
    description: 'Current user information',
    schema: AuthMeResponseSchema
  })
  async getMe(@Request() req) {
    const user = await this.authService.getCurrentUser(req.user.clerkId);
    return {
      id: user.id,
      email: user.email,
      roles: user.roles,
    };
  }
}
