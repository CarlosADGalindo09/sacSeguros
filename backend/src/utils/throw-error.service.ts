import {
  HttpException,
  HttpStatus,
  Injectable,
} from '@nestjs/common';
import axios from 'axios';

@Injectable()
export class ThrowErrorService {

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

        const mensaje = this.getErrorMessage(error);

        throw new HttpException(
            `Error en: ${mensaje}`,
            status
        );
    }
    
}
