import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { PERFIL_PERSONAL_CLIENTE } from 'src/perfiles/permisos.constants';

/**
 * RUTAS QUE SOLO USA EL PERSONAL DE SAC: SE RECHAZA A LOS USUARIOS DEL CLIENTE (PERFIL 3).
 * NO REVISA LOS MODULOS DEL PERFIL, QUE SOLO CONTROLAN EL MENU. SE USA DESPUES DE JwtAuthGuard
 */
@Injectable()
export class SoloPersonalGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const { user } = context.switchToHttp().getRequest();

    if (!user || Number(user.rol) === PERFIL_PERSONAL_CLIENTE) {
      throw new ForbiddenException(
        'Tu perfil no tiene permiso para realizar esta acción',
      );
    }

    return true;
  }
}
