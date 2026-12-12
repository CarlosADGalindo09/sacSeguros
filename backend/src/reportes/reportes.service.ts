import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { SendMailCuentasVencidad } from 'src/utils/send-mail-cuentas-vencidas.service';
import { EstatusReporteClientes, ReporteClientesDto } from './dto/reportes.dto';

//idTipoF=1 SON FACTURAS (2 SON COMPLEMENTOS DE PAGO)
const TIPO_FACTURA = 1;
const ESTATUS_PENDIENTE_PAGO = 2;
const ESTATUS_PAGADA = 3;

const ESTATUS_POR_FILTRO: Record<EstatusReporteClientes, number[]> = {
  todas: [ESTATUS_PENDIENTE_PAGO, ESTATUS_PAGADA],
  pagadas: [ESTATUS_PAGADA],
  pendientes: [ESTATUS_PENDIENTE_PAGO],
};

const NOMBRES_MESES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];

//FECHA LIMITE DE PAGO = FECHA DE LA FACTURA + DIAS DE CREDITO DEL CLIENTE
const FECHA_VENCIMIENTO_SQL =
  'DATE_ADD(DATE(COALESCE(f.fechaFacturaF, f.fechaAltaF)), INTERVAL c.diasVencimientoC DAY)';

export interface tipoDataCuentaCobrar {
  idCliente: number;
  nomCliente: string;
  rfcC: string;
  correoC: string;
  nomClienteBase: string | null;
  facturasPendientes: number;
  facturasVencidas: number;
  montoPendiente: number;
}

export interface tipoDataFacturaPendiente {
  idFactura: number;
  fechaFactura: string;
  serieLocalF: string | null;
  folioLocalF: string | null;
  metodoPagoF: string | null;
  totalF: number;
  abonadoF: number;
  restaF: number;
  fechaVencimiento: string;
  //NEGATIVO = DIAS QUE LLEVA VENCIDA
  diasParaVencer: number;
}

@Injectable()
export class ReportesService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly sendMailCuentasVencidasService: SendMailCuentasVencidad,
  ) {}

  //CLIENTES CON FACTURAS PENDIENTES DE PAGO Y EL SALDO QUE ADEUDAN (CON IVA)
  async cuentasPorCobrar(): Promise<tipoDataCuentaCobrar[]> {
    const clientes = await this.dataSource.query(
      `
      SELECT
          c.idCliente,
          c.nomCliente,
          c.rfcC,
          c.correoC,
          cb.nomClienteBase,
          COUNT(f.idFactura) AS facturasPendientes,
          SUM(CASE WHEN ${FECHA_VENCIMIENTO_SQL} < CURDATE() THEN 1 ELSE 0 END) AS facturasVencidas,
          COALESCE(SUM(f.restaF), 0) AS montoPendiente
      FROM facturas f
      INNER JOIN clientes c ON f.idClienteF = c.idCliente
      LEFT JOIN cliente_base cb ON c.idClienteBaseC = cb.idClienteBase
      WHERE f.idTipoF = ? AND f.idEstatusF = ?
      GROUP BY c.idCliente, c.nomCliente, c.rfcC, c.correoC, cb.nomClienteBase
      ORDER BY montoPendiente DESC, c.nomCliente ASC
      `,
      [TIPO_FACTURA, ESTATUS_PENDIENTE_PAGO],
    );

    return clientes.map(
      (cliente): tipoDataCuentaCobrar => ({
        idCliente: Number(cliente.idCliente),
        nomCliente: cliente.nomCliente,
        rfcC: cliente.rfcC,
        correoC: cliente.correoC,
        nomClienteBase: cliente.nomClienteBase,
        facturasPendientes: Number(cliente.facturasPendientes),
        facturasVencidas: Number(cliente.facturasVencidas),
        montoPendiente: Number(cliente.montoPendiente),
      }),
    );
  }

  //FACTURAS PENDIENTES DE PAGO DE UN CLIENTE, CON SU FECHA DE VENCIMIENTO
  async facturasPendientesCliente(
    idCliente: number,
  ): Promise<tipoDataFacturaPendiente[]> {
    const facturas = await this.dataSource.query(
      `
      SELECT
          f.idFactura,
          DATE_FORMAT(COALESCE(f.fechaFacturaF, f.fechaAltaF), '%Y-%m-%d') AS fechaFactura,
          f.serieLocalF,
          f.folioLocalF,
          f.metodoPagoF,
          f.totalF,
          f.abonadoF,
          f.restaF,
          DATE_FORMAT(${FECHA_VENCIMIENTO_SQL}, '%Y-%m-%d') AS fechaVencimiento,
          DATEDIFF(${FECHA_VENCIMIENTO_SQL}, CURDATE()) AS diasParaVencer
      FROM facturas f
      INNER JOIN clientes c ON f.idClienteF = c.idCliente
      WHERE f.idClienteF = ? AND f.idTipoF = ? AND f.idEstatusF = ?
      ORDER BY COALESCE(f.fechaFacturaF, f.fechaAltaF) ASC, f.idFactura ASC
      `,
      [idCliente, TIPO_FACTURA, ESTATUS_PENDIENTE_PAGO],
    );

    return facturas.map(
      (factura): tipoDataFacturaPendiente => ({
        idFactura: Number(factura.idFactura),
        fechaFactura: factura.fechaFactura,
        serieLocalF: factura.serieLocalF,
        folioLocalF: factura.folioLocalF,
        metodoPagoF: factura.metodoPagoF,
        totalF: Number(factura.totalF),
        abonadoF: Number(factura.abonadoF),
        restaF: Number(factura.restaF),
        fechaVencimiento: factura.fechaVencimiento,
        diasParaVencer: Number(factura.diasParaVencer),
      }),
    );
  }

  //MANDA EL ESTADO DE CUENTA AL CORREO DEL CLIENTE Y A LOS CORREOS ADICIONALES
  async enviarEstadoCuenta(idCliente: number, correosAdicionales: string[]) {
    const [cliente]: { nomCliente: string; correoC: string | null }[] =
      await this.dataSource.query(
        'SELECT nomCliente, correoC FROM clientes WHERE idCliente = ?',
        [idCliente],
      );

    if (!cliente) {
      throw new HttpException('El cliente no existe', HttpStatus.NOT_FOUND);
    }

    const facturas = await this.facturasPendientesCliente(idCliente);

    if (facturas.length === 0) {
      throw new HttpException(
        'El cliente no tiene facturas pendientes de pago',
        HttpStatus.CONFLICT,
      );
    }

    //SIN DUPLICADOS Y SIN VACIOS (EL CORREO DEL CLIENTE PUEDE VENIR EN MAYUSCULAS)
    const destinatarios = [
      ...new Set(
        [cliente.correoC, ...correosAdicionales]
          .map((correo) => (correo ?? '').trim().toLowerCase())
          .filter(Boolean),
      ),
    ];

    if (destinatarios.length === 0) {
      throw new HttpException(
        'El cliente no tiene correo registrado, agrega al menos un correo',
        HttpStatus.BAD_REQUEST,
      );
    }

    const formatearFecha = (fecha: string) =>
      fecha.split('-').reverse().join('/');

    await this.sendMailCuentasVencidasService.sendMailCuentasVencidas(
      facturas.map((factura) => ({
        factura: [factura.serieLocalF, factura.folioLocalF]
          .filter(Boolean)
          .join(' '),
        fechaFactura: formatearFecha(factura.fechaFactura),
        nomCliente: cliente.nomCliente,
        observacion: factura.diasParaVencer < 0 ? 'VENCIDA' : 'POR VENCER',
        fechaLimite: formatearFecha(factura.fechaVencimiento),
        restaF: factura.restaF,
      })),
      destinatarios,
    );

    return { destinatarios };
  }

  //CANTIDAD DE FACTURAS Y MONTO FACTURADO (CON IVA) POR CLIENTE
  async clientesFacturas({
    fechaDesde,
    fechaHasta,
    estatus = 'todas',
  }: ReporteClientesDto) {
    const condiciones = ['f.idTipoF = ?', 'f.idEstatusF IN (?)'];
    const parametros: unknown[] = [TIPO_FACTURA, ESTATUS_POR_FILTRO[estatus]];

    if (fechaDesde) {
      condiciones.push('f.fechaFacturaF >= ?');
      parametros.push(`${fechaDesde} 00:00:00`);
    }

    if (fechaHasta) {
      condiciones.push('f.fechaFacturaF <= ?');
      parametros.push(`${fechaHasta} 23:59:59`);
    }

    const clientes = await this.dataSource.query(
      `
      SELECT
          c.idCliente,
          c.nomCliente,
          c.rfcC,
          COUNT(f.idFactura) AS cantidadFacturas,
          COALESCE(SUM(f.totalF), 0) AS montoFacturado
      FROM facturas f
      INNER JOIN clientes c ON f.idClienteF = c.idCliente
      WHERE ${condiciones.join(' AND ')}
      GROUP BY c.idCliente, c.nomCliente, c.rfcC
      ORDER BY montoFacturado DESC, c.nomCliente ASC
      `,
      parametros,
    );

    return clientes.map((cliente) => ({
      idCliente: Number(cliente.idCliente),
      nomCliente: cliente.nomCliente,
      rfcC: cliente.rfcC,
      cantidadFacturas: Number(cliente.cantidadFacturas),
      montoFacturado: Number(cliente.montoFacturado),
    }));
  }

  //FACTURADO POR MES DEL AÑO INDICADO (CON Y SIN IVA). EN EL AÑO ACTUAL SOLO HASTA EL MES EN CURSO
  async facturacionAnual(anio: number) {
    const hoy = new Date();
    const anioActual = hoy.getFullYear();

    if (anio > anioActual) {
      throw new HttpException(
        'No se puede consultar un año que aún no comienza',
        HttpStatus.BAD_REQUEST,
      );
    }

    const totalMeses = anio === anioActual ? hoy.getMonth() + 1 : 12;

    const [porMes, anios]: [
      { mes: number; cantidad: string; subtotal: string; total: string }[],
      { anio: number }[],
    ] = await Promise.all([
      this.dataSource.query(
        `
        SELECT
            MONTH(f.fechaFacturaF) AS mes,
            COUNT(f.idFactura) AS cantidad,
            COALESCE(SUM(f.subtotalF), 0) AS subtotal,
            COALESCE(SUM(f.totalF), 0) AS total
        FROM facturas f
        WHERE f.idTipoF = ? AND f.idEstatusF IN (?) AND f.fechaFacturaF >= ? AND f.fechaFacturaF < ?
        GROUP BY MONTH(f.fechaFacturaF)
        `,
        [
          TIPO_FACTURA,
          [ESTATUS_PENDIENTE_PAGO, ESTATUS_PAGADA],
          `${anio}-01-01 00:00:00`,
          `${anio + 1}-01-01 00:00:00`,
        ],
      ),
      this.dataSource.query(
        `
        SELECT DISTINCT YEAR(f.fechaFacturaF) AS anio
        FROM facturas f
        WHERE f.idTipoF = ? AND f.idEstatusF IN (?) AND f.fechaFacturaF IS NOT NULL
        ORDER BY anio DESC
        `,
        [TIPO_FACTURA, [ESTATUS_PENDIENTE_PAGO, ESTATUS_PAGADA]],
      ),
    ]);

    const meses = Array.from({ length: totalMeses }, (_, indice) => {
      const registro = porMes.find((fila) => Number(fila.mes) === indice + 1);
      return {
        mes: indice + 1,
        nombre: NOMBRES_MESES[indice],
        cantidad: Number(registro?.cantidad ?? 0),
        subtotal: Number(registro?.subtotal ?? 0),
        total: Number(registro?.total ?? 0),
      };
    });

    //SIEMPRE SE OFRECE EL AÑO ACTUAL AUNQUE TODAVIA NO TENGA FACTURAS
    const aniosDisponibles = [
      ...new Set([anioActual, ...anios.map((fila) => Number(fila.anio))]),
    ].sort((a, b) => b - a);

    return { anio, meses, anios: aniosDisponibles };
  }
}
