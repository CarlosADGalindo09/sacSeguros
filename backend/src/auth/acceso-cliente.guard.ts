import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  SetMetadata,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PERFIL_PERSONAL_CLIENTE } from 'src/perfiles/permisos.constants';
import { DataSource } from 'typeorm';

//LOS USUARIOS DEL CLIENTE (PERFIL 3) SOLO PUEDEN VER Y MODIFICAR LO DE SU CLIENTE BASE (usuarios.idEmpresaU)
export type TipoDocumento =
  | 'factura'
  | 'seguro'
  | 'cotizacion'
  | 'clienteBase'
  | 'cliente'
  | 'beneficiario'
  | 'domicilio'
  | 'comisionistaCliente'
  | 'distribuidorCliente';

interface OpcionesAcceso {
  tipo: TipoDocumento;
  //DE DONDE SE TOMA EL ID (O LOS IDS) DEL DOCUMENTO. SI EL CUERPO ES UN ARREGLO SE REVISA CADA ELEMENTO
  param?: string;
  body?: string;
  query?: string;
  //EL CAMPO PUEDE NO VENIR (EJ. EN UNA EDICION); SI VIENE, SI SE VALIDA
  opcional?: boolean;
}

const ACCESO_KEY = 'accesoCliente';

/**
 * VALIDA QUE UN USUARIO DEL CLIENTE (PERFIL 3) SOLO PUEDA CONSULTAR, DESCARGAR O MODIFICAR
 * DOCUMENTOS DE SU PROPIO CLIENTE. PARA LOS DEMAS PERFILES NO HAY RESTRICCION.
 * SI SE INDICAN VARIAS OPCIONES SE DEBEN CUMPLIR TODAS.
 * EJ: @ValidarAccesoCliente({ tipo: 'factura', param: 'id' })
 */
export const ValidarAccesoCliente = (...opciones: OpcionesAcceso[]) =>
  SetMetadata(ACCESO_KEY, opciones);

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
  clienteBase: `SELECT COUNT(DISTINCT idClienteBase) AS total
                FROM cliente_base
                WHERE idClienteBase IN (?) AND idClienteBase = ?`,
  cliente: `SELECT COUNT(DISTINCT idCliente) AS total
            FROM clientes
            WHERE idCliente IN (?) AND idClienteBaseC = ?`,
  beneficiario: `SELECT COUNT(DISTINCT idBeneficiario) AS total
                 FROM beneficiarios
                 WHERE idBeneficiario IN (?) AND idClienteBaseB = ?`,
  domicilio: `SELECT COUNT(DISTINCT d.idDomicilioCliente) AS total
              FROM domicilio_cliente d
              INNER JOIN clientes c ON c.idCliente = d.idClienteDC
              WHERE d.idDomicilioCliente IN (?) AND c.idClienteBaseC = ?`,
  comisionistaCliente: `SELECT COUNT(DISTINCT cc.idComisionistaCliente) AS total
                        FROM comisionista_cliente cc
                        INNER JOIN clientes c ON c.idCliente = cc.idClienteCC
                        WHERE cc.idComisionistaCliente IN (?) AND c.idClienteBaseC = ?`,
  distribuidorCliente: `SELECT COUNT(DISTINCT dc.idDistribuidorCliente) AS total
                        FROM distribuidor_cliente dc
                        INNER JOIN clientes c ON c.idCliente = dc.idClienteDC
                        WHERE dc.idDistribuidorCliente IN (?) AND c.idClienteBaseC = ?`,
};

const NOMBRES: Record<TipoDocumento, string> = {
  factura: 'esta factura',
  seguro: 'este seguro',
  cotizacion: 'esta cotización',
  clienteBase: 'este cliente base',
  cliente: 'este cliente',
  beneficiario: 'este beneficiario',
  domicilio: 'este domicilio',
  comisionistaCliente: 'este comisionista del cliente',
  distribuidorCliente: 'este distribuidor del cliente',
};

//SE USA DESPUES DE JwtAuthGuard, YA QUE NECESITA req.user
@Injectable()
export class AccesoClienteGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly dataSource: DataSource,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const validaciones = this.reflector.get<OpcionesAcceso[] | undefined>(
      ACCESO_KEY,
      context.getHandler(),
    );

    if (!validaciones?.length) {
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

    const clienteBase = await this.getClienteBase(user.userId);

    for (const opciones of validaciones) {
      const valores = this.obtenerValores(request, opciones);

      if (opciones.opcional && valores.every((valor) => valor === undefined)) {
        continue;
      }

      const ids = this.obtenerIds(valores);

      if (ids.length === 0) {
        throw new ForbiddenException(
          `No tienes acceso a ${NOMBRES[opciones.tipo]}`,
        );
      }

      //PARA LAS COTIZACIONES SE COMPARA CONTRA EL USUARIO; PARA LO DEMAS CONTRA EL CLIENTE BASE
      const valorPropietario =
        opciones.tipo === 'cotizacion' ? user.userId : clienteBase;

      const [resultado] = await this.dataSource.query(
        CONSULTAS[opciones.tipo],
        [ids, valorPropietario],
      );

      if (Number(resultado?.total) !== ids.length) {
        throw new ForbiddenException(
          `No tienes acceso a ${NOMBRES[opciones.tipo]}`,
        );
      }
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

  private obtenerValores(request: any, opciones: OpcionesAcceso): unknown[] {
    if (opciones.param !== undefined) {
      return [request.params?.[opciones.param]];
    }

    if (opciones.body !== undefined) {
      const campo = opciones.body;
      const cuerpos = Array.isArray(request.body)
        ? request.body
        : [request.body];
      return cuerpos.flatMap((cuerpo) => cuerpo?.[campo]);
    }

    //ACEPTA UNA LISTA DE IDS (EJ. ?ids=1&ids=2)
    return [request.query?.[opciones.query ?? '']].flat();
  }

  //CUALQUIER VALOR NO NUMERICO RECHAZA TODA LA LISTA
  private obtenerIds(valores: unknown[]): number[] {
    const lista = valores.map(Number);

    if (lista.some((id) => !Number.isInteger(id) || id <= 0)) {
      return [];
    }

    return [...new Set(lista)];
  }
}
