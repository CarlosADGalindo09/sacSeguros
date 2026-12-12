import { HttpException, HttpStatus } from '@nestjs/common';
import { EntityManager } from 'typeorm';

//BLOQUEO DE FILA SIN ESPERA (FOR UPDATE NOWAIT): SI OTRA PETICION YA ESTA PROCESANDO EL MISMO REGISTRO SE RESPONDE 409 DE INMEDIATO,
//EN LUGAR DE ESPERAR A QUE TERMINE Y REPETIR LA OPERACION (TIMBRAR, CERTIFICAR, ENVIAR A SAFELINK)
export const BLOQUEO_SIN_ESPERA = {
  mode: 'pessimistic_write_or_fail',
} as const;

//CODIGOS DE MYSQL (3572) Y MARIADB (1205) CUANDO LA FILA YA ESTA BLOQUEADA
const ERRORES_FILA_OCUPADA = ['ER_LOCK_NOWAIT', 'ER_LOCK_WAIT_TIMEOUT'];

//EJECUTA EL TRABAJO EN UNA TRANSACCION: SI ALGO FALLA NO QUEDA NINGUN CAMBIO A MEDIAS
export const ejecutarConBloqueo = async <T>(
  manager: EntityManager,
  trabajo: (manager: EntityManager) => Promise<T>,
): Promise<T> => {
  try {
    return await manager.transaction(trabajo);
  } catch (error) {
    const codigo =
      (error as { driverError?: { code?: string }; code?: string })?.driverError
        ?.code ?? (error as { code?: string })?.code;
    if (codigo && ERRORES_FILA_OCUPADA.includes(codigo)) {
      throw new HttpException(
        'Otra persona está procesando este registro en este momento. Actualiza la página e inténtalo de nuevo',
        HttpStatus.CONFLICT,
      );
    }
    throw error;
  }
};
