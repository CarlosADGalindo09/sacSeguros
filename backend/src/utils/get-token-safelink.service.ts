import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { httpProveedor } from './http-proveedores';
import { Usuarios } from 'src/usuarios/entities/usuarios.entity';
import { ThrowErrorService } from './throw-error.service';
import { createHash } from 'crypto';

/**
 * REN-06: CACHE DEL TOKEN DE SAFELINK POR CUENTA (ANTES SE INICIABA SESION EN CADA OPERACION).
 * - SOLO SE GUARDA SI EL TOKEN TRAE SU VENCIMIENTO (exp DEL JWT); SI NO LO TRAE SE PIDE CADA VEZ, COMO ANTES.
 * - SE USA HASTA 60 s ANTES DE VENCER Y COMO MAXIMO TOKEN_SAFELINK_CACHE_SEGUNDOS (DEFAULT 1800). CON 0 SE APAGA.
 * - LA LLAVE INCLUYE UNA HUELLA DE LA CONTRASEÑA: SI EL USUARIO LA CAMBIA, SE INICIA SESION DE NUEVO.
 * - VIVE SOLO EN MEMORIA DEL PROCESO (NO SE ESCRIBE EN BD NI EN BITACORA). ES COMPARTIDO POR TODOS LOS MODULOS.
 */
const MARGEN_VENCIMIENTO_MS = 60_000;
const MAXIMO_CUENTAS = 500;
const tokens = new Map<string, { token: string; vence: number }>();
const enCurso = new Map<string, Promise<string>>();

const segundosMaximos = () => {
  const texto = process.env.TOKEN_SAFELINK_CACHE_SEGUNDOS?.trim();
  const valor = Number(texto);
  return texto && Number.isFinite(valor) && valor >= 0 ? valor : 1800;
};

//LEE exp DEL JWT SIN VALIDAR LA FIRMA (SOLO SE USA PARA SABER CUANDO PEDIR OTRO; SAFELINK SIGUE VALIDANDOLO)
export const vencimientoDelToken = (token: unknown): number | null => {
  if (typeof token !== 'string') return null;
  const partes = token.split('.');
  if (partes.length !== 3) return null;
  try {
    const { exp } = JSON.parse(
      Buffer.from(partes[1], 'base64url').toString('utf8'),
    );
    return typeof exp === 'number' && Number.isFinite(exp) ? exp * 1000 : null;
  } catch {
    return null;
  }
};

export const limpiarCacheTokenSafelink = () => {
  tokens.clear();
  enCurso.clear();
};

@Injectable()
export class GetTokenSafeLinkService {
  constructor(private readonly throwErrorService: ThrowErrorService) {}

  //OBTENEMOS EL TOKEN DE SAFELINK
  async getTokenSafeLink(usuario: Usuarios) {
    let formLogin: any;
    if (usuario.idPerfilU != 3) {
      //SI EL USUARIO ES PERSONAL DE SAC Y NO A LLENADO SU CONTRASEÑA DE SAFELINK NO LE VA A PERMITIR CONTINUAR
      if (!usuario.contrasenaSafelinkU?.trim()) {
        throw new HttpException(
          'El usuario no tiene una contraseña definida para Safelink',
          HttpStatus.NOT_FOUND,
        ); //codigo 404
      }

      formLogin = {
        email: usuario.correoU,
        password: usuario.contrasenaSafelinkU,
      };
    } else {
      formLogin = {
        email: process.env.EMAIL_SAFELINK,
        password: process.env.PASSWORD_SAFELINK,
      };
    }

    const llave = `${formLogin.email}|${createHash('sha256').update(String(formLogin.password)).digest('hex')}`;
    const guardado = tokens.get(llave);
    if (guardado && guardado.vence > Date.now()) return guardado.token;
    tokens.delete(llave);

    //SI YA HAY UN INICIO DE SESION EN CURSO PARA LA MISMA CUENTA, SE ESPERA ESE EN LUGAR DE PEDIR OTRO
    const pendiente = enCurso.get(llave);
    if (pendiente) return pendiente;

    const peticion = this.iniciarSesion(formLogin, llave);
    enCurso.set(llave, peticion);
    try {
      return await peticion;
    } finally {
      enCurso.delete(llave);
    }
  }

  private async iniciarSesion(
    formLogin: { email?: string; password?: string },
    llave: string,
  ) {
    try {
      //INICIAMOS SESION EN SAFELINK
      const responseLoginSafeLink = await httpProveedor.post(
        `${process.env.URL_LOGIN_API_SAFELINK}/login`,
        formLogin,
        {
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': process.env.API_KEY_SAFELINK,
          },
        },
      );

      const token = responseLoginSafeLink.data.token;
      const exp = vencimientoDelToken(token);
      const maximo = segundosMaximos() * 1000;
      if (exp && maximo > 0) {
        const vence = Math.min(
          exp - MARGEN_VENCIMIENTO_MS,
          Date.now() + maximo,
        );
        if (vence > Date.now()) {
          if (tokens.size >= MAXIMO_CUENTAS)
            tokens.delete(tokens.keys().next().value as string);
          tokens.set(llave, { token, vence });
        }
      }
      return token;
    } catch (error) {
      this.throwErrorService.throwErrorService(
        'la obtención del token de SafeLink',
        error,
        HttpStatus.UNAUTHORIZED,
      );
    }
  }
}
