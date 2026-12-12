import { createHash } from 'crypto';

//SEG-14: EL TOKEN LLEVA UNA HUELLA CORTA DEL HASH DE LA CONTRASEÑA (NO LA CONTRASEÑA NI EL HASH COMPLETO).
//AL CAMBIAR LA CONTRASEÑA EL HASH CAMBIA Y LOS TOKENS EMITIDOS ANTES DEJAN DE SERVIR, SIN COLUMNA NUEVA EN LA BD
export const huellaPassword = (hashPassword: string | null | undefined) =>
  createHash('sha256')
    .update(`sesion:${hashPassword ?? ''}`)
    .digest('hex')
    .slice(0, 16);

//DATOS QUE VAN EN EL TOKEN DE SESION (LOS USA EL INICIO DE SESION Y EL CAMBIO DE LA PROPIA CONTRASEÑA)
export const payloadSesion = (usuario: {
  idUsuario: number;
  nomUsuario: string;
  idPerfilU: number;
  passwordU: string;
}) => ({
  id: usuario.idUsuario,
  nombre: usuario.nomUsuario,
  rol: usuario.idPerfilU,
  pv: huellaPassword(usuario.passwordU),
});
