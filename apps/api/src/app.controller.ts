import { Controller, Get } from '@nestjs/common';
import { ApiExcludeController } from '@nestjs/swagger';

@ApiExcludeController() // hide this entire controller from Swagger
@Controller()
export class AppController {
  @Get('_probe')
  probe() {
    return { ok: true, from: 'nest' };
  }

  @Get('health')
  health() {
    return { ok: true, status: 'up' };
  }

  @Get('health-nest')
  healthNest() {
    return { ok: true, framework: 'nest' };
  }
}
