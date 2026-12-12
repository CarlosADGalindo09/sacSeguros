import {
  BadGatewayException,
  HttpException,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';

const logger = new Logger('Correo');

type RespuestaResend = {
  data?: { id?: string } | null;
  error?: { message?: string; name?: string } | null;
};

//RESEND NO LANZA EXCEPCION CUANDO RECHAZA UN CORREO: REGRESA EL ERROR EN LA RESPUESTA.
//PARA CORREOS QUE SON LA ACCION PRINCIPAL (CERTIFICADO, COTIZACION): SI LO RECHAZA SE RESPONDE 502
export const exigirEnvio = <T extends RespuestaResend>(
  respuesta: T,
  descripcion: string,
): T => {
  if (respuesta?.error) {
    logger.error(
      `Resend rechazó ${descripcion}: ${respuesta.error.name ?? ''} ${respuesta.error.message ?? ''}`,
    );
    throw new BadGatewayException(
      'El proveedor de correo rechazó el envío. Revisa los correos capturados e inténtalo de nuevo',
    );
  }
  logger.log(
    `Correo enviado (${descripcion}): ${respuesta?.data?.id ?? 'sin id'}`,
  );
  return respuesta;
};

//PARA AVISOS QUE ACOMPAÑAN A UNA OPERACION YA GUARDADA (NOTIFICACION DE SOLICITUD, CUENTA NUEVA): SOLO SE REGISTRA,
//PARA NO REPORTAR COMO FALLIDA UNA OPERACION QUE SI SE GUARDO
export const registrarEnvio = <T extends RespuestaResend>(
  respuesta: T,
  descripcion: string,
): T => {
  if (respuesta?.error) {
    logger.error(
      `Resend rechazó ${descripcion}: ${respuesta.error.name ?? ''} ${respuesta.error.message ?? ''}`,
    );
  }
  return respuesta;
};

//EN EL catch DE CADA ENVIO: CONSERVA EL 502 DE exigirEnvio Y CONVIERTE LO DEMAS EN 500 COMO ANTES
export const errorDeEnvio = (error: unknown) => {
  if (error instanceof HttpException) return error;
  console.error(error);
  return new InternalServerErrorException('Error enviando correo');
};
