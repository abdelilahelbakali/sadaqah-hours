import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { AuthService } from './auth.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly authService: AuthService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: process.env.CLERK_SECRET_KEY || 'dev-secret', // dev fallback
    });
  }

  async validate(payload: any) {
    // Clerk JWTs often have email; if not, fall back to dev
    const email = payload?.email || 'dev@example.com';
    const user = await this.authService.getOrCreateByEmail(email);
    return { id: user.id, email: user.email, roles: user.roles };
  }
}
