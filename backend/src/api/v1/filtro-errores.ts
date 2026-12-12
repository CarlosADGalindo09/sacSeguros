import {
  ArgumentsHost,
  Catch,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { BaseExceptionFilter } from '@nestjs/core';
import { Request, Response } from 'express';
import { idPeticionActual } from '../contexto-peticion';
import {
  DetalleCampo,
  MENSAJE_ERROR_INTERNO,
  codigoPorEstado,
  esRutaV1,
} from './formato-v1';

/**
 * ERR-01 Y SEG-20: FILTRO GLOBAL DE ERRORES.
 *  - EN TODAS LAS RUTAS: CADA ERROR 5xx QUEDA EN EL REGISTRO CON SU NUMERO DE SEGUIMIENTO.
 *  - EN /api/v1: RESPONDE CON EL FORMATO ESTANDAR { error: { code, message, details?, requestId } } Y UN 500 NUNCA LLEVA
 *    TEXTO INTERNO.
 *  - EN /api SIN VERSION: SE CONSERVA EXACTAMENTE LA RESPUESTA DE SIEMPRE (LA WEB ACTUAL LA SIGUE LEYENDO ASI).
 */
@Catch()
export class FiltroErrores extends BaseExceptionFilter {
  private readonly registro = new Logger('Errores');

  catch(excepcion: unknown, host: ArgumentsHost) {
    if (host.getType() !== 'http') return super.catch(excepcion, host);

    const req = host
      .switchToHttp()
      .getRequest<Request & { requestId?: string }>();
    const res = host.switchToHttp().getResponse<Response>();
    const estado =
      excepcion instanceof HttpException
        ? excepcion.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;
    const requestId = req.requestId ?? idPeticionActual();

    if (estado >= 500) {
      const detalle =
        excepcion instanceof Error ? excepcion.message : String(excepcion);
      this.registro.error(
        `[${requestId}] ${req.method} ${req.originalUrl}: ${detalle}`,
        excepcion instanceof Error ? excepcion.stack : undefined,
      );
    }

    if (!esRutaV1(req.originalUrl)) return super.catch(excepcion, host);
    if (res.headersSent) return;

    const cuerpo =
      excepcion instanceof HttpException ? excepcion.getResponse() : undefined;
    let code: string | undefined;
    let message: unknown;
    let details: DetalleCampo[] | undefined;

    if (typeof cuerpo === 'string') {
      message = cuerpo;
    } else if (cuerpo && typeof cuerpo === 'object') {
      const datos = cuerpo as {
        code?: unknown;
        message?: unknown;
        details?: unknown;
      };
      code = typeof datos.code === 'string' ? datos.code : undefined;
      message = datos.message;
      details = Array.isArray(datos.details)
        ? (datos.details as DetalleCampo[])
        : undefined;
    }

    if (Array.isArray(message)) {
      details ??= message.map((texto) => ({ message: String(texto) }));
      message =
        message.length === 1
          ? String(message[0])
          : 'Revisa los datos capturados';
    }

    //UN 500 (O CUALQUIER ERROR QUE NO SEA HttpException) PUEDE TRAER TEXTO INTERNO: SE SUSTITUYE POR UN MENSAJE GENERICO
    if (
      estado === HttpStatus.INTERNAL_SERVER_ERROR ||
      !(excepcion instanceof HttpException) ||
      typeof message !== 'string' ||
      !message
    ) {
      message =
        estado >= 500
          ? MENSAJE_ERROR_INTERNO
          : (typeof message === 'string' && message) ||
            'No se pudo completar la solicitud';
    }

    res.status(estado).json({
      error: {
        code: code ?? codigoPorEstado(estado),
        message,
        ...(details ? { details } : {}),
        requestId,
      },
    });
  }
}
