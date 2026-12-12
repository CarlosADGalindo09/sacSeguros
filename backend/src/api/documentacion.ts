import { INestApplication } from '@nestjs/common';
import { DocumentBuilder, OpenAPIObject, SwaggerModule } from '@nestjs/swagger';

/**
 * ARQ-01: CONTRATO OpenAPI DE /api/v1, GENERADO DESDE LOS CONTROLADORES Y LOS DTO (PLUGIN DE @nestjs/swagger EN nest-cli.json).
 * SOLO INCLUYE LAS RUTAS v1: LAS RUTAS SIN VERSION SON LAS QUE USA HOY LA WEB Y SE RETIRARAN DESPUES DE MIGRARLA.
 */
export const crearDocumentoApi = (app: INestApplication): OpenAPIObject => {
  const configuracion = new DocumentBuilder()
    .setTitle('API de SAC Seguros')
    .setDescription(
      'Versión 1. Respuestas: { data, meta: { requestId } }. Errores: { error: { code, message, details?, requestId } }. ' +
        'La sesión viaja en la cookie tokenCookieUser (web) o en el encabezado Authorization: Bearer (app).',
    )
    .setVersion('1')
    .addCookieAuth('tokenCookieUser')
    .addBearerAuth()
    .build();

  const documento = SwaggerModule.createDocument(app, configuracion);
  documento.paths = Object.fromEntries(
    Object.entries(documento.paths).filter(([ruta]) =>
      ruta.startsWith('/api/v1/'),
    ),
  );
  return documento;
};

//VISIBLE EN /api/docs FUERA DE PRODUCCION, O EN PRODUCCION SOLO SI SE ACTIVA CON DOCUMENTACION_API=true
export const publicarDocumentacion = (app: INestApplication) => {
  if (
    process.env.NODE_ENV === 'production' &&
    process.env.DOCUMENTACION_API !== 'true'
  )
    return;
  SwaggerModule.setup('api/docs', app, () => crearDocumentoApi(app), {
    jsonDocumentUrl: 'api/docs/openapi.json',
  });
};
