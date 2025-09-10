import { Controller, Get } from '@nestjs/common';

@Controller()
export class AppController {
  @Get('_probe')
  probe() {
    return { ok: true, from: 'nest', ts: new Date().toISOString() };
  }

  @Get('health')
  health() {
    return { ok: true, service: 'api', ts: new Date().toISOString() };
  }

  @Get('health-nest')
  healthNest() {
    return { ok: true, framework: 'nest', ts: new Date().toISOString() };
  }
}
