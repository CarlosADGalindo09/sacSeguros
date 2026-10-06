import { Injectable, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
    handleRequest(err, user, info, context) {
        const request = context.switchToHttp().getRequest();
        //const token = request.cookies['tokenCookieUser'];
        const token = request.cookies?.tokenCookieUser;

        if (!token) {
        throw new UnauthorizedException('No se proporcionó token');
        }

        if (err || !user) {
        throw err || new UnauthorizedException('Token inválido');
        }

        return user;
    }
}