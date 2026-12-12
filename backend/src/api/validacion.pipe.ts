import {
  BadRequestException,
  ValidationError,
  ValidationPipe,
} from '@nestjs/common';
import { DetalleCampo } from './v1/formato-v1';

/**
 * VALIDACION GLOBAL (MISMAS OPCIONES QUE ANTES: whitelist, forbidNonWhitelisted Y transform).
 * LA RESPUESTA DE SIEMPRE NO CAMBIA ({ message: [...], error, statusCode }); SOLO SE AGREGA details CON EL CAMPO DE CADA
 * MENSAJE, QUE /api/v1 USA PARA MARCAR CADA CAMPO EN LA APP Y EN LA WEB.
 */
export class ValidacionSac extends ValidationPipe {
  constructor() {
    super({ whitelist: true, forbidNonWhitelisted: true, transform: true });
  }

  public createExceptionFactory() {
    return (errores: ValidationError[] = []) =>
      new BadRequestException({
        message: this.flattenValidationErrors(errores),
        error: 'Bad Request',
        statusCode: 400,
        details: detallesPorCampo(errores),
      });
  }
}

const detallesPorCampo = (
  errores: ValidationError[],
  ruta = '',
): DetalleCampo[] =>
  errores.flatMap((error) => {
    const campo = ruta ? `${ruta}.${error.property}` : error.property;
    const propios = Object.values(error.constraints ?? {}).map((message) => ({
      field: campo,
      message,
    }));
    return [...propios, ...detallesPorCampo(error.children ?? [], campo)];
  });
