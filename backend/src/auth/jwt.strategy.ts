import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { jwtConstants } from './jwt.constants';
import { Request } from 'express';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly dataSource: DataSource) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        (request: Request)=>request?.cookies?.tokenCookieUser,
        ExtractJwt.fromAuthHeaderAsBearerToken(),
      ]),
      ignoreExpiration: false,
      secretOrKey: jwtConstants.secret,
    });
  }

  //EN CADA PETICION SE VERIFICA QUE EL USUARIO SIGA ACTIVO: SI SE DESACTIVA, PIERDE EL ACCESO DE INMEDIATO
  //(ANTES CONSERVABA EL ACCESO HASTA QUE EXPIRABA EL TOKEN, HASTA 24 HORAS).
  //EL PERFIL TAMBIEN SE TOMA DE LA BD PARA QUE UN CAMBIO DE PERFIL APLIQUE SIN VOLVER A INICIAR SESION
  async validate(payload: any) {
    const [usuario] = await this.dataSource.query(
      'SELECT idUsuario, nomUsuario, idPerfilU FROM usuarios WHERE idUsuario = ? AND idEstatusU = 1',
      [payload.id],
    );

    if (!usuario) {
      throw new UnauthorizedException('Tu usuario fue desactivado o ya no existe');
    }

    return { userId: Number(usuario.idUsuario), username: usuario.nomUsuario, rol: Number(usuario.idPerfilU) };
  }
}
