import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import * as cookieParser from 'cookie-parser'
import * as express from 'express'
import { join } from 'path';
import { NestExpressApplication } from '@nestjs/platform-express';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  app.use(cookieParser());

  app.enableCors({
    origin:process.env.HOST_FRONTEND,
    credentials:true,
    exposedHeaders: ['Content-Disposition'],
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted:true,
      transform: true
    })
  );

  app.useStaticAssets(join(__dirname, '..', 'uploads'),{
    prefix:'/uploads'
  });

  app.useStaticAssets(join(__dirname, '..', 'public'),{
    prefix:'/public'
  });

  // Agregar el prefijo global a la API
  app.setGlobalPrefix('api');

  await app.listen(process.env.PORT ?? 4000);//await app.listen(3000,'ipServidor'); para quitar el localhost
}
bootstrap();
