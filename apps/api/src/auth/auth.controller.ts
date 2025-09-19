import { Controller, Get, Req } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Controller('auth')
export class AuthController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('me')
  async me(@Req() req: any) {
    // 1) Prefer x-user-id when present
    const raw = req.headers?.['x-user-id'];
    const idFromHeader =
      typeof raw === 'string' && raw.trim().length > 0 ? raw.trim() : undefined;

    // 2) Otherwise fall back to whatever your auth put on req.user, else "dev-user"
    const userId = idFromHeader ?? (req.user?.id ?? 'dev-user');

    // 3) Return the DB user if it exists (so roles/emails are real)
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (user) {
      return { id: user.id, email: user.email, roles: user.roles };
    }

    // 4) If not found, still echo the chosen id (useful during local tests)
    return { id: userId, email: null, roles: [] };
  }
}

