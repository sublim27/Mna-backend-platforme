import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import {
  CSRF_COOKIE_NAME,
  getOrCreateCsrfToken,
  requiresCsrfValidation,
} from './common/security/csrf';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configuredOrigins = process.env.FRONTEND_URL?.split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  app.enableCors({
    origin: configuredOrigins && configuredOrigins.length > 0 ? configuredOrigins : true,
    credentials: true,
    allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token'],
    methods: ['GET', 'HEAD', 'OPTIONS', 'POST', 'PUT', 'PATCH', 'DELETE'],
  });

  app.use((req, res, next) => {
    const csrfToken = getOrCreateCsrfToken(req, res);
    (req as any).csrfToken = csrfToken;

    if (!requiresCsrfValidation(req)) {
      next();
      return;
    }

    const headerToken = String(req.headers['x-csrf-token'] ?? '');
    if (!headerToken || headerToken !== csrfToken) {
      res.status(403).json({
        message: `Invalid CSRF token. Provide ${CSRF_COOKIE_NAME} via X-CSRF-Token header.`,
      });
      return;
    }

    next();
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
    }),
  );

  await app.listen(process.env.PORT ?? 3000);
  console.log(`Server running on http://localhost:${process.env.PORT ?? 3000}`);
}

bootstrap();
