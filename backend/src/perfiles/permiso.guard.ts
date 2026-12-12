import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  SetMetadata,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PerfilesService } from './perfiles.service';

const PERMISO_KEY = 'permisoRequerido';

//INDICA EL MODULO (CLAVE DE MODULOS_SISTEMA) QUE DEBE TENER EL PERFIL DEL USUARIO
export const RequierePermiso = (clave: string) =>
  SetMetadata(PERMISO_KEY, clave);

//SE DEBE USAR DESPUES DE JwtAuthGuard, YA QUE NECESITA req.user
@Injectable()
export class PermisoGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly perfilesService: PerfilesService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const clave = this.reflector.getAllAndOverride<string | undefined>(
      PERMISO_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!clave) {
      return true;
    }

    const { user } = context.switchToHttp().getRequest();
    const permisos = await this.perfilesService.getPermisos(Number(user?.rol));

    if (!permisos.includes(clave)) {
      throw new ForbiddenException(
        'Tu perfil no tiene permiso para realizar esta acción',
      );
    }

    return true;
  }
}
