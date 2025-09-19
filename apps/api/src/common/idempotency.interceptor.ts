import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable, tap } from 'rxjs';
import { Response } from 'express';
import { IdempotencyStore } from './idempotency.store';

@Injectable()
export class IdempotencyInterceptor implements NestInterceptor {
  constructor(private readonly store: IdempotencyStore) {}

  intercept(ctx: ExecutionContext, next: CallHandler): Observable<any> {
    const req: any = ctx.switchToHttp().getRequest();
    const res: Response = ctx.switchToHttp().getResponse();
    if (req.method !== 'POST') return next.handle();

    const key = req.headers['idempotency-key'] as string | undefined;
    if (!key) return next.handle();

    const hit = this.store.get(key);
    if (hit) {
      res.status(hit.status);
      return new Observable((observer) => {
        observer.next(hit.body);
        observer.complete();
      });
    }

    return next.handle().pipe(
      tap((body) => {
        const status = res.statusCode || 200;
        this.store.set(key, status, body);
      }),
    );
  }
}