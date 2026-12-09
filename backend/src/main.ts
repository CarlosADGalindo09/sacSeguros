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

  //LOS ARCHIVOS SUBIDOS (IMAGENES Y PDF DEL HOME) TAMBIEN SE SIRVEN BAJO /api/uploads, QUE ES LA RUTA
  //QUE NGINX YA MANDA AL BACKEND EN PRODUCCION (/uploads LO ATIENDE EL FRONTEND)
  app.useStaticAssets(join(__dirname, '..', 'uploads'),{
    prefix:'/api/uploads',
    setHeaders: (res, filePath) => {
      //SON ARCHIVOS PUBLICOS; SE PERMITE CARGARLOS DESDE EL FRONTEND AUNQUE ESTE EN OTRO ORIGEN (EJ. localhost:3000)
      res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
      if (filePath.toLowerCase().endsWith('.pdf')) {
        //EL PDF SE MUESTRA EN LA PESTAÑA DEL NAVEGADOR EN LUGAR DE DESCARGARSE
        res.setHeader('Content-Disposition', 'inline');
        //LA CSP DE HELMET (object-src 'none') PUEDE IMPEDIR QUE EL VISOR DE PDF DEL NAVEGADOR LO MUESTRE
        res.removeHeader('Content-Security-Policy');
      }
    },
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
