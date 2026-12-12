import { HttpAdapterHost } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { VERSION_NEUTRAL, VersioningType } from '@nestjs/common';
import { join } from 'path';
import * as cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { asignarIdPeticion } from './contexto-peticion';
import { ValidacionSac } from './validacion.pipe';
import { FiltroErrores } from './v1/filtro-errores';
import { RespuestaV1Interceptor } from './v1/respuesta-v1.interceptor';
import { publicarDocumentacion } from './documentacion';

/**
 * CONFIGURACION DE LA APLICACION, COMPARTIDA POR main.ts Y POR LAS PRUEBAS PARA QUE NO SE DESALINEEN.
 * (ANTES ESTABA SOLO EN main.ts Y LAS PRUEBAS COPIABAN UNA PARTE.)
 */
export const configurarAplicacion = (app: NestExpressApplication) => {
  //ERR-01: NUMERO DE SEGUIMIENTO (X-Request-Id) EN CADA PETICION
  app.use(asignarIdPeticion);

  //HEADERS DE SEGURIDAD
  app.use(helmet());

  //LEER COOKIES
  app.use(cookieParser());

  //CORS PARA EL FRONTEND WEB
  app.enableCors({
    origin: process.env.HOST_FRONTEND,
    credentials: true,
    exposedHeaders: ['Content-Disposition', 'X-Request-Id'],
  });

  //SEG-15: SOLO SE CREE EN x-forwarded-for CUANDO LA PETICION VIENE DEL PROXY (NGINX). POR OMISION SE CONFIA EN REDES
  //LOCALES Y PRIVADAS (MISMO SERVIDOR O DOCKER); SI NGINX ESTA EN OTRA IP, INDICARLA EN TRUST_PROXY
  app.set(
    'trust proxy',
    process.env.TRUST_PROXY || 'loopback, linklocal, uniquelocal',
  );

  //VALIDACIONES GLOBALES (whitelist, forbidNonWhitelisted Y transform, COMO ANTES; AHORA CON details POR CAMPO)
  app.useGlobalPipes(new ValidacionSac());

  app.useStaticAssets(join(__dirname, '..', '..', 'uploads'), {
    prefix: '/uploads',
  });

  //LOS ARCHIVOS SUBIDOS (IMAGENES Y PDF DEL HOME) TAMBIEN SE SIRVEN BAJO /api/uploads, QUE ES LA RUTA
  //QUE NGINX YA MANDA AL BACKEND EN PRODUCCION (/uploads LO ATIENDE EL FRONTEND)
  app.useStaticAssets(join(__dirname, '..', '..', 'uploads'), {
    prefix: '/api/uploads',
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

  app.useStaticAssets(join(__dirname, '..', '..', 'public'), {
    prefix: '/public',
  });

  // Agregar el prefijo global a la API
  app.setGlobalPrefix('api');

  //ARQ-01: CADA RUTA RESPONDE EN /api/... (COMO HASTA AHORA, LA USA LA WEB) Y EN /api/v1/... (CONTRATO VERSIONADO PARA LA APP
  //Y LA WEB MIGRADA). SE PODRA RETIRAR LA VERSION SIN PREFIJO CUANDO NADIE LA LLAME
  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: [VERSION_NEUTRAL, '1'],
  });

  //ERR-01 Y SEG-20: FORMATO ESTANDAR EN v1 Y REGISTRO DE ERRORES 5xx CON SU NUMERO DE SEGUIMIENTO
  app.useGlobalFilters(new FiltroErrores(app.get(HttpAdapterHost).httpAdapter));
  app.useGlobalInterceptors(new RespuestaV1Interceptor());

  //ARQ-01: DOCUMENTACION OpenAPI EN /api/docs (FUERA DE PRODUCCION)
  publicarDocumentacion(app);

  //CIERRA LAS CONEXIONES DE LA BD Y LOS CRON AL DETENER EL PROCESO (PM2, DOCKER, ETC.)
  app.enableShutdownHooks();
};
