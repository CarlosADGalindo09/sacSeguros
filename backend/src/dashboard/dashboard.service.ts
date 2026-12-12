import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Seguros } from 'src/seguros/entities/seguros.entity';
import { Clientes } from 'src/clientes/entities/clientes.entity';
import { Comodities } from 'src/comodities/entities/comodity.entity';
import { Facturas } from 'src/facturas/entities/facturas.entity';
import { Empresa } from 'src/empresa/entities/empresa.entity';

const meses = [
  { text: 'Ene', num: 0 },
  { text: 'Feb', num: 1 },
  { text: 'Mar', num: 2 },
  { text: 'Abr', num: 3 },
  { text: 'May', num: 4 },
  { text: 'Jun', num: 5 },
  { text: 'Jul', num: 6 },
  { text: 'Ago', num: 7 },
  { text: 'Sep', num: 8 },
  { text: 'Oct', num: 9 },
  { text: 'Nov', num: 10 },
  { text: 'Dic', num: 11 },
];

//TIPOS DE SOLICITUD Y CONTENEDOR QUE SE USAN EN LAS CATEGORIAS
const TIPO_SOLICITUD_CONTENEDOR = 18018;
const TIPO_SOLICITUD_CARGA = 17980;
const TIPO_SOLICITUD_DEDUCIBLE = 18013;
const CONTENEDOR_SECO = 1;
const CONTENEDOR_REFRIGERADO = 4;
const CONTENEDOR_ISOTANQUE = 5;

//ESTATUS DE CLIENTE BLOQUEADO (VER ClientesService.bloqueoCliente)
const ESTATUS_CLIENTE_BLOQUEADO = 2;

const DIAS_SIN_ASEGURAR_DEFAULT = 14;

export interface tipoDatoMensual {
  mes: string;
  actual: number;
  anterior: number;
}

export interface tipoDatoRegistro {
  nombre: string;
  monto: number;
  cantidad: number;
}

export interface tipoDataClienteNoAsegura {
  nombre: string;
  rfc: string;
  fecha: string;
}

export interface tipoDataFacturaVencida {
  folio: string;
  nombre: string;
  fecha: string;
  monto: number;
}

export interface tipoDataSolicitudesPendientes {
  nombre: string;
  fecha: string;
  tipo: number;
}

export interface tipoDatoCategorias {
  titulo: string;
  monto: number;
  neto: number;
  cantidad: number;
}

export interface tipoDataClienteBloqueado {
  idCliente: number;
  nombre: string;
  facturasPendientes: number;
  montoAdeudado: number;
}

export interface tipoDataClienteSinAsegurar {
  idCliente: number;
  nombre: string;
  rfc: string;
  ultimoCertificado: string;
  diasSinAsegurar: number;
}

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(Seguros) private segurosRepository: Repository<Seguros>,
    @InjectRepository(Facturas)
    private facturasRepository: Repository<Facturas>,
    @InjectRepository(Clientes)
    private clientesRepository: Repository<Clientes>,
    @InjectRepository(Comodities)
    private comoditiesRepository: Repository<Comodities>,
    @InjectRepository(Empresa) private empresaRepository: Repository<Empresa>,
  ) {}

  //ANTES SE HACIAN 10 CONSULTAS; AHORA UNA SOLA AGRUPADA POR CATEGORIA
  async getCategorias(fechaIni: string, fechaFin: string) {
    const filas: {
      clave: string;
      monto: string;
      neto: string;
      cantidad: string;
    }[] = await this.segurosRepository.query(
      `
        SELECT
          CASE
            WHEN s.idTipoSolicitudSeg = ? THEN CONCAT('C', s.idTipoContenedorUnoSeg)
            ELSE CONCAT('S', s.idTipoSolicitudSeg)
          END AS clave,
          COALESCE(SUM(
            CASE WHEN s.idTipoSolicitudSeg = ? THEN s.sumaAseguradaContenedorUnoSeg ELSE s.costoMercanciaMxnSeg END
          ), 0) AS monto,
          COALESCE(SUM(CASE WHEN s.idEstatusSeg = 5 THEN COALESCE(s.totalClienteSeg, 0) ELSE 0 END), 0)
            - COALESCE(SUM(CASE WHEN s.idEstatusSeg = 5 THEN COALESCE(s.totalProveedorSeg, 0) ELSE 0 END), 0) AS neto,
          COUNT(s.idSeguro) AS cantidad
        FROM seguros s
        WHERE s.fechaAltaSeg BETWEEN ? AND ?
          AND s.idEstatusSeg >= 2
          AND (
            s.idTipoSolicitudSeg IN (?, ?)
            OR (s.idTipoSolicitudSeg = ? AND s.idTipoContenedorUnoSeg IN (?, ?, ?))
          )
        GROUP BY clave
        `,
      [
        TIPO_SOLICITUD_CONTENEDOR,
        TIPO_SOLICITUD_CONTENEDOR,
        fechaIni,
        fechaFin,
        TIPO_SOLICITUD_CARGA,
        TIPO_SOLICITUD_DEDUCIBLE,
        TIPO_SOLICITUD_CONTENEDOR,
        CONTENEDOR_SECO,
        CONTENEDOR_REFRIGERADO,
        CONTENEDOR_ISOTANQUE,
      ],
    );

    const porClave = new Map(filas.map((fila) => [fila.clave, fila]));

    const categorias: { titulo: string; clave: string }[] = [
      { titulo: 'Seco', clave: `C${CONTENEDOR_SECO}` },
      { titulo: 'Refrigerado', clave: `C${CONTENEDOR_REFRIGERADO}` },
      { titulo: 'Isotanque', clave: `C${CONTENEDOR_ISOTANQUE}` },
      { titulo: 'Carga', clave: `S${TIPO_SOLICITUD_CARGA}` },
      { titulo: 'Deducible', clave: `S${TIPO_SOLICITUD_DEDUCIBLE}` },
    ];

    return categorias.map(({ titulo, clave }): tipoDatoCategorias => {
      const fila = porClave.get(clave);
      return {
        titulo,
        monto: Number(fila?.monto ?? 0),
        neto: Number(fila?.neto ?? 0),
        cantidad: Number(fila?.cantidad ?? 0),
      };
    });
  }

  //ANTES 24 CONSULTAS (UNA POR MES Y AÑO); AHORA UNA SOLA AGRUPADA POR AÑO Y MES
  async datosMensualesPagosReales() {
    return this.datosMensuales(
      `SELECT YEAR(fechaAltaFP) AS anio, MONTH(fechaAltaFP) AS mes, SUM(pagoFP) AS total
       FROM facturas_pagos
       WHERE fechaAltaFP BETWEEN ? AND ?
       GROUP BY anio, mes`,
    );
  }

  async datosMensualesFacturado() {
    return this.datosMensuales(
      `SELECT YEAR(fechaFacturaF) AS anio, MONTH(fechaFacturaF) AS mes, SUM(totalF) AS total
       FROM facturas
       WHERE fechaFacturaF BETWEEN ? AND ? AND idEstatusF > 1
       GROUP BY anio, mes`,
    );
  }

  private async datosMensuales(sql: string): Promise<tipoDatoMensual[]> {
    const anioActual = Number(this.getFechaHoy().split('-')[0]);
    const anioAnterior = anioActual - 1;

    const filas: { anio: number; mes: number; total: string | null }[] =
      await this.facturasRepository.query(sql, [
        `${anioAnterior}-01-01 00:00:00`,
        `${anioActual}-12-31 23:59:59`,
      ]);

    const totales = new Map(
      filas.map((fila) => [
        `${Number(fila.anio)}-${Number(fila.mes)}`,
        Number(fila.total ?? 0),
      ]),
    );

    return meses.map((mes) => ({
      mes: mes.text,
      anterior: totales.get(`${anioAnterior}-${mes.num + 1}`) ?? 0,
      actual: totales.get(`${anioActual}-${mes.num + 1}`) ?? 0,
    }));
  }

  async clienteMayor(fechaIni: string, fechaFin: string) {
    return this.facturasRepository.query(
      `SELECT nomCliente as nombre, SUM(totalF) AS monto, COUNT(idClienteF) AS cantidad
       FROM facturas
       LEFT JOIN clientes ON facturas.idClienteF=clientes.idCliente
       WHERE (fechaFacturaF BETWEEN ? AND ?) AND idEstatusF>1
       GROUP BY idClienteF
       ORDER BY monto DESC
       LIMIT 10`,
      [fechaIni, fechaFin],
    );
  }

  //CLIENTES QUE NO HAN ASEGURADO EN LOS ULTIMOS N DIAS (INCLUYE LOS QUE NUNCA HAN ASEGURADO)
  async clienteNoAsegura() {
    const dias = await this.getDiasSinAsegurar();

    //UN SOLO JOIN CON AGREGADOS; ANTES SE UNIA DOS VECES seguros Y SE MULTIPLICABAN LAS FILAS
    const clientes: (tipoDataClienteNoAsegura & { idCliente: number })[] =
      await this.clientesRepository.query(
        `
        SELECT
            c.idCliente,
            c.nomCliente AS nombre,
            c.rfcC AS rfc,
            COALESCE(DATE_FORMAT(MAX(s.fechaCertificadoSeg), '%d/%m/%Y'), 'Nunca') AS fecha
        FROM clientes c
        LEFT JOIN seguros s
            ON s.idClienteSeg = c.idCliente
            AND s.idEstatusSeg >= 2
        WHERE c.idEstatusC != 0
        GROUP BY c.idCliente, c.nomCliente, c.rfcC
        HAVING MAX(s.fechaAltaSeg) IS NULL OR MAX(s.fechaAltaSeg) < DATE_SUB(NOW(), INTERVAL ? DAY)
        ORDER BY c.nomCliente ASC
        `,
        [dias],
      );

    return clientes.map((cliente) => ({
      nombre: cliente.nombre,
      rfc: cliente.rfc,
      fecha: cliente.fecha,
    }));
  }

  //AVISO AL INICIAR SESION: CLIENTES ACTIVOS QUE YA HABIAN ASEGURADO Y LLEVAN N DIAS O MAS SIN ASEGURAR
  //(N SE CONFIGURA EN EMPRESA.diasSinAsegurarE). SE COMPARA LA FECHA DE HOY CONTRA EL ULTIMO fechaCertificadoSeg
  async clientesSinAsegurar() {
    const dias = await this.getDiasSinAsegurar();
    const hoy = this.getFechaHoy();

    const clientes: {
      idCliente: number;
      nombre: string;
      rfc: string;
      ultimoCertificado: string;
      diasSinAsegurar: string;
    }[] = await this.clientesRepository.query(
      `
        SELECT
            c.idCliente,
            c.nomCliente AS nombre,
            c.rfcC AS rfc,
            DATE_FORMAT(MAX(s.fechaCertificadoSeg), '%d/%m/%Y') AS ultimoCertificado,
            DATEDIFF(?, MAX(s.fechaCertificadoSeg)) AS diasSinAsegurar
        FROM clientes c
        INNER JOIN seguros s
            ON s.idClienteSeg = c.idCliente
            AND s.fechaCertificadoSeg IS NOT NULL
        WHERE c.idEstatusC = 1
        GROUP BY c.idCliente, c.nomCliente, c.rfcC
        HAVING DATEDIFF(?, MAX(s.fechaCertificadoSeg)) >= ?
        ORDER BY diasSinAsegurar DESC, c.nomCliente ASC
        `,
      [hoy, hoy, dias],
    );

    return {
      dias,
      clientes: clientes.map(
        (cliente): tipoDataClienteSinAsegurar => ({
          idCliente: Number(cliente.idCliente),
          nombre: cliente.nombre,
          rfc: cliente.rfc,
          ultimoCertificado: cliente.ultimoCertificado,
          diasSinAsegurar: Number(cliente.diasSinAsegurar),
        }),
      ),
    };
  }

  //CLIENTES BLOQUEADOS CON SUS FACTURAS PENDIENTES DE PAGO Y EL SALDO QUE ADEUDAN (CON IVA)
  async clientesBloqueados() {
    const clientes: {
      idCliente: number;
      nombre: string;
      facturasPendientes: string;
      montoAdeudado: string;
    }[] = await this.clientesRepository.query(
      `
        SELECT
            c.idCliente,
            c.nomCliente AS nombre,
            COUNT(f.idFactura) AS facturasPendientes,
            COALESCE(SUM(f.restaF), 0) AS montoAdeudado
        FROM clientes c
        LEFT JOIN facturas f
            ON f.idClienteF = c.idCliente
            AND f.idTipoF = 1
            AND f.idEstatusF = 2
        WHERE c.idEstatusC = ?
        GROUP BY c.idCliente, c.nomCliente
        ORDER BY montoAdeudado DESC, c.nomCliente ASC
        `,
      [ESTATUS_CLIENTE_BLOQUEADO],
    );

    return clientes.map(
      (cliente): tipoDataClienteBloqueado => ({
        idCliente: Number(cliente.idCliente),
        nombre: cliente.nombre,
        facturasPendientes: Number(cliente.facturasPendientes),
        montoAdeudado: Number(cliente.montoAdeudado),
      }),
    );
  }

  async mercanciaMayor(fechaIni: string, fechaFin: string) {
    return this.segurosRepository.query(
      `SELECT nomComodity AS nombre, SUM(costoMercanciaMxnSeg) AS monto, COUNT(idComodity) AS cantidad
       FROM seguros
       LEFT JOIN comodities ON seguros.idComoditySeg=comodities.idComodity
       WHERE (fechaAltaSeg BETWEEN ? AND ?) AND idEstatusSeg>=2 AND idTipoSolicitudSeg<>?
       GROUP BY idComoditySeg
       ORDER BY monto DESC
       LIMIT 10`,
      [fechaIni, fechaFin, TIPO_SOLICITUD_CONTENEDOR],
    );
  }

  async mercanciaMenor(fechaIni: string, fechaFin: string) {
    const top10MenorMonto: tipoDatoRegistro[] =
      await this.comoditiesRepository.query(
        `
        SELECT
          c.nomComodity AS nombre,
          COALESCE(SUM(s.costoMercanciaMxnSeg), 0) AS monto,
          COUNT(s.idComoditySeg) AS cantidad
        FROM comodities c
        LEFT JOIN seguros s
          ON s.idComoditySeg = c.idComodity
          AND s.fechaAltaSeg BETWEEN ? AND ?
          AND s.idEstatusSeg >= 2
        GROUP BY c.idComodity, c.nomComodity
        ORDER BY monto ASC, cantidad ASC
        LIMIT 10
        `,
        [fechaIni, fechaFin],
      );

    return top10MenorMonto.map((comodity) => ({
      nombre: comodity.nombre,
      monto: Number(comodity.monto),
      cantidad: Number(comodity.cantidad),
    }));
  }

  async facturasVencidas() {
    const facturas: tipoDataFacturaVencida[] =
      await this.facturasRepository.query(
        `
        SELECT
            CONCAT(f.serieLocalF, ' - ', f.folioLocalF) AS folio,
            c.nomCliente AS nombre,
            DATE_ADD(f.fechaFacturaF, INTERVAL c.diasVencimientoC DAY) AS fechaVencimiento,
            DATE_FORMAT(
                DATE_ADD(f.fechaFacturaF, INTERVAL c.diasVencimientoC DAY),
                '%d/%m/%Y'
            ) AS fecha,
            f.totalF AS monto
        FROM facturas f
        LEFT JOIN clientes c
            ON c.idCliente = f.idClienteF
        WHERE NOW() > DATE_ADD(f.fechaFacturaF, INTERVAL c.diasVencimientoC DAY)
          AND f.idTipoF=1 AND f.idEstatusF=2
        ORDER BY fechaVencimiento ASC
        `,
      );

    return facturas.map((factura) => ({
      folio: factura.folio,
      nombre: factura.nombre,
      fecha: factura.fecha,
      monto: Number(factura.monto),
    }));
  }

  async solicitudesPendientes() {
    const solicitudes: tipoDataSolicitudesPendientes[] =
      await this.segurosRepository.query(
        `
        SELECT
            b.nomBeneficiario as nombre,
            DATE_FORMAT(s.fechaAltaSeg, '%d/%m/%Y') AS fecha,
            s.idTipoSolicitudSeg AS tipo
        FROM seguros s
        LEFT JOIN beneficiarios b
            ON b.idBeneficiario = s.idBeneficiarioSeg
        WHERE s.idEstatusSeg<2
        ORDER BY s.fechaAltaSeg ASC
        `,
      );

    return solicitudes.map((solicitud) => ({
      nombre: solicitud.nombre,
      fecha: solicitud.fecha,
      tipo: Number(solicitud.tipo),
    }));
  }

  private async getDiasSinAsegurar(): Promise<number> {
    const empresa = await this.empresaRepository.findOne({
      where: { idEmpresa: 1 },
      select: { idEmpresa: true, diasSinAsegurarE: true },
    });
    const dias = Number(empresa?.diasSinAsegurarE);
    return Number.isInteger(dias) && dias > 0
      ? dias
      : DIAS_SIN_ASEGURAR_DEFAULT;
  }

  getFechaHoy() {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Mexico_City',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());
  }
}
