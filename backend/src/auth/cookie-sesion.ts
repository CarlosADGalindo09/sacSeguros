import { CookieOptions } from 'express';

export const NOMBRE_COOKIE = 'tokenCookieUser';
export const DURACION_SESION_MS = 1000 * 60 * 60 * 24; //24 HORAS, IGUAL QUE EL TOKEN

//LAS MISMAS OPCIONES SE USAN PARA CREAR Y BORRAR LA COOKIE; SI NO COINCIDEN EL NAVEGADOR NO LA ELIMINA
export const opcionesCookie = (): CookieOptions => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict',
  path: '/',
});
