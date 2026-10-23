import { CanActivate, ExecutionContext, ForbiddenException, Injectable, SetMetadata, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { DataSource } from 'typeorm';

//PERFIL DEL PERSONAL DEL CLIENTE: SOLO PUEDE VER LOS DOCUMENTOS DE SU CLIENTE BASE (usuarios.idEmpresaU)
const PERFIL_PERSONAL_CLIENTE = 3;

export type TipoDocumento = 'factura' | 'seguro' | 'cotizacion';

interface OpcionesAcceso {
  tipo: TipoDocumento;
  //DE DONDE SE TOMA EL ID (O LOS IDS) DEL DOCUMENTO
  param?: string;
  body?: string;
  query?: string;
}

const ACCESO_KEY = 'accesoCliente';

/**
 * VALIDA QUE UN USUARIO DEL CLIENTE (PERFIL 3) SOLO PUEDA CONSULTAR, DESCARGAR O MODIFICAR
 * DOCUMENTOS DE SU PROPIO CLIENTE. PARA LOS DEMAS PERFILES NO HAY RESTRICCION.
 * EJ: @ValidarAccesoCliente({ tipo: 'factura', param: 'id' })
 */
export const ValidarAccesoCliente = (opciones: OpcionesAcceso) => SetMetadata(ACCESO_KEY, opciones);

//CONSULTA QUE CUENTA CUANTOS DE LOS IDS PERTENECEN AL CLIENTE BASE DEL USUARIO
const CONSULTAS: Record<TipoDocumento, string> = {
  factura: `SELECT COUNT(DISTINCT f.idFactura) AS total
            FROM facturas f
            INNER JOIN clientes c ON c.idCliente = f.idClienteF
            WHERE f.idFactura IN (?) AND c.idClienteBaseC = ?`,
  seguro: `SELECT COUNT(DISTINCT s.idSeguro) AS total
           FROM seguros s
           INNER JOIN clientes c ON c.idCliente = s.idClienteSeg
           WHERE s.idSeguro IN (?) AND c.idClienteBaseC = ?`,
  //LAS COTIZACIONES NO TIENEN CLIENTE, SOLO LAS PUEDE VER QUIEN LAS CREO
  cotizacion: `SELECT COUNT(DISTINCT idCotizacion) AS total
               FROM cotizaciones
               WHERE idCotizacion IN (?) AND idUsuarioCot = ?`,
};

const NOMBRES: Record<TipoDocumento, string> = {
  factura: 'esta factura',
  seguro: 'este seguro',
  cotizacion: 'esta cotización',
};

//SE USA DESPUES DE JwtAuthGuard, YA QUE NECESITA req.user
@Injectable()
export class AccesoClienteGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly dataSource: DataSource,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const opciones = this.reflector.get<OpcionesAcceso | undefined>(ACCESO_KEY, context.getHandler());

    if (!opciones) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user?.userId) {
      throw new UnauthorizedException('Sesión inválida');
    }

    if (Number(user.rol) !== PERFIL_PERSONAL_CLIENTE) {
      return true;
    }

    const ids = this.obtenerIds(request, opciones);

    if (ids.length === 0) {
      throw new ForbiddenException(`No tienes acceso a ${NOMBRES[opciones.tipo]}`);
    }

    //PARA FACTURAS Y SEGUROS SE COMPARA CONTRA EL CLIENTE BASE; PARA COTIZACIONES CONTRA EL USUARIO
    const valorPropietario = opciones.tipo === 'cotizacion' ? user.userId : await this.getClienteBase(user.userId);

    const [resultado] = await this.dataSource.query(CONSULTAS[opciones.tipo], [ids, valorPropietario]);

    if (Number(resultado?.total) !== ids.length) {
      throw new ForbiddenException(`No tienes acceso a ${NOMBRES[opciones.tipo]}`);
    }

    return true;
  }

  private async getClienteBase(idUsuario: number): Promise<number> {
    const [usuario] = await this.dataSource.query(
      'SELECT idEmpresaU FROM usuarios WHERE idUsuario = ? AND idEstatusU = 1',
      [idUsuario],
    );

    if (!usuario) {
      throw new UnauthorizedException('Usuario no encontrado o desactivado');
    }

    return Number(usuario.idEmpresaU);
  }

  //ACEPTA UN ID O UNA LISTA DE IDS (EJ. ?ids=1&ids=2); CUALQUIER VALOR NO NUMERICO SE RECHAZA
  private obtenerIds(request: any, opciones: OpcionesAcceso): number[] {
    const valor = opciones.param !== undefined
      ? request.params?.[opciones.param]
      : opciones.body !== undefined
        ? request.body?.[opciones.body]
        : request.query?.[opciones.query ?? ''];

    const lista = (Array.isArray(valor) ? valor : [valor]).map(Number);

    if (lista.some((id) => !Number.isInteger(id) || id <= 0)) {
      return [];
    }

    return [...new Set(lista)];
  }
}
