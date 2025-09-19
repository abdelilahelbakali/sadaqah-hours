import {
    Injectable,
    NestInterceptor,
    ExecutionContext,
    CallHandler,
    HttpException,
    HttpStatus,
  } from '@nestjs/common';
  import { Observable } from 'rxjs';
  
  type Hit = { count: number; resetAt: number };
  
  @Injectable()
  export class RateLimitInterceptor implements NestInterceptor {
    private readonly windowMs = 60_000; // 1 min
    private readonly limit = 60;        // 60 req / min / user
    private hits = new Map<string, Hit>();
  
    intercept(ctx: ExecutionContext, next: CallHandler): Observable<any> {
      const req = ctx.switchToHttp().getRequest();
      const userId =
        req.user?.id ??
        req.headers['x-user-id'] ??
        (req.ip || 'anon');
  
      const now = Date.now();
      const key = String(userId);
      const rec = this.hits.get(key);
  
      if (!rec || rec.resetAt <= now) {
        this.hits.set(key, { count: 1, resetAt: now + this.windowMs });
      } else {
        rec.count += 1;
        if (rec.count > this.limit) {
          throw new HttpException('Too many requests', HttpStatus.TOO_MANY_REQUESTS);
        }
      }
  
      return next.handle();
    }
  }