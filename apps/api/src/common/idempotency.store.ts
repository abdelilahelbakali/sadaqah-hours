import { Injectable } from '@nestjs/common';

type Entry = { status: number; body: any; ts: number };

@Injectable()
export class IdempotencyStore {
  private map = new Map<string, Entry>();
  private ttlMs = 10 * 60 * 1000;

  get(key: string): Entry | undefined {
    const e = this.map.get(key);
    if (!e) return undefined;
    if (Date.now() - e.ts > this.ttlMs) {
      this.map.delete(key);
      return undefined;
    }
    return e;
  }

  set(key: string, status: number, body: any) {
    this.map.set(key, { status, body, ts: Date.now() });
  }
}