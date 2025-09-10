import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { cors: true });

  const config = new DocumentBuilder()
    .setTitle('Sadaqah Hours API')
    .setDescription('API for Sadaqah Hours platform')
    .setVersion('1.0.0')
    .build();

  // Deep scan helps when modules are split
  const document = SwaggerModule.createDocument(app, config, { deepScanRoutes: true });

  // Serve UI at /docs and JSON at /docs-json (same host/port)
  SwaggerModule.setup('/docs', app, document, { jsonDocumentUrl: '/docs-json' });

  const port = Number(process.env.PORT || 3001);
  await app.listen(port, '0.0.0.0');

  // eslint-disable-next-line no-console
  console.log(`[routes]
- GET    /_probe
- GET    /health
- GET    /health-nest
- GET    /docs-json
🚀 API on http://localhost:${port} — docs at /docs`);
}
bootstrap();
