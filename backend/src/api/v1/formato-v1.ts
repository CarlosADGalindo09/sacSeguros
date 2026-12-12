import { HttpStatus } from '@nestjs/common';

/**
 * ERR-01: ESTANDAR DE RESPUESTAS DE /api/v1 (05_AUDITORIA_CALIDAD_Y_ERRORES.md). LAS RUTAS /api SIN VERSION NO CAMBIAN.
 *   EXITO:   { data, meta: { requestId } }   LISTADO PAGINADO: meta TAMBIEN LLEVA page, pageSize Y total
 *   ERROR:   { error: { code, message, details?, requestId } }
 * code ES ESTABLE Y EN MAYUSCULAS: LA APP DECIDE POR code, NUNCA COMPARANDO EL TEXTO DE message.
 */
export const PREFIJO_V1 = '/api/v1/';

export const esRutaV1 = (url: string | undefined): boolean =>
  !!url && (url.startsWith(PREFIJO_V1) || url === '/api/v1');

export const CODIGOS_POR_ESTADO: Record<number, string> = {
  [HttpStatus.BAD_REQUEST]: 'DATOS_INVALIDOS',
  [HttpStatus.UNAUTHORIZED]: 'SIN_SESION',
  [HttpStatus.FORBIDDEN]: 'SIN_PERMISO',
  [HttpStatus.NOT_FOUND]: 'NO_ENCONTRADO',
  [HttpStatus.NOT_ACCEPTABLE]: 'DATOS_INVALIDOS',
  [HttpStatus.CONFLICT]: 'CONFLICTO_DE_ESTADO',
  [HttpStatus.PAYLOAD_TOO_LARGE]: 'ARCHIVO_MUY_GRANDE',
  [HttpStatus.UNSUPPORTED_MEDIA_TYPE]: 'TIPO_NO_PERMITIDO',
  [HttpStatus.UNPROCESSABLE_ENTITY]: 'RECHAZO_DEL_PROVEEDOR',
  [HttpStatus.TOO_MANY_REQUESTS]: 'DEMASIADOS_INTENTOS',
  [HttpStatus.BAD_GATEWAY]: 'ERROR_DEL_PROVEEDOR',
  [HttpStatus.SERVICE_UNAVAILABLE]: 'SERVICIO_NO_DISPONIBLE',
  [HttpStatus.GATEWAY_TIMEOUT]: 'PROVEEDOR_SIN_RESPUESTA',
};

export const codigoPorEstado = (estado: number): string =>
  CODIGOS_POR_ESTADO[estado] ?? (estado >= 500 ? 'ERROR_INTERNO' : 'ERROR');

export const MENSAJE_ERROR_INTERNO =
  'Ocurrió un error en el servidor. Si se repite, comparte el número de seguimiento con soporte.';

export interface DetalleCampo {
  field?: string;
  message: string;
}

export interface MetaV1 {
  requestId?: string;
  page?: number;
  pageSize?: number;
  total?: number;
}
