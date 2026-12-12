import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, QueryFailedError, Repository } from 'typeorm';
import {
  ProcesarComisionesDto,
  ReporteComisionesDto,
} from './dto/reportes.dto';
import { ComisionPagada } from './entities/comision-pagada.entity';

const TIPO_SOLICITUD_CARGA = 17980;
const TIPO_SOLICITUD_DEDUCIBLE = 18013;
const TIPO_SOLICITUD_CONTENEDOR = 18018;

//idEstatusSeg >= 2 SON SEGUROS YA CERTIFICADOS (ASEGURADOS)
const ESTATUS_MINIMO_SEGURO = 2;

const NOMBRES_TIPO_SOLICITUD: Record<number, string> = {
  [TIPO_SOLICITUD_CARGA]: 'CARGA ESTANDAR',
  [TIPO_SOLICITUD_DEDUCIBLE]: 'CARGA DEDUCIBLE 0',
  [TIPO_SOLICITUD_CONTENEDOR]: 'CONTENEDOR',
};

//idTipoContenedorUnoSeg
const TIPO_CONTENEDOR_SECO = 1;
const TIPO_CONTENEDOR_REFRIGERADO = 4;
const TIPO_CONTENEDOR_ISOTANQUE = 5;

const NOMBRES_TIPO_CONTENEDOR: Record<number, string> = {
  [TIPO_CONTENEDOR_SECO]: 'SECO',
  [TIPO_CONTENEDOR_REFRIGERADO]: 'REFRIGERADO',
  [TIPO_CONTENEDOR_ISOTANQUE]: 'ISOTANQUE',
};

export type tipoBeneficiarioComision = 'distribuidor' | 'comisionista';

//DISTRIBUIDOR O COMISIONISTA QUE SE PUEDE ELEGIR EN EL FILTRO
export interface tipoDataBeneficiarioComision {
  tipo: tipoBeneficiarioComision;
  id: number;
  nombre: string;
}

//COMISION QUE LE TOCA A UN DISTRIBUIDOR O COMISIONISTA POR UN SEGURO
export interface tipoDataComisionSeguro {
  tipo: tipoBeneficiarioComision;
  id: number;
  nombre: string;
  comision: number;
}

export interface tipoDataSolicitudComision {
  idSeguro: number;
  idCliente: number;
  idTipoSolicitudSeg: number;
  tipoSolicitud: string;
  fechaCertificado: string;
  costoMercanciaMxnSeg: number;
  cuotaAsignadaClienteSeg: number;
  isCuotaMinimaSeg: boolean;
  subtotalClienteSeg: number;
  tipoContenedor: string | null;
  numOperacionSafelinkSeg: string | null;
  numSeguridadSafelinkSeg: string | null;
  nomCliente: string;
  rfcC: string;
  nomClienteBase: string | null;
  subtotalProveedorSeg: number;
  //SUMA DE LAS COMISIONES PENDIENTES DE LOS SELECCIONADOS PARA ESTE SEGURO
  comisionTotal: number;
  //LO QUE LE QUEDA A SAC DESPUES DE PAGAR AL PROVEEDOR, LAS COMISIONES PENDIENTES Y LAS YA PAGADAS DE ESTE SEGURO
  utilidadSac: number;
  comisiones: tipoDataComisionSeguro[];
}

export interface tipoDataResumenBeneficiario
  extends tipoDataBeneficiarioComision {
  totalSolicitudes: number;
  totalComision: number;
}

export interface tipoDataReporteComisiones {
  resumen: {
    totalSolicitudes: number;
    totalComisiones: number;
    totalProveedor: number;
    utilidadSac: number;
  };
  solicitudes: tipoDataSolicitudComision[];
  beneficiarios: tipoDataResumenBeneficiario[];
}

export interface tipoDataComisionPagada {
  idComisionPagada: number;
  idSeguro: number;
  tipo: tipoBeneficiarioComision;
  idBeneficiario: number;
  nombre: string;
  comision: number;
  nomCliente: string;
  rfcC: string;
  nomClienteBase: string | null;
  idTipoSolicitudSeg: number;
  tipoSolicitud: string;
  tipoContenedor: string | null;
  numOperacionSafelinkSeg: string | null;
  numSeguridadSafelinkSeg: string | null;
  fechaCertificado: string;
  subtotalClienteSeg: number;
  subtotalProveedorSeg: number;
  fechaPago: string;
  nomUsuario: string | null;
}

export interface tipoDataReporteComisionesPagadas {
  resumen: {
    totalRegistros: number;
    totalComisiones: number;
    totalBeneficiarios: number;
  };
  pagos: tipoDataComisionPagada[];
}

interface tipoAsignacion {
  id: number;
  idCliente: number;
  nombre: string;
  cuotaAsignadaD?: number;
}

const redondear = (valor: number) =>
  Math.round((valor + Number.EPSILON) * 100) / 100;

const validarFiltros = ({
  fechaDesde,
  fechaHasta,
  idsDistribuidores,
  idsComisionistas,
}: ReporteComisionesDto) => {
  if (idsDistribuidores.length === 0 && idsComisionistas.length === 0) {
    throw new HttpException(
      'Selecciona al menos un distribuidor o comisionista',
      HttpStatus.BAD_REQUEST,
    );
  }

  if (fechaDesde > fechaHasta) {
    throw new HttpException(
      'La fecha inicial no puede ser mayor a la fecha final',
      HttpStatus.BAD_REQUEST,
    );
  }
};

@Injectable()
export class ComisionesService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(ComisionPagada)
    private readonly comisionPagadaRepository: Repository<ComisionPagada>,
  ) {}

  //DISTRIBUIDORES Y COMISIONISTAS ACTIVOS PARA EL FILTRO DEL REPORTE
  async beneficiarios(): Promise<tipoDataBeneficiarioComision[]> {
    const [distribuidores, comisionistas]: [
      { id: number; nombre: string }[],
      { id: number; nombre: string }[],
    ] = await Promise.all([
      this.dataSource.query(
        'SELECT idDistribuidor AS id, nomDistribuidor AS nombre FROM distribuidores WHERE idEstatusD = 1 ORDER BY nomDistribuidor ASC',
      ),
      this.dataSource.query(
        'SELECT idComisionista AS id, nomComisionista AS nombre FROM comisionistas WHERE idEstatusC = 1 ORDER BY nomComisionista ASC',
      ),
    ]);

    return [
      ...distribuidores.map(
        (fila): tipoDataBeneficiarioComision => ({
          tipo: 'distribuidor',
          id: Number(fila.id),
          nombre: fila.nombre,
        }),
      ),
      ...comisionistas.map(
        (fila): tipoDataBeneficiarioComision => ({
          tipo: 'comisionista',
          id: Number(fila.id),
          nombre: fila.nombre,
        }),
      ),
    ];
  }

  //CALCULA LAS COMISIONES PENDIENTES DE LOS SEGUROS DE LOS CLIENTES ASIGNADOS A LOS DISTRIBUIDORES Y COMISIONISTAS SELECCIONADOS
  async comisionesPagar(
    filtros: ReporteComisionesDto,
  ): Promise<tipoDataReporteComisiones> {
    validarFiltros(filtros);

    const { fechaDesde, fechaHasta, idsDistribuidores, idsComisionistas } =
      filtros;

    const [asignacionesDistribuidor, asignacionesComisionista, empresas]: [
      tipoAsignacion[],
      tipoAsignacion[],
      any[],
    ] = await Promise.all([
      idsDistribuidores.length === 0
        ? []
        : this.dataSource.query(
            `
        SELECT DISTINCT d.idDistribuidor AS id, dc.idClienteDC AS idCliente, d.nomDistribuidor AS nombre, d.cuotaAsignadaD
        FROM distribuidor_cliente dc
        INNER JOIN distribuidores d ON dc.idDistribuidorDC = d.idDistribuidor
        WHERE dc.idDistribuidorDC IN (?)
        `,
            [idsDistribuidores],
          ),
      idsComisionistas.length === 0
        ? []
        : this.dataSource.query(
            `
        SELECT DISTINCT co.idComisionista AS id, cc.idClienteCC AS idCliente, co.nomComisionista AS nombre
        FROM comisionista_cliente cc
        INNER JOIN comisionistas co ON cc.idComisionistaCC = co.idComisionista
        WHERE cc.idComisionistaCC IN (?)
        `,
            [idsComisionistas],
          ),
      this.dataSource.query(
        `
        SELECT porcentajeComisionComisionistaE, cuotaCuotaMinimaE,
               costoContenedorSecoSafeSacE, costoContenedorRefrigeradoSafeSacE, costoContenedorIsotanqueSafeSacE
        FROM empresa WHERE idEmpresa = 1
        `,
      ),
    ]);

    const empresa = empresas[0];

    if (!empresa) {
      throw new HttpException(
        'No se encontró la configuración de la empresa',
        HttpStatus.NOT_FOUND,
      );
    }

    const porcentajeComisionista = Number(
      empresa.porcentajeComisionComisionistaE ?? 0,
    );
    const porcentajeCuotaMinimaComisionista = Number(
      empresa.cuotaCuotaMinimaE ?? 0,
    );
    const costoContenedorSac: Record<number, number> = {
      [TIPO_CONTENEDOR_SECO]: Number(empresa.costoContenedorSecoSafeSacE ?? 0),
      [TIPO_CONTENEDOR_REFRIGERADO]: Number(
        empresa.costoContenedorRefrigeradoSafeSacE ?? 0,
      ),
      [TIPO_CONTENEDOR_ISOTANQUE]: Number(
        empresa.costoContenedorIsotanqueSafeSacE ?? 0,
      ),
    };

    const idsClientes = [
      ...new Set(
        [...asignacionesDistribuidor, ...asignacionesComisionista].map(
          (asignacion) => Number(asignacion.idCliente),
        ),
      ),
    ];

    const vacio: tipoDataReporteComisiones = {
      resumen: {
        totalSolicitudes: 0,
        totalComisiones: 0,
        totalProveedor: 0,
        utilidadSac: 0,
      },
      solicitudes: [],
      beneficiarios: [],
    };

    if (idsClientes.length === 0) return vacio;

    const seguros = await this.dataSource.query(
      `
      SELECT
          s.idSeguro,
          s.idClienteSeg,
          s.idTipoSolicitudSeg,
          DATE_FORMAT(s.fechaCertificadoSeg, '%Y-%m-%d %H:%i:%s') AS fechaCertificado,
          s.costoMercanciaMxnSeg,
          s.cuotaAsignadaClienteSeg,
          s.isCuotaMinimaSeg,
          s.subtotalClienteSeg,
          s.costoMonitoreoSatelitalSeg,
          s.subtotalProveedorSeg,
          s.idTipoContenedorUnoSeg,
          s.numOperacionSafelinkSeg,
          s.numSeguridadSafelinkSeg,
          c.nomCliente,
          c.rfcC,
          cb.nomClienteBase
      FROM seguros s
      INNER JOIN clientes c ON s.idClienteSeg = c.idCliente
      LEFT JOIN cliente_base cb ON c.idClienteBaseC = cb.idClienteBase
      WHERE s.idClienteSeg IN (?)
        AND s.idEstatusSeg >= ?
        AND s.fechaCertificadoSeg BETWEEN ? AND ?
      ORDER BY s.fechaCertificadoSeg ASC, s.idSeguro ASC
      `,
      [
        idsClientes,
        ESTATUS_MINIMO_SEGURO,
        `${fechaDesde} 00:00:00`,
        `${fechaHasta} 23:59:59`,
      ],
    );

    //COMISIONES YA PAGADAS DE ESTOS SEGUROS: NO SE VUELVEN A LISTAR, PERO SI SE RESTAN DE LA UTILIDAD DE SAC
    const pagadas: {
      idSeguro: number;
      tipo: string;
      id: number;
      monto: string;
    }[] =
      seguros.length === 0
        ? []
        : await this.dataSource.query(
            `
      SELECT idSeguroCP AS idSeguro, tipoBeneficiarioCP AS tipo, idBeneficiarioCP AS id, montoComisionCP AS monto
      FROM comision_pagada
      WHERE idSeguroCP IN (?)
      `,
            [seguros.map((seguro: { idSeguro: number }) => seguro.idSeguro)],
          );

    const pagadasPorSeguro = pagadas.reduce((mapa, pagada) => {
      const idSeguro = Number(pagada.idSeguro);
      mapa.set(idSeguro, [...(mapa.get(idSeguro) ?? []), pagada]);
      return mapa;
    }, new Map<number, typeof pagadas>());

    const agruparPorCliente = (asignaciones: tipoAsignacion[]) =>
      asignaciones.reduce((mapa, asignacion) => {
        const idCliente = Number(asignacion.idCliente);
        mapa.set(idCliente, [...(mapa.get(idCliente) ?? []), asignacion]);
        return mapa;
      }, new Map<number, tipoAsignacion[]>());

    const distribuidoresPorCliente = agruparPorCliente(
      asignacionesDistribuidor,
    );
    const comisionistasPorCliente = agruparPorCliente(asignacionesComisionista);

    const solicitudes: tipoDataSolicitudComision[] = [];

    for (const seguro of seguros) {
      const idTipoSolicitud = Number(seguro.idTipoSolicitudSeg);
      const idTipoContenedor =
        seguro.idTipoContenedorUnoSeg === null
          ? null
          : Number(seguro.idTipoContenedorUnoSeg);
      const costoMercancia = Number(seguro.costoMercanciaMxnSeg ?? 0);
      //EL MONITOREO SATELITAL NO GENERA COMISION: SE QUITA DEL SUBTOTAL COBRADO AL CLIENTE
      const subtotalCliente =
        Number(seguro.subtotalClienteSeg ?? 0) -
        Number(seguro.costoMonitoreoSatelitalSeg ?? 0);
      const subtotalProveedor = Number(seguro.subtotalProveedorSeg ?? 0);
      const isCuotaMinima = Boolean(Number(seguro.isCuotaMinimaSeg));
      const esCarga =
        idTipoSolicitud === TIPO_SOLICITUD_CARGA ||
        idTipoSolicitud === TIPO_SOLICITUD_DEDUCIBLE;
      const esContenedor = idTipoSolicitud === TIPO_SOLICITUD_CONTENEDOR;

      const comisiones: tipoDataComisionSeguro[] = [];

      //DISTRIBUIDOR: subtotalCliente - (costoMercanciaMxn * cuotaDistribuidor / 100). NO APLICA EN CONTENEDORES
      if (!esContenedor) {
        for (const distribuidor of distribuidoresPorCliente.get(
          Number(seguro.idClienteSeg),
        ) ?? []) {
          const costoDistribuidor =
            costoMercancia * (Number(distribuidor.cuotaAsignadaD ?? 0) / 100);
          comisiones.push({
            tipo: 'distribuidor',
            id: Number(distribuidor.id),
            nombre: distribuidor.nombre,
            comision: redondear(subtotalCliente - costoDistribuidor),
          });
        }
      }

      //COMISIONISTA: CARGA = (subtotalCliente - subtotalProveedor) * PORCENTAJE (NORMAL O DE CUOTA MINIMA); CONTENEDOR = subtotalCliente - COSTO SAC DEL CONTENEDOR
      let comisionComisionista: number | null = null;

      if (esCarga) {
        const porcentaje = isCuotaMinima
          ? porcentajeCuotaMinimaComisionista
          : porcentajeComisionista;
        comisionComisionista =
          (subtotalCliente - subtotalProveedor) * (porcentaje / 100);
      } else if (
        esContenedor &&
        idTipoContenedor !== null &&
        costoContenedorSac[idTipoContenedor] !== undefined
      ) {
        comisionComisionista =
          subtotalCliente - costoContenedorSac[idTipoContenedor];
      }

      if (comisionComisionista !== null) {
        for (const comisionista of comisionistasPorCliente.get(
          Number(seguro.idClienteSeg),
        ) ?? []) {
          comisiones.push({
            tipo: 'comisionista',
            id: Number(comisionista.id),
            nombre: comisionista.nombre,
            comision: redondear(comisionComisionista),
          });
        }
      }

      const pagadasSeguro = pagadasPorSeguro.get(Number(seguro.idSeguro)) ?? [];

      //SOLO SE PAGAN LAS COMISIONES MAYORES A 0 QUE NO SE HAN PAGADO; SI EL SEGURO NO TIENE NINGUNA NO SE LISTA
      const comisionesPagar = comisiones.filter(
        (comision) =>
          comision.comision > 0 &&
          !pagadasSeguro.some(
            (pagada) =>
              pagada.tipo === comision.tipo &&
              Number(pagada.id) === comision.id,
          ),
      );
      if (comisionesPagar.length === 0) continue;

      const comisionTotal = redondear(
        comisionesPagar.reduce(
          (total, comision) => total + comision.comision,
          0,
        ),
      );
      const comisionYaPagada = pagadasSeguro.reduce(
        (total, pagada) => total + Number(pagada.monto),
        0,
      );

      solicitudes.push({
        idSeguro: Number(seguro.idSeguro),
        idCliente: Number(seguro.idClienteSeg),
        idTipoSolicitudSeg: idTipoSolicitud,
        tipoSolicitud: NOMBRES_TIPO_SOLICITUD[idTipoSolicitud] ?? 'OTRO',
        fechaCertificado: seguro.fechaCertificado,
        costoMercanciaMxnSeg: costoMercancia,
        cuotaAsignadaClienteSeg: Number(seguro.cuotaAsignadaClienteSeg ?? 0),
        isCuotaMinimaSeg: isCuotaMinima,
        subtotalClienteSeg: subtotalCliente,
        tipoContenedor:
          esContenedor && idTipoContenedor !== null
            ? (NOMBRES_TIPO_CONTENEDOR[idTipoContenedor] ?? null)
            : null,
        numOperacionSafelinkSeg: seguro.numOperacionSafelinkSeg,
        numSeguridadSafelinkSeg: seguro.numSeguridadSafelinkSeg,
        nomCliente: seguro.nomCliente,
        rfcC: seguro.rfcC,
        nomClienteBase: seguro.nomClienteBase,
        subtotalProveedorSeg: subtotalProveedor,
        comisionTotal,
        utilidadSac: redondear(
          subtotalCliente -
            subtotalProveedor -
            comisionTotal -
            comisionYaPagada,
        ),
        comisiones: comisionesPagar,
      });
    }

    //TOTALES POR DISTRIBUIDOR / COMISIONISTA PARA LA VISTA DETALLADA
    const beneficiarios = new Map<string, tipoDataResumenBeneficiario>();
    for (const solicitud of solicitudes) {
      for (const comision of solicitud.comisiones) {
        const clave = `${comision.tipo}-${comision.id}`;
        const actual = beneficiarios.get(clave) ?? {
          tipo: comision.tipo,
          id: comision.id,
          nombre: comision.nombre,
          totalSolicitudes: 0,
          totalComision: 0,
        };
        actual.totalSolicitudes += 1;
        actual.totalComision = redondear(
          actual.totalComision + comision.comision,
        );
        beneficiarios.set(clave, actual);
      }
    }

    return {
      resumen: {
        totalSolicitudes: solicitudes.length,
        totalComisiones: redondear(
          solicitudes.reduce(
            (total, solicitud) => total + solicitud.comisionTotal,
            0,
          ),
        ),
        totalProveedor: redondear(
          solicitudes.reduce(
            (total, solicitud) => total + solicitud.subtotalProveedorSeg,
            0,
          ),
        ),
        utilidadSac: redondear(
          solicitudes.reduce(
            (total, solicitud) => total + solicitud.utilidadSac,
            0,
          ),
        ),
      },
      solicitudes,
      beneficiarios: [...beneficiarios.values()].sort(
        (a, b) =>
          b.totalComision - a.totalComision || a.nombre.localeCompare(b.nombre),
      ),
    };
  }

  //MARCA COMO PAGADAS LAS COMISIONES PENDIENTES DEL REPORTE, SIEMPRE CON EL MONTO CALCULADO AQUI EN EL SERVIDOR
  async procesarComisiones(
    { totalRegistros, totalComisiones, ...filtros }: ProcesarComisionesDto,
    idUsuario: number,
  ) {
    const { solicitudes, resumen } = await this.comisionesPagar(filtros);

    const fechaPagoCP = new Date();
    const registros = solicitudes.flatMap((solicitud) =>
      solicitud.comisiones.map((comision) =>
        this.comisionPagadaRepository.create({
          idSeguroCP: solicitud.idSeguro,
          tipoBeneficiarioCP: comision.tipo,
          idBeneficiarioCP: comision.id,
          nomBeneficiarioCP: comision.nombre,
          montoComisionCP: comision.comision,
          idClienteCP: solicitud.idCliente,
          nomClienteCP: solicitud.nomCliente,
          rfcClienteCP: solicitud.rfcC,
          nomClienteBaseCP: solicitud.nomClienteBase,
          idTipoSolicitudCP: solicitud.idTipoSolicitudSeg,
          tipoSolicitudCP: solicitud.tipoSolicitud,
          tipoContenedorCP: solicitud.tipoContenedor,
          numOperacionCP: solicitud.numOperacionSafelinkSeg,
          numSeguridadCP: solicitud.numSeguridadSafelinkSeg,
          fechaCertificadoCP: solicitud.fechaCertificado,
          subtotalClienteCP: solicitud.subtotalClienteSeg,
          subtotalProveedorCP: solicitud.subtotalProveedorSeg,
          idUsuarioCP: idUsuario,
          fechaPagoCP,
        }),
      ),
    );

    //SI ALGO CAMBIO DESDE QUE EL USUARIO VIO EL REPORTE NO SE PROCESA: DEBE VER LO QUE VA A QUEDAR COMO PAGADO
    if (
      registros.length !== totalRegistros ||
      resumen.totalComisiones !== redondear(totalComisiones)
    ) {
      throw new HttpException(
        'Las comisiones cambiaron desde que se calculó el reporte. Vuelve a calcular antes de procesar.',
        HttpStatus.CONFLICT,
      );
    }

    try {
      //save CON UN ARREGLO USA UNA SOLA TRANSACCION: SE GUARDAN TODAS O NINGUNA
      await this.comisionPagadaRepository.save(registros, { chunk: 500 });
    } catch (error) {
      if (
        error instanceof QueryFailedError &&
        (error.driverError as { code?: string })?.code === 'ER_DUP_ENTRY'
      ) {
        throw new HttpException(
          'Algunas de estas comisiones ya se procesaron. Vuelve a calcular el reporte.',
          HttpStatus.CONFLICT,
        );
      }
      throw error;
    }

    return {
      totalRegistros: registros.length,
      totalComisiones: resumen.totalComisiones,
    };
  }

  //INCLUYE A LOS INACTIVOS: PUEDEN TENER PAGOS AUNQUE YA NO ESTEN EN EL CATALOGO
  async beneficiariosPagados(): Promise<tipoDataBeneficiarioComision[]> {
    const filas: {
      tipo: tipoBeneficiarioComision;
      id: number;
      nombre: string;
    }[] = await this.dataSource.query(
      `
      SELECT tipoBeneficiarioCP AS tipo, idBeneficiarioCP AS id, MAX(nomBeneficiarioCP) AS nombre
      FROM comision_pagada
      GROUP BY tipoBeneficiarioCP, idBeneficiarioCP
      ORDER BY nombre ASC
      `,
    );

    return filas.map((fila) => ({
      tipo: fila.tipo,
      id: Number(fila.id),
      nombre: fila.nombre,
    }));
  }

  //COMISIONES PAGADAS EN EL RANGO DE FECHA DE PAGO
  async comisionesPagadas(
    filtros: ReporteComisionesDto,
  ): Promise<tipoDataReporteComisionesPagadas> {
    validarFiltros(filtros);

    const { fechaDesde, fechaHasta, idsDistribuidores, idsComisionistas } =
      filtros;

    const condiciones: string[] = [];
    const parametros: unknown[] = [
      `${fechaDesde} 00:00:00`,
      `${fechaHasta} 23:59:59`,
    ];

    if (idsDistribuidores.length > 0) {
      condiciones.push(
        `(cp.tipoBeneficiarioCP = 'distribuidor' AND cp.idBeneficiarioCP IN (?))`,
      );
      parametros.push(idsDistribuidores);
    }

    if (idsComisionistas.length > 0) {
      condiciones.push(
        `(cp.tipoBeneficiarioCP = 'comisionista' AND cp.idBeneficiarioCP IN (?))`,
      );
      parametros.push(idsComisionistas);
    }

    const filas: tipoDataComisionPagada[] = await this.dataSource.query(
      `
      SELECT
          cp.idComisionPagada,
          cp.idSeguroCP AS idSeguro,
          cp.tipoBeneficiarioCP AS tipo,
          cp.idBeneficiarioCP AS idBeneficiario,
          cp.nomBeneficiarioCP AS nombre,
          cp.montoComisionCP AS comision,
          cp.nomClienteCP AS nomCliente,
          cp.rfcClienteCP AS rfcC,
          cp.nomClienteBaseCP AS nomClienteBase,
          cp.idTipoSolicitudCP AS idTipoSolicitudSeg,
          cp.tipoSolicitudCP AS tipoSolicitud,
          cp.tipoContenedorCP AS tipoContenedor,
          cp.numOperacionCP AS numOperacionSafelinkSeg,
          cp.numSeguridadCP AS numSeguridadSafelinkSeg,
          DATE_FORMAT(cp.fechaCertificadoCP, '%Y-%m-%d %H:%i:%s') AS fechaCertificado,
          cp.subtotalClienteCP AS subtotalClienteSeg,
          cp.subtotalProveedorCP AS subtotalProveedorSeg,
          DATE_FORMAT(cp.fechaPagoCP, '%Y-%m-%d %H:%i:%s') AS fechaPago,
          u.nomUsuario
      FROM comision_pagada cp
      LEFT JOIN usuarios u ON cp.idUsuarioCP = u.idUsuario
      WHERE cp.fechaPagoCP BETWEEN ? AND ?
        AND (${condiciones.join(' OR ')})
      ORDER BY cp.fechaPagoCP DESC, cp.idComisionPagada DESC
      `,
      parametros,
    );

    //LOS DECIMAL LLEGAN COMO TEXTO DESDE MYSQL
    const pagos = filas.map(
      (fila): tipoDataComisionPagada => ({
        ...fila,
        idComisionPagada: Number(fila.idComisionPagada),
        idSeguro: Number(fila.idSeguro),
        idBeneficiario: Number(fila.idBeneficiario),
        comision: Number(fila.comision),
        idTipoSolicitudSeg: Number(fila.idTipoSolicitudSeg),
        subtotalClienteSeg: Number(fila.subtotalClienteSeg),
        subtotalProveedorSeg: Number(fila.subtotalProveedorSeg),
      }),
    );

    return {
      resumen: {
        totalRegistros: pagos.length,
        totalComisiones: redondear(
          pagos.reduce((total, pago) => total + pago.comision, 0),
        ),
        totalBeneficiarios: new Set(
          pagos.map((pago) => `${pago.tipo}-${pago.idBeneficiario}`),
        ).size,
      },
      pagos,
    };
  }
}
