import {
  HttpException,
  HttpStatus,
  Injectable,
  Logger,
} from '@nestjs/common';
import axios from 'axios';
import { idPeticionActual } from '../api/contexto-peticion';
import { ErrorParaUsuario } from './error-para-usuario';

const LARGO_MAXIMO_MENSAJE_PROVEEDOR = 300;

/**
 * CONVIERTE LOS ERRORES DE SAFELINK, SICOFI Y DEL PROPIO PROCESO EN UNA RESPUESTA PARA EL USUARIO.
 * SEG-20: ANTES SE CONCATENABA CUALQUIER TEXTO (DEL PROVEEDOR O DE UNA EXCEPCION INTERNA). AHORA:
 *  - EL PROVEEDOR RECHAZO LOS DATOS (400 O 422): 422 CON SU MENSAJE, PORQUE EL USUARIO DEBE CORREGIR LA CAPTURA;
 *  - EL PROVEEDOR RECHAZO LAS CREDENCIALES (401 O 403): 502 CON UN AVISO PROPIO;
 *  - EL PROVEEDOR FALLO (5xx U OTRO): 502 GENERICO;
 *  - NO RESPONDIO A TIEMPO: 504 (LA OPERACION PUDO HABERSE REALIZADO);
 *  - ERROR INTERNO: MENSAJE GENERICO, SALVO ErrorParaUsuario.
 * EL DETALLE COMPLETO QUEDA SIEMPRE EN EL REGISTRO CON EL NUMERO DE SEGUIMIENTO, QUE TAMBIEN VA EN EL MENSAJE.
 */
@Injectable()
export class ThrowErrorService {

    private readonly logger = new Logger(ThrowErrorService.name);

    //TEXTO COMPLETO PARA EL REGISTRO (NUNCA SE MANDA TAL CUAL AL USUARIO)
    getErrorMessage(error: unknown): string {
        if (axios.isAxiosError(error)) {
            if (error.response) {
                const data = error.response.data;
                const mensaje = data?.message ?? data?.msg;
                if (Array.isArray(mensaje)) return mensaje.join(', ');
                if (typeof mensaje === 'string') return mensaje;
                if (typeof data === 'string') return data;
                return `El servidor respondió con código ${error.response.status}`;
            }
            if (error.request) {
                return error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT'
                    ? 'El servidor externo no respondió a tiempo. La operación pudo haberse realizado: revisa antes de volver a intentarlo'
                    : 'No fue posible comunicarse con el servidor externo';
            }
            return error.message;
        }
        if (error instanceof Error) return error.message;
        return 'Error desconocido';
    }

    throwErrorService(
        proceso: string,
        error: unknown,
        status: HttpStatus = HttpStatus.INTERNAL_SERVER_ERROR
    ): never {

        //SI YA ES UN HttpException NUESTRO (EJ. VALIDACIONES) SE PROPAGA TAL CUAL
        if (error instanceof HttpException) {
            throw error;
        }

        const seguimiento = idPeticionActual();
        const referencia = seguimiento ? ` Número de seguimiento: ${seguimiento}` : '';
        this.logger.error(`[${seguimiento ?? '-'}] Error (${proceso}): ${this.getErrorMessage(error)}`, error instanceof Error ? error.stack : undefined);

        const { mensaje, estado } = this.respuestaParaUsuario(proceso, error, status, referencia);
        throw new HttpException(mensaje, estado);
    }

    private respuestaParaUsuario(proceso: string, error: unknown, status: HttpStatus, referencia: string): { mensaje: string; estado: HttpStatus } {
        if (axios.isAxiosError(error)) {
            const estadoProveedor = error.response?.status;

            if (estadoProveedor === HttpStatus.BAD_REQUEST || estadoProveedor === HttpStatus.UNPROCESSABLE_ENTITY) {
                return { mensaje: `Error (${proceso}): el proveedor rechazó los datos: ${this.limpiar(this.getErrorMessage(error))}`, estado: HttpStatus.UNPROCESSABLE_ENTITY };
            }
            if (estadoProveedor === HttpStatus.UNAUTHORIZED || estadoProveedor === HttpStatus.FORBIDDEN) {
                return { mensaje: `Error (${proceso}): el proveedor rechazó el acceso con las credenciales configuradas.${referencia}`, estado: HttpStatus.BAD_GATEWAY };
            }
            if (estadoProveedor) {
                return { mensaje: `Error (${proceso}): el proveedor respondió con un error. Intenta de nuevo más tarde.${referencia}`, estado: HttpStatus.BAD_GATEWAY };
            }
            if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
                return { mensaje: `Error (${proceso}): ${this.getErrorMessage(error)}`, estado: HttpStatus.GATEWAY_TIMEOUT };
            }
            if (error.request) {
                return { mensaje: `Error (${proceso}): no fue posible comunicarse con el proveedor.${referencia}`, estado: HttpStatus.BAD_GATEWAY };
            }
        }

        //UN 401 SIGNIFICA "SESION INVALIDA" PARA EL FRONTEND Y LO MANDA AL LOGIN: NUNCA SE USA PARA ERRORES DEL PROCESO
        const estado = status === HttpStatus.UNAUTHORIZED ? HttpStatus.BAD_GATEWAY : status;

        if (error instanceof ErrorParaUsuario) {
            return { mensaje: `Error (${proceso}): ${error.message}`, estado };
        }
        return { mensaje: `Error (${proceso}): ocurrió un error interno.${referencia}`, estado };
    }

    //EL TEXTO DEL PROVEEDOR SE MUESTRA SIN ETIQUETAS NI SALTOS Y CON UN LARGO MAXIMO
    private limpiar(texto: string): string {
        const limpio = texto.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
        return limpio.length > LARGO_MAXIMO_MENSAJE_PROVEEDOR ? `${limpio.slice(0, LARGO_MAXIMO_MENSAJE_PROVEEDOR)}…` : limpio;
    }
}
