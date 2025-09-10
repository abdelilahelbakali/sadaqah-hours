import { Controller, Get, Req } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { AuthService } from './auth.service';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly svc: AuthService) {}

  @ApiOkResponse({ description: 'OK' })
  @Get('me')
  async me(@Req() req: any) {
    // In dev, if req.user is not wired yet, return a stub or throw
    const email = req?.user?.email || 'dev@example.com';
    const user = await this.svc.getOrCreateByEmail(email);
    return user; // { id, email, roles }
  }
}

