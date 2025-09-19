import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';

@Injectable()
export class DevAuthGuard implements CanActivate {
  canActivate(ctx: ExecutionContext): boolean {
    const req = ctx.switchToHttp().getRequest();
    const raw = req.headers['x-user-id'];
    const id =
      typeof raw === 'string' && raw.trim().length > 0
        ? raw.trim()
        : undefined;

    if (!id) {
      // Fallback keeps old behavior if you forget the header,
      // but everything we do in the sanity run will send x-user-id.
      req.user = { id: 'dev-user' };
      return true;
    }

    req.user = { id };
    return true;
  }
}
