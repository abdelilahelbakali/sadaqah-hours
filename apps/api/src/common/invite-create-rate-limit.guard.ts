import {
    CanActivate,
    ExecutionContext,
    Injectable,
    HttpException,
    HttpStatus,
  } from '@nestjs/common';
  
  /**
   * Simple in-memory rate limit for creating invites.
   * Scope: per requester userId.
   * Window: 60s, Limit: 20 invites / window.
   * No external deps; HTTP-only (works for web and app hitting the same API).
   */
  type Hit = { count: number; resetAt: number };
  
  @Injectable()
  export class InviteCreateRateLimitGuard implements CanActivate {
    private readonly windowMs = 60_000; // 1 minute
    private readonly limit = 20;        // 20 invites/min per requester
    private hits = new Map<string, Hit>();
  
    canActivate(context: ExecutionContext): boolean {
      const req = context.switchToHttp().getRequest();
      const requesterId =
        req.user?.id ??
        req.headers['x-user-id'] ??
        req.ip ??
        'anon';
  
      const now = Date.now();
      const key = String(requesterId);
      const rec = this.hits.get(key);
  
      if (!rec || rec.resetAt <= now) {
        this.hits.set(key, { count: 1, resetAt: now + this.windowMs });
        return true;
      }
  
      rec.count += 1;
      if (rec.count > this.limit) {
        throw new HttpException('Too many invites, slow down', HttpStatus.TOO_MANY_REQUESTS);
      }
      return true;
    }
  }