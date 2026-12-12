import { applyDecorators } from '@nestjs/common';
import { IsString, Matches } from 'class-validator';

//SEG-22: DE 8 A 64 CARACTERES (ANTES 15), SIN ESPACIOS, CON AL MENOS UNA MAYUSCULA, UN NUMERO Y UN CARACTER ESPECIAL.
//EL FRONTEND USA LA MISMA REGLA (frontend/src/lib/password.ts)
export const LONGITUD_MAXIMA_PASSWORD = 64;

export const PATRON_PASSWORD =
  /^(?=.*[A-ZÑ])(?=.*\d)(?=.*[^A-Za-zÑñ0-9\s])\S{8,64}$/;

export const MENSAJE_PASSWORD =
  'La contraseña debe tener de 8 a 64 caracteres, sin espacios, con al menos una letra mayúscula, un número y un carácter especial';

export const PasswordSegura = () =>
  applyDecorators(
    IsString({ message: MENSAJE_PASSWORD }),
    Matches(PATRON_PASSWORD, { message: MENSAJE_PASSWORD }),
  );
