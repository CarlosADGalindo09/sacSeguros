import { ErrorParaUsuario } from '../../utils/error-para-usuario';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as ExcelJS from 'exceljs';
import * as path from 'path';
import { Repository } from 'typeorm';

@Injectable()
export class ExcelSolicitudClienteService {
  constructor() {}

  async generateClientExcel(seguro: any): Promise<Buffer> {
    const templatePath = path.join(
      process.cwd(),
      'public/files',
      seguro.idTipoSolicitudSeg == 18018
        ? 'solicitud_contenedor_cliente.xlsx'
        : 'solicitud_carga_cliente.xlsx',
    );

    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.readFile(templatePath);

    const sheet = workbook.getWorksheet('hoja'); // o usa el nombre: workbook.getWorksheet('Hoja1')

    if (!sheet) {
      throw new ErrorParaUsuario(
        'No se encontró ninguna hoja en el archivo Excel',
      );
    }

    //VERIFICAMOS QUE TIPO DE SOLICITUD ES PARA AGREGAR LOS DATOS CORRECTO
    //CONTENEDOR
    if (seguro.idTipoSolicitudSeg == 18018) {
      let nomTipoContenedor;
      if (seguro.idTipoContenedorUnoSeg == 1) {
        nomTipoContenedor = 'SECO';
      } else if (seguro.idTipoContenedorUnoSeg == 4) {
        nomTipoContenedor = 'REFRIGERADO';
      } else {
        nomTipoContenedor = 'ISOTANQUE';
      }

      //BENEFICIARIOS
      sheet.getCell('B7').value = seguro.nomBeneficiario;
      sheet.getCell('B9').value = seguro.calleB;
      sheet.getCell('B10').value = seguro.numExteriorB;
      sheet.getCell('E10').value = seguro.numInteriorB;
      sheet.getCell('I7').value = seguro.rfcB;
      sheet.getCell('I8').value = seguro.coloniaB;
      sheet.getCell('I9').value = seguro.codigoPostalB;
      sheet.getCell('B11').value = seguro.municipioB;
      sheet.getCell('H11').value = seguro.estadoB;
      //CLIENTE
      sheet.getCell('B13').value = seguro.nomCliente;
      sheet.getCell('B14').value =
        seguro.calleDC +
        ', ' +
        seguro.numExteriorDC +
        ', ' +
        seguro.numInteriorDC;
      sheet.getCell('B15').value = seguro.coloniaDC;
      sheet.getCell('B16').value = seguro.municipioDC;
      sheet.getCell('B17').value = seguro.codigoPostalDC;
      sheet.getCell('B18').value = seguro.estadoDC;
      sheet.getCell('B19').value = seguro.rfcC;
      sheet.getCell('B20').value = seguro.nomFormaPago;
      sheet.getCell('B21').value = seguro.correoC;
      //CONTENEDOR
      sheet.getCell('A25').value = seguro.numContenedorUnoSeg;
      sheet.getCell('B25').value = nomTipoContenedor;
      sheet.getCell('C25').value = seguro.nomTamanoContenedorUno;
      sheet.getCell('D25').value = seguro.numGuiaSeg;
      sheet.getCell('E25').value = seguro.nomEstadoOrigenCobertura;
      sheet.getCell('F25').value = seguro.municipioOrigenCoberturaSeg;
      sheet.getCell('G25').value = seguro.nomEstadoDestinoCobertura;
      sheet.getCell('H25').value = seguro.municipioDestinoCoberturaSeg;
      sheet.getCell('I25').value = seguro.nomUbicacionBien;
      sheet.getCell('J25').value = seguro.fechaCoberturaSeg;
      sheet.getCell('K25').value = seguro.horaCoberturaSeg;
      sheet.getCell('L25').value = seguro.fechaLlegadaSeg;
      sheet.getCell('M25').value = seguro.referenciaSeg;
      sheet.getCell('N25').value = seguro.rutaViajeSeg;
      sheet.getCell('O25').value = Boolean(seguro.isRedondoSeg) ? 'SÍ' : 'NO'; //REDONDO SI O NO
      sheet.getCell('P25').value = Boolean(seguro.isRedondoSeg)
        ? seguro.nomEstadoDestinoRedondo +
          ', ' +
          seguro.municipioDestinoRedondoSeg
        : ''; //DOMICILIO DE ENTREGA CONTENEDOR VACIO
      sheet.getCell('Q25').value = seguro.observacionSeg;

      //CARGA
    } else {
      let cargaViajaVar;
      if (seguro.idTipoContenedorUnoSeg == 1) {
        cargaViajaVar = 'SECO';
      } else if (seguro.idTipoContenedorUnoSeg == 4) {
        cargaViajaVar = 'REFRIGERADO';
      } else {
        cargaViajaVar = 'ISOTANQUE';
      }

      //BENEFICIARIO
      sheet.getCell('F25').value = seguro.nomBeneficiario;
      sheet.getCell('F26').value = seguro.rfcB;
      sheet.getCell('F27').value =
        seguro.calleB + ' ' + seguro.numExteriorB + ' ' + seguro.numInteriorB;
      sheet.getCell('F28').value = seguro.coloniaB;
      sheet.getCell('F29').value = seguro.codigoPostalB;
      sheet.getCell('F30').value = seguro.municipioB;
      sheet.getCell('F31').value = seguro.estadoB;
      sheet.getCell('F32').value = seguro.nomBeneficiarioDosSeg;

      //CONTENEDOR
      sheet.getCell('F37').value = seguro.numGuiaSeg;
      sheet.getCell('F38').value = cargaViajaVar;
      sheet.getCell('L38').value = Boolean(seguro.aseguraContenedorSeg)
        ? 'SI'
        : 'NO';
      sheet.getCell('F39').value =
        seguro.numContenedorUnoSeg || seguro.numCajaSeg;
      sheet.getCell('K39').value = seguro.nomTamanoContenedorUno;
      sheet.getCell('F40').value = seguro.numContenedorDosSeg;
      sheet.getCell('K40').value = seguro.nomTamanoContenedorDos;
      sheet.getCell('F41').value = seguro.fechaCoberturaSeg;
      sheet.getCell('L41').value = seguro.fechaLlegadaSeg;
      sheet.getCell('F42').value = seguro.horaCoberturaSeg;

      //TRANSPORTE
      sheet.getCell('F48').value = seguro.nomTransportista;
      sheet.getCell('F49').value = seguro.nomLineaTransporte;
      sheet.getCell('F51').value = seguro.nomVehiculo;
      sheet.getCell('F52').value = seguro.placaSeg;
      sheet.getCell('F53').value = seguro.marcaSeg;
      sheet.getCell('F54').value = seguro.modeloSeg;
      sheet.getCell('F55').value = seguro.colorSeg;
      sheet.getCell('F56').value = seguro.serieSeg;
      sheet.getCell('F57').value = seguro.motorSeg;
      sheet.getCell('F58').value = seguro.nomChoferSeg;

      //LOGISTICA
      sheet.getCell('F63').value = seguro.nomTransporte;
      sheet.getCell('F64').value = seguro.nomBuque;
      sheet.getCell('F65').value = seguro.numViajeBuqueSeg;
      sheet.getCell('F66').value = seguro.nomEmbarque;
      sheet.getCell('F67').value = Boolean(seguro.isMalEstadoMercanciaSeg)
        ? 'SI'
        : 'NO';
      sheet.getCell('F68').value = seguro.nomTraslado;
      sheet.getCell('F69').value = seguro.nomPaisOrigen;
      sheet.getCell('F70').value = seguro.nomPaisOrigenCobertura;
      sheet.getCell('F71').value = seguro.nomUbicacionBien;
      sheet.getCell('F72').value = seguro.nomPuertoCargaSeg;
      sheet.getCell('L72').value = seguro.nomPuertoDescargaSeg;
      sheet.getCell('F73').value =
        seguro.nomPaisDestinoCobertura +
        ' / ' +
        seguro.nomEstadoDestinoCobertura +
        ' / ' +
        seguro.municipioDestinoCoberturaSeg;
      sheet.getCell('F74').value = seguro.rutaViajeSeg;
      sheet.getCell('F75').value = seguro.nomComodity;
      sheet.getCell('F76').value = Boolean(seguro.isCargaSobredimensionadaSeg)
        ? 'SI'
        : 'NO';
      sheet.getCell('F77').value = seguro.nomEmpaque;
      sheet.getCell('F78').value = seguro.costoMercanciaMxnSeg;
      sheet.getCell('F79').value = 'MXN';
      sheet.getCell('F80').value = seguro.observacionSeg;

      //CLIENTE
      sheet.getCell('F85').value = seguro.nomCliente;
      sheet.getCell('F86').value = seguro.nomRegimenFiscal;
      sheet.getCell('F87').value = seguro.rfcC;
      sheet.getCell('F88').value =
        seguro.calleDC +
        ' ' +
        seguro.numExteriorDC +
        ' ' +
        seguro.numInteriorDC;
      sheet.getCell('F89').value = seguro.coloniaDC;
      sheet.getCell('F90').value = seguro.codigoPostalDC;
      sheet.getCell('F91').value = seguro.municipioDC; //CUIDAD
      sheet.getCell('F92').value = seguro.estadoDC;
      sheet.getCell('F93').value = ''; //METODO PAGO PPD PUE
      sheet.getCell('F94').value = seguro.nomFormaPago;
      sheet.getCell('F95').value = ''; //CFDI
      sheet.getCell('F96').value = seguro.correoC;
      sheet.getCell('F97').value = ''; //CONTEACTO Y TELEFONO
    }

    return Buffer.from(await workbook.xlsx.writeBuffer());
  }
}
