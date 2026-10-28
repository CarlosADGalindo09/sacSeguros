import { applyDecorators } from "@nestjs/common";
import { IsString, Matches } from "class-validator";

//DE 8 A 15 CARACTERES, SIN ESPACIOS, CON AL MENOS UNA MAYUSCULA, UN NUMERO Y UN CARACTER ESPECIAL.
//EL FRONTEND USA LA MISMA REGLA (frontend/src/lib/password.ts)
export const PATRON_PASSWORD = /^(?=.*[A-ZÑ])(?=.*\d)(?=.*[^A-Za-zÑñ0-9\s])\S{8,15}$/;

export const MENSAJE_PASSWORD = 'La contraseña debe tener de 8 a 15 caracteres, sin espacios, con al menos una letra mayúscula, un número y un carácter especial';

export const PasswordSegura = () => applyDecorators(
    IsString({ message: MENSAJE_PASSWORD }),
    Matches(PATRON_PASSWORD, { message: MENSAJE_PASSWORD }),
);
