import 'reflect-metadata';
import helmet from '@fastify/helmet';
import { NestFactory } from '@nestjs/core';
import {
  FastifyAdapter,
  type NestFastifyApplication,
} from '@nestjs/platform-fastify';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module.js';
import { HttpErrorFilter } from './common/filters/http-error.filter.js';
import { env } from './env.js';
import { logger } from './logger.js';

async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter({ loggerInstance: logger }),
    { abortOnError: false, logger: false },
  );

  await app.register(helmet);
  app.enableCors({ origin: [new URL(env.WEB_URL).origin], credentials: true });
  app.enableShutdownHooks();
  app.useGlobalFilters(new HttpErrorFilter());
  app.setGlobalPrefix('api/v1');

  const swagger = new DocumentBuilder()
    .setTitle('ClipFlow API')
    .setVersion('1')
    .build();
  SwaggerModule.setup('docs', app, () =>
    SwaggerModule.createDocument(app, swagger),
  );

  await app.listen(env.API_PORT, env.API_HOST);
}

try {
  await bootstrap();
} catch (error) {
  const name = error instanceof Error ? error.name : 'UnknownError';
  const code =
    error instanceof Error && 'code' in error ? error.code : undefined;
  logger.fatal({ name, code }, 'API startup failed');
  process.exitCode = 1;
}
