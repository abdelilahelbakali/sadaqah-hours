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
    .addApiKey(
      { type: 'apiKey', name: 'x-user-id', in: 'header', description: 'Dev user id (e.g. u_pro_1 or u_beneficiary_1)' },
      'x-user-id',
    )
    // <-- Make Swagger operations include the apiKey by default
    .addSecurityRequirements('x-user-id')
    .build();

  const document = SwaggerModule.createDocument(app, config, {
    deepScanRoutes: true,
  });

  SwaggerModule.setup('docs', app, document, {
    jsonDocumentUrl: '/docs-json',
    // Ensure Swagger UI keeps auth and (optionally) inject a default dev user if you forget to Authorize
    swaggerOptions: {
      persistAuthorization: true,
      requestInterceptor: (req: any) => {
        req.headers ||= {};
        // If you didn't click "Authorize", fall back to a dev header so Try-It-Out works
        if (!req.headers['x-user-id']) {
          req.headers['x-user-id'] = 'u_pro_1'; // change in the Authorize modal per call if needed
        }
        return req;
      },
    },
  });

  const port = Number(process.env.PORT ?? 3001);
  await app.listen(port, '0.0.0.0');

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