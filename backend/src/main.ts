import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';
import * as cookieParser from 'cookie-parser';
import helmet from 'helmet';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  //HEADERS DE SEGURIDAD
  app.use(helmet());

  //LEER COOKIES
  app.use(cookieParser());

  //CORS PARA EL FRONTEND WEB
  app.enableCors({
    origin:process.env.HOST_FRONTEND,
    credentials:true,
    exposedHeaders: ['Content-Disposition'],
  });

  //VALIDACIONES GLOBALES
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

  //CIERRA LAS CONEXIONES DE LA BD Y LOS CRON AL DETENER EL PROCESO (PM2, DOCKER, ETC.)
  app.enableShutdownHooks();

  await app.listen(process.env.PORT ?? 4000);//await app.listen(3000,'ipServidor'); para quitar el localhost
}
bootstrap();
