import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    cors: { origin: ['http://localhost:3000'], credentials: true },
  });

  const config = new DocumentBuilder()
    .setTitle('Sadaqah Hours API')
    .setDescription('API for Sadaqah Hours platform')
    .setVersion('1.0.0')
    .build();

  // same as checkpoint; deep scan so all feature modules show up
  const document = SwaggerModule.createDocument(app, config, {
    deepScanRoutes: true,
  });

  // Serve Swagger UI + JSON on same host/port
  SwaggerModule.setup('docs', app, document, {
    jsonDocumentUrl: '/docs-json',
  });

  const port = Number(process.env.PORT ?? 3001);
  await app.listen(port, '0.0.0.0');

  // graceful shutdown so the port is freed between restarts
  const stop = async (signal: string) => {
    try {
      await app.close();
    } finally {
      // eslint-disable-next-line no-console
      console.log(`\nReceived ${signal}. API closed cleanly.`);
      process.exit(0);
    }
  };
  process.on('SIGINT', () => stop('SIGINT'));
  process.on('SIGTERM', () => stop('SIGTERM'));
  process.on('SIGHUP', () => stop('SIGHUP'));

  // eslint-disable-next-line no-console
  console.log(`[routes]
- GET    /_probe
- GET    /health
- GET    /health-nest
- GET    /docs-json
🚀 API on http://localhost:${port} — docs at /docs`);
}
bootstrap();
