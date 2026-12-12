import { ErrorParaUsuario } from '../utils/error-para-usuario';
import { consultarPaginado, ConsultaFacturasDto } from 'src/api/paginacion';
import { HttpException, HttpStatus, Injectable, Logger } from '@nestjs/common';
import { CreateFacturasDto } from './dto/create-facturas.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, In, MoreThan, Repository } from 'typeorm';
import { XMLParser } from 'fast-xml-parser';
import JSZip = require('jszip');
import { Facturas } from './entities/facturas.entity';
import { FacturaConceptos } from './entities/factura-conceptos.entity';
import { Seguros } from 'src/seguros/entities/seguros.entity';
import { InicioFacturasSegurosDto } from './dto/inicio-factura-seguros.dto';
import { Clientes } from 'src/clientes/entities/clientes.entity';
import { FormaPago } from 'src/forma-pago/entities/forma-pago.entity';
import { ClaveProductoSat } from 'src/clave-producto-sat/entities/clave-producto-sat.entity';
import { UsoCfdi } from 'src/uso-cfdi/entities/uso-cfdi.entity';
import { Empresa } from 'src/empresa/entities/empresa.entity';
import { BitacoraService } from 'src/bitacora/bitacora.service';
import { CancelFacturaDto } from './dto/cancel-factura.dto';
import { MotivoCancelacion } from 'src/motivo-cancelacion/entities/motivo-cancelacion.entity';
import { Usuarios } from 'src/usuarios/entities/usuarios.entity';
import { FacturaAbonoDto } from './dto/factura-abono.dto';
import { FacturasPagosService } from 'src/facturas-pagos/facturas-pagos.service';
import { FacturasPagos } from 'src/facturas-pagos/entities/facturas-pagos.entity';
import { SegurosService } from 'src/seguros/seguros.service';
import { SicofiService } from './sicofi.service';
import { SolicitudLibreDto } from './dto/solicitud-libre.dto';
import {
  BLOQUEO_SIN_ESPERA,
  ejecutarConBloqueo,
} from 'src/utils/transaccion-con-bloqueo';
import {
  AbonoFactura,
  ConceptoCalculado,
  LineaConcepto,
  armarPago,
  calcularConceptos,
  conceptoSicofi,
  desgloseDeConceptos,
  desgloseSeguros,
  redondear,
} from './utils/cfdi-impuestos';

//COLUMNAS DE LOS LISTADOS Y DEL DETALLE DE FACTURAS
const COLUMNAS_LISTADO =
  'idFactura,idTipoF,idClienteF,numOperacionSafelinkSeg,numSeguridadSafelinkSeg,nomClienteBase,nomCliente,rfcC,correoC,diasVencimientoC,serieLocalF,folioLocalF,fechaFacturaF,metodoPagoF,subtotalF,ivaF,retIvaF,retIsrF,totalF,abonadoF,restaF,uuidF,fechaAltaF,idEstatusF,origenF,mensajePdfF,isFijoF';

export interface FacturaCFDI {
  serie: string;
  folio: string;
  fecha: string;
  subtotal: number;
  total: number;
  moneda: string;
  formaPago: string;
  metodoPago: string;
  lugarExpedicion: string;

  emisor: {
    rfc: string;
    nombre: string;
    regimenFiscal: string;
  };

  receptor: {
    rfc: string;
    nombre: string;
    regimenFiscal: string;
    usoCFDI: string;
    domicilioFiscal: string;
  };

  conceptos: Array<{
    claveProdServ: string;
    cantidad: number;
    claveUnidad: string;
    unidad: string;
    descripcion: string;
    valorUnitario: number;
    importe: number;
    objetoImp: string;
  }>;

  uuid: string;
  fechaTimbrado: string;
  certificadoSAT: string;
  certificadoEmisor: string;

  selloCFDI: string;
  selloSAT: string;
  cadenaOriginal: string;

  qrData: string;
}

export const parseCFDI = (xml: string): FacturaCFDI => {
  const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: '@_',
    parseAttributeValue: true,
    trimValues: true,
  });

  const doc = parser.parse(xml);

  const comprobante = doc['cfdi:Comprobante'] || doc['Comprobante'];

  if (!comprobante) {
    throw new ErrorParaUsuario('No se encontró el nodo Comprobante.');
  }

  const emisor = comprobante['cfdi:Emisor'] || comprobante['Emisor'];

  const receptor = comprobante['cfdi:Receptor'] || comprobante['Receptor'];

  const complemento =
    comprobante['cfdi:Complemento'] || comprobante['Complemento'];

  const timbre =
    complemento?.['tfd:TimbreFiscalDigital'] ||
    complemento?.['TimbreFiscalDigital'];

  let conceptos =
    comprobante['cfdi:Conceptos']?.['cfdi:Concepto'] ??
    comprobante['Conceptos']?.['Concepto'] ??
    [];

  if (!Array.isArray(conceptos)) {
    conceptos = [conceptos];
  }

  const conceptosMap = conceptos.map((concepto: any) => ({
    claveProdServ: concepto['@_ClaveProdServ'] ?? '',
    cantidad: Number(concepto['@_Cantidad'] ?? 0),
    claveUnidad: concepto['@_ClaveUnidad'] ?? '',
    unidad: concepto['@_Unidad'] ?? '',
    descripcion: concepto['@_Descripcion'] ?? '',
    valorUnitario: Number(concepto['@_ValorUnitario'] ?? 0),
    importe: Number(concepto['@_Importe'] ?? 0),
    objetoImp: concepto['@_ObjetoImp'] ?? '',
  }));

  const uuid = timbre?.['@_UUID'] ?? '';

  const selloCFDI = timbre?.['@_SelloCFD'] ?? '';

  const selloSAT = timbre?.['@_SelloSAT'] ?? '';

  const fechaTimbrado = timbre?.['@_FechaTimbrado'] ?? '';

  const certificadoSAT = timbre?.['@_NoCertificadoSAT'] ?? '';

  const certificadoEmisor = comprobante['@_NoCertificado'] ?? '';

  const total = Number(comprobante['@_Total'] ?? 0);

  const rfcEmisor = emisor?.['@_Rfc'] ?? '';

  const rfcReceptor = receptor?.['@_Rfc'] ?? '';

  const ultimos8 = selloCFDI.slice(-8);

  const cadenaOriginal = `||1.1|${uuid}|${fechaTimbrado}|${selloCFDI}|${certificadoSAT}||`;

  const qrData =
    `https://verificacfdi.facturaelectronica.sat.gob.mx/default.aspx?id=${uuid}` +
    `&re=${rfcEmisor}` +
    `&rr=${rfcReceptor}` +
    `&tt=${total.toFixed(6)}` +
    `&fe=${ultimos8}`;

  return {
    serie: comprobante['@_Serie'] ?? '',
    folio: comprobante['@_Folio'] ?? '',
    fecha: comprobante['@_Fecha'] ?? '',
    subtotal: Number(comprobante['@_SubTotal'] ?? 0),
    total,
    moneda: comprobante['@_Moneda'] ?? '',
    formaPago: comprobante['@_FormaPago'] ?? '',
    metodoPago: comprobante['@_MetodoPago'] ?? '',
    lugarExpedicion: comprobante['@_LugarExpedicion'] ?? '',

    emisor: {
      rfc: rfcEmisor,
      nombre: emisor?.['@_Nombre'] ?? '',
      regimenFiscal: emisor?.['@_RegimenFiscal'] ?? '',
    },

    receptor: {
      rfc: rfcReceptor,
      nombre: receptor?.['@_Nombre'] ?? '',
      regimenFiscal: receptor?.['@_RegimenFiscalReceptor'] ?? '',
      usoCFDI: receptor?.['@_UsoCFDI'] ?? '',
      domicilioFiscal: receptor?.['@_DomicilioFiscalReceptor'] ?? '',
    },

    conceptos: conceptosMap,

    uuid,
    fechaTimbrado,
    certificadoSAT,
    certificadoEmisor,

    selloCFDI,
    selloSAT,
    cadenaOriginal,

    qrData,
  };
};

export const ORIGEN_SEGUROS = 'SEGUROS';
export const ORIGEN_LIBRE = 'LIBRE';

const ESTATUS_SOLICITUD = 1;
const ESTATUS_PENDIENTE_PAGO = 2;
const ESTATUS_PAGADA = 3;
const TIPO_FACTURA = 1;
const TIPO_COMPLEMENTO = 2;
const ESTATUS_CANCELADA = 0;
const ESTATUS_SEGURO_CALCULADO = 3;
const ESTATUS_SEGURO_FACTURADO = 4;
const ESTATUS_SEGURO_PAGADO = 5;
const BLOQUEO = BLOQUEO_SIN_ESPERA;
//TOLERANCIA PARA COMPARAR MONTOS CON 2 DECIMALES
const MEDIO_CENTAVO = 0.005;
//TASA DE IVA DE LOS CONCEPTOS DE SEGUROS (LA MISMA QUE SE MANDA EN EL NODO DEL CONCEPTO)
const TASA_IVA_SEGUROS = 0.16;
//CONCEPTO ADICIONAL EN LA FACTURA DE LOS SEGUROS DE CARGA CON MONITOREO SATELITAL
const CONCEPTO_MONITOREO_SATELITAL = {
  claveProdServ: '80101510',
  claveUnidad: 'E48',
  unidad: 'UNIDAD DE SERVICIO',
  descripcion: '(SEG-50) SERVICIO DE ASESORAMIENTO PARA LA GESTION DE RIESGO',
};

@Injectable()
export class FacturasService {
  private readonly logger = new Logger(FacturasService.name);

  constructor(
    @InjectRepository(Facturas) private facturaRepository: Repository<Facturas>,
    @InjectRepository(FacturaConceptos)
    private conceptosRepository: Repository<FacturaConceptos>,
    @InjectRepository(Empresa) private empresaRepository: Repository<Empresa>,
    @InjectRepository(Seguros) private seguroRepository: Repository<Seguros>,
    @InjectRepository(Clientes) private clienteRepository: Repository<Clientes>,
    @InjectRepository(FormaPago)
    private formaPagoRepository: Repository<FormaPago>,
    @InjectRepository(ClaveProductoSat)
    private claveProductoSatRepository: Repository<ClaveProductoSat>,
    @InjectRepository(UsoCfdi) private usoCfdiRepository: Repository<UsoCfdi>,
    @InjectRepository(MotivoCancelacion)
    private motivoCancelacionRepository: Repository<MotivoCancelacion>,
    @InjectRepository(Usuarios) private usuarioRepository: Repository<Usuarios>,
    readonly seguroService: SegurosService,
    readonly facturasPagosService: FacturasPagosService,
    private readonly sicofiService: SicofiService,
    readonly bitacoraService: BitacoraService,
  ) {}

  //TIMBRA UNA SOLICITUD (DE SEGUROS O LIBRE) DESDE EL MODULO DE FACTURAS.
  //TODO OCURRE DENTRO DE UNA TRANSACCION CON LA SOLICITUD BLOQUEADA: UNA SEGUNDA PETICION SIMULTANEA RESPONDE 409
  async create(formFactura: CreateFacturasDto, idUsuarioReq) {
    const empresaFound = await this.getEmpresa();
    const formaPagoFound = await this.getFormaPago(formFactura.idFormaPagoF);
    const usoCfdiFound = await this.getUsoCfdi(formFactura.idUsoCfdiF);

    const facturaSave = await this.enTransaccion(async (manager) => {
      //OBTENEMOS LOS DATOS DE LA FACTURA
      const facturaFound = await manager.findOne(Facturas, {
        where: { idFactura: formFactura.idFactura },
        lock: BLOQUEO,
      });

      if (!facturaFound) {
        throw new HttpException('No existe la factura', HttpStatus.NOT_FOUND);
      }

      //EVITA TIMBRAR DOS VECES LA MISMA SOLICITUD
      if (facturaFound.idEstatusF !== ESTATUS_SOLICITUD) {
        throw new HttpException(
          'La solicitud ya fue facturada o cancelada',
          HttpStatus.CONFLICT,
        );
      }

      const clienteFound = await this.getCliente(facturaFound.idClienteF);

      let conceptosCfdi: unknown[];
      let idClaveProducto: number;
      let mensajeFacturaPdf: string;
      let segurosFound: Seguros[] = [];

      if (facturaFound.origenF === ORIGEN_LIBRE) {
        const conceptos = await manager.find(FacturaConceptos, {
          where: { idFacturaFC: facturaFound.idFactura },
          order: { idFacturaConcepto: 'ASC' },
        });

        if (conceptos.length === 0) {
          throw new HttpException(
            'La solicitud no tiene conceptos',
            HttpStatus.CONFLICT,
          );
        }

        conceptosCfdi = conceptos.map((concepto) =>
          conceptoSicofi(this.conceptoGuardado(concepto)),
        );
        idClaveProducto = conceptos[0].idClaveProductoFC;
        mensajeFacturaPdf = facturaFound.mensajePdfF ?? '';
      } else {
        const claveProductoSatFound = await this.getClaveProducto(
          formFactura.idClaveProductoF,
        );

        //OBTENEMOS LOS DATOS DEL SEGURO
        segurosFound = await manager.find(Seguros, {
          where: { idFacturaSeg: facturaFound.idFactura },
          order: { idSeguro: 'ASC' },
          lock: BLOQUEO,
        });

        const numOperacionSafelinkSeg = segurosFound
          .map((s) => s.numOperacionSafelinkSeg)
          .filter(Boolean);
        const numGuiaSeg = segurosFound
          .map((s) => s.numGuiaSeg)
          .filter(Boolean);
        const numContenedorUnoSeg = segurosFound
          .map((s) => s.numContenedorUnoSeg)
          .filter(Boolean);
        const numContenedorDosSeg = segurosFound
          .map((s) => s.numContenedorDosSeg)
          .filter(Boolean);

        //MENSAJE EN FACTURA
        mensajeFacturaPdf = `AMPARADO POR EL CERTIFICADO No. ${numOperacionSafelinkSeg?.join(
          ', ',
        )}, No. GUÍA DE EMBARQUE / BL / PEDIMENTO: ${numGuiaSeg?.join(', ')}${
          numContenedorUnoSeg?.length
            ? `, No. DE CONTENEDORES: ${numContenedorUnoSeg.join(', ')}`
            : ''
        }${
          numContenedorDosSeg?.length
            ? `, ${numContenedorDosSeg.join(', ')}`
            : ''
        }`;

        conceptosCfdi = this.conceptosSeguros(
          claveProductoSatFound,
          segurosFound,
          Number(facturaFound.subtotalF),
          Number(facturaFound.ivaF),
        );
        idClaveProducto = claveProductoSatFound.idClaveProductoSat;
      }

      const xml = await this.sicofiService.timbrarFactura({
        DatosCFDI40: this.datosCfdi(
          empresaFound,
          formaPagoFound,
          formFactura.metodoPagoF,
          Number(facturaFound.subtotalF),
          Number(facturaFound.totalF),
          mensajeFacturaPdf,
        ),
        ReceptorCFDI40: this.receptor(clienteFound, usoCfdiFound.claveCfdi),
        ConceptosCFDI40: { Conceptos: conceptosCfdi },
      });

      const guardada = await this.guardarTimbrado(
        manager,
        facturaFound,
        xml,
        empresaFound,
        idUsuarioReq,
        {
          idFormaPagoF: Number(formaPagoFound.idFormaPago),
          metodoPagoF: formFactura.metodoPagoF,
          idClaveProductoF: Number(idClaveProducto),
          idEstatusF: ESTATUS_PENDIENTE_PAGO,
        },
      );

      //ACTUALIZAMOS EL ESTADO DE LOS SEGUROS
      if (segurosFound.length) {
        await manager.update(
          Seguros,
          { idSeguro: In(segurosFound.map((seguro) => seguro.idSeguro)) },
          {
            idFacturaSeg: guardada.idFactura,
            idEstatusSeg: ESTATUS_SEGURO_FACTURADO,
          },
        );
      }

      return guardada;
    });

    const bitacora = {
      idUsuarioB: idUsuarioReq,
      nomTablaB: 'FACTURAS',
      idAccionB: 1,
      idRegistroB: facturaSave.idFactura,
    };
    await this.bitacoraService.registerBitacora(bitacora);

    return 'ok';
  }

  //TIMBRA DIRECTO UN SEGURO DESDE EL MODULO DE SEGUROS.
  //SOLO UN SEGURO CALCULADO Y SIN FACTURA; EL CLIENTE ES EL DEL SEGURO (LA PANTALLA YA MANDABA ESE MISMO)
  async createFacturaSeguros(
    dateIniciarFactura: InicioFacturasSegurosDto,
    idUsuarioReq,
  ) {
    const empresaFound = await this.getEmpresa();
    const formaPagoFound = await this.getFormaPago(
      dateIniciarFactura.idFormaPagoF,
    );
    const claveProductoSatFound = await this.getClaveProducto(
      dateIniciarFactura.idClaveProductoF,
    );
    const usoCfdiFound = await this.getUsoCfdi(dateIniciarFactura.idUsoCfdiF);

    const facturaSave = await this.enTransaccion(async (manager) => {
      //OBTENEMOS LOS DATOS DEL SEGURO
      const seguroFound = await manager.findOne(Seguros, {
        where: { idSeguro: dateIniciarFactura.idSeguroF },
        lock: BLOQUEO,
      });

      if (!seguroFound) {
        throw new HttpException('No existe el seguro', HttpStatus.NOT_FOUND);
      }

      this.validarSeguroPorFacturar(seguroFound);

      const clienteFound = await this.getCliente(
        Number(seguroFound.idClienteSeg),
      );

      //MENSAJE EN FACTURA
      const mensajeFacturaPdf = `AMPARADO POR EL CERTIFICADO No. ${seguroFound.numOperacionSafelinkSeg}, No. GUÍA DE EMBARQUE / BL / PEDIMENTO: ${seguroFound.numGuiaSeg}, ${seguroFound.numContenedorUnoSeg ? `No. DE CONTENEDORES: ${seguroFound.numContenedorUnoSeg}` : ''} ${seguroFound.numContenedorDosSeg ? `, ${seguroFound.numContenedorDosSeg}` : ''}`;

      const xml = await this.sicofiService.timbrarFactura({
        DatosCFDI40: this.datosCfdi(
          empresaFound,
          formaPagoFound,
          dateIniciarFactura.metodoPagoF,
          Number(seguroFound.subtotalClienteSeg),
          Number(seguroFound.totalClienteSeg),
          mensajeFacturaPdf,
        ),
        ReceptorCFDI40: this.receptor(clienteFound, usoCfdiFound.claveCfdi),
        ConceptosCFDI40: {
          Conceptos: this.conceptosSeguros(
            claveProductoSatFound,
            [seguroFound],
            Number(seguroFound.subtotalClienteSeg),
            Number(seguroFound.ivaTotalClienteSeg),
          ),
        },
      });

      const guardada = await this.guardarTimbrado(
        manager,
        this.facturaRepository.create(),
        xml,
        empresaFound,
        idUsuarioReq,
        {
          idTipoF: TIPO_FACTURA,
          idClienteF: Number(clienteFound.idCliente),
          origenF: ORIGEN_SEGUROS,
          idFormaPagoF: Number(formaPagoFound.idFormaPago),
          metodoPagoF: dateIniciarFactura.metodoPagoF,
          subtotalF: Number(seguroFound.subtotalClienteSeg),
          ivaF: Number(seguroFound.ivaTotalClienteSeg),
          totalF: Number(seguroFound.totalClienteSeg),
          abonadoF: 0,
          restaF: Number(seguroFound.totalClienteSeg),
          idClaveProductoF: Number(claveProductoSatFound.idClaveProductoSat),
          idEstatusF: ESTATUS_PENDIENTE_PAGO,
        },
      );

      //ACTUALIZAMOS EL ESTADO DEL SEGURO
      await manager.update(
        Seguros,
        { idSeguro: seguroFound.idSeguro },
        {
          idFacturaSeg: guardada.idFactura,
          idEstatusSeg: ESTATUS_SEGURO_FACTURADO,
        },
      );

      return guardada;
    });

    const bitacora = {
      idUsuarioB: idUsuarioReq,
      nomTablaB: 'FACTURAS',
      idAccionB: 1,
      idRegistroB: facturaSave.idFactura,
    };
    await this.bitacoraService.registerBitacora(bitacora);

    return 'ok';
  }

  //SOLICITUD DE FACTURA CON CONCEPTOS CAPTURADOS (SERVICIOS, PRODUCTOS, CARGOS VARIOS...)
  async crearSolicitudLibre(
    solicitud: SolicitudLibreDto,
    idUsuarioReq: number,
  ) {
    const datos = await this.prepararSolicitudLibre(solicitud);

    const facturaSave = await this.facturaRepository.manager.transaction(
      async (manager) => {
        const factura = await manager.save(
          manager.create(Facturas, {
            ...datos.factura,
            idTipoF: TIPO_FACTURA,
            origenF: ORIGEN_LIBRE,
            abonadoF: 0,
            idEstatusF: ESTATUS_SOLICITUD,
          }),
        );

        await manager.save(
          datos.conceptos.map((concepto) =>
            manager.create(
              FacturaConceptos,
              this.conceptoAEntidad(concepto, factura.idFactura),
            ),
          ),
        );

        return factura;
      },
    );

    const bitacora = {
      idUsuarioB: idUsuarioReq,
      nomTablaB: 'FACTURAS',
      idAccionB: 1,
      idRegistroB: facturaSave.idFactura,
    };
    await this.bitacoraService.registerBitacora(bitacora);

    return { idFactura: facturaSave.idFactura };
  }

  //SOLO SE PUEDE EDITAR MIENTRAS SIGA COMO SOLICITUD (SIN TIMBRAR)
  async actualizarSolicitudLibre(
    idFactura: number,
    solicitud: SolicitudLibreDto,
    idUsuarioReq: number,
  ) {
    const facturaFound = await this.facturaRepository.findOneBy({ idFactura });

    if (!facturaFound || facturaFound.origenF !== ORIGEN_LIBRE) {
      throw new HttpException('La solicitud no existe', HttpStatus.NOT_FOUND);
    }

    if (facturaFound.idEstatusF !== ESTATUS_SOLICITUD) {
      throw new HttpException(
        'La solicitud ya fue facturada y no se puede modificar',
        HttpStatus.CONFLICT,
      );
    }

    const datos = await this.prepararSolicitudLibre(solicitud);

    await this.facturaRepository.manager.transaction(async (manager) => {
      await manager.update(Facturas, { idFactura }, datos.factura);
      await manager.delete(FacturaConceptos, { idFacturaFC: idFactura });
      await manager.save(
        datos.conceptos.map((concepto) =>
          manager.create(
            FacturaConceptos,
            this.conceptoAEntidad(concepto, idFactura),
          ),
        ),
      );
    });

    const bitacora = {
      idUsuarioB: idUsuarioReq,
      nomTablaB: 'FACTURAS',
      idAccionB: 2,
      idRegistroB: idFactura,
    };
    await this.bitacoraService.registerBitacora(bitacora);

    return { idFactura };
  }

  //CONCEPTOS DE UNA FACTURA LIBRE (LAS DE SEGUROS NO TIENEN)
  async getConceptos(idFactura: number) {
    const conceptos = await this.conceptosRepository.find({
      where: { idFacturaFC: idFactura },
      order: { idFacturaConcepto: 'ASC' },
    });
    return conceptos.map((concepto) => ({
      idFacturaConcepto: concepto.idFacturaConcepto,
      ...this.conceptoGuardado(concepto),
    }));
  }

  //VALIDA CLIENTE Y CLAVES SAT Y CALCULA LOS MONTOS (NUNCA SE USAN LOS QUE CALCULA EL FRONTEND)
  private async prepararSolicitudLibre(solicitud: SolicitudLibreDto) {
    const clienteFound = await this.getCliente(solicitud.idClienteF);

    if (clienteFound.idEstatusC === 0) {
      throw new HttpException('El cliente está inactivo', HttpStatus.CONFLICT);
    }

    const idsClaves = [
      ...new Set(
        solicitud.conceptos.map((concepto) => concepto.idClaveProductoF),
      ),
    ];
    const claves = await this.claveProductoSatRepository.findBy({
      idClaveProductoSat: In(idsClaves),
    });

    const lineas: LineaConcepto[] = solicitud.conceptos.map(
      (concepto, indice) => {
        const clave = claves.find(
          (item) => item.idClaveProductoSat === concepto.idClaveProductoF,
        );
        if (!clave) {
          throw new HttpException(
            `La clave SAT del concepto ${indice + 1} no existe`,
            HttpStatus.NOT_FOUND,
          );
        }
        return {
          idClaveProducto: clave.idClaveProductoSat,
          claveProdServ: clave.claveCPS,
          claveUnidad: clave.claveUnidadCPS,
          unidad: clave.unidadCPS,
          descripcion: concepto.descripcion.trim().toUpperCase(),
          cantidad: concepto.cantidad,
          valorUnitario: concepto.valorUnitario,
          tasaIva: concepto.tasaIva,
          tasaRetIva: concepto.tasaRetIva,
          tasaRetIsr: concepto.tasaRetIsr,
        };
      },
    );

    const { conceptos, totales } = calcularConceptos(lineas);

    if (totales.total <= 0) {
      throw new HttpException(
        'El total de la factura debe ser mayor a 0',
        HttpStatus.BAD_REQUEST,
      );
    }

    return {
      conceptos,
      factura: {
        idClienteF: clienteFound.idCliente,
        mensajePdfF: solicitud.mensajePdfF?.trim() || null,
        subtotalF: totales.subtotal,
        ivaF: totales.iva,
        retIvaF: totales.retIva,
        retIsrF: totales.retIsr,
        totalF: totales.total,
        restaF: totales.total,
        idClaveProductoF: conceptos[0].idClaveProducto,
      },
    };
  }

  //COMPLEMENTO DE PAGO DE FACTURAS PPD. LAS FACTURAS QUEDAN BLOQUEADAS HASTA TERMINAR: DOS COMPLEMENTOS
  //SIMULTANEOS NO PUEDEN ABONAR DOS VECES EL MISMO SALDO, Y SI ALGO FALLA NO QUEDA NINGUN PAGO A MEDIAS
  async createComplementoPago(facturaAbonos: FacturaAbonoDto[], idUsuarioReq) {
    if (!Array.isArray(facturaAbonos) || facturaAbonos.length === 0) {
      throw new HttpException(
        'Selecciona al menos una factura',
        HttpStatus.BAD_REQUEST,
      );
    }

    const ids = facturaAbonos.map((factura) => Number(factura.idFactura));
    if (new Set(ids).size !== ids.length) {
      throw new HttpException(
        'Una factura aparece más de una vez en el complemento',
        HttpStatus.BAD_REQUEST,
      );
    }

    const empresaFound = await this.getEmpresa();

    const { facturaSave, pagos } = await this.enTransaccion(async (manager) => {
      const bloqueadas = await manager.find(Facturas, {
        where: { idFactura: In(ids) },
        order: { idFactura: 'ASC' },
        lock: BLOQUEO,
      });

      const facturas: { facturaFound: Facturas; abono: number }[] = [];
      const abonos: AbonoFactura[] = [];

      //RECORREMOS TODAS LAS FACTURAS: SE VALIDA CADA ABONO Y SE ARMA SU DESGLOSE DE IMPUESTOS
      for (const factura of facturaAbonos) {
        const facturaFound = bloqueadas.find(
          (bloqueada) => bloqueada.idFactura === Number(factura.idFactura),
        );

        if (!facturaFound) {
          throw new HttpException('No existe la factura', HttpStatus.NOT_FOUND);
        }

        const etiqueta = `${facturaFound.serieLocalF ?? ''}-${facturaFound.folioLocalF ?? ''}`;

        if (
          facturaFound.idTipoF !== TIPO_FACTURA ||
          facturaFound.idEstatusF !== ESTATUS_PENDIENTE_PAGO
        ) {
          throw new HttpException(
            `La factura ${etiqueta} no está pendiente de pago`,
            HttpStatus.CONFLICT,
          );
        }

        //EL COMPLEMENTO DE PAGO SOLO APLICA A FACTURAS PPD (LAS PUE SE MARCAN COMO PAGADAS)
        if (facturaFound.metodoPagoF !== 'PPD') {
          throw new HttpException(
            `La factura ${etiqueta} no es PPD`,
            HttpStatus.CONFLICT,
          );
        }

        if (
          facturas.length &&
          facturaFound.idClienteF !== facturas[0].facturaFound.idClienteF
        ) {
          throw new HttpException(
            'Todas las facturas del complemento deben ser del mismo cliente',
            HttpStatus.BAD_REQUEST,
          );
        }

        const abono = redondear(Number(factura.abonoNew));
        const resta = Number(facturaFound.restaF);

        if (!(abono > 0) || abono > resta + MEDIO_CENTAVO) {
          throw new HttpException(
            `El abono de la factura ${etiqueta} debe ser mayor a 0 y máximo ${resta.toFixed(2)}`,
            HttpStatus.BAD_REQUEST,
          );
        }

        const desglose =
          facturaFound.origenF === ORIGEN_LIBRE
            ? desgloseDeConceptos(
                (
                  await manager.findBy(FacturaConceptos, {
                    idFacturaFC: facturaFound.idFactura,
                  })
                ).map((concepto) => this.conceptoGuardado(concepto)),
              )
            : desgloseSeguros(
                Number(facturaFound.subtotalF),
                Number(facturaFound.ivaF),
                Number(empresaFound.cuotaIvaE),
              );

        facturas.push({ facturaFound, abono });
        abonos.push({
          uuid: String(facturaFound.uuidF),
          serie: String(facturaFound.serieLocalF),
          folio: String(facturaFound.folioLocalF),
          numParcialidad: Number(facturaFound.numParcialidadF) + 1,
          saldoAnterior: resta,
          abono,
          totalFactura: Number(facturaFound.totalF),
          desglose,
        });
      }

      const pago = armarPago(abonos);

      const clienteFound = await this.getCliente(
        facturas[0].facturaFound.idClienteF,
      );
      const formaPagoFound = await this.getFormaPago(clienteFound.idFormaPagoC);

      const dateTime = this.sicofiService.getDateTime();

      const respuestaSicofi = await this.sicofiService.timbrarPago({
        DatosCFDI: {
          Serie: String(empresaFound.serieE),
          Fecha: dateTime,
          FormadePago: String(formaPagoFound.claveFormaPago),
          Subtotal: 0,
          Moneda: 'XXX', //no cambia
          Total: 0,
          Descuento: '0.00',
          TipodeComprobante: 'P', //no cambia
          MetodoPago: 'PUE',
          LugarDeExpedicion: String(empresaFound.codigoPostalE),
          Exportacion: '01', //no cambia
        },
        ReceptorCFDI: this.receptor(clienteFound, 'CP01'),
        Pagos: {
          Totales: pago.totales,
          CFDIPagos40: [
            {
              FechaPago: dateTime,
              FechaPagoManual: '',
              FormaDePagoP: String(formaPagoFound.claveFormaPago),
              MonedaP: 'MXN',
              TipoCambioP: 1.0,
              Monto: pago.montoTotal,
              NumOperacion: '',
              RfcEmisorCtaOrd: '',
              NomBancoOrdExt: '',
              CtaOrdenante: '',
              RfcEmisorCtaBen: '',
              CtaBeneficiario: '',
              TipoCadPago: '',
              CertPago: '',
              CadPago: '',
              SelloPago: '',
              DoctoRelacionado: pago.doctosRelacionados,
              Impuestos: {
                RetencionesP40: pago.retencionesP,
                TrasladosP40: pago.trasladosP,
              },
            },
          ],
        },
      });

      //SICOFI REGRESA UN JSON CON EL XML; SE GUARDA SOLO EL XML (ANTES SE GUARDABA EL JSON COMPLETO Y LA DESCARGA DEL XML SALIA MAL)
      let xml: string;
      try {
        xml = JSON.parse(respuestaSicofi).xml;
      } catch {
        xml = respuestaSicofi;
      }

      const restaFacturas = redondear(
        abonos.reduce(
          (total, abono) => total + abono.saldoAnterior - abono.abono,
          0,
        ),
      );

      const complemento = await this.guardarTimbrado(
        manager,
        this.facturaRepository.create(),
        xml,
        empresaFound,
        idUsuarioReq,
        {
          idTipoF: TIPO_COMPLEMENTO,
          idClienteF: Number(clienteFound.idCliente),
          idFormaPagoF: Number(formaPagoFound.idFormaPago),
          metodoPagoF: 'PUE',
          subtotalF: pago.baseTotal,
          ivaF: pago.ivaTotal,
          totalF: pago.montoTotal,
          abonadoF: pago.montoTotal,
          restaF: restaFacturas,
          idClaveProductoF: Number(facturas[0].facturaFound.idClaveProductoF),
          idEstatusF: ESTATUS_PAGADA,
        },
      );

      const pagosGuardados: FacturasPagos[] = [];

      for (const { facturaFound, abono } of facturas) {
        const abonado = redondear(Number(facturaFound.abonadoF) + abono);
        const restaAbono = redondear(Number(facturaFound.restaF) - abono);

        //AGREGAMOS EL PAGO A LA TABLA DE PAGOS
        pagosGuardados.push(
          await manager.save(
            manager.create(FacturasPagos, {
              idFacturaFP: facturaFound.idFactura,
              idComplementoPagoFP: complemento.idFactura,
              pagoFP: abono,
            }),
          ),
        );

        //ACTUALIZAMOS LA FACTURA. LA PARCIALIDAD ES LA DE LA FACTURA (ANTES SE TOMABA LA DEL COMPLEMENTO Y SE REPETIA)
        await manager.update(
          Facturas,
          { idFactura: facturaFound.idFactura },
          {
            numParcialidadF: Number(facturaFound.numParcialidadF) + 1,
            abonadoF: abonado,
            restaF: restaAbono,
            idEstatusF:
              restaAbono <= 0 ? ESTATUS_PAGADA : ESTATUS_PENDIENTE_PAGO,
          },
        );

        //SI LA FACTURA QUEDA PAGADA, SUS SEGUROS TAMBIEN
        if (restaAbono <= 0 && facturaFound.origenF !== ORIGEN_LIBRE) {
          await manager.update(
            Seguros,
            { idFacturaSeg: facturaFound.idFactura },
            { idEstatusSeg: ESTATUS_SEGURO_PAGADO },
          );
        }
      }

      return { facturaSave: complemento, pagos: pagosGuardados };
    });

    for (const pago of pagos) {
      await this.bitacoraService.registerBitacora({
        idUsuarioB: idUsuarioReq,
        nomTablaB: 'PAGOS FACTURAS',
        idAccionB: 1,
        idRegistroB: pago.idFacturasPagos,
      });
    }

    const bitacora = {
      idUsuarioB: idUsuarioReq,
      nomTablaB: 'FACTURAS',
      idAccionB: 1,
      idRegistroB: facturaSave.idFactura,
    };
    await this.bitacoraService.registerBitacora(bitacora);

    return 'ok';
  }

  //REN-02: LISTADO PAGINADO. EL PERFIL 3 VE LAS DE SU CLIENTE BASE YA FACTURADAS (idEstatusF>1), IGUAL QUE findAllId
  //EL FILTRO DE ORIGEN ES EL DE LA PANTALLA: LOS COMPLEMENTOS DE PAGO (idTipoF != 1) SOLO SALEN SIN FILTRO
  async listado(
    consulta: ConsultaFacturasDto,
    idUsuario: number,
    soloPropios: boolean,
  ) {
    const condiciones: string[] = [];
    const parametros: unknown[] = [];
    if (soloPropios) {
      const usuarioFound = await this.usuarioRepository.findOneBy({
        idUsuario,
      });
      if (!usuarioFound)
        throw new HttpException('No existe el usuario', HttpStatus.NOT_FOUND);
      condiciones.push('idClienteBaseC = ?', 'idEstatusF > 1');
      parametros.push(usuarioFound.idEmpresaU);
    }
    if (consulta.origen === 'LIBRE')
      condiciones.push("idTipoF = 1 AND origenF = 'LIBRE'");
    if (consulta.origen === 'SEGUROS')
      condiciones.push(
        "idTipoF = 1 AND (origenF IS NULL OR origenF != 'LIBRE')",
      );
    return consultarPaginado(
      this.facturaRepository,
      {
        //LA WEB MUESTRA EL MOTIVO DE CANCELACION DESDE LA TABLA
        columnas: `${COLUMNAS_LISTADO},idMotivoCancelacionF,codigoMC,motivoCancelacion`,
        desde:
          'facturas LEFT JOIN seguros ON facturas.idFactura=seguros.idFacturaSeg LEFT JOIN clientes ON facturas.idClienteF=clientes.idCliente LEFT JOIN cliente_base ON clientes.idClienteBaseC=cliente_base.idClienteBase LEFT JOIN motivo_cancelacion ON facturas.idMotivoCancelacionF=motivo_cancelacion.idMotivoCancelacion',
        condiciones,
        parametros,
        columnasBusqueda: [
          'serieLocalF',
          'folioLocalF',
          'uuidF',
          'nomCliente',
          'rfcC',
          'nomClienteBase',
          'numOperacionSafelinkSeg',
          'numSeguridadSafelinkSeg',
        ],
        columnaEstatus: 'idEstatusF',
        columnaFecha: 'fechaAltaF',
        agruparPor: 'facturas.idFactura',
        ordenarPor: 'isFijoF DESC, idFactura DESC',
      },
      consulta,
    );
  }

  findAll() {
    return this.facturaRepository.query(
      `SELECT ${COLUMNAS_LISTADO},idMotivoCancelacionF,codigoMC,motivoCancelacion FROM facturas LEFT JOIN seguros ON facturas.idFactura=seguros.idFacturaSeg LEFT JOIN clientes ON facturas.idClienteF=clientes.idCliente LEFT JOIN cliente_base ON clientes.idClienteBaseC=cliente_base.idClienteBase LEFT JOIN domicilio_cliente ON seguros.idDomicilioClienteSeg=domicilio_cliente.idDomicilioCliente LEFT JOIN motivo_cancelacion ON facturas.idMotivoCancelacionF=motivo_cancelacion.idMotivoCancelacion GROUP BY idFactura ORDER BY isFijoF DESC, idFactura DESC`,
    );
  }

  async findAllId(idUsuario: number) {
    const usuarioFound = await this.usuarioRepository.findOneBy({
      idUsuario: idUsuario,
    });

    if (!usuarioFound) {
      throw new HttpException('No existe el usuario', HttpStatus.NOT_FOUND);
    }

    return this.facturaRepository.query(
      `SELECT ${COLUMNAS_LISTADO},idMotivoCancelacionF,codigoMC,motivoCancelacion FROM facturas LEFT JOIN seguros ON facturas.idFactura=seguros.idFacturaSeg LEFT JOIN clientes ON facturas.idClienteF=clientes.idCliente LEFT JOIN cliente_base ON clientes.idClienteBaseC=cliente_base.idClienteBase LEFT JOIN domicilio_cliente ON seguros.idDomicilioClienteSeg=domicilio_cliente.idDomicilioCliente LEFT JOIN motivo_cancelacion ON facturas.idMotivoCancelacionF=motivo_cancelacion.idMotivoCancelacion WHERE idClienteBaseC=? AND idEstatusF>1 GROUP BY idFactura ORDER BY isFijoF DESC, idFactura DESC`,
      [usuarioFound.idEmpresaU],
    );
  }

  //FACTURAS PENDIENTES DE PAGO DE LOS CLIENTES DEL CLIENTE BASE DEL USUARIO (usuarios.idEmpresaU)
  //VENCIDA = YA PASO LA FECHA DE LA FACTURA + DIAS DE CREDITO DEL CLIENTE (MISMA REGLA QUE EL ESTADO DE CUENTA)
  async adeudosCliente(idUsuario: number) {
    const usuarioFound = await this.usuarioRepository.findOneBy({
      idUsuario: idUsuario,
    });

    if (!usuarioFound) {
      throw new HttpException('No existe el usuario', HttpStatus.NOT_FOUND);
    }

    const facturas: {
      idFactura: number;
      folio: string;
      nomCliente: string;
      fechaVencimiento: string;
      diasParaVencer: string;
      restaF: string;
    }[] = await this.facturaRepository.query(
      `
        SELECT
            f.idFactura,
            CONCAT_WS(' ', f.serieLocalF, f.folioLocalF) AS folio,
            c.nomCliente,
            DATE_FORMAT(DATE_ADD(DATE(COALESCE(f.fechaFacturaF, f.fechaAltaF)), INTERVAL c.diasVencimientoC DAY), '%d/%m/%Y') AS fechaVencimiento,
            DATEDIFF(DATE_ADD(DATE(COALESCE(f.fechaFacturaF, f.fechaAltaF)), INTERVAL c.diasVencimientoC DAY), CURDATE()) AS diasParaVencer,
            f.restaF
        FROM facturas f
        INNER JOIN clientes c ON c.idCliente = f.idClienteF
        WHERE c.idClienteBaseC = ? AND f.idTipoF = ? AND f.idEstatusF = ?
        ORDER BY diasParaVencer ASC, f.idFactura ASC
        `,
      [usuarioFound.idEmpresaU, TIPO_FACTURA, ESTATUS_PENDIENTE_PAGO],
    );

    return facturas.map((factura) => ({
      idFactura: Number(factura.idFactura),
      folio: factura.folio,
      nomCliente: factura.nomCliente,
      fechaVencimiento: factura.fechaVencimiento,
      vencida: Number(factura.diasParaVencer) < 0,
      restaF: Number(factura.restaF),
    }));
  }

  async facturaDetalles(idFactura: number) {
    const facturaFound = await this.facturaRepository.query(
      `SELECT ${COLUMNAS_LISTADO} FROM facturas LEFT JOIN seguros ON facturas.idFactura=seguros.idFacturaSeg LEFT JOIN clientes ON facturas.idClienteF=clientes.idCliente LEFT JOIN cliente_base ON clientes.idClienteBaseC=cliente_base.idClienteBase LEFT JOIN domicilio_cliente ON seguros.idDomicilioClienteSeg=domicilio_cliente.idDomicilioCliente WHERE idFactura=? GROUP BY idFactura`,
      [idFactura],
    );

    return facturaFound[0];
  }

  async findOneId(idFactura: number) {
    return await this.facturaRepository.findOneBy({ idFactura: idFactura });
  }

  //FACTURA TIMBRADA (CON UUID), SE USA PARA LAS DESCARGAS
  private async findFacturaTimbrada(idFactura: number) {
    const facturaFound = await this.findOneId(idFactura);

    if (!facturaFound) {
      throw new HttpException('La factura no existe', HttpStatus.NOT_FOUND); //codigo 404
    }

    if (!facturaFound.uuidF) {
      throw new HttpException(
        'La factura aún no está timbrada',
        HttpStatus.CONFLICT,
      ); //codigo 409
    }

    return facturaFound;
  }

  //OBTENEMOS EL PDF DE LA FACTURA DESDE SICOFI
  async getPdfFactura(
    idFactura: number,
  ): Promise<{ nombre: string; buffer: Buffer }> {
    return this.descargarPdfSicofi(await this.findFacturaTimbrada(idFactura));
  }

  //EL XML SE GUARDA AL TIMBRAR, NO SE CONSULTA A SICOFI
  async getXmlFactura(
    idFactura: number,
  ): Promise<{ nombre: string; buffer: Buffer }> {
    return this.obtenerXml(await this.findFacturaTimbrada(idFactura));
  }

  //ARCHIVO COMPRIMIDO CON EL XML Y EL PDF DE LA FACTURA
  async getZipFactura(
    idFactura: number,
  ): Promise<{ nombre: string; buffer: Buffer }> {
    const facturaFound = await this.findFacturaTimbrada(idFactura);

    const xml = this.obtenerXml(facturaFound);
    const pdf = await this.descargarPdfSicofi(facturaFound);

    const zip = new JSZip();
    zip.file(xml.nombre, xml.buffer);
    zip.file(pdf.nombre, pdf.buffer);

    const buffer = await zip.generateAsync({
      type: 'nodebuffer',
      compression: 'DEFLATE',
    });
    const nombreBase =
      [facturaFound.serieLocalF, facturaFound.folioLocalF]
        .filter(Boolean)
        .join('-') || facturaFound.uuidF;

    return { nombre: `Factura-${nombreBase}.zip`, buffer };
  }

  private obtenerXml(factura: Facturas): { nombre: string; buffer: Buffer } {
    if (!factura.xmlF) {
      throw new HttpException(
        'La factura no tiene XML guardado',
        HttpStatus.NOT_FOUND,
      ); //codigo 404
    }

    return {
      nombre: `${factura.uuidF}.xml`,
      buffer: Buffer.from(factura.xmlF, 'utf8'),
    };
  }

  private async descargarPdfSicofi(
    factura: Facturas,
  ): Promise<{ nombre: string; buffer: Buffer }> {
    return {
      nombre: `${factura.uuidF}.pdf`,
      buffer: await this.sicofiService.obtenerPdf(String(factura.uuidF)),
    };
  }

  async fijarFactura(idFactura: number) {
    const facturaFound = await this.facturaRepository.findOneBy({
      idFactura: idFactura,
    });

    if (!facturaFound) {
      throw new HttpException('La factura no existe', HttpStatus.NOT_FOUND); //codigo 404
    }
    //ACTUALIZAMOS EL DATO DE FIJAR O NO
    await this.facturaRepository.update(
      { idFactura: idFactura },
      { isFijoF: !facturaFound.isFijoF },
    );

    return !facturaFound.isFijoF;
  }

  //SOLICITUD DE FACTURA CON VARIOS SEGUROS (DESDE EL MODULO DE SEGUROS).
  //SOLO SEGUROS CALCULADOS, SIN FACTURA Y DEL MISMO CLIENTE (ANTES SE TOMABA EL CLIENTE DEL ULTIMO SEGURO)
  async solicitarFactura(ids: number[]) {
    const idsUnicos = [...new Set(ids.map(Number))];

    await this.enTransaccion(async (manager) => {
      const segurosFound = await manager.find(Seguros, {
        where: { idSeguro: In(idsUnicos) },
        order: { idSeguro: 'ASC' },
        lock: BLOQUEO,
      });

      if (segurosFound.length !== idsUnicos.length) {
        throw new HttpException('No existe el seguro', HttpStatus.NOT_FOUND);
      }

      segurosFound.forEach((seguro) => this.validarSeguroPorFacturar(seguro));

      if (
        new Set(segurosFound.map((seguro) => Number(seguro.idClienteSeg)))
          .size > 1
      ) {
        throw new HttpException(
          'Todos los seguros de la solicitud deben ser del mismo cliente',
          HttpStatus.BAD_REQUEST,
        );
      }

      const sumar = (
        campo: 'subtotalClienteSeg' | 'ivaTotalClienteSeg' | 'totalClienteSeg',
      ) =>
        redondear(
          segurosFound.reduce(
            (suma, seguro) => suma + Number(seguro[campo]),
            0,
          ),
        );
      const totalSeguro = sumar('totalClienteSeg');

      //CREAMOS LA SOLICITUD DE FACTURA
      const facturaSave = await manager.save(
        manager.create(Facturas, {
          idTipoF: TIPO_FACTURA,
          idClienteF: Number(segurosFound[0].idClienteSeg),
          origenF: ORIGEN_SEGUROS,
          subtotalF: sumar('subtotalClienteSeg'),
          ivaF: sumar('ivaTotalClienteSeg'),
          totalF: totalSeguro,
          abonadoF: 0,
          restaF: totalSeguro,
          idEstatusF: ESTATUS_SOLICITUD,
        }),
      );

      //RELACIONAMOS LOS SEGUROS CON LA SOLICITUD
      await manager.update(
        Seguros,
        { idSeguro: In(idsUnicos) },
        { idFacturaSeg: facturaSave.idFactura },
      );
    });

    return 'ok';
  }

  //LAS FACTURAS PUE SE MARCAN COMO PAGADAS (NO LLEVAN COMPLEMENTO DE PAGO). SE APLICAN TODAS O NINGUNA
  async procesarFacturasPue(ids: number[], idUsuarioReq: number) {
    const idsUnicos = [...new Set(ids.map(Number))];

    const pagos = await this.enTransaccion(async (manager) => {
      const facturasFound = await manager.find(Facturas, {
        where: { idFactura: In(idsUnicos) },
        order: { idFactura: 'ASC' },
        lock: BLOQUEO,
      });

      if (facturasFound.length !== idsUnicos.length) {
        throw new HttpException('La factura no existe', HttpStatus.NOT_FOUND);
      }

      for (const facturaFound of facturasFound) {
        const etiqueta = `${facturaFound.serieLocalF ?? ''}-${facturaFound.folioLocalF ?? ''}`;

        //SOLO LAS PENDIENTES DE PAGO: ASI NO SE REGISTRA DOS VECES EL MISMO PAGO
        if (
          facturaFound.idTipoF !== TIPO_FACTURA ||
          facturaFound.idEstatusF !== ESTATUS_PENDIENTE_PAGO
        ) {
          throw new HttpException(
            `La factura ${etiqueta} no está pendiente de pago`,
            HttpStatus.CONFLICT,
          );
        }

        //LAS PPD SE PAGAN CON COMPLEMENTO
        if (facturaFound.metodoPagoF !== 'PUE') {
          throw new HttpException(
            `La factura ${etiqueta} no es PUE`,
            HttpStatus.CONFLICT,
          );
        }
      }

      const pagosGuardados: FacturasPagos[] = [];

      for (const facturaFound of facturasFound) {
        //AGREGAMOS EL PAGO A LA TABLA DE PAGOS
        pagosGuardados.push(
          await manager.save(
            manager.create(FacturasPagos, {
              idFacturaFP: facturaFound.idFactura,
              idComplementoPagoFP: 0,
              pagoFP: Number(facturaFound.totalF),
            }),
          ),
        );

        //LA FACTURA QUEDA PAGADA
        await manager.update(
          Facturas,
          { idFactura: facturaFound.idFactura },
          {
            abonadoF: facturaFound.totalF,
            restaF: 0,
            idEstatusF: ESTATUS_PAGADA,
          },
        );

        if (facturaFound.origenF !== ORIGEN_LIBRE) {
          await manager.update(
            Seguros,
            { idFacturaSeg: facturaFound.idFactura },
            { idEstatusSeg: ESTATUS_SEGURO_PAGADO },
          );
        }
      }

      return pagosGuardados;
    });

    for (const pago of pagos) {
      await this.bitacoraService.registerBitacora({
        idUsuarioB: idUsuarioReq,
        nomTablaB: 'PAGOS FACTURAS',
        idAccionB: 1,
        idRegistroB: pago.idFacturasPagos,
      });
    }

    return 'ok';
  }

  //DATOS DE LAS FACTURAS SELECCIONADAS PARA EL COMPLEMENTO DE PAGO (DE SEGUROS O LIBRES)
  async facturasParaComplementosPago(ids: number[]) {
    const facturas = await this.facturaRepository.query(
      `SELECT f.idFactura, CONCAT(f.serieLocalF,'-',f.folioLocalF) AS folioLocalF, f.fechaAltaF, f.totalF, f.abonadoF, f.restaF, f.origenF,
              cb.nomClienteBase, c.nomCliente, c.rfcC,
              MAX(s.numOperacionSafelinkSeg) AS numOperacionSafelinkSeg, MAX(s.numSeguridadSafelinkSeg) AS numSeguridadSafelinkSeg
       FROM facturas f
       INNER JOIN clientes c ON f.idClienteF = c.idCliente
       LEFT JOIN cliente_base cb ON c.idClienteBaseC = cb.idClienteBase
       LEFT JOIN seguros s ON s.idFacturaSeg = f.idFactura
       WHERE f.idFactura IN (?)
       GROUP BY f.idFactura
       ORDER BY f.idFactura`,
      [ids],
    );

    if (facturas.length !== new Set(ids).size) {
      throw new HttpException('No existe la factura', HttpStatus.NOT_FOUND);
    }

    return facturas;
  }

  async facturasSolicitudes(idFactura: number) {
    const facturaFound = await this.facturaRepository.findOneBy({
      idFactura: idFactura,
    });

    if (!facturaFound) {
      throw new HttpException('No existe la factura', HttpStatus.NOT_FOUND);
    }

    if (facturaFound.idTipoF == TIPO_FACTURA) {
      //LAS FACTURAS LIBRES NO TIENEN SEGUROS: SUS CONCEPTOS SE CONSULTAN EN conceptos/:id
      return facturaFound.origenF === ORIGEN_LIBRE
        ? []
        : this.seguroService.findAllForFacturas(idFactura);
    } else {
      return this.facturaRepository.query(
        `SELECT idFactura,idTipoF,idClienteF,MAX(numOperacionSafelinkSeg) AS numOperacionSafelinkSeg,MAX(numSeguridadSafelinkSeg) AS numSeguridadSafelinkSeg,nomClienteBase,nomCliente,rfcC,correoC,diasVencimientoC,serieLocalF,folioLocalF,metodoPagoF,subtotalF,ivaF,totalF,uuidF,fechaAltaF,idEstatusF,origenF,isFijoF,pagoFP FROM facturas_pagos LEFT JOIN seguros ON facturas_pagos.idFacturaFP=seguros.idFacturaSeg LEFT JOIN facturas ON facturas_pagos.idFacturaFP=facturas.idFactura LEFT JOIN clientes ON facturas.idClienteF=clientes.idCliente LEFT JOIN cliente_base ON clientes.idClienteBaseC=cliente_base.idClienteBase WHERE idComplementoPagoFP=? GROUP BY idFactura`,
        [idFactura],
      );
    }
  }

  async pagosFacturas(idFactura: number) {
    return this.facturaRepository.query(
      `SELECT idFactura,idTipoF,idClienteF,nomClienteBase,nomCliente,rfcC,correoC,diasVencimientoC,serieLocalF,folioLocalF,metodoPagoF,subtotalF,ivaF,totalF,uuidF,fechaAltaF,idEstatusF,isFijoF,pagoFP FROM facturas_pagos LEFT JOIN facturas ON facturas_pagos.idComplementoPagoFP=facturas.idFactura LEFT JOIN clientes ON facturas.idClienteF=clientes.idCliente LEFT JOIN cliente_base ON clientes.idClienteBaseC=cliente_base.idClienteBase WHERE idFacturaFP=?`,
      [idFactura],
    );
  }

  async eliminarSolicitud(idFactura: number, idUsuarioReq) {
    const facturaFound = await this.facturaRepository.findOneBy({
      idFactura: idFactura,
    });

    if (!facturaFound) {
      throw new HttpException('No existe la factura', HttpStatus.NOT_FOUND);
    }

    //UNA FACTURA TIMBRADA SE CANCELA, NO SE ELIMINA
    if (facturaFound.idEstatusF !== ESTATUS_SOLICITUD) {
      throw new HttpException(
        'Solo se pueden eliminar solicitudes sin facturar',
        HttpStatus.CONFLICT,
      );
    }

    await this.facturaRepository.manager.transaction(async (manager) => {
      //LIBERAMOS LOS SEGUROS DE LA SOLICITUD
      await manager.update(
        Seguros,
        { idFacturaSeg: idFactura },
        { idFacturaSeg: 0, idEstatusSeg: 3 },
      );
      await manager.delete(FacturaConceptos, { idFacturaFC: idFactura });
      await manager.delete(Facturas, { idFactura });
    });

    const bitacora = {
      idUsuarioB: idUsuarioReq,
      nomTablaB: 'FACTURAS',
      idAccionB: 5,
      idRegistroB: idFactura,
    };
    return this.bitacoraService.registerBitacora(bitacora);
  }

  async cancelarFactura(cancelarFactura: CancelFacturaDto, idUsuarioReq) {
    const motivoCancelacionFound =
      await this.motivoCancelacionRepository.findOneBy({
        idMotivoCancelacion: cancelarFactura.idMotivoCancelacion,
      });

    if (!motivoCancelacionFound) {
      throw new HttpException(
        'No existe el motivo de cancelacion',
        HttpStatus.NOT_FOUND,
      );
    }

    const esComplemento = await this.enTransaccion(async (manager) => {
      const facturaFound = await manager.findOne(Facturas, {
        where: { idFactura: cancelarFactura.idFactura },
        lock: BLOQUEO,
      });

      if (!facturaFound) {
        throw new HttpException('No existe la factura', HttpStatus.NOT_FOUND);
      }

      //SOLO SE CANCELA UNA FACTURA TIMBRADA Y VIGENTE (UNA SOLICITUD SE ELIMINA)
      if (
        facturaFound.idEstatusF === ESTATUS_CANCELADA ||
        facturaFound.idEstatusF === ESTATUS_SOLICITUD ||
        !facturaFound.uuidF
      ) {
        throw new HttpException(
          'Solo se puede cancelar una factura timbrada y vigente',
          HttpStatus.CONFLICT,
        );
      }

      //UNA FACTURA CON COMPLEMENTOS DE PAGO VIGENTES NO SE CANCELA: PRIMERO SE CANCELAN LOS COMPLEMENTOS
      //(AL CANCELAR UN COMPLEMENTO SE BORRAN SUS PAGOS, ASI QUE LOS PAGOS CON COMPLEMENTO QUE QUEDAN SON DE COMPLEMENTOS VIGENTES)
      if (facturaFound.idTipoF == TIPO_FACTURA) {
        const pagosConComplemento = await manager.count(FacturasPagos, {
          where: {
            idFacturaFP: facturaFound.idFactura,
            idComplementoPagoFP: MoreThan(0),
          },
        });
        if (pagosConComplemento > 0) {
          throw new HttpException(
            'La factura tiene complementos de pago vigentes. Cancela primero los complementos de pago',
            HttpStatus.CONFLICT,
          );
        }
      }

      //SI ES COMPLEMENTO, SE BLOQUEAN TAMBIEN LAS FACTURAS QUE PAGO
      const pagosComplemento =
        facturaFound.idTipoF == TIPO_FACTURA
          ? []
          : await manager.find(FacturasPagos, {
              where: { idComplementoPagoFP: facturaFound.idFactura },
            });
      const facturasPagadas = pagosComplemento.length
        ? await manager.find(Facturas, {
            where: {
              idFactura: In(pagosComplemento.map((pago) => pago.idFacturaFP)),
            },
            order: { idFactura: 'ASC' },
            lock: BLOQUEO,
          })
        : [];

      //CANCELAMOS LA FACTURA EN SICOFI
      await this.sicofiService.cancelar(
        String(facturaFound.uuidF),
        motivoCancelacionFound.codigoMC,
      );

      try {
        if (facturaFound.idTipoF == TIPO_FACTURA) {
          //PUE PAGADA: SU PAGO SE BORRA PARA QUE NO CUENTE EN PAGOS NI ESTADOS DE CUENTA (DECISION DEL 11/12/2026)
          await manager.delete(FacturasPagos, {
            idFacturaFP: facturaFound.idFactura,
            idComplementoPagoFP: 0,
          });

          //FACTURA: SUS SEGUROS VUELVEN A ESTAR DISPONIBLES PARA FACTURAR
          if (facturaFound.origenF !== ORIGEN_LIBRE) {
            await manager.update(
              Seguros,
              { idFacturaSeg: facturaFound.idFactura },
              { idFacturaSeg: 0, idEstatusSeg: ESTATUS_SEGURO_CALCULADO },
            );
          }
        } else {
          //COMPLEMENTO DE PAGO: SE QUITAN SUS PAGOS Y EL SALDO DE CADA FACTURA SE RECALCULA CON LOS PAGOS QUE SIGUEN VIGENTES
          await manager.delete(FacturasPagos, {
            idComplementoPagoFP: facturaFound.idFactura,
          });

          for (const facturaPagada of facturasPagadas) {
            await this.recalcularSaldo(manager, facturaPagada);
          }
        }

        //LA FACTURA QUEDA CANCELADA (EL XML ORIGINAL SE CONSERVA)
        await manager.update(
          Facturas,
          { idFactura: facturaFound.idFactura },
          {
            idEstatusF: ESTATUS_CANCELADA,
            idMotivoCancelacionF: cancelarFactura.idMotivoCancelacion,
          },
        );
      } catch (error) {
        //SICOFI YA LA CANCELO: SE DEJA CONSTANCIA PARA CORREGIR EL SISTEMA A MANO
        this.logger.error(
          `CFDI CANCELADO EN SICOFI SIN ACTUALIZAR: UUID ${facturaFound.uuidF}`,
          (error as Error).stack,
        );
        await this.bitacoraService.registrarEvento({
          idUsuario: idUsuarioReq,
          nomTabla: 'FACTURAS',
          concepto: 'ERROR AL REALIZAR UNA ACCION',
          idRegistro: facturaFound.idFactura,
          descripcion: `CFDI CANCELADO EN SICOFI PERO NO ACTUALIZADO EN EL SISTEMA: UUID ${facturaFound.uuidF}`,
          resultado: 'ERROR',
          detalle: {
            uuid: facturaFound.uuidF,
            error: (error as Error).message,
          },
        });
        throw new HttpException(
          `La factura se canceló en SICOFI (UUID ${facturaFound.uuidF}) pero no se pudo actualizar en el sistema. Avisa al administrador.`,
          HttpStatus.INTERNAL_SERVER_ERROR,
        );
      }

      return facturaFound.idTipoF != TIPO_FACTURA;
    });

    //PAGOS DEL COMPLEMENTO QUE SE QUITARON
    if (esComplemento) {
      await this.bitacoraService.registerBitacora({
        idUsuarioB: idUsuarioReq,
        nomTablaB: 'PAGOS FACTURAS',
        idAccionB: 1,
        idRegistroB: cancelarFactura.idFactura,
      });
    }

    const bitacora = {
      idUsuarioB: idUsuarioReq,
      nomTablaB: 'FACTURAS',
      idAccionB: 8,
      idRegistroB: cancelarFactura.idFactura,
    };
    return this.bitacoraService.registerBitacora(bitacora);
  }

  //---------------------------------------------------------------- AUXILIARES

  //EJECUTA EN UNA TRANSACCION. SI LA FACTURA O EL SEGURO YA LO ESTA PROCESANDO OTRA PETICION, RESPONDE 409
  private enTransaccion<T>(
    trabajo: (manager: EntityManager) => Promise<T>,
  ): Promise<T> {
    return ejecutarConBloqueo(this.facturaRepository.manager, trabajo);
  }

  //UN SEGURO SOLO SE FACTURA CALCULADO Y SIN FACTURA PREVIA
  private validarSeguroPorFacturar(seguro: Seguros) {
    if (
      Number(seguro.idEstatusSeg) !== ESTATUS_SEGURO_CALCULADO ||
      Number(seguro.idFacturaSeg) !== 0
    ) {
      throw new HttpException(
        `El seguro ${seguro.numOperacionSafelinkSeg ?? seguro.idSeguro} no está calculado o ya tiene una factura`,
        HttpStatus.CONFLICT,
      );
    }
  }

  //SALDO DE UNA FACTURA = TOTAL MENOS LOS PAGOS VIGENTES. LA PARCIALIDAD ES EL NUMERO DE COMPLEMENTOS VIGENTES
  private async recalcularSaldo(manager: EntityManager, factura: Facturas) {
    const pagos = await manager.find(FacturasPagos, {
      where: { idFacturaFP: factura.idFactura },
    });
    const abonado = redondear(
      pagos.reduce((suma, pago) => suma + Number(pago.pagoFP), 0),
    );
    const resta = redondear(Number(factura.totalF) - abonado);
    const pagada = resta <= 0;

    await manager.update(
      Facturas,
      { idFactura: factura.idFactura },
      {
        abonadoF: abonado,
        restaF: resta,
        numParcialidadF: pagos.filter(
          (pago) => Number(pago.idComplementoPagoFP) > 0,
        ).length,
        idEstatusF: pagada ? ESTATUS_PAGADA : ESTATUS_PENDIENTE_PAGO,
      },
    );

    if (factura.origenF !== ORIGEN_LIBRE) {
      await manager.update(
        Seguros,
        { idFacturaSeg: factura.idFactura },
        {
          idEstatusSeg: pagada
            ? ESTATUS_SEGURO_PAGADO
            : ESTATUS_SEGURO_FACTURADO,
        },
      );
    }
  }

  //GUARDA LOS DATOS DEL CFDI TIMBRADO. SI FALLA, EL CFDI YA EXISTE EN SICOFI: SE AVISA CON EL UUID PARA NO VOLVER A TIMBRAR
  private async guardarTimbrado(
    manager: EntityManager,
    factura: Facturas,
    xml: string,
    empresa: Empresa,
    idUsuarioReq: number,
    datos: Partial<Facturas>,
  ) {
    const facturaData = parseCFDI(xml);

    try {
      return await manager.save(
        Facturas,
        Object.assign(factura, {
          ...datos,
          serieLocalF: String(empresa.serieE),
          folioLocalF: facturaData.folio,
          fechaFacturaF: facturaData.fecha,
          uuidF: facturaData.uuid,
          fechaTimbradoF: facturaData.fechaTimbrado,
          certificadoSatF: facturaData.certificadoSAT,
          certificadoEmisorF: facturaData.certificadoEmisor,
          selloCfdiF: facturaData.selloCFDI,
          selloSatF: facturaData.selloSAT,
          cadenaOriginalF: facturaData.cadenaOriginal,
          qrDataF: facturaData.qrData,
          objetoImpF: '02',
          lugarExpedicionF: String(empresa.codigoPostalE),
          xmlF: xml,
        }),
      );
    } catch (error) {
      this.logger.error(
        `CFDI TIMBRADO SIN GUARDAR: UUID ${facturaData.uuid} FOLIO ${facturaData.folio}`,
        (error as Error).stack,
      );

      await this.bitacoraService.registrarEvento({
        idUsuario: idUsuarioReq,
        nomTabla: 'FACTURAS',
        concepto: 'ERROR AL REALIZAR UNA ACCION',
        idRegistro: factura.idFactura ?? 0,
        descripcion: `CFDI TIMBRADO EN SICOFI PERO NO GUARDADO: UUID ${facturaData.uuid}, FOLIO ${facturaData.folio}`,
        resultado: 'ERROR',
        detalle: {
          uuid: facturaData.uuid,
          folio: facturaData.folio,
          error: (error as Error).message,
        },
      });

      throw new HttpException(
        `La factura se timbró en SICOFI (UUID ${facturaData.uuid}) pero no se pudo guardar en el sistema. No la vuelvas a facturar y avisa al administrador.`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  private datosCfdi(
    empresa: Empresa,
    formaPago: FormaPago,
    metodoPago: string,
    subtotal: number,
    total: number,
    mensajePdf: string,
  ) {
    return {
      Serie: String(empresa.serieE),
      Fecha: this.sicofiService.getDateTime(),
      FormadePago: String(formaPago.claveFormaPago),
      Subtotal: subtotal,
      Moneda: 'MXN', //no cambia
      Total: total,
      Descuento: '0.00',
      TipodeComprobante: 'FA', //no cambia
      MetodoPago: metodoPago,
      LugarDeExpedicion: String(empresa.codigoPostalE),
      MensajePDF: mensajePdf,
      Exportacion: '01', //no cambia
    };
  }

  //EL ID DEL REGIMEN FISCAL ES LA CLAVE DEL SAT (601, 612, 626...)
  private receptor(cliente: Clientes, usoCfdi: string) {
    return {
      RFC: String(cliente.rfcC),
      RazonSocial: String(cliente.nomCliente),
      UsoCfdi: String(usoCfdi),
      DomicilioFiscalReceptor: String(cliente.codigoPostalC),
      RegimenFiscalReceptor: String(cliente.idRegimenFiscalC),
      Email: String(cliente.correoC),
    };
  }

  //CONCEPTOS DE LAS FACTURAS DE SEGUROS: EL SEGURO Y, SI ALGUNO LLEVA MONITOREO SATELITAL, UN SEGUNDO CONCEPTO CON ESE COSTO.
  //EL SUBTOTAL Y EL IVA RECIBIDOS YA INCLUYEN EL MONITOREO, POR ESO SE LE RESTA AL CONCEPTO DEL SEGURO
  private conceptosSeguros(
    clave: ClaveProductoSat,
    seguros: Seguros[],
    subtotal: number,
    iva: number,
  ) {
    const costoMonitoreo = seguros.reduce(
      (suma, seguro) => suma + Number(seguro.costoMonitoreoSatelitalSeg ?? 0),
      0,
    );

    if (!(costoMonitoreo > 0)) {
      return [this.conceptoSeguro(clave, subtotal, iva)];
    }

    const ivaMonitoreo = costoMonitoreo * TASA_IVA_SEGUROS;

    return [
      this.conceptoSeguro(clave, subtotal - costoMonitoreo, iva - ivaMonitoreo),
      this.conceptoNodo(
        CONCEPTO_MONITOREO_SATELITAL,
        costoMonitoreo,
        ivaMonitoreo,
      ),
    ];
  }

  //CONCEPTO DEL SEGURO CON LA CLAVE SAT SELECCIONADA AL FACTURAR
  private conceptoSeguro(
    clave: ClaveProductoSat,
    subtotal: number,
    iva: number,
  ) {
    return this.conceptoNodo(
      {
        claveProdServ: String(clave.claveCPS),
        claveUnidad: String(clave.claveUnidadCPS),
        unidad: String(clave.unidadCPS),
        descripcion: String(clave.descripcionCPS),
      },
      subtotal,
      iva,
    );
  }

  //NODO DEL CONCEPTO PARA SICOFI (CANTIDAD 1, IVA TRASLADADO AL 16%)
  private conceptoNodo(
    datos: {
      claveProdServ: string;
      claveUnidad: string;
      unidad: string;
      descripcion: string;
    },
    subtotal: number,
    iva: number,
  ) {
    return {
      ClaveProdServ: datos.claveProdServ,
      Cantidad: '1', //no cambia
      ClaveUnidad: datos.claveUnidad,
      Unidad: datos.unidad,
      Descripcion: datos.descripcion,
      ValorUnitario: subtotal,
      Importe: subtotal,
      Descuento: '0.00',
      ObjetoImp: '02',
      Traslados: [
        {
          Base: subtotal,
          Impuesto: '002',
          TipoFactor: 'Tasa',
          TasaOCuota: 0.16,
          Importe: iva,
        },
      ],
    };
  }

  //LOS DECIMAL DE MYSQL LLEGAN COMO TEXTO
  private conceptoGuardado(concepto: FacturaConceptos): ConceptoCalculado {
    return {
      idClaveProducto: concepto.idClaveProductoFC,
      claveProdServ: concepto.claveProdServFC,
      claveUnidad: concepto.claveUnidadFC,
      unidad: concepto.unidadFC,
      descripcion: concepto.descripcionFC,
      cantidad: Number(concepto.cantidadFC),
      valorUnitario: Number(concepto.valorUnitarioFC),
      importe: Number(concepto.importeFC),
      tasaIva: concepto.tasaIvaFC as ConceptoCalculado['tasaIva'],
      iva: Number(concepto.ivaFC),
      tasaRetIva: Number(concepto.tasaRetIvaFC),
      retIva: Number(concepto.retIvaFC),
      tasaRetIsr: Number(concepto.tasaRetIsrFC),
      retIsr: Number(concepto.retIsrFC),
    };
  }

  private conceptoAEntidad(
    concepto: ConceptoCalculado,
    idFactura: number,
  ): Partial<FacturaConceptos> {
    return {
      idFacturaFC: idFactura,
      idClaveProductoFC: concepto.idClaveProducto,
      claveProdServFC: concepto.claveProdServ,
      claveUnidadFC: concepto.claveUnidad,
      unidadFC: concepto.unidad,
      descripcionFC: concepto.descripcion,
      cantidadFC: concepto.cantidad,
      valorUnitarioFC: concepto.valorUnitario,
      importeFC: concepto.importe,
      tasaIvaFC: concepto.tasaIva,
      ivaFC: concepto.iva,
      tasaRetIvaFC: concepto.tasaRetIva,
      retIvaFC: concepto.retIva,
      tasaRetIsrFC: concepto.tasaRetIsr,
      retIsrFC: concepto.retIsr,
    };
  }

  private async getEmpresa() {
    const empresaFound = await this.empresaRepository.findOneBy({
      idEmpresa: 1,
    });
    if (!empresaFound) {
      throw new HttpException('No existe la empresa', HttpStatus.NOT_FOUND);
    }
    return empresaFound;
  }

  private async getCliente(idCliente: number) {
    const clienteFound = await this.clienteRepository.findOneBy({ idCliente });
    if (!clienteFound) {
      throw new HttpException('No existe el cliente', HttpStatus.NOT_FOUND);
    }
    return clienteFound;
  }

  private async getFormaPago(idFormaPago: number) {
    const formaPagoFound = await this.formaPagoRepository.findOneBy({
      idFormaPago,
    });
    if (!formaPagoFound) {
      throw new HttpException(
        'No existe la forma de pago',
        HttpStatus.NOT_FOUND,
      );
    }
    return formaPagoFound;
  }

  private async getClaveProducto(idClaveProducto: number | undefined) {
    const claveProductoSatFound = idClaveProducto
      ? await this.claveProductoSatRepository.findOneBy({
          idClaveProductoSat: idClaveProducto,
        })
      : null;
    if (!claveProductoSatFound) {
      throw new HttpException(
        'Selecciona la clave del producto del SAT',
        HttpStatus.NOT_FOUND,
      );
    }
    return claveProductoSatFound;
  }

  private async getUsoCfdi(idUsoCfdi: number) {
    const usoCfdiFound = await this.usoCfdiRepository.findOneBy({ idUsoCfdi });
    if (!usoCfdiFound) {
      throw new HttpException('No existe el uso de CFDI', HttpStatus.NOT_FOUND);
    }
    return usoCfdiFound;
  }
}
