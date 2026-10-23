import {
  HttpException,
  HttpStatus,
  Injectable,
  Logger,
} from '@nestjs/common';
import axios from 'axios';

@Injectable()
export class ThrowErrorService {

    private readonly logger = new Logger(ThrowErrorService.name);

    getErrorMessage(error: unknown): string {

        // ERROR DE AXIOS
        if (axios.isAxiosError(error)) {

            // El servidor respondió
            if (error.response) {

                const data = error.response.data;

                // Soporta:
                // { message: "..." }
                // { msg: "..." }
                const mensaje = data?.message ?? data?.msg;

                if (Array.isArray(mensaje)) {
                    return mensaje.join(', ');
                }

                if (typeof mensaje === 'string') {
                    return mensaje;
                }

                // Si el servidor devuelve directamente un string
                if (typeof data === 'string') {
                    return data;
                }

                return `El servidor respondió con código ${error.response.status}`;
            }

            // El servidor no respondió
            if (error.request) {
                return 'No fue posible comunicarse con el servidor externo';
            }

            // Error configurando Axios
            return error.message;
        }

        // ERROR DE JAVASCRIPT
        if (error instanceof Error) {
            return error.message;
        }

        // ERROR DESCONOCIDO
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

        const mensaje = this.getErrorMessage(error);

        this.logger.error(`Error (${proceso}): ${mensaje}`, error instanceof Error ? error.stack : undefined);

        //UN 401 SIGNIFICA "SESION INVALIDA" PARA EL FRONTEND Y LO MANDA AL LOGIN.
        //LOS ERRORES DE SERVICIOS EXTERNOS (SAFELINK, SICOFI) SE REPORTAN COMO 502 PARA NO CERRAR LA SESION
        const statusFinal = status === HttpStatus.UNAUTHORIZED ? HttpStatus.BAD_GATEWAY : status;

        throw new HttpException(
            `Error (${proceso}): ${mensaje}`,
            statusFinal
        );
    }
    
}
