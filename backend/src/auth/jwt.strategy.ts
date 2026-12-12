import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { JWT_DESTINO, JWT_EMISOR, jwtConstants } from './jwt.constants';
import { Request } from 'express';
import { huellaPassword } from './huella-sesion';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly dataSource: DataSource) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        (request: Request) => request?.cookies?.tokenCookieUser,
        ExtractJwt.fromAuthHeaderAsBearerToken(),
      ]),
      ignoreExpiration: false,
      secretOrKey: jwtConstants.secret,
      //SEG-22: UN TOKEN SIN EMISOR Y DESTINO DE SESION (O CON OTROS) SE RECHAZA, AUNQUE ESTE FIRMADO CON EL MISMO SECRETO
      issuer: JWT_EMISOR,
      audience: JWT_DESTINO,
    });
  }

  //EN CADA PETICION SE VERIFICA QUE EL USUARIO SIGA ACTIVO: SI SE DESACTIVA, PIERDE EL ACCESO DE INMEDIATO
  //(ANTES CONSERVABA EL ACCESO HASTA QUE EXPIRABA EL TOKEN, HASTA 24 HORAS).
  //EL PERFIL TAMBIEN SE TOMA DE LA BD PARA QUE UN CAMBIO DE PERFIL APLIQUE SIN VOLVER A INICIAR SESION
  async validate(payload: any) {
    const [usuario] = await this.dataSource.query(
      'SELECT idUsuario, nomUsuario, idPerfilU, passwordU FROM usuarios WHERE idUsuario = ? AND idEstatusU = 1',
      [payload.id],
    );

    if (!usuario) {
      throw new UnauthorizedException(
        'Tu usuario fue desactivado o ya no existe',
      );
    }

    //SEG-14: SI LA CONTRASEÑA CAMBIO DESPUES DE EMITIR EL TOKEN, LA SESION YA NO ES VALIDA. LOS TOKENS EMITIDOS ANTES DE
    //ESTE CAMBIO NO TRAEN HUELLA Y SE ACEPTAN HASTA QUE EXPIREN (24 H) PARA NO CERRAR TODAS LAS SESIONES AL PUBLICAR
    if (
      payload.pv !== undefined &&
      payload.pv !== huellaPassword(usuario.passwordU)
    ) {
      throw new UnauthorizedException(
        'Tu contraseña cambió. Inicia sesión de nuevo',
      );
    }

    return {
      userId: Number(usuario.idUsuario),
      username: usuario.nomUsuario,
      rol: Number(usuario.idPerfilU),
    };
  }
}
