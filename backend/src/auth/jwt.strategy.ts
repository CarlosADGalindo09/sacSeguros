import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable } from '@nestjs/common';
import { jwtConstants } from './jwt.constants';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      /* jwtFromRequest: (req)=>{
        const token =req.cookies['tokenCookieUser'] || req.headers.authorization?.split(' ')[1];
        return token;
      }, */   
      jwtFromRequest: ExtractJwt.fromExtractors([
        (request)=>request?.cookies?.tokenCookieUser,
      ]),
      //jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: jwtConstants.secret,
    });
  }

  async validate(payload: any) {
    return { userId: payload.id, username: payload.nombre, rol:payload.rol };
  }
}