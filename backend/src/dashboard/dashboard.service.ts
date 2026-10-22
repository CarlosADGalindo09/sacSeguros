import { Injectable } from '@nestjs/common';
import { CreateDashboardDto } from './dto/create-dashboard.dto';
import { UpdateDashboardDto } from './dto/update-dashboard.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Seguros } from 'src/seguros/entities/seguros.entity';
import { Clientes } from 'src/clientes/entities/clientes.entity';
import { Comodities } from 'src/comodities/entities/comodity.entity';
import { Facturas } from 'src/facturas/entities/facturas.entity';

const meses = [{ text: 'Ene', num: 0 }, { text: 'Feb', num: 1 }, { text: 'Mar', num: 2 }, { text: 'Abr', num: 3 }, { text: 'May', num: 4 }, { text: 'Jun', num: 5 }, { text: 'Jul', num: 6 }, { text: 'Ago', num: 7 }, { text: 'Sep', num: 8 }, { text: 'Oct', num: 9 }, { text: 'Nov', num: 10 }, { text: 'Dic', num: 11 }];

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

export interface tipoDatoClienteMasFactura {
  nombre: string;
  monto: number;
  cantidad: number;
}

export interface tipoDataClienteNoAsegura {
  nombre: string;
  rfc: string;
  fecha: string;
};

export interface tipoDataFacturaVencida {
  folio: string;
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

@Injectable()
export class DashboardService {

  constructor(
    @InjectRepository(Seguros) private segurosRepository: Repository<Seguros>,
    @InjectRepository(Facturas) private facturasRepository: Repository<Facturas>,
    @InjectRepository(Clientes) private clientesRepository: Repository<Clientes>,
    @InjectRepository(Comodities) private comoditiesRepository: Repository<Comodities>,
  ) { }

  async getCategorias(fechaIni: string, fechaFin: string) {

    let respuesta: tipoDatoCategorias[] = [];

    const seco =
      await this.segurosRepository.query(
        `
        SELECT
          COALESCE(SUM(s.sumaAseguradaContenedorUnoSeg), 0) AS monto,
          COUNT(s.idSeguro) AS cantidad
        FROM seguros s
          WHERE s.fechaAltaSeg BETWEEN ? AND ?
          AND s.idEstatusSeg >= 2
          AND s.idTipoSolicitudSeg = 18018
          AND S.idTipoContenedorUnoSeg = 1
        GROUP BY s.idTipoContenedorUnoSeg
        `,
        [fechaIni, fechaFin],
      );

    const secoNeto =
      await this.segurosRepository.query(
        `
        SELECT
          (COALESCE(SUM(s.totalClienteSeg), 0) - COALESCE(SUM(s.totalProveedorSeg), 0)) AS neto
        FROM seguros s
          WHERE s.fechaAltaSeg BETWEEN ? AND ?
          AND s.idEstatusSeg = 5
          AND s.idTipoSolicitudSeg = 18018
          AND S.idTipoContenedorUnoSeg = 1
        GROUP BY s.idTipoContenedorUnoSeg
        `,
        [fechaIni, fechaFin],
      );

    respuesta.push({
      titulo: 'Seco',
      monto: seco[0]?.monto ?? 0,
      neto: secoNeto[0]?.neto ?? 0,
      cantidad: seco[0]?.cantidad ?? 0,
    });

    const refrigerado =
      await this.segurosRepository.query(
        `
        SELECT
          COALESCE(SUM(s.sumaAseguradaContenedorUnoSeg), 0) AS monto,
          COUNT(s.idSeguro) AS cantidad
        FROM seguros s
          WHERE s.fechaAltaSeg BETWEEN ? AND ?
          AND s.idEstatusSeg >= 2
          AND s.idTipoSolicitudSeg = 18018
          AND S.idTipoContenedorUnoSeg = 4
        GROUP BY s.idTipoContenedorUnoSeg
        `,
        [fechaIni, fechaFin],
      );

    const refrigeradoNeto =
      await this.segurosRepository.query(
        `
        SELECT
          (COALESCE(SUM(s.totalClienteSeg), 0) - COALESCE(SUM(s.totalProveedorSeg), 0)) AS neto
        FROM seguros s
          WHERE s.fechaAltaSeg BETWEEN ? AND ?
          AND s.idEstatusSeg = 5
          AND s.idTipoSolicitudSeg = 18018
          AND S.idTipoContenedorUnoSeg = 4
        GROUP BY s.idTipoContenedorUnoSeg
        `,
        [fechaIni, fechaFin],
      );

    respuesta.push({
      titulo: 'Refrigerado',
      monto: refrigerado[0]?.monto ?? 0,
      neto: refrigeradoNeto[0]?.neto ?? 0,
      cantidad: refrigerado[0]?.cantidad ?? 0,
    });

    const isotanque =
      await this.segurosRepository.query(
        `
        SELECT
          COALESCE(SUM(s.sumaAseguradaContenedorUnoSeg), 0) AS monto,
          COUNT(s.idSeguro) AS cantidad
        FROM seguros s
          WHERE s.fechaAltaSeg BETWEEN ? AND ?
          AND s.idEstatusSeg >= 2
          AND s.idTipoSolicitudSeg = 18018
          AND S.idTipoContenedorUnoSeg = 5
        GROUP BY s.idTipoContenedorUnoSeg
        `,
        [fechaIni, fechaFin],
      );

    const isotanqueNeto =
      await this.segurosRepository.query(
        `
        SELECT
          (COALESCE(SUM(s.totalClienteSeg), 0) - COALESCE(SUM(s.totalProveedorSeg), 0)) AS neto
        FROM seguros s
          WHERE s.fechaAltaSeg BETWEEN ? AND ?
          AND s.idEstatusSeg = 5
          AND s.idTipoSolicitudSeg = 18018
          AND S.idTipoContenedorUnoSeg = 4
        GROUP BY s.idTipoContenedorUnoSeg
        `,
        [fechaIni, fechaFin],
      );

    respuesta.push({
      titulo: 'Isotanque',
      monto: isotanque[0]?.monto ?? 0,
      neto: isotanqueNeto[0]?.neto ?? 0,
      cantidad: isotanque[0]?.cantidad ?? 0,
    });

    const carga =
      await this.segurosRepository.query(
        `
        SELECT
          COALESCE(SUM(s.costoMercanciaMxnSeg), 0) AS monto,
          (COALESCE(SUM(s.totalClienteSeg), 0) - COALESCE(SUM(s.totalProveedorSeg), 0)) AS neto,
          COUNT(s.idSeguro) AS cantidad
        FROM seguros s
          WHERE s.fechaAltaSeg BETWEEN ? AND ?
          AND s.idEstatusSeg >= 2
          AND s.idTipoSolicitudSeg = 17980
        GROUP BY s.idTipoSolicitudSeg
        `,
        [fechaIni, fechaFin],
      );

    const cargaNeto =
      await this.segurosRepository.query(
        `
        SELECT
          (COALESCE(SUM(s.totalClienteSeg), 0) - COALESCE(SUM(s.totalProveedorSeg), 0)) AS neto
        FROM seguros s
          WHERE s.fechaAltaSeg BETWEEN ? AND ?
          AND s.idEstatusSeg = 5
          AND s.idTipoSolicitudSeg = 17980
        GROUP BY s.idTipoSolicitudSeg
        `,
        [fechaIni, fechaFin],
      );

    respuesta.push({
      titulo: 'Carga',
      monto: carga[0]?.monto ?? 0,
      neto: cargaNeto[0]?.neto ?? 0,
      cantidad: carga[0]?.cantidad ?? 0,
    });

    const deducible =
      await this.segurosRepository.query(
        `
        SELECT
          COALESCE(SUM(s.costoMercanciaMxnSeg), 0) AS monto,
          (COALESCE(SUM(s.totalClienteSeg), 0) - COALESCE(SUM(s.totalProveedorSeg), 0)) AS neto,
          COUNT(s.idSeguro) AS cantidad
        FROM seguros s
          WHERE s.fechaAltaSeg BETWEEN ? AND ?
          AND s.idEstatusSeg >= 2
          AND s.idTipoSolicitudSeg = 18013
        GROUP BY s.idTipoSolicitudSeg
        `,
        [fechaIni, fechaFin],
      );

    const deducibleNeto =
      await this.segurosRepository.query(
        `
        SELECT
          (COALESCE(SUM(s.totalClienteSeg), 0) - COALESCE(SUM(s.totalProveedorSeg), 0)) AS neto
        FROM seguros s
          WHERE s.fechaAltaSeg BETWEEN ? AND ?
          AND s.idEstatusSeg = 5
          AND s.idTipoSolicitudSeg = 18013
        GROUP BY s.idTipoSolicitudSeg
        `,
        [fechaIni, fechaFin],
      );

    respuesta.push({
      titulo: 'Deducible',
      monto: deducible[0]?.monto ?? 0,
      neto: deducibleNeto[0]?.neto ?? 0,
      cantidad: deducible[0]?.cantidad ?? 0,
    });
    return respuesta;
  }

  async datosMensualesPagosReales() {

    //OBTENEMOS EL AÑO
    const anioActual = Number(this.getFechaHoy().split('-')[0]);
    const anioAnterior = anioActual - 1;
    let arrayResultadoMeses: tipoDatoMensual[] = [];

    for (const mes of meses) {
      //OBTENEMOS EL ULTIMO DIA DEL MES DEPENDIENDO EL AÑO TAMBIEN
      const diaMaximoMesAnterior = this.getUltimoDiaMes(anioAnterior, mes.num);
      const diaMaximoMesActual = this.getUltimoDiaMes(anioActual, mes.num);

      let mesVar = String(mes.num + 1);

      if (mes.num + 1 < 10) {
        mesVar = '0' + mesVar;
      }

      const fechaIniAnterior = String(anioAnterior + '-' + mesVar + '-01 00:00:00');
      const fechaFinAnterior = String(anioAnterior + '-' + mesVar + '-' + diaMaximoMesAnterior + ' 23:59:59');
      const fechaIniActual = String(anioActual + '-' + mesVar + '-01 00:00:00');
      const fechaFinActual = String(anioActual + '-' + mesVar + '-' + diaMaximoMesActual + ' 23:59:59');

      //OBTENEMOS EL MES DEL AÑO ANTERIOR
      const resultAnterior = await this.facturasRepository.query(`SELECT SUM(pagoFP) AS anterior FROM facturas_pagos WHERE fechaAltaFP BETWEEN '${fechaIniAnterior}' AND '${fechaFinAnterior}'`);

      //OBTENEMOS EL MES DEL AÑO ACTUAL
      const resultActual = await this.facturasRepository.query(`SELECT SUM(pagoFP) AS actual FROM facturas_pagos WHERE fechaAltaFP BETWEEN '${fechaIniActual}' AND '${fechaFinActual}'`);

      const anteriorValue = Number(resultAnterior?.[0]?.anterior) ?? 0;
      const actualValue = Number(resultActual?.[0]?.actual) ?? 0;

      arrayResultadoMeses.push({
        mes: mes.text,
        anterior: anteriorValue,
        actual: actualValue,
      });

    }

    return arrayResultadoMeses;
  }

  async datosMensualesFacturado() {

    //OBTENEMOS EL AÑO
    const anioActual = Number(this.getFechaHoy().split('-')[0]);
    const anioAnterior = anioActual - 1;
    let arrayResultadoMeses: tipoDatoMensual[] = [];

    for (const mes of meses) {
      //OBTENEMOS EL ULTIMO DIA DEL MES DEPENDIENDO EL AÑO TAMBIEN
      const diaMaximoMesAnterior = this.getUltimoDiaMes(anioAnterior, mes.num);
      const diaMaximoMesActual = this.getUltimoDiaMes(anioActual, mes.num);

      let mesVar = String(mes.num + 1);

      if (mes.num + 1 < 10) {
        mesVar = '0' + mesVar;
      }

      const fechaIniAnterior = String(anioAnterior + '-' + mesVar + '-01 00:00:00');
      const fechaFinAnterior = String(anioAnterior + '-' + mesVar + '-' + diaMaximoMesAnterior + ' 23:59:59');
      const fechaIniActual = String(anioActual + '-' + mesVar + '-01 00:00:00');
      const fechaFinActual = String(anioActual + '-' + mesVar + '-' + diaMaximoMesActual + ' 23:59:59');

      //OBTENEMOS EL MES DEL AÑO ANTERIOR
      const resultAnterior = await this.facturasRepository.query(`SELECT SUM(totalF) AS anterior FROM facturas WHERE fechaFacturaF BETWEEN '${fechaIniAnterior}' AND '${fechaFinAnterior}' AND idEstatusF>1`);

      //OBTENEMOS EL MES DEL AÑO ACTUAL
      const resultActual = await this.facturasRepository.query(`SELECT SUM(totalF) AS actual FROM facturas WHERE fechaFacturaF BETWEEN '${fechaIniActual}' AND '${fechaFinActual}' AND idEstatusF>1`);

      const anteriorValue = Number(resultAnterior?.[0]?.anterior) ?? 0;
      const actualValue = Number(resultActual?.[0]?.actual) ?? 0;

      arrayResultadoMeses.push({
        mes: mes.text,
        anterior: anteriorValue,
        actual: actualValue,
      });

    }

    return arrayResultadoMeses;
  }

  async clienteMayor(fechaIni: string, fechaFin: string) {

    //OBTENEMOS EL MES DEL AÑO ANTERIOR
    const clienteMayor = await this.facturasRepository.query(`SELECT nomCliente as nombre, SUM(totalF) AS monto, COUNT(idClienteF) AS cantidad FROM facturas LEFT JOIN clientes ON facturas.idClienteF=clientes.idCliente WHERE (fechaFacturaF BETWEEN '${fechaIni}' AND '${fechaFin}') AND idEstatusF>1 GROUP BY idClienteF ORDER BY monto DESC LIMIT 10`);

    return clienteMayor;
  }

  //RESPALDO PARA REPORTE
  /* async clienteMayor(fechaIni:string,fechaFin:string) {
    
    let arrayClientesMayor:tipoDatoRegistro[]=[];

    const clientesFound:Clientes[] = await this.clientesRepository.query(`SELECT idCliente,nomCliente FROM clientes WHERE idEstatusC!=0`);

    for (const cliente of clientesFound){

      //OBTENEMOS EL MES DEL AÑO ANTERIOR
      const clienteMayor = await this.segurosRepository.query(`SELECT SUM(totalClienteSeg) AS monto, COUNT(idClienteSeg) AS cantidad FROM seguros LEFT JOIN clientes ON seguros.idClienteSeg=clientes.idCliente WHERE (fechaAltaSeg BETWEEN '${fechaIni}' AND '${fechaFin}') AND idEstatusSeg>=2 AND idClienteSeg=${cliente.idCliente} GROUP BY idClienteSeg `);

      const nombre = cliente.nomCliente;
      const monto = Number(clienteMayor?.[0]?.monto) ?? 0;
      const cantidad = Number(clienteMayor?.[0]?.cantidad) ?? 0;

      arrayClientesMayor.push({
        nombre: nombre,
        monto: monto,
        cantidad: cantidad,
      });

    }

    return arrayClientesMayor;
  } */

  async clienteNoAsegura() {

    const top10MenorMonto: tipoDataClienteNoAsegura[] =
      await this.clientesRepository.query(
        `
        SELECT
            c.idCliente,
            c.nomCliente AS nombre,
            c.rfcC AS rfc,
            COALESCE(
                DATE_FORMAT(MAX(s_hist.fechaCertificadoSeg), '%d/%m/%Y'),
                'Nunca'
            ) AS fecha
        FROM clientes c
        LEFT JOIN seguros s
            ON s.idClienteSeg = c.idCliente
            AND s.fechaAltaSeg >= DATE_SUB(NOW(), INTERVAL 14 DAY)
            AND s.idEstatusSeg >= 2
        LEFT JOIN seguros s_hist
            ON s_hist.idClienteSeg = c.idCliente
            AND s_hist.idEstatusSeg >= 2
        WHERE c.idEstatusC != 0
        GROUP BY c.idCliente, c.nomCliente
        HAVING COUNT(s.idClienteSeg) = 0
        ORDER BY c.nomCliente ASC
        `
      );

    return top10MenorMonto.map((cliente) => ({
      nombre: cliente.nombre,
      rfc: cliente.rfc,
      fecha: cliente.fecha,
    }));
  }

  async mercanciaMayor(fechaIni: string, fechaFin: string) {

    //OBTENEMOS EL MES DEL AÑO ANTERIOR
    const mercanciaMayor = await this.segurosRepository.query(`SELECT nomComodity AS nombre, SUM(costoMercanciaMxnSeg) AS monto, COUNT(idComodity) AS cantidad FROM seguros LEFT JOIN comodities ON seguros.idComoditySeg=comodities.idComodity WHERE (fechaAltaSeg BETWEEN '${fechaIni}' AND '${fechaFin}') AND idEstatusSeg>=2 AND idTipoSolicitudSeg<>18018 GROUP BY idComoditySeg ORDER BY monto DESC LIMIT 10`);

    return mercanciaMayor;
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

    const top10MenorMonto: tipoDataFacturaVencida[] =
      await this.facturasRepository.query(
        `
        SELECT
            CONCAT(f.serieLocalF, ' - ', f.folioLocalF) AS folio,
            c.diasVencimientoC,
            DATE_ADD(
                f.fechaFacturaF,
                INTERVAL c.diasVencimientoC DAY
            ) AS fechaVencimiento,
            DATE_FORMAT(
                DATE_ADD(f.fechaFacturaF, INTERVAL c.diasVencimientoC DAY),
                '%d/%m/%Y'
            ) AS fecha,
            f.totalF AS monto
        FROM facturas f
        LEFT JOIN clientes c
            ON c.idCliente = f.idClienteF
        WHERE NOW() > DATE_ADD(
            f.fechaFacturaF,
            INTERVAL c.diasVencimientoC DAY
          )
          AND idTipoF=1 AND idEstatusF=2
        ORDER BY fechaVencimiento ASC
        `
      );

    return top10MenorMonto.map((factura) => ({
      folio: factura.folio,
      fecha: factura.fecha,
      monto: Number(factura.monto),
    }));
  }

  async solicitudesPendientes() {

    const top10MenorMonto: tipoDataSolicitudesPendientes[] =
      await this.segurosRepository.query(
        `
        SELECT
            b.nomBeneficiario as nombre,
            DATE_FORMAT(s.fechaAltaSeg, '%d/%m/%Y') AS fecha,
            s.idTipoSolicitudSeg AS tipo
        FROM seguros s
        LEFT JOIN beneficiarios b
            ON b.idBeneficiario = s.idBeneficiarioSeg
        WHERE idEstatusSeg<2
        ORDER BY s.fechaAltaSeg ASC
        `
      );

    return top10MenorMonto.map((factura) => ({
      nombre: factura.nombre,
      fecha: factura.fecha,
      tipo: Number(factura.tipo),
    }));
  }

  getUltimoDiaMes(year: number, month: number): string {
    // month va de 0 a 11
    const date = new Date(year, month + 1, 0);
    return date.getDate().toString().padStart(2, '0');
  }

  getFechaHoy() {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Mexico_City',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).format(new Date());
  }

}
