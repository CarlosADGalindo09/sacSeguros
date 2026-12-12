import { applyDecorators } from '@nestjs/common';
import { Transform } from 'class-transformer';
import { IsEmail, IsString, Matches, ValidateIf } from 'class-validator';

/**
 * VAL-06: VALIDACIONES COMPARTIDAS POR LOS DTO.
 * ANTES EL RFC SOLO SE REVISABA POR LONGITUD Y VARIOS DTO HACIAN value.toLowerCase() SIN REVISAR EL TIPO:
 * UN NUMERO EN EL CORREO PROVOCABA UN ERROR 500. AHORA RESPONDE 400 CON EL MENSAJE DEL CAMPO.
 */

//FORMATO DEL SAT: 3 LETRAS (MORAL) O 4 (FISICA), FECHA AAMMDD Y HOMOCLAVE DE 3. INCLUYE RFC GENERICOS (XAXX010101000, XEXX010101000)
export const PATRON_RFC =
  /^[A-ZÑ&]{3,4}\d{2}(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])[A-Z\d]{3}$/;

const normalizarTexto = (
  value: unknown,
  convertir: (texto: string) => string,
) => (typeof value === 'string' ? convertir(value.trim()) : value);

/** RFC: QUITA ESPACIOS, PASA A MAYUSCULAS Y REVISA EL FORMATO DEL SAT */
export function EsRfc() {
  return applyDecorators(
    Transform(({ value }) =>
      normalizarTexto(value, (texto) => texto.toUpperCase()),
    ),
    IsString({ message: 'El RFC debe ser texto' }),
    Matches(PATRON_RFC, {
      message:
        'El RFC no tiene un formato valido (ejemplo: ABC010101AB1 o ABCD010101AB1)',
    }),
  );
}

/**
 * CORREO: QUITA ESPACIOS, PASA A MINUSCULAS Y REVISA QUE SEA UN CORREO.
 * permitirVacio: PARA CAMPOS OPCIONALES QUE EL FORMULARIO MANDA COMO '' CUANDO NO SE CAPTURAN.
 */
export function CorreoNormalizado(opciones: { permitirVacio?: boolean } = {}) {
  const decoradores = [
    Transform(({ value }) =>
      normalizarTexto(value, (texto) => texto.toLowerCase()),
    ),
    IsString({ message: 'El correo debe ser texto' }),
    IsEmail({}, { message: 'El correo no es valido' }),
  ];
  if (opciones.permitirVacio)
    decoradores.unshift(
      ValidateIf(
        (_objeto, valor) =>
          valor !== '' && valor !== null && valor !== undefined,
      ),
    );
  return applyDecorators(...decoradores);
}
