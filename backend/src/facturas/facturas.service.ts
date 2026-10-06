import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { CreateFacturasDto } from './dto/create-facturas.dto';
import { UpdateFacturasDto } from './dto/update-facturas.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { XMLParser } from 'fast-xml-parser';
import { Facturas } from './entities/facturas.entity';
import { Seguros } from 'src/seguros/entities/seguros.entity';
import axios from 'axios';
import { Proceso } from 'src/proceso/entities/proceso.entity';
import { InicioFacturasSegurosDto } from './dto/inicio-factura-seguros.dto';
import { Clientes } from 'src/clientes/entities/clientes.entity';
import { FormaPago } from 'src/forma-pago/entities/forma-pago.entity';
import { ClaveProductoSat } from 'src/clave-producto-sat/entities/clave-producto-sat.entity';
import { UsoCfdi } from 'src/uso-cfdi/entities/uso-cfdi.entity';
import { Empresa } from 'src/empresa/entities/empresa.entity';
import { DomicilioCliente } from 'src/domicilio-cliente/entities/domicilio-cliente.entity';
import { BitacoraService } from 'src/bitacora/bitacora.service';
import { ThrowErrorService } from 'src/utils/throw-error.service';
import { CancelFacturaDto } from './dto/cancel-factura.dto';
import { MotivoCancelacion } from 'src/motivo-cancelacion/entities/motivo-cancelacion.entity';
import { Usuarios } from 'src/usuarios/entities/usuarios.entity';
import { ClienteBase } from 'src/cliente-base/entities/cliente-base.entity';
import { FacturaAbonoDto } from './dto/factura-abono.dto';
import { FacturasPagosService } from 'src/facturas-pagos/facturas-pagos.service';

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
    attributeNamePrefix: "@_",
    parseAttributeValue: true,
    trimValues: true
  });

  const doc = parser.parse(xml);

  const comprobante = doc["cfdi:Comprobante"] || doc["Comprobante"];

  if (!comprobante) {
    throw new Error("No se encontró el nodo Comprobante.");
  }

  const emisor = comprobante["cfdi:Emisor"] || comprobante["Emisor"];

  const receptor = comprobante["cfdi:Receptor"] || comprobante["Receptor"];

  const complemento =
    comprobante["cfdi:Complemento"] ||
    comprobante["Complemento"];

  const timbre =
    complemento?.["tfd:TimbreFiscalDigital"] ||
    complemento?.["TimbreFiscalDigital"];

  let conceptos =
    comprobante["cfdi:Conceptos"]?.["cfdi:Concepto"] ??
    comprobante["Conceptos"]?.["Concepto"] ??
    [];

  if (!Array.isArray(conceptos)) {
    conceptos = [conceptos];
  }

  const conceptosMap = conceptos.map((concepto: any) => ({
    claveProdServ: concepto["@_ClaveProdServ"] ?? "",
    cantidad: Number(concepto["@_Cantidad"] ?? 0),
    claveUnidad: concepto["@_ClaveUnidad"] ?? "",
    unidad: concepto["@_Unidad"] ?? "",
    descripcion: concepto["@_Descripcion"] ?? "",
    valorUnitario: Number(concepto["@_ValorUnitario"] ?? 0),
    importe: Number(concepto["@_Importe"] ?? 0),
    objetoImp: concepto["@_ObjetoImp"] ?? ""
  }));

  const uuid = timbre?.["@_UUID"] ?? "";

  const selloCFDI = timbre?.["@_SelloCFD"] ?? "";

  const selloSAT = timbre?.["@_SelloSAT"] ?? "";

  const fechaTimbrado = timbre?.["@_FechaTimbrado"] ?? "";

  const certificadoSAT = timbre?.["@_NoCertificadoSAT"] ?? "";

  const certificadoEmisor =
    comprobante["@_NoCertificado"] ?? "";

  const total = Number(comprobante["@_Total"] ?? 0);

  const rfcEmisor = emisor?.["@_Rfc"] ?? "";

  const rfcReceptor = receptor?.["@_Rfc"] ?? "";

  const ultimos8 = selloCFDI.slice(-8);

  const cadenaOriginal =
    `||1.1|${uuid}|${fechaTimbrado}|${selloCFDI}|${certificadoSAT}||`;

  const qrData =
    `https://verificacfdi.facturaelectronica.sat.gob.mx/default.aspx?id=${uuid}` +
    `&re=${rfcEmisor}` +
    `&rr=${rfcReceptor}` +
    `&tt=${total.toFixed(6)}` +
    `&fe=${ultimos8}`;

  return {
    serie: comprobante["@_Serie"] ?? "",
    folio: comprobante["@_Folio"] ?? "",
    fecha: comprobante["@_Fecha"] ?? "",
    subtotal: Number(comprobante["@_SubTotal"] ?? 0),
    total,
    moneda: comprobante["@_Moneda"] ?? "",
    formaPago: comprobante["@_FormaPago"] ?? "",
    metodoPago: comprobante["@_MetodoPago"] ?? "",
    lugarExpedicion: comprobante["@_LugarExpedicion"] ?? "",

    emisor: {
      rfc: rfcEmisor,
      nombre: emisor?.["@_Nombre"] ?? "",
      regimenFiscal: emisor?.["@_RegimenFiscal"] ?? ""
    },

    receptor: {
      rfc: rfcReceptor,
      nombre: receptor?.["@_Nombre"] ?? "",
      regimenFiscal: receptor?.["@_RegimenFiscalReceptor"] ?? "",
      usoCFDI: receptor?.["@_UsoCFDI"] ?? "",
      domicilioFiscal: receptor?.["@_DomicilioFiscalReceptor"] ?? ""
    },

    conceptos: conceptosMap,

    uuid,
    fechaTimbrado,
    certificadoSAT,
    certificadoEmisor,

    selloCFDI,
    selloSAT,
    cadenaOriginal,

    qrData
  };
};

@Injectable()
export class FacturasService {

  constructor(
    @InjectRepository(Facturas) private facturaRepository: Repository<Facturas>,
    @InjectRepository(Empresa) private empresaRepository: Repository<Empresa>,
    @InjectRepository(Seguros) private seguroRepository: Repository<Seguros>,
    @InjectRepository(ClienteBase) private clienteBaseRepository: Repository<ClienteBase>,
    @InjectRepository(Clientes) private clienteRepository: Repository<Clientes>,
    @InjectRepository(DomicilioCliente) private domicilioClienteRepository: Repository<DomicilioCliente>,
    @InjectRepository(FormaPago) private formaPagoRepository: Repository<FormaPago>,
    @InjectRepository(ClaveProductoSat) private claveProductoSatRepository: Repository<ClaveProductoSat>,
    @InjectRepository(UsoCfdi) private usoCfdiRepository: Repository<UsoCfdi>,
    @InjectRepository(Proceso) private procesoRepository: Repository<Proceso>,
    @InjectRepository(MotivoCancelacion) private motivoCancelacionRepository: Repository<MotivoCancelacion>,
    @InjectRepository(Usuarios) private usuarioRepository: Repository<Usuarios>,
    readonly facturasPagosService: FacturasPagosService,
    private readonly throwErrorService: ThrowErrorService,
    readonly bitacoraService: BitacoraService,
  ) { }

  async create(formFactura: CreateFacturasDto, idUsuarioReq) {

    //OBTENEMOS EL TOKEN DE SICOFI
    const tokenSicofi = await this.loginSicofi()

    //OBTENEMOS LOS DATOS DE LA EMPRESA
    const empresaFound = await this.empresaRepository.findOneBy({ idEmpresa: 1 });

    if (!empresaFound) {
      throw new HttpException('No existe la empresa', HttpStatus.NOT_FOUND);//codigo 503
    }

    //OBTENEMOS LOS DATOS DE LA FACTURA
    const facturaFound = await this.facturaRepository.findOneBy({ idFactura: formFactura.idFactura })

    if (!facturaFound) {
      throw new HttpException('No existe la factura', HttpStatus.NOT_FOUND);//codigo 503
    }

    //OBTENEMOS LOS DATOS DEL CLIENTE
    const clienteFound = await this.clienteRepository.findOneBy({ idCliente: facturaFound.idClienteF })

    if (!clienteFound) {
      throw new HttpException('No existe el cliente', HttpStatus.NOT_FOUND);//codigo 503
    }

    //OBTENEMOS LOS DATOS DE FORMA DE PAGO
    const formaPagoFound = await this.formaPagoRepository.findOneBy({ idFormaPago: formFactura.idFormaPagoF })

    if (!formaPagoFound) {
      throw new HttpException('No existe la forma de pago', HttpStatus.NOT_FOUND);//codigo 503
    }

    //OBTENEMOS LOS DATOS DE FORMA DE PAGO
    const claveProductoSatFound = await this.claveProductoSatRepository.findOneBy({ idClaveProductoSat: formFactura.idClaveProductoF })

    if (!claveProductoSatFound) {
      throw new HttpException('No existe la clave del producto del SAT', HttpStatus.NOT_FOUND);//codigo 503
    }

    //OBTENEMOS LOS DATOS DEL USO DEL CFDI
    const usoCfdiFound = await this.usoCfdiRepository.findOneBy({ idUsoCfdi: formFactura.idUsoCfdiF })

    if (!usoCfdiFound) {
      throw new HttpException('No existe el uso de CFDI', HttpStatus.NOT_FOUND);//codigo 503
    }

    /* const lastFactura = await this.facturaRepository.query(
      `SELECT folioLocalF FROM facturas ORDER BY folioLocalF DESC LIMIT 1`
    );

    const ultimoFolio = lastFactura[0];

    const baseFolio = ultimoFolio?.folioLocalF ?? empresaFound.folioE ?? 0;

    const numFolio = Number(baseFolio) + 1; */

    //let facturaSave
    //VARIAS SOLICITUDES EN UNA FACTURA
    //if(!facturaFound.idSeguroF){

    //OBTENEMOS LOS DATOS DEL SEGURO
    const segurosFound = await this.seguroRepository.find({ where: { idFacturaSeg: facturaFound.idFactura } })

    const numOperacionSafelinkSeg = segurosFound
      .map(s => s.numOperacionSafelinkSeg)
      .filter(Boolean);

    const numGuiaSeg = segurosFound
      .map(s => s.numGuiaSeg)
      .filter(Boolean);

    const numContenedorUnoSeg = segurosFound
      .map(s => s.numContenedorUnoSeg)
      .filter(Boolean);

    const numContenedorDosSeg = segurosFound
      .map(s => s.numContenedorDosSeg)
      .filter(Boolean);

    //MENSAJE EN FACTURA
    const mensajeFacturaPdf = `AMPARADO POR EL CERTIFICADO No. ${numOperacionSafelinkSeg?.join(', ')
      }, No. GUÍA DE EMBARQUE / BL / PEDIMENTO: ${numGuiaSeg?.join(', ')
      }${numContenedorUnoSeg?.length
        ? `, No. DE CONTENEDORES: ${numContenedorUnoSeg.join(', ')}`
        : ''
      }${numContenedorDosSeg?.length
        ? `, ${numContenedorDosSeg.join(', ')}`
        : ''
      }`;

    const dateTime = this.getDateTime();

    const addFactura = {
      usuario: process.env.CORREO_SICOFI!,
      contrasena: process.env.PASSWORD_SICOFI!,
      DatosCFDI40: {
        Serie: String(empresaFound.serieE),
        //Folio: String(numFolio),
        Fecha: dateTime,
        FormadePago: String(formaPagoFound.claveFormaPago),
        Subtotal: Number(facturaFound.subtotalF),
        Moneda: "MXN",//no cambia
        Total: Number(facturaFound.totalF),
        Descuento: "0.00",
        TipodeComprobante: "FA",//no cambia
        MetodoPago: formFactura.metodoPagoF,
        LugarDeExpedicion: String(empresaFound.codigoPostalE),
        MensajePDF: mensajeFacturaPdf,
        Exportacion: "01"//no cambia
      },
      ReceptorCFDI40: {
        RFC: String(clienteFound.rfcC),
        RazonSocial: String(clienteFound.nomCliente),
        UsoCfdi: String(usoCfdiFound.claveCfdi),
        DomicilioFiscalReceptor: String(clienteFound.codigoPostalC),
        RegimenFiscalReceptor: String(clienteFound.idRegimenFiscalC),
        Email: String(clienteFound.correoC)
      },
      ConceptosCFDI40: {
        Conceptos: [
          {
            ClaveProdServ: String(claveProductoSatFound.claveCPS),
            Cantidad: "1",//no cambia
            ClaveUnidad: String(claveProductoSatFound.claveUnidadCPS),
            Unidad: String(claveProductoSatFound.unidadCPS),
            Descripcion: String(claveProductoSatFound.descripcionCPS),
            ValorUnitario: Number(facturaFound.subtotalF),
            Importe: Number(facturaFound.subtotalF),
            Descuento: "0.00",
            ObjetoImp: "02", //cuando es complemento de pago es 01
            Traslados: [
              {
                Base: Number(facturaFound.subtotalF),//no cambia
                Impuesto: "002",//no cambia
                TipoFactor: "Tasa",//no cambia
                TasaOCuota: 0.160000,//no cambia
                Importe: Number(facturaFound.ivaF)
              }
            ]
          }
        ]
      }
    }

    let responseSicofi
    try {

      //FACTURAR
      responseSicofi = await axios.post(
        `${process.env.URL_SICOFI}/comprobante40/factura40`,
        addFactura, // body
        {
          headers: {
            'Authorization': `Bearer ${tokenSicofi}`
          },
          responseType: 'text',
        },
      );

    } catch (error) {

      this.throwErrorService.throwErrorService(
        'Facturar en SICOFI',
        error,
        HttpStatus.UNAUTHORIZED
      );

    }

    const facturaData = parseCFDI(responseSicofi.data);

    const addFacturaSac = {
      serieLocalF: String(empresaFound.serieE),
      folioLocalF: facturaData.folio,
      fechaFacturaF: facturaData.fecha,
      idFormaPagoF: Number(formaPagoFound.idFormaPago),
      metodoPagoF: formFactura.metodoPagoF,
      idClaveProductoF: Number(claveProductoSatFound.idClaveProductoSat),
      uuidF: facturaData.uuid,
      fechaTimbradoF: facturaData.fechaTimbrado,
      certificadoSatF: facturaData.certificadoSAT,
      certificadoEmisorF: facturaData.certificadoEmisor,
      selloCfdiF: facturaData.selloCFDI,
      selloSatF: facturaData.selloSAT,
      cadenaOriginalF: facturaData.cadenaOriginal,
      qrDataF: facturaData.qrData,
      objetoImpF: '02',
      lugarExpedicionF: String(empresaFound.codigoPostalE),
      xmlF: responseSicofi.data,
      idEstatusF: 2
    }

    const facturaUpdate = Object.assign(facturaFound, addFacturaSac);
    const facturaSave = await this.facturaRepository.save(facturaUpdate);

    if (!facturaSave) {
      throw new HttpException('Error al registrar la factura', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const factura = addFacturaSac.serieLocalF + ' - ' + addFacturaSac.folioLocalF

    for (const seguro of segurosFound) {

      //ACTUALIZAMOS EL ESTADO DEL SEGURO
      await this.seguroRepository.update(
        {
          idSeguro: seguro?.idSeguro
        }, // Criterio: donde el ID esté en la lista userIds
        {
          idFacturaSeg: facturaSave.idFactura,
          idEstatusSeg: 4
        } // Valores a actualizar
      )
    }

    /* //UNA SOLA SOLICITUD
    }else{

      //OBTENEMOS LOS DATOS DEL SEGURO
      const seguroFound = await this.seguroRepository.findOneBy({idSeguro:facturaFound.idSeguroF})

      if(!seguroFound){
        throw new HttpException('No existe el seguro', HttpStatus.NOT_FOUND);//codigo 503
      }

      //MENSAJE EN FACTURA
      const mensajeFacturaPdf=`AMPARADO POR EL CERTIFICADO No. ${seguroFound.numOperacionSafelinkSeg}, No. GUÍA DE EMBARQUE / BL / PEDIMENTO: ${seguroFound.numGuiaSeg}, ${seguroFound.numContenedorUnoSeg ? `No. DE CONTENEDORES: ${seguroFound.numContenedorUnoSeg}` : ''} ${seguroFound.numContenedorDosSeg ? `, ${seguroFound.numContenedorDosSeg}` : ''}`
      
      const addFactura=
          {
          usuario:process.env.CORREO_SICOFI!,
          contrasena:process.env.PASSWORD_SICOFI!,
          DatosCFDI40: {
              Serie: String(empresaFound.serieE),
              //Folio: String(numFolio),
              Fecha: fechaActual,
              FormadePago: String(formaPagoFound.claveFormaPago),
              Subtotal: Number(facturaFound.subtotalF),
              Moneda: "MXN",//no cambia
              Total: Number(facturaFound.totalF),
              Descuento:"0.00",
              TipodeComprobante: "FA",//no cambia
              MetodoPago: formFactura.metodoPagoF,
              LugarDeExpedicion: String(empresaFound.codigoPostalE),
              MensajePDF: mensajeFacturaPdf,
              Exportacion:"01"//no cambia
          },
          ReceptorCFDI40: {
              RFC: String(clienteFound.rfcC),
              RazonSocial: String(clienteFound.nomCliente),
              UsoCfdi: String(usoCfdiFound.claveCfdi),
              DomicilioFiscalReceptor: String(clienteFound.codigoPostalC),
              RegimenFiscalReceptor: String(clienteFound.idRegimenFiscalC),
              Email: String(clienteFound.correoC)
          },
          ConceptosCFDI40: {
              Conceptos: [
                  {
                      ClaveProdServ: String(claveProductoSatFound.claveCPS),
                      Cantidad: "1",//no cambia
                      ClaveUnidad: String(claveProductoSatFound.claveUnidadCPS),
                      Unidad: String(claveProductoSatFound.unidadCPS),
                      Descripcion: String(claveProductoSatFound.descripcionCPS),
                      ValorUnitario: Number(facturaFound.subtotalF),
                      Importe: Number(facturaFound.subtotalF),
                      Descuento:"0.00",
                      ObjetoImp: "02", //cuando es complemento de pago es 01
                      Traslados: [
                          {
                              Base: Number(facturaFound.subtotalF),//no cambia
                              Impuesto: "002",//no cambia
                              TipoFactor: "Tasa",//no cambia
                              TasaOCuota: 0.160000,//no cambia
                              Importe: Number(facturaFound.ivaF)
                          }
                      ]
                  }
              ]
          }
      }

      let responseSicofi
      try {

        //FACTURAR
        responseSicofi = await axios.post(
          `${process.env.URL_SICOFI}/comprobante40/factura40`,
          addFactura, // body
          {
            headers: {
              'Authorization':`Bearer ${tokenSicofi}`
            },
            responseType: 'text',
          },
        );
  
      } catch (error) {

        this.throwErrorService.throwErrorService(
          'Actualizar datos del beneficiario',
          error,
          HttpStatus.UNAUTHORIZED
        );

      }

      const facturaData = parseCFDI(responseSicofi.data);

      const addFacturaSac={
        serieLocalF: String(empresaFound.serieE),
        folioLocalF: facturaData.folio,
        fechaFacturaF: facturaData.fecha,
        idFormaPagoF: Number(formaPagoFound.idFormaPago),
        metodoPagoF: formFactura.metodoPagoF,
        idClaveProductoF: Number(claveProductoSatFound.idClaveProductoSat),
        uuidF: facturaData.uuid,
        fechaTimbradoF: facturaData.fechaTimbrado,
        certificadoSatF: facturaData.certificadoSAT,
        certificadoEmisorF: facturaData.certificadoEmisor,
        selloCfdiF: facturaData.selloCFDI,
        selloSatF: facturaData.selloSAT,
        cadenaOriginalF: facturaData.cadenaOriginal,
        qrDataF: facturaData.qrData,
        objetoImpF: '02',
        lugarExpedicionF: String(empresaFound.codigoPostalE),
        xmlF:responseSicofi.data,
        idEstatusF:2
      }

      const facturaUpdate= Object.assign(facturaFound,addFacturaSac);
      facturaSave=await this.facturaRepository.save(facturaUpdate);

      if(!facturaSave){
        throw new HttpException('Error al registrar la factura', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
      }

      //ACTUALIZAMOS EL ESTADO DEL CERTIFICADO
      const factura = addFacturaSac.serieLocalF + ' - ' + addFacturaSac.folioLocalF
      await this.certificadoSeguroRepository.update(
        { 
          idSeguroCS:seguroFound.idSeguro,
          idEstatusCS:3
        }, // Criterio: donde el ID esté en la lista userIds
        { 
          idFacturaCS: facturaSave.idFactura,
          facturaCS: factura,
          idEstatusCS: 4
        } // Valores a actualizar
      )

      //ACTUALIZAMOS EL ESTADO DEL SEGURO
      await this.seguroRepository.update(
        { 
          idSeguro:seguroFound.idSeguro
        }, // Criterio: donde el ID esté en la lista userIds
        { idFacturaSeg: facturaSave.idFactura,
          idEstatusSeg:4
        } // Valores a actualizar
      )

    } */

    const bitacora = { idUsuarioB: idUsuarioReq, nomTablaB: 'FACTURAS', idAccionB: 1, idRegistroB: facturaSave.idFactura }
    await this.bitacoraService.registerBitacora(bitacora);

    return 'ok'

  }

  async createFacturaSeguros(dateIniciarFactura: InicioFacturasSegurosDto, idUsuarioReq) {

    //OBTENEMOS EL TOKEN DE SICOFI
    const tokenSicofi = await this.loginSicofi()

    //OBTENEMOS LOS DATOS DE LA EMPRESA
    const empresaFound = await this.empresaRepository.findOneBy({ idEmpresa: 1 });

    if (!empresaFound) {
      throw new HttpException('No existe la empresa', HttpStatus.NOT_FOUND);//codigo 503
    }

    //OBTENEMOS LOS DATOS DEL SEGURO
    const seguroFound = await this.seguroRepository.findOneBy({ idSeguro: dateIniciarFactura.idSeguroF });

    if (!seguroFound) {
      throw new HttpException('No existe el seguro', HttpStatus.NOT_FOUND);//codigo 503
    }

    //OBTENEMOS LOS DATOS DEL CLIENTE
    const clienteFound = await this.clienteRepository.findOneBy({ idCliente: dateIniciarFactura.idClienteF });

    if (!clienteFound) {
      throw new HttpException('No existe el cliente', HttpStatus.NOT_FOUND);//codigo 503
    }

    //OBTENEMOS LOS DATOS DEL CLIENTE
    const domicilioClienteFound = await this.domicilioClienteRepository.findOneBy({ idDomicilioCliente: seguroFound.idDomicilioClienteSeg });

    if (!domicilioClienteFound) {
      throw new HttpException('No existe el domicilio del cliente', HttpStatus.NOT_FOUND);//codigo 503
    }

    //OBTENEMOS LOS DATOS DE FORMA DE PAGO
    const formaPagoFound = await this.formaPagoRepository.findOneBy({ idFormaPago: dateIniciarFactura.idFormaPagoF });

    if (!formaPagoFound) {
      throw new HttpException('No existe la forma de pago', HttpStatus.NOT_FOUND);//codigo 503
    }

    //OBTENEMOS LOS DATOS DE FORMA DE PAGO
    const claveProductoSatFound = await this.claveProductoSatRepository.findOneBy({ idClaveProductoSat: dateIniciarFactura.idClaveProductoF });

    if (!claveProductoSatFound) {
      throw new HttpException('No existen las claves del SAT', HttpStatus.NOT_FOUND);//codigo 503
    }

    //OBTENEMOS LOS DATOS DEL USO DEL CFDI
    const usoCfdiFound = await this.usoCfdiRepository.findOneBy({ idUsoCfdi: dateIniciarFactura.idUsoCfdiF });

    if (!usoCfdiFound) {
      throw new HttpException('No existe el uso del CFDI', HttpStatus.NOT_FOUND);//codigo 503
    }

    //MENSAJE EN FACTURA
    const mensajeFacturaPdf = `AMPARADO POR EL CERTIFICADO No. ${seguroFound.numOperacionSafelinkSeg}, No. GUÍA DE EMBARQUE / BL / PEDIMENTO: ${seguroFound.numGuiaSeg}, ${seguroFound.numContenedorUnoSeg ? `No. DE CONTENEDORES: ${seguroFound.numContenedorUnoSeg}` : ''} ${seguroFound.numContenedorDosSeg ? `, ${seguroFound.numContenedorDosSeg}` : ''}`

    /* const lastFactura = await this.facturaRepository.query(
      `SELECT folioLocalF FROM facturas ORDER BY folioLocalF DESC LIMIT 1`
    );

    const ultimoFolio = lastFactura[0];

    const baseFolio = ultimoFolio?.folioLocalF ?? empresaFound.folioE ?? 0;

    const numFolio = Number(baseFolio) + 1; */

    const dateTime = this.getDateTime();

    const addFactura = {
      usuario: process.env.CORREO_SICOFI!,
      contrasena: process.env.PASSWORD_SICOFI!,
      DatosCFDI40: {
        Serie: String(empresaFound.serieE),
        //Folio: String(numFolio),
        Fecha: dateTime,
        FormadePago: String(formaPagoFound.claveFormaPago),
        Subtotal: Number(seguroFound.subtotalClienteSeg),
        Moneda: "MXN",//no cambia
        Total: Number(seguroFound.totalClienteSeg),
        Descuento: "0.00",
        TipodeComprobante: "FA",//no cambia
        MetodoPago: dateIniciarFactura.metodoPagoF,
        LugarDeExpedicion: String(empresaFound.codigoPostalE),
        MensajePDF: mensajeFacturaPdf,
        Exportacion: "01"//no cambia
      },
      ReceptorCFDI40: {
        RFC: String(clienteFound.rfcC),
        RazonSocial: String(clienteFound.nomCliente),
        UsoCfdi: String(usoCfdiFound.claveCfdi),
        DomicilioFiscalReceptor: String(clienteFound.codigoPostalC),
        RegimenFiscalReceptor: String(clienteFound.idRegimenFiscalC),
        Email: String(clienteFound.correoC)
      },
      ConceptosCFDI40: {
        Conceptos: [
          {
            ClaveProdServ: String(claveProductoSatFound.claveCPS),
            Cantidad: "1",//no cambia
            ClaveUnidad: String(claveProductoSatFound.claveUnidadCPS),
            Unidad: String(claveProductoSatFound.unidadCPS),
            Descripcion: String(claveProductoSatFound.descripcionCPS),
            ValorUnitario: Number(seguroFound.subtotalClienteSeg),
            Importe: Number(seguroFound.subtotalClienteSeg),
            Descuento: "0.00",
            ObjetoImp: "02", //cuando es complemento de pago es 01
            Traslados: [
              {
                Base: Number(seguroFound.subtotalClienteSeg),//no cambia
                Impuesto: "002",//no cambia
                TipoFactor: "Tasa",//no cambia
                TasaOCuota: 0.160000,//no cambia
                Importe: Number(seguroFound.ivaTotalClienteSeg)
              }
            ]
          }
        ]
      }
    }

    let responseSicofi
    try {

      //FACTURAR
      responseSicofi = await axios.post(
        `${process.env.URL_SICOFI}/comprobante40/factura40`,
        addFactura, // body
        {
          headers: {
            'Authorization': `Bearer ${tokenSicofi}`
          },
          responseType: 'text',
        },
      );

    } catch (error) {

      this.throwErrorService.throwErrorService(
        'Actualizar datos del beneficiario',
        error,
        HttpStatus.UNAUTHORIZED
      );

    }


    const facturaData = parseCFDI(responseSicofi.data);

    const addFacturaSac = {
      idTipoF: 1,
      idClienteF: Number(clienteFound.idCliente),
      serieLocalF: String(empresaFound.serieE),
      folioLocalF: facturaData.folio,
      fechaFacturaF: facturaData.fecha,
      idFormaPagoF: Number(formaPagoFound.idFormaPago),
      metodoPagoF: dateIniciarFactura.metodoPagoF,
      subtotalF: Number(seguroFound.subtotalClienteSeg),
      ivaF: Number(seguroFound.ivaTotalClienteSeg),
      totalF: Number(seguroFound.totalClienteSeg),
      abonadoF: 0,
      restaF: Number(seguroFound.totalClienteSeg),
      idClaveProductoF: Number(claveProductoSatFound.idClaveProductoSat),
      uuidF: facturaData.uuid,
      fechaTimbradoF: facturaData.fechaTimbrado,
      certificadoSatF: facturaData.certificadoSAT,
      certificadoEmisorF: facturaData.certificadoEmisor,
      selloCfdiF: facturaData.selloCFDI,
      selloSatF: facturaData.selloSAT,
      cadenaOriginalF: facturaData.cadenaOriginal,
      qrDataF: facturaData.qrData,
      objetoImpF: '02',
      lugarExpedicionF: String(empresaFound.codigoPostalE),
      xmlF: responseSicofi.data,
      idEstatusF: 2
    }

    const newFactura = this.facturaRepository.create(addFacturaSac);
    const facturaSave = await this.facturaRepository.save(newFactura);

    if (!facturaSave) {
      throw new HttpException('Error al registrar la factura', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    //ACTUALIZAMOS EL ESTADO DEL SEGURO
    await this.seguroRepository.update(
      {
        idSeguro: seguroFound.idSeguro
      }, // Criterio: donde el ID esté en la lista userIds
      {
        idFacturaSeg: facturaSave.idFactura,
        idEstatusSeg: 4
      } // Valores a actualizar
    )

    const bitacora = { idUsuarioB: idUsuarioReq, nomTablaB: 'FACTURAS', idAccionB: 1, idRegistroB: facturaSave.idFactura }
    await this.bitacoraService.registerBitacora(bitacora);

    return 'ok'

  }

  async createComplementoPago(facturaAbonos: FacturaAbonoDto[], idUsuarioReq) {

    //OBTENEMOS EL TOKEN DE SICOFI
    const tokenSicofi = await this.loginSicofi()

    //OBTENEMOS LOS DATOS DE LA EMPRESA
    const empresaFound = await this.empresaRepository.findOneBy({ idEmpresa: 1 });

    if (!empresaFound) {
      throw new HttpException('No existe la empresa', HttpStatus.NOT_FOUND);//codigo 503
    }

    /* const lastFactura = await this.facturaRepository.query(
      `SELECT folioLocalF FROM facturas ORDER BY folioLocalF DESC LIMIT 1`
    );

    const ultimoFolio = lastFactura[0];

    const baseFolio = ultimoFolio?.folioLocalF ?? empresaFound.folioE ?? 0;

    const numFolio = Number(baseFolio) + 1; */

    let idCliente, subtotalFacturas: number = 0, ivaFacturas: number = 0, totalFacturas: number = 0, restaFacturas: number = 0
    const doctoRelacionadoVar: any = [];
    let claveProductoSatFound

    //RECORREMOS TODOS LOS IDS DE LAS FACTURAS
    for (const factura of facturaAbonos) {

      //OBTENEMOS LOS DATOS DE LA FACTURA
      const facturaFound = await this.facturaRepository.findOneBy({ idFactura: factura.idFactura })

      if (!facturaFound) {
        throw new HttpException('No existe la factura', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
      }

      //OBTENEMOS LOS DATOS DE FORMA DE PAGO
      claveProductoSatFound = await this.claveProductoSatRepository.findOneBy({ idClaveProductoSat: Number(facturaFound.idClaveProductoF) })

      idCliente = facturaFound.idClienteF

      const subtotalAbono: number = Number(factura.abonoNew) / ((Number(empresaFound.cuotaIvaE) / 100) + 1);
      const ivaAbono: number = Number(factura.abonoNew) - subtotalAbono;
      const restaAbono: number = Number(facturaFound.restaF) - Number(factura.abonoNew)

      subtotalFacturas += subtotalAbono;
      ivaFacturas += ivaAbono;
      totalFacturas += Number(factura.abonoNew);
      restaFacturas += restaAbono

      doctoRelacionadoVar.push({
        IdDocumento: String(facturaFound.uuidF),
        Serie: String(facturaFound.serieLocalF),
        Folio: String(facturaFound.folioLocalF),
        MonedaDR: 'MXN',
        EquivalenciaDR: 1,
        NumParcialidad: Number(facturaFound.numParcialidadF) + 1, // o la parcialidad que corresponda
        ImpSaldoAnt: Number(facturaFound.restaF),
        ImpPagado: Number(factura.abonoNew),
        ImpSaldoInsoluto: restaAbono,
        ObjetoImpDR: "02",
        TotalTraslados: ivaAbono,
        TotalRetenidos: 0,
        ImpuestosDR: {
          TrasladosDR40: [
            {
              BaseDR: subtotalAbono,
              ImpuestoDR: "002",
              TipoFactorDR: "Tasa",
              TasaOCuotaDR: Number(empresaFound.cuotaIvaE) / 100,
              ImporteDR: ivaAbono
            }
          ]
        }
      });

    }

    //OBTENEMOS LOS DATOS DEL CLIENT
    const clienteFound = await this.clienteRepository.findOneBy({ idCliente: idCliente });

    if (!clienteFound) {
      throw new HttpException('No existe el cliente', HttpStatus.NOT_FOUND);//codigo 503
    }

    //OBTENEMOS LOS DATOS DE FORMA DE PAGO
    const formaPagoFound = await this.formaPagoRepository.findOneBy({ idFormaPago: clienteFound.idFormaPagoC });

    if (!formaPagoFound) {
      throw new HttpException('No existe la forma de pago', HttpStatus.NOT_FOUND);//codigo 503
    }

    const dateTime = this.getDateTime()

    const addComplementoPago = {
      usuario: process.env.CORREO_SICOFI!,
      contrasena: process.env.PASSWORD_SICOFI!,
      DatosCFDI: {
        Serie: String(empresaFound.serieE),
        //Folio: String(numFolio),
        Fecha: dateTime,
        FormadePago: String(formaPagoFound.claveFormaPago),
        Subtotal: 0,
        Moneda: "XXX",//no cambia
        Total: 0,
        Descuento: "0.00",
        TipodeComprobante: "P",//no cambia
        MetodoPago: 'PUE',
        LugarDeExpedicion: String(empresaFound.codigoPostalE),
        //MensajePDF: mensajeFacturaPdf,
        Exportacion: "01"//no cambia
      },
      ReceptorCFDI: {
        RFC: String(clienteFound.rfcC),
        RazonSocial: String(clienteFound.nomCliente),
        UsoCfdi: 'CP01',
        DomicilioFiscalReceptor: String(clienteFound.codigoPostalC),
        RegimenFiscalReceptor: String(clienteFound.idRegimenFiscalC),
        Email: String(clienteFound.correoC)
      },
      Pagos: {
        Totales: {
          TotalRetencionesIVA: 0.0,
          TotalRetencionesISR: 0.0,
          TotalRetencionesIEPS: 0.0,
          TotalTrasladosBaseIVA16: subtotalFacturas,
          TotalTrasladosImpuestoIVA16: ivaFacturas,
          TotalTrasladosBaseIVA8: 0.0,
          TotalTrasladosImpuestoIVA8: 0.0,
          TotalTrasladosBaseIVA0: 0.0,
          TotalTrasladosImpuestoIVA0: 0.0,
          TotalTrasladosBaseIVAExento: 0.0,
          MontoTotalPagos: totalFacturas
        },
        CFDIPagos40: [
          {
            FechaPago: dateTime,
            FechaPagoManual: "",
            FormaDePagoP: String(formaPagoFound.claveFormaPago),
            MonedaP: "MXN",
            TipoCambioP: 1.0,
            Monto: totalFacturas,
            NumOperacion: "",
            RfcEmisorCtaOrd: "",
            NomBancoOrdExt: "",
            CtaOrdenante: "",
            RfcEmisorCtaBen: "",
            CtaBeneficiario: "",
            TipoCadPago: "",
            CertPago: "",
            CadPago: "",
            SelloPago: "",
            DoctoRelacionado: doctoRelacionadoVar,
            Impuestos: {
              RetencionesP40: null,
              TrasladosP40: [
                {
                  BaseP: subtotalFacturas,
                  ImpuestoP: "002",
                  TipoFactorP: "Tasa",
                  TasaOCuotaP: 0.16,
                  ImporteP: ivaFacturas
                }
              ]
            }
          }
        ]
      }
    }

    let responseSicofi
    try {

      //FACTURAR
      responseSicofi = await axios.post(
        `${process.env.URL_SICOFI}/comprobante40/pagos40`,
        addComplementoPago, // body
        {
          headers: {
            'Authorization': `Bearer ${tokenSicofi}`
          },
          responseType: 'text',
        },
      );

    } catch (error) {

      this.throwErrorService.throwErrorService(
        'Generar complemento de pago',
        error,
        HttpStatus.UNAUTHORIZED
      );

    }

    const respuesta = JSON.parse(responseSicofi.data);

    const facturaData = parseCFDI(respuesta.xml);

    const addFacturaSac = {
      idTipoF: 2,
      idClienteF: Number(clienteFound.idCliente),
      serieLocalF: String(empresaFound.serieE),
      folioLocalF: facturaData.folio,
      fechaFacturaF: facturaData.fecha,
      idFormaPagoF: Number(formaPagoFound.idFormaPago),
      metodoPagoF: 'PUE',
      subtotalF: subtotalFacturas,
      ivaF: ivaFacturas,
      totalF: totalFacturas,
      abonadoF: totalFacturas,
      restaF: restaFacturas,
      idClaveProductoF: Number(claveProductoSatFound.idClaveProductoSat),
      uuidF: facturaData.uuid,
      fechaTimbradoF: facturaData.fechaTimbrado,
      certificadoSatF: facturaData.certificadoSAT,
      certificadoEmisorF: facturaData.certificadoEmisor,
      selloCfdiF: facturaData.selloCFDI,
      selloSatF: facturaData.selloSAT,
      cadenaOriginalF: facturaData.cadenaOriginal,
      qrDataF: facturaData.qrData,
      objetoImpF: '02',
      lugarExpedicionF: String(empresaFound.codigoPostalE),
      xmlF: responseSicofi.data,
      idEstatusF: 3
    }

    const newFactura = this.facturaRepository.create(addFacturaSac);
    const facturaSave = await this.facturaRepository.save(newFactura);

    if (!facturaSave) {
      throw new HttpException('Error al registrar la factura', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    //RECORREMOS TODOS LOS IDS DE LAS FACTURAS
    for (const factura of facturaAbonos) {

      //OBTENEMOS LOS DATOS DE LA FACTURA
      const facturaFound = await this.facturaRepository.findOneBy({ idFactura: factura.idFactura })

      if (!facturaFound) {
        throw new HttpException('No existe la factura', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
      }

      const abonado: number = Number(facturaFound.abonadoF) + Number(factura.abonoNew);
      const restaAbono: number = Number(facturaFound.restaF) - Number(factura.abonoNew);

      const FacturasPagos ={
        idFacturaFP:factura.idFactura,
        idComplementoPagoFP:facturaSave.idFactura,
        pagoFP:Number(factura.abonoNew)
      }

      //AGREGAMOS TODOS LOS PAGOS HECHOS DE LA TABLA PAGOS
      await this.facturasPagosService.create(FacturasPagos,idUsuarioReq);

      //ACTUALIZAMOS EL ESTADO DE LA FACTURA
      await this.facturaRepository.update(
        {
          idFactura: facturaFound.idFactura
        }, // Criterio: donde el ID esté en la lista userIds
        {
          numParcialidadF: Number(facturaSave.numParcialidadF) + 1,
          idComplementoPagoF: facturaSave.idFactura,
          abonadoF: abonado,
          restaF: restaAbono,
          idEstatusF: restaAbono === 0 ? 3 : 2
        } // Valores a actualizar
      )

    }

    const bitacora = { idUsuarioB: idUsuarioReq, nomTablaB: 'FACTURAS', idAccionB: 1, idRegistroB: facturaSave.idFactura }
    await this.bitacoraService.registerBitacora(bitacora);

    return 'ok'

  }

  findAll() {
    return this.facturaRepository.query(`SELECT idFactura,idTipoF,idClienteF,numOperacionSafelinkSeg,numSeguridadSafelinkSeg,nomClienteBase,nomCliente,rfcC,correoC,diasVencimientoC,serieLocalF,folioLocalF,fechaFacturaF,metodoPagoF,subtotalF,ivaF,totalF,abonadoF,restaF,uuidF,idComplementoPagoF,fechaAltaF,idEstatusF,isFijoF FROM facturas LEFT JOIN seguros ON facturas.idFactura=seguros.idFacturaSeg LEFT JOIN clientes ON facturas.idClienteF=clientes.idCliente LEFT JOIN cliente_base ON clientes.idClienteBaseC=cliente_base.idClienteBase LEFT JOIN domicilio_cliente ON seguros.idDomicilioClienteSeg=domicilio_cliente.idDomicilioCliente ORDER BY isFijoF DESC, idFactura DESC`)
  }

  async findAllId(idUsuario: number) {
    //OBTENEMOS LOS DATOS DE LA FACTURA
    const usuarioFound = await this.usuarioRepository.findOneBy({ idUsuario: idUsuario })

    if (!usuarioFound) {
      throw new HttpException('No existe la factura', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    return this.facturaRepository.query(`SELECT idFactura,idTipoF,idClienteF,numOperacionSafelinkSeg,numSeguridadSafelinkSeg,nomClienteBase,nomCliente,rfcC,correoC,diasVencimientoC,serieLocalF,folioLocalF,fechaFacturaF,metodoPagoF,subtotalF,ivaF,totalF,abonadoF,restaF,uuidF,idComplementoPagoF,fechaAltaF,idEstatusF,isFijoF FROM facturas LEFT JOIN seguros ON facturas.idFactura=seguros.idFacturaSeg LEFT JOIN clientes ON facturas.idClienteF=clientes.idCliente LEFT JOIN cliente_base ON clientes.idClienteBaseC=cliente_base.idClienteBase LEFT JOIN domicilio_cliente ON seguros.idDomicilioClienteSeg=domicilio_cliente.idDomicilioCliente WHERE idClienteBaseC=${usuarioFound.idEmpresaU} AND idEstatusF>1 ORDER BY isFijoF DESC, idFactura DESC`)
  }

  async findOneId(idFactura: number) {
    return await this.facturaRepository.findOneBy({ idFactura: idFactura })
  }

  async fijarFactura(idFactura: number) {

    const facturaFound = await this.facturaRepository.findOneBy({ idFactura: idFactura });

    if (!facturaFound) {
      throw new HttpException('La factura no existe', HttpStatus.NOT_FOUND);//codigo 404
    }
    //ACTUALIZAMOS EL DATO DE FIJAR O NO
    await this.facturaRepository.update(
      {
        idFactura: idFactura
      }, // Criterio: donde el ID esté en la lista userIds
      { isFijoF: !facturaFound.isFijoF } // Valores a actualizar
    )

    return !facturaFound.isFijoF;
  }

  async solicitarFactura(ids: number[]) {

    //HACER LA SOLICITUD PARA VARIAS
    //MODIFICAR LOS ESTATUS DE LOS CERTIFICADOS

    let costoSeguro = 0, ivaSeguro = 0, totalSeguro = 0, idCliente = 0, idSeguro


    //RECORREMOS CADA ID PARA OBTENER LOS DATOS
    for (const id of ids) {

      //OBTENEMOS LOS DATOS DEL SEGURO
      const seguroFound = await this.seguroRepository.findOneBy({ idSeguro: id })

      if (!seguroFound) {
        throw new HttpException('No existe el seguro', HttpStatus.NOT_FOUND);//codigo 503
      }

      costoSeguro += Number(seguroFound.subtotalClienteSeg)
      ivaSeguro += Number(seguroFound.ivaTotalClienteSeg)
      totalSeguro += Number(seguroFound.totalClienteSeg)

      idCliente = Number(seguroFound.idClienteSeg)
      idSeguro = Number(seguroFound.idSeguro)

    }

    //ARMAMOS LOS DATOS DE LA FACTURA
    const addFacturaSac = {
      idTipoF: 1,
      idClienteF: Number(idCliente),
      subtotalF: Number(costoSeguro),
      ivaF: Number(ivaSeguro),
      totalF: Number(totalSeguro),
      abonadoF: 0,
      restaF: Number(totalSeguro),
      idEstatusF: 1
    }

    //CREAMOS LA SOLICITUD DE FACTURA
    const newFactura = this.facturaRepository.create(addFacturaSac);
    const facturaSave = await this.facturaRepository.save(newFactura);

    if (!facturaSave) {
      throw new HttpException('Error al registrar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    //RECORREMOS LOS IDS PARA ACTUALIZAR DATOS
    for (const id of ids) {

      //ACTUALIZAMOS EL ESTADO DEL SEGURO
      await this.seguroRepository.update(
        {
          idSeguro: id
        }, // Criterio: donde el ID esté en la lista userIds
        {
          idFacturaSeg: facturaSave.idFactura,
        } // Valores a actualizar
      )

    }

    return 'ok';
  }

  async procesarFacturasPue(ids: number[]) {

    //RECORREMOS CADA ID PARA OBTENER LOS DATOS
    for (const id of ids) {

      //OBTENEMOS LOS DATOS DE LA FACTURA
      const facturaFound = await this.facturaRepository.findOneBy({ idFactura: id });

      if (!facturaFound) {
        throw new HttpException('La factura no existe', HttpStatus.NOT_FOUND);//codigo 404
      }

      //ACTUALIZAMOS EL ESTADO DE LA FACTURA LOS PONEMOS COMO PAGADAS
      await this.facturaRepository.update(
        {
          idFactura: id
        }, // Criterio: donde el ID esté en la lista userIds
        {
          abonadoF: facturaFound.totalF,
          restaF: 0,
          idEstatusF: 3,
        } // Valores a actualizar
      )

    }

    return 'ok';
  }

  async facturasParaComplementosPago(ids: number[]) {

    const facturas: any = [];
    //RECORREMOS CADA ID PARA OBTENER LOS DATOS
    for (const idFactura of ids) {

      //OBTENEMOS LOS DATOS DE LA FACTURA
      const facturaFound = await this.facturaRepository.findOneBy({ idFactura: idFactura })

      if (!facturaFound) {
        throw new HttpException('No existe la factura', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
      }

      //OBTENEMOS LOS DATOS DEL SEGURO
      const seguroFound = await this.seguroRepository.findOneBy({ idFacturaSeg: facturaFound.idFactura })

      if (!seguroFound) {
        throw new HttpException('No existe el seguro', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
      }

      //OBTENEMOS LOS DATOS DEL CLIENTE BASE
      const clienteBaseFound = await this.clienteBaseRepository.findOneBy({ idClienteBase: seguroFound.idClienteBaseSeg })

      if (!clienteBaseFound) {
        throw new HttpException('No existe el cliente base', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
      }

      //OBTENEMOS LOS DATOS DEL CLIENTE BASE
      const clienteFound = await this.clienteRepository.findOneBy({ idCliente: seguroFound.idClienteSeg })

      if (!clienteFound) {
        throw new HttpException('No existe el cliente', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
      }

      facturas.push({
        idFactura: facturaFound.idFactura,
        folioLocalF: facturaFound.serieLocalF + '-' + facturaFound.folioLocalF,
        fechaAltaF: facturaFound.fechaAltaF,
        totalF: facturaFound.totalF,
        abonadoF: facturaFound.abonadoF,
        restaF: facturaFound.restaF,
        nomClienteBase: clienteBaseFound.nomClienteBase,
        nomCliente: clienteFound.nomCliente,
        rfcC: clienteFound.rfcC,
        numOperacionSafelinkSeg: seguroFound.numOperacionSafelinkSeg,
        numSeguridadSafelinkSeg: seguroFound.numSeguridadSafelinkSeg,
      });

    }

    return facturas;
  }

  async facturasSolicitudes(idFactura: number) {
    const facturaFound = await this.facturaRepository.findOneBy({ idFactura: idFactura })

    if (!facturaFound) {
      throw new HttpException('No existe la factura', HttpStatus.NOT_FOUND);//codigo 503
    }

    if (facturaFound.idTipoF == 1) {
      return this.seguroRepository.query(`SELECT idSeguro,idProveedorSeg,nomAsegurado,idTipoSolicitudSeg,idClienteBaseSeg,nomClienteBase,idBeneficiarioSeg,nomBeneficiario,rfcB,codigoPostalB,e4.nomEstado AS estadoB,municipioB,coloniaB,calleB,numExteriorB,numInteriorB,nomBeneficiarioDosSeg,numGuiaSeg,fechaCoberturaSeg,horaCoberturaSeg,fechaLlegadaSeg,nomLineaTransporteSeg,idLineaTransporteSeg,nomLineaTransporte,idVehiculoSeg,nomVehiculo,placasSeg,marcaSeg,serieSeg,colorSeg,modeloSeg,motorSeg,nomChoferSeg,idTransporteSeg,nomTransporte,idBuqueSeg,nomBuque,numViajeBuqueSeg,idEmbarqueSeg,nomEmbarque,isGpsSeg,isMalEstadoMercanciaSeg,isContinuidadTransitoSeg,idCarreteraSeg,nomCarretera,idTrasladoSeg,nomTraslado,idPaisOrigenSeg,p1.nomPais AS nomPaisOrigen,idPaisOrigenCoberturaSeg,p2.nomPais AS nomPaisOrigenCobertura,idPaisDestinoCoberturaSeg,p3.nomPais AS nomPaisDestinoCobertura,idEstadoOrigenCoberturaSeg,e1.nomEstado AS nomEstadoOrigenCobertura,idEstadoDestinoCoberturaSeg,e2.nomEstado AS nomEstadoDestinoCobertura,municipioOrigenCoberturaSeg,municipioDestinoCoberturaSeg,isRedondoSeg,idPaisDestinoRedondoSeg,p4.nomPais AS nomPaisDestinoRedondo,idEstadoDestinoRedondoSeg,e3.nomEstado AS nomEstadoDestinoRedondo,municipioDestinoRedondoSeg,rutaViajeSeg,idUbicacionBienesSeg,nomUbicacionBien,idPuertoCargaSeg,pa1.nomPuertoAeropuerto AS nomPuertoCarga,idPuertoDescargaSeg,pa2.nomPuertoAeropuerto AS nomPuertoDescarga,mercanciaSeg,idComoditySeg,nomComodity,isCargaSobredimensionadaSeg,idEmpaqueSeg,nomEmpaque,idMonedaSeg,nomMoneda,costoMercanciaSeg,tipoCambioMxnSeg,costoMercanciaMxnSeg,incrementalSeg,isContenedorAseguradoSeg,isRemolqueFullSeg,idTipoContenedorUnoSeg,numContenedorUnoSeg,idTamanoContenedorUnoSeg,c1.nomContenedor AS nomTamanoContenedorUno,idSumaAseguradaContenedorUnoSeg,sumaAseguradaContenedorUnoSeg,idTipoContenedorDosSeg,numContenedorDosSeg,idTamanoContenedorDosSeg,c2.nomContenedor AS nomTamanoContenedorDos,idSumaAseguradaContenedorDosSeg,sumaAseguradaContenedorDosSeg,observacionSeg,idClienteSeg,nomCliente,rfcC,correoC,nomFormaPago,idDomicilioClienteSeg,codigoPostalDC,e5.nomEstado AS estadoDC,municipioDC,coloniaDC,calleDC,numExteriorDC,numInteriorDC,subtotalProveedorSeg,ivaTotalProveedorSeg,totalProveedorSeg,cuotaAsignadaClienteSeg,isCuotaMinimaSeg,ivaAsignadoSeg,subtotalClienteSeg,ivaTotalClienteSeg,totalClienteSeg,idSeguroSafelinkSeg,numOperacionSafelinkSeg,numSeguridadSafelinkSeg,fechaCertificadoSeg,idCotizacionSeg,idFacturaSeg,serieLocalF,folioLocalF,idUsuarioSeg,nomUsuario,fechaAltaSeg,idEstatusSeg,isFijoSeg FROM seguros
    LEFT JOIN asegurados ON seguros.idProveedorSeg=asegurados.idAsegurado LEFT JOIN cliente_base ON seguros.idClienteBaseSeg=cliente_base.idClienteBase LEFT JOIN beneficiarios ON seguros.idBeneficiarioSeg=beneficiarios.idBeneficiario LEFT JOIN estados e4 ON beneficiarios.idEstadoB=e4.idEstado LEFT JOIN linea_transporte ON seguros.idLineaTransporteSeg=linea_transporte.idLineaTransporte LEFT JOIN vehiculos ON seguros.idVehiculoSeg=vehiculos.idVehiculo LEFT JOIN transportes ON seguros.idTransporteSeg=transportes.idTransporte LEFT JOIN buques ON seguros.idBuqueSeg=buques.idBuque LEFT JOIN embarques ON seguros.idEmbarqueSeg=embarques.idEmbarque LEFT JOIN carreteras ON seguros.idCarreteraSeg=carreteras.idCarretera LEFT JOIN traslados ON seguros.idTrasladoSeg=traslados.idTraslado LEFT JOIN paises p1 ON seguros.idPaisOrigenSeg=p1.idPais LEFT JOIN paises p2 ON seguros.idPaisOrigenCoberturaSeg=p2.idPais LEFT JOIN paises p3 ON seguros.idPaisDestinoCoberturaSeg=p3.idPais LEFT JOIN estados e1 ON seguros.idEstadoOrigenCoberturaSeg=e1.idEstado LEFT JOIN estados e2 ON seguros.idEstadoDestinoCoberturaSeg=e2.idEstado LEFT JOIN paises p4 ON seguros.idPaisDestinoRedondoSeg=p4.idPais LEFT JOIN estados e3 ON seguros.idEstadoDestinoRedondoSeg=e3.idEstado LEFT JOIN ubicaciones_bienes ON seguros.idUbicacionBienesSeg=ubicaciones_bienes.idUbicacionBien LEFT JOIN puerto_aeropuerto pa1 ON seguros.idPuertoCargaSeg=pa1.idPuertoAeropuerto LEFT JOIN puerto_aeropuerto pa2 ON seguros.idPuertoDescargaSeg=pa2.idPuertoAeropuerto LEFT JOIN comodities ON seguros.idComoditySeg=comodities.idComodity LEFT JOIN empaques ON seguros.idEmpaqueSeg=empaques.idEmpaque LEFT JOIN monedas ON seguros.idMonedaSeg=monedas.idMoneda LEFT JOIN contenedores c1 ON seguros.idTamanoContenedorUnoSeg=c1.idContenedor LEFT JOIN contenedores c2 ON seguros.idTamanoContenedorDosSeg=c2.idContenedor LEFT JOIN clientes ON seguros.idClienteSeg=clientes.idCliente LEFT JOIN forma_pago ON clientes.idFormaPagoC=forma_pago.idFormaPago LEFT JOIN domicilio_cliente ON seguros.idDomicilioClienteSeg=domicilio_cliente.idDomicilioCliente LEFT JOIN estados e5 ON domicilio_cliente.idEstadoDC=e5.idEstado LEFT JOIN facturas ON seguros.idFacturaSeg=facturas.idFactura LEFT JOIN usuarios ON seguros.idUsuarioSeg=usuarios.idUsuario WHERE idFacturaSeg=${idFactura}`);
    } else {
      return this.facturaRepository.query(`SELECT idFactura,idTipoF,idClienteF,numOperacionSafelinkSeg,numSeguridadSafelinkSeg,nomClienteBase,nomCliente,rfcC,correoC,diasVencimientoC,serieLocalF,folioLocalF,metodoPagoF,subtotalF,ivaF,totalF,uuidF,idComplementoPagoF,fechaAltaF,idEstatusF,isFijoF FROM facturas LEFT JOIN seguros ON facturas.idFactura=seguros.idFacturaSeg LEFT JOIN clientes ON facturas.idClienteF=clientes.idCliente LEFT JOIN cliente_base ON clientes.idClienteBaseC=cliente_base.idClienteBase LEFT JOIN domicilio_cliente ON seguros.idDomicilioClienteSeg=domicilio_cliente.idDomicilioCliente WHERE idComplementoPagoF=${idFactura}`)
    }
  }

  async getDataCliente(idFactura: number) {
    const facturaFound = await this.facturaRepository.findOneBy({ idFactura: idFactura })

    if (!facturaFound) {
      throw new HttpException('No existe la factura', HttpStatus.NOT_FOUND);//codigo 503
    }

    const dataClientes = await this.clienteRepository.query(`SELECT nomCliente,rfcC,correoC,nomRegimenFiscal,nomFormaPago FROM clientes INNER JOIN regimen_fiscal ON clientes.idRegimenFiscalC=regimen_fiscal.idRegimenFiscal INNER JOIN forma_pago ON clientes.idFormaPagoC=forma_pago.idFormaPago WHERE idCliente=${facturaFound.idClienteF}`);

    const dataCliente = dataClientes[0];

    return dataCliente;

  }

  async eliminarSolicitud(idFactura: number, idUsuarioReq) {

    //OBTENEMOS LOS DATOS DE LA FACTURA
    const facturaFound = await this.facturaRepository.findOneBy({ idFactura: idFactura })

    if (!facturaFound) {
      throw new HttpException('No existe la factura', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    //let facturaSave
    //VARIAS SOLICITUDES EN UNA FACTURA
    //if(!facturaFound.idSeguroF){

    //OBTENEMOS LOS DATOS DEL SEGURO
    const segurosFound = await this.seguroRepository.find({ where: { idFacturaSeg: facturaFound.idFactura } })

    for (const seguro of segurosFound) {

      //ACTUALIZAMOS EL ESTADO DEL SEGURO
      await this.seguroRepository.update(
        {
          idSeguro: seguro.idSeguro
        }, // Criterio: donde el ID esté en la lista userIds
        {
          idFacturaSeg: 0,
          idEstatusSeg: 3
        } // Valores a actualizar
      )

    }

    //UNA SOLICITUD EN FACTURA
    /* }else{

      await this.certificadoSeguroRepository.update(
        { 
          idSeguroCS:facturaFound.idSeguroF,
          idEstatusCS:3
        }, // Criterio: donde el ID esté en la lista userIds
        { 
          idFacturaCS: null,
          facturaCS: null,
          idEstatusCS: 2
        } // Valores a actualizar
      )

      //ACTUALIZAMOS EL ESTADO DEL SEGURO
      await this.seguroRepository.update(
        { 
          idSeguro:facturaFound.idSeguroF
        }, // Criterio: donde el ID esté en la lista userIds
        { idFacturaSeg: 0,
          idEstatusSeg:3
        } // Valores a actualizar
      ) 

    } */

    //ELIMINAMOS EL REGISTRO
    const deleteFactura = await this.facturaRepository.delete({
      idFactura: idFactura,
    });

    const bitacora = { idUsuarioB: idUsuarioReq, nomTablaB: 'FACTURAS', idAccionB: 5, idRegistroB: idFactura }

    return this.bitacoraService.registerBitacora(bitacora);

  }

  async cancelarFactura(cancelarFactura: CancelFacturaDto, idUsuarioReq) {

    //OBTENEMOS EL TOKEN DE SICOFI
    const tokenSicofi = await this.loginSicofi()

    //OBTENEMOS LOS DATOS DE LA FACTURA
    const facturaFound = await this.facturaRepository.findOneBy({ idFactura: cancelarFactura.idFactura })

    if (!facturaFound) {
      throw new HttpException('No existe la factura', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    //OBTENEMOS LOS DATOS DE LA FACTURA
    const motivoCancelacionFound = await this.motivoCancelacionRepository.findOneBy({ idMotivoCancelacion: cancelarFactura.idMotivoCancelacion })

    if (!motivoCancelacionFound) {
      throw new HttpException('No existe el motivo de cancelacion', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const cancelFactura = {
      usuario: process.env.CORREO_SICOFI!,
      contrasena: process.env.PASSWORD_SICOFI!,
      UUID: String(facturaFound.uuidF),
      Version: '4.0',
      MotivoCancelacion: motivoCancelacionFound.codigoMC,
    }

    let responseSicofi
    try {

      //CANCELAMOS LA FACTURA EN SICOFI
      responseSicofi = await axios.post(
        `${process.env.URL_SICOFI}/cancela`,
        cancelFactura, // body
        {
          headers: {
            'Authorization': `Bearer ${tokenSicofi}`
          },
          responseType: 'text',
        },
      );

    } catch (error) {
      this.throwErrorService.throwErrorService(
        'Cancelar factura',
        error,
        HttpStatus.UNAUTHORIZED
      );

    }

    //FACTURA
    if (facturaFound.idTipoF == 1) {

      //VARIAS SOLICITUDES EN UNA FACTURA
      //if(!facturaFound.idSeguroF){

      //OBTENEMOS LOS DATOS DEL SEGURO
      const segurosFound = await this.seguroRepository.find({ where: { idFacturaSeg: facturaFound.idFactura } })

      for (const seguro of segurosFound) {

        //ACTUALIZAMOS EL ESTADO DEL SEGURO
        await this.seguroRepository.update(
          {
            idSeguro: seguro.idSeguro
          }, // Criterio: donde el ID esté en la lista userIds
          {
            idFacturaSeg: 0,
            idEstatusSeg: 3
          } // Valores a actualizar
        )

      }

      //UNA SOLICITUD EN FACTURA
      /* }else{

        await this.certificadoSeguroRepository.update(
          { 
            idSeguroCS:facturaFound.idSeguroF,
          }, // Criterio: donde el ID esté en la lista userIds
          { 
            idFacturaCS: null,
            facturaCS: null,
            idEstatusCS: 2
          } // Valores a actualizar
        )

        //ACTUALIZAMOS EL ESTADO DEL SEGURO
        await this.seguroRepository.update(
          { 
            idSeguro:facturaFound.idSeguroF
          }, // Criterio: donde el ID esté en la lista userIds
          { idFacturaSeg: 0,
            idEstatusSeg:3
          } // Valores a actualizar
        ) 

      } */

      //COMPLEMENTO DE PAGO
    } else {

      //OBTENEMOS LOS DATOS DEL SEGURO
      const facturasFound = await this.facturaRepository.find({ where: { idComplementoPagoF: cancelarFactura.idFactura } })

      //ELIMINAMOS TODOS LOS PAGOS HECHOS DE LA TABLA PAGOS
      await this.facturasPagosService.delete(cancelarFactura.idFactura,idUsuarioReq)

      for (const factura of facturasFound) {

        //ACTUALIZAMOS EL ESTADO DEL SEGURO
        await this.facturaRepository.update(
          {
            idFactura: factura.idFactura
          }, // Criterio: donde el ID esté en la lista userIds
          {
            idComplementoPagoF: 0,
            idEstatusF: 2
          } // Valores a actualizar
        )

      }

    }

    //ELIMINAMOS EL REGISTRO
    const facturaSave = await this.facturaRepository.update(
      {
        idFactura: cancelarFactura.idFactura
      }, // Criterio: donde el ID esté en la lista userIds
      {
        idEstatusF: 0,
        xmlF: responseSicofi.data.acuse
      } // Valores a actualizar
    );

    const bitacora = { idUsuarioB: idUsuarioReq, nomTablaB: 'FACTURAS', idAccionB: 8, idRegistroB: cancelarFactura.idFactura }

    return this.bitacoraService.registerBitacora(bitacora);

  }

  //OBTENEMOS EL TOKEN MEDIANTE EL LOGIN O DE LA TABLA PROCESO
  async loginSicofi() {

    const tokenFound = await this.procesoRepository.findOneBy({ idProceso: 1 });

    if (!tokenFound) {
      throw new HttpException('No se pudo obtener el token', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const fechaHoy = this.getFechaHoy();

    let tokenSicofi, responseLogin
    if (fechaHoy != tokenFound.fechaProceso) {

      try {

        //LOGIN
        responseLogin = await axios.post(
          `${process.env.URL_SICOFI}/auth/token`,
          {}, // body
          {
            auth: {
              username: process.env.CORREO_SICOFI!,
              password: process.env.PASSWORD_SICOFI!,
            },
            headers: {
              'Content-Type': 'application/json',
              'Accept': 'application/json',
            },
          },
        );

      } catch (error) {

        this.throwErrorService.throwErrorService(
          'Obtener token de SICOFI',
          error,
          HttpStatus.UNAUTHORIZED
        );

      }

      tokenSicofi = responseLogin.data.token

      await this.procesoRepository.update(
        {
          idProceso: 1
        }, // Criterio: donde el ID esté en la lista userIds
        {
          fechaProceso: fechaHoy,
          tokenSicofi: tokenSicofi
        } // Valores a actualizar
      )

    } else {
      tokenSicofi = tokenFound.tokenSicofi
    }

    return tokenSicofi
  }

  //FECHA EN FORMATO AAAA/MM/DD
  getFechaHoy() {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Mexico_City',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).format(new Date());
  }

  //FECHA Y HORA 
  getDateTime() {
    return new Intl.DateTimeFormat('sv-SE', {
      timeZone: 'America/Mexico_City',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hourCycle: 'h23',
    }).format(new Date()).replace(' ', 'T');
  }

}
