import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { CreateFacturasDto } from './dto/create-facturas.dto';
import { UpdateFacturasDto } from './dto/update-facturas.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { XMLParser } from 'fast-xml-parser';
import { Facturas } from './entities/facturas.entity';
import { Bitacora } from 'src/bitacora/entities/bitacora.entity';
import { RegisterBitacoraFacturaDto } from './dto/register-bitacora-factura.dto';
import { Seguros } from 'src/seguros/entities/seguros.entity';
import { CertificadoSeguro } from 'src/certificado-seguro/entities/certificado-seguro.entity';
import axios from 'axios';
import { Proceso } from 'src/proceso/entities/proceso.entity';
import { format } from 'date-fns';
import { InicioFacturasSegurosDto } from './dto/inicio-factura-seguros.dto';
import { Clientes } from 'src/clientes/entities/clientes.entity';
import { FormaPago } from 'src/forma-pago/entities/forma-pago.entity';
import { ClaveProductoSat } from 'src/clave-producto-sat/entities/clave-producto-sat.entity';
import { UsoCfdi } from 'src/uso-cfdi/entities/uso-cfdi.entity';
import { Empresa } from 'src/empresa/entities/empresa.entity';
import { DomicilioCliente } from 'src/domicilio-cliente/entities/domicilio-cliente.entity';
import { CreateComplementoPagoDto } from './dto/create-complemento-pago.dto';
import { Console } from 'console';

const fechaActual = new Date();

/* const fechaHoy = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Mexico_City',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit'
}).format(new Date()); */

const fechaHoy = format(fechaActual, 'yyyy-MM-dd');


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

  constructor(@InjectRepository(Facturas) private facturaRepository:Repository<Facturas>,
  @InjectRepository(Empresa) private empresaRepository:Repository<Empresa>,
  @InjectRepository(Seguros) private seguroRepository:Repository<Seguros>,
  @InjectRepository(Clientes) private clienteRepository:Repository<Clientes>,
  @InjectRepository(DomicilioCliente) private domicilioClienteRepository:Repository<DomicilioCliente>,
  @InjectRepository(FormaPago) private formaPagoRepository:Repository<FormaPago>,
  @InjectRepository(ClaveProductoSat) private claveProductoSatRepository:Repository<ClaveProductoSat>,
  @InjectRepository(UsoCfdi) private usoCfdiRepository:Repository<UsoCfdi>,
  @InjectRepository(CertificadoSeguro) private certificadoSeguroRepository:Repository<CertificadoSeguro>,
  @InjectRepository(Proceso) private procesoRepository:Repository<Proceso>,
    @InjectRepository(Bitacora) private bitacoraRepository:Repository<Bitacora>){}

  async create(formFactura: CreateFacturasDto,idUsuarioReq) {

    //OBTENEMOS EL TOKEN DE SICOFI
    const tokenSicofi = await this.loginSicofi()

    //OBTENEMOS LOS DATOS DE LA EMPRESA
    const empresaFound=await this.empresaRepository.findOneBy({idEmpresa:1}); 

    //OBTENEMOS LOS DATOS DE LA FACTURA
    const facturaFound = await this.facturaRepository.findOneBy({idFactura:formFactura.idFactura})

    if(!facturaFound){
      throw new HttpException('No existe la factura', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    //OBTENEMOS LOS DATOS DEL CLIENTE
    const clienteFound = await this.clienteRepository.findOneBy({idCliente:facturaFound?.idClienteF})

    //OBTENEMOS LOS DATOS DE FORMA DE PAGO
    const formaPagoFound = await this.formaPagoRepository.findOneBy({idFormaPago:formFactura.idFormaPagoF})

    //OBTENEMOS LOS DATOS DE FORMA DE PAGO
    const claveProductoSatFound = await this.claveProductoSatRepository.findOneBy({idClaveProductoSat:formFactura.idClaveProductoF})

    //OBTENEMOS LOS DATOS DEL USO DEL CFDI
    const usoCfdiFound = await this.usoCfdiRepository.findOneBy({idUsoCfdi:formFactura.idUsoCfdiF})

    const lastFactura = await this.facturaRepository.query(
      `SELECT folioLocalF FROM facturas ORDER BY folioLocalF DESC LIMIT 1`
    );

    const ultimoFolio = lastFactura[0];

    const baseFolio = ultimoFolio?.folioLocalF ?? empresaFound?.folioE ?? 0;

    const numFolio = Number(baseFolio) + 1;

    let facturaSave
    //VARIAS SOLICITUDES EN UNA FACTURA
    if(!facturaFound?.idSeguroF){

      //OBTENEMOS LOS DATOS DEL SEGURO
      const segurosFound = await this.seguroRepository.find({where:{idFacturaSeg:facturaFound?.idFactura}})

      const numOperacionSafeLinkSeg = segurosFound
        .map(s => s.numOperacionSafeLinkSeg)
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
      const mensajeFacturaPdf = `AMPARADO POR EL CERTIFICADO No. ${
        numOperacionSafeLinkSeg?.join(', ')
      }, No. GUÍA DE EMBARQUE / BL / PEDIMENTO: ${
        numGuiaSeg?.join(', ')
      }${
        numContenedorUnoSeg?.length
          ? `, No. DE CONTENEDORES: ${numContenedorUnoSeg.join(', ')}`
          : ''
      }${
        numContenedorDosSeg?.length
          ? `, ${numContenedorDosSeg.join(', ')}`
          : ''
      }`;

      const addFactura={
          usuario:process.env.CORREO_SICOFI!,
          contrasena:process.env.PASSWORD_SICOFI!,
          DatosCFDI40: {
              Serie: String(empresaFound?.serieE),
              Folio: String(numFolio),
              Fecha: fechaActual,
              FormadePago: String(formaPagoFound?.claveFormaPago),
              Subtotal: Number(facturaFound?.subtotalF),
              Moneda: "MXN",//no cambia
              Total: Number(facturaFound?.totalF),
              Descuento:"0.00",
              TipodeComprobante: "FA",//no cambia
              MetodoPago: formFactura.metodoPagoF,
              LugarDeExpedicion: String(empresaFound?.codigoPostalE),
              MensajePDF: mensajeFacturaPdf,
              Exportacion:"01"//no cambia
          },
          ReceptorCFDI40: {
              RFC: String(clienteFound?.rfcC),
              RazonSocial: String(clienteFound?.nomCliente),
              UsoCfdi: String(usoCfdiFound?.claveCfdi),
              DomicilioFiscalReceptor: String(clienteFound?.codigoPostalC),
              RegimenFiscalReceptor: String(clienteFound?.idRegimenFiscalC),
              Email: String(clienteFound?.correoC)
          },
          ConceptosCFDI40: {
              Conceptos: [
                  {
                      ClaveProdServ: String(claveProductoSatFound?.claveCPS),
                      Cantidad: "1",//no cambia
                      ClaveUnidad: String(claveProductoSatFound?.claveUnidadCPS),
                      Unidad: String(claveProductoSatFound?.unidadCPS),
                      Descripcion: String(claveProductoSatFound?.descripcionCPS),
                      ValorUnitario: Number(facturaFound?.subtotalF),
                      Importe: Number(facturaFound?.subtotalF),
                      Descuento:"0.00",
                      ObjetoImp: "02", //cuando es complemento de pago es 01
                      Traslados: [
                          {
                              Base: Number(facturaFound?.subtotalF),//no cambia
                              Impuesto: "002",//no cambia
                              TipoFactor: "Tasa",//no cambia
                              TasaOCuota: 0.160000,//no cambia
                              Importe: Number(facturaFound?.ivaF)
                          }
                      ]
                  }
              ]
          }
      }

      //FACTURAR
      const responseSicofi = await axios.post(
        `${process.env.URL_SICOFI}/comprobante40/factura40`,
        addFactura, // body
        {
          headers: {
            'Authorization':`Bearer ${tokenSicofi}`
          },
          responseType: 'text',
        },
      );

      const facturaData = parseCFDI(responseSicofi.data);

      const addFacturaSac={
        serieLocalF: String(empresaFound?.serieE),
        folioLocalF: String(numFolio),
        fechaFacturaF: facturaData.fecha,
        idFormaPagoF: Number(formaPagoFound?.idFormaPago),
        metodoPagoF: formFactura.metodoPagoF,
        idClaveProductoF: Number(claveProductoSatFound?.idClaveProductoSat),
        uuidF: facturaData.uuid,
        fechaTimbradoF: facturaData.fechaTimbrado,
        certificadoSatF: facturaData.certificadoSAT,
        certificadoEmisorF: facturaData.certificadoEmisor,
        selloCfdiF: facturaData.selloCFDI,
        selloSatF: facturaData.selloSAT,
        cadenaOriginalF: facturaData.cadenaOriginal,
        qrDataF: facturaData.qrData,
        objetoImpF: '02',
        lugarExpedicionF: String(empresaFound?.codigoPostalE),
        xmlF:responseSicofi.data,
        idEstatusF:2
      }

      const facturaUpdate= Object.assign(facturaFound,addFacturaSac);
      facturaSave=await this.facturaRepository.save(facturaUpdate);

      if(!facturaSave){
        throw new HttpException('Error al registrar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
      }

      const factura = addFacturaSac.serieLocalF + ' - ' + addFacturaSac.folioLocalF

      for (const seguro of segurosFound){
        //ACTUALIZAMOS EL ESTADO DEL CERTIFICADO
        await this.certificadoSeguroRepository.update(
          { 
            idSeguroCS:seguro?.idSeguro,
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
            idSeguro:seguro?.idSeguro
          }, // Criterio: donde el ID esté en la lista userIds
          { idFacturaSeg: facturaSave.idFactura,
            idEstatusSeg:4
          } // Valores a actualizar
        ) 
      }

    //UNA SOLA SOLICITUD
    }else{

      //OBTENEMOS LOS DATOS DEL SEGURO
      const seguroFound = await this.seguroRepository.findOneBy({idSeguro:facturaFound.idSeguroF})

      //MENSAJE EN FACTURA
      const mensajeFacturaPdf=`AMPARADO POR EL CERTIFICADO No. ${seguroFound?.numOperacionSafeLinkSeg}, No. GUÍA DE EMBARQUE / BL / PEDIMENTO: ${seguroFound?.numGuiaSeg}, ${seguroFound?.numContenedorUnoSeg ? `No. DE CONTENEDORES: ${seguroFound?.numContenedorUnoSeg}` : ''} ${seguroFound?.numContenedorDosSeg ? `, ${seguroFound?.numContenedorDosSeg}` : ''}`
      
      const addFactura=
          {
          usuario:process.env.CORREO_SICOFI!,
          contrasena:process.env.PASSWORD_SICOFI!,
          DatosCFDI40: {
              Serie: String(empresaFound?.serieE),
              Folio: String(numFolio),
              Fecha: fechaActual,
              FormadePago: String(formaPagoFound?.claveFormaPago),
              Subtotal: Number(facturaFound?.subtotalF),
              Moneda: "MXN",//no cambia
              Total: Number(facturaFound?.totalF),
              Descuento:"0.00",
              TipodeComprobante: "FA",//no cambia
              MetodoPago: formFactura.metodoPagoF,
              LugarDeExpedicion: String(empresaFound?.codigoPostalE),
              MensajePDF: mensajeFacturaPdf,
              Exportacion:"01"//no cambia
          },
          ReceptorCFDI40: {
              RFC: String(clienteFound?.rfcC),
              RazonSocial: String(clienteFound?.nomCliente),
              UsoCfdi: String(usoCfdiFound?.claveCfdi),
              DomicilioFiscalReceptor: String(clienteFound?.codigoPostalC),
              RegimenFiscalReceptor: String(clienteFound?.idRegimenFiscalC),
              Email: String(clienteFound?.correoC)
          },
          ConceptosCFDI40: {
              Conceptos: [
                  {
                      ClaveProdServ: String(claveProductoSatFound?.claveCPS),
                      Cantidad: "1",//no cambia
                      ClaveUnidad: String(claveProductoSatFound?.claveUnidadCPS),
                      Unidad: String(claveProductoSatFound?.unidadCPS),
                      Descripcion: String(claveProductoSatFound?.descripcionCPS),
                      ValorUnitario: Number(facturaFound?.subtotalF),
                      Importe: Number(facturaFound?.subtotalF),
                      Descuento:"0.00",
                      ObjetoImp: "02", //cuando es complemento de pago es 01
                      Traslados: [
                          {
                              Base: Number(facturaFound?.subtotalF),//no cambia
                              Impuesto: "002",//no cambia
                              TipoFactor: "Tasa",//no cambia
                              TasaOCuota: 0.160000,//no cambia
                              Importe: Number(facturaFound?.ivaF)
                          }
                      ]
                  }
              ]
          }
      }

      //FACTURAR
      const responseSicofi = await axios.post(
        `${process.env.URL_SICOFI}/comprobante40/factura40`,
        addFactura, // body
        {
          headers: {
            'Authorization':`Bearer ${tokenSicofi}`
          },
          responseType: 'text',
        },
      );

      const facturaData = parseCFDI(responseSicofi.data);

      const addFacturaSac={
        serieLocalF: String(empresaFound?.serieE),
        folioLocalF: String(numFolio),
        fechaFacturaF: facturaData.fecha,
        idFormaPagoF: Number(formaPagoFound?.idFormaPago),
        metodoPagoF: formFactura.metodoPagoF,
        idClaveProductoF: Number(claveProductoSatFound?.idClaveProductoSat),
        uuidF: facturaData.uuid,
        fechaTimbradoF: facturaData.fechaTimbrado,
        certificadoSatF: facturaData.certificadoSAT,
        certificadoEmisorF: facturaData.certificadoEmisor,
        selloCfdiF: facturaData.selloCFDI,
        selloSatF: facturaData.selloSAT,
        cadenaOriginalF: facturaData.cadenaOriginal,
        qrDataF: facturaData.qrData,
        objetoImpF: '02',
        lugarExpedicionF: String(empresaFound?.codigoPostalE),
        xmlF:responseSicofi.data,
        idEstatusF:2
      }

      const facturaUpdate= Object.assign(facturaFound,addFacturaSac);
      facturaSave=await this.facturaRepository.save(facturaUpdate);

      if(!facturaSave){
        throw new HttpException('Error al registrar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
      }

      //ACTUALIZAMOS EL ESTADO DEL CERTIFICADO
      const factura = addFacturaSac.serieLocalF + ' - ' + addFacturaSac.folioLocalF
      await this.certificadoSeguroRepository.update(
        { 
          idSeguroCS:seguroFound?.idSeguro,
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
          idSeguro:seguroFound?.idSeguro
        }, // Criterio: donde el ID esté en la lista userIds
        { idFacturaSeg: facturaSave.idFactura,
          idEstatusSeg:4
        } // Valores a actualizar
      )

    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'FACTURAS',idAccionB:1,idRegistroB:facturaSave.idFactura}
    await this.registerBitacora(bitacora);  

    return 'ok'

  }

  async createFacturaSeguros(dateIniciarFactura: InicioFacturasSegurosDto,idUsuarioReq) {

    //OBTENEMOS EL TOKEN DE SICOFI
    const tokenSicofi = await this.loginSicofi()

    //OBTENEMOS LOS DATOS DE LA EMPRESA
    const empresaFound=await this.empresaRepository.findOneBy({idEmpresa:1}); 

    //OBTENEMOS LOS DATOS DEL SEGURO
    const seguroFound = await this.seguroRepository.findOneBy({idSeguro:dateIniciarFactura.idSeguroF})

    //OBTENEMOS LOS DATOS DEL CLIENTE
    const clienteFound = await this.clienteRepository.findOneBy({idCliente:dateIniciarFactura.idClienteF})

    //OBTENEMOS LOS DATOS DEL CLIENTE
    const domicilioClienteFound = await this.domicilioClienteRepository.findOneBy({idDomicilioCliente:seguroFound?.idDomicilioClienteSeg})

    //OBTENEMOS LOS DATOS DE FORMA DE PAGO
    const formaPagoFound = await this.formaPagoRepository.findOneBy({idFormaPago:dateIniciarFactura.idFormaPagoF})

    //OBTENEMOS LOS DATOS DE FORMA DE PAGO
    const claveProductoSatFound = await this.claveProductoSatRepository.findOneBy({idClaveProductoSat:dateIniciarFactura.idClaveProductoF})

    //OBTENEMOS LOS DATOS DEL USO DEL CFDI
    const usoCfdiFound = await this.usoCfdiRepository.findOneBy({idUsoCfdi:dateIniciarFactura.idUsoCfdiF})

    //MENSAJE EN FACTURA
    const mensajeFacturaPdf=`AMPARADO POR EL CERTIFICADO No. ${seguroFound?.numOperacionSafeLinkSeg}, No. GUÍA DE EMBARQUE / BL / PEDIMENTO: ${seguroFound?.numGuiaSeg}, ${seguroFound?.numContenedorUnoSeg ? `No. DE CONTENEDORES: ${seguroFound?.numContenedorUnoSeg}` : ''} ${seguroFound?.numContenedorDosSeg ? `, ${seguroFound?.numContenedorDosSeg}` : ''}`

    const lastFactura = await this.facturaRepository.query(
      `SELECT folioLocalF FROM facturas ORDER BY folioLocalF DESC LIMIT 1`
    );

    const ultimoFolio = lastFactura[0];

    const baseFolio = ultimoFolio?.folioLocalF ?? empresaFound?.folioE ?? 0;

    const numFolio = Number(baseFolio) + 1;
    
    const addFactura=
        {
        usuario:process.env.CORREO_SICOFI!,
        contrasena:process.env.PASSWORD_SICOFI!,
        DatosCFDI40: {
            Serie: String(empresaFound?.serieE),
            Folio: String(numFolio),
            Fecha: fechaActual,
            FormadePago: String(formaPagoFound?.claveFormaPago),
            Subtotal: Number(seguroFound?.costoPrimaCobradaSinIvaSeg),
            Moneda: "MXN",//no cambia
            Total: Number(seguroFound?.costoPrimaCobradaClienteSeg),
            Descuento:"0.00",
            TipodeComprobante: "FA",//no cambia
            MetodoPago: dateIniciarFactura.metodoPagoF,
            LugarDeExpedicion: String(empresaFound?.codigoPostalE),
            MensajePDF: mensajeFacturaPdf,
            Exportacion:"01"//no cambia
        },
        ReceptorCFDI40: {
            RFC: String(clienteFound?.rfcC),
            RazonSocial: String(clienteFound?.nomCliente),
            UsoCfdi: String(usoCfdiFound?.claveCfdi),
            DomicilioFiscalReceptor: String(clienteFound?.codigoPostalC),
            RegimenFiscalReceptor: String(clienteFound?.idRegimenFiscalC),
            Email: String(clienteFound?.correoC)
        },
        ConceptosCFDI40: {
            Conceptos: [
                {
                    ClaveProdServ: String(claveProductoSatFound?.claveCPS),
                    Cantidad: "1",//no cambia
                    ClaveUnidad: String(claveProductoSatFound?.claveUnidadCPS),
                    Unidad: String(claveProductoSatFound?.unidadCPS),
                    Descripcion: String(claveProductoSatFound?.descripcionCPS),
                    ValorUnitario: Number(seguroFound?.costoPrimaCobradaSinIvaSeg),
                    Importe: Number(seguroFound?.costoPrimaCobradaSinIvaSeg),
                    Descuento:"0.00",
                    ObjetoImp: "02", //cuando es complemento de pago es 01
                    Traslados: [
                        {
                            Base: Number(seguroFound?.costoPrimaCobradaSinIvaSeg),//no cambia
                            Impuesto: "002",//no cambia
                            TipoFactor: "Tasa",//no cambia
                            TasaOCuota: 0.160000,//no cambia
                            Importe: Number(seguroFound?.ivaPrimaCobradaClienteSeg)
                        }
                    ]
                }
            ]
        }
    }

    //FACTURAR
    const responseSicofi = await axios.post(
      `${process.env.URL_SICOFI}/comprobante40/factura40`,
      addFactura, // body
      {
        headers: {
          'Authorization':`Bearer ${tokenSicofi}`
        },
        responseType: 'text',
      },
    );


    const facturaData = parseCFDI(responseSicofi.data);

    const addFacturaSac={
      idTipoF:1,
      idSeguroF:Number(seguroFound?.idSeguro),
      idClienteF: Number(clienteFound?.idCliente),
      serieLocalF: String(empresaFound?.serieE),
      folioLocalF: String(numFolio),
      fechaFacturaF: facturaData.fecha,
      idFormaPagoF: Number(formaPagoFound?.idFormaPago),
      metodoPagoF: dateIniciarFactura.metodoPagoF,
      subtotalF: Number(seguroFound?.costoPrimaCobradaSinIvaSeg),
      ivaF: Number(seguroFound?.ivaPrimaCobradaClienteSeg),
      totalF: Number(seguroFound?.costoPrimaCobradaClienteSeg),
      idClaveProductoF: Number(claveProductoSatFound?.idClaveProductoSat),
      uuidF: facturaData.uuid,
      fechaTimbradoF: facturaData.fechaTimbrado,
      certificadoSatF: facturaData.certificadoSAT,
      certificadoEmisorF: facturaData.certificadoEmisor,
      selloCfdiF: facturaData.selloCFDI,
      selloSatF: facturaData.selloSAT,
      cadenaOriginalF: facturaData.cadenaOriginal,
      qrDataF: facturaData.qrData,
      objetoImpF: '02',
      lugarExpedicionF: String(empresaFound?.codigoPostalE),
      xmlF:responseSicofi.data,
      idEstatusF:2
    }

    const newFactura= this.facturaRepository.create(addFacturaSac);
    const facturaSave=await this.facturaRepository.save(newFactura);

    if(!facturaSave){
      throw new HttpException('Error al registrar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    //ACTUALIZAMOS EL ESTADO DEL CERTIFICADO
    const factura = addFacturaSac.serieLocalF + ' - ' + addFacturaSac.folioLocalF
    await this.certificadoSeguroRepository.update(
      { 
        idSeguroCS:seguroFound?.idSeguro,
        idEstatusCS:2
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
        idSeguro:seguroFound?.idSeguro
      }, // Criterio: donde el ID esté en la lista userIds
      { idFacturaSeg: facturaSave.idFactura,
        idEstatusSeg:4
      } // Valores a actualizar
    ) 

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'FACTURAS',idAccionB:1,idRegistroB:facturaSave.idFactura}
    await this.registerBitacora(bitacora); 

    return 'ok'

  }

  async createComplementoPago(ids: number[],idUsuarioReq){

    //OBTENEMOS EL TOKEN DE SICOFI
    const tokenSicofi = await this.loginSicofi()

    //OBTENEMOS LOS DATOS DE LA EMPRESA
    const empresaFound=await this.empresaRepository.findOneBy({idEmpresa:1}); 

    const lastFactura = await this.facturaRepository.query(
      `SELECT folioLocalF FROM facturas ORDER BY folioLocalF DESC LIMIT 1`
    );

    const ultimoFolio = lastFactura[0];

    const baseFolio = ultimoFolio?.folioLocalF ?? empresaFound?.folioE ?? 0;

    const numFolio = Number(baseFolio) + 1;

    let idCliente,subtotalFacturas=0,ivaFacturas=0,totalFacturas=0
    const doctoRelacionadoVar:any = [];
    let claveProductoSatFound

    //RECORREMOS TODOS LOS IDS DE LAS FACTURAS
    for(const idFactura of ids){

      //OBTENEMOS LOS DATOS DE LA FACTURA
      const facturaFound = await this.facturaRepository.findOneBy({idFactura:idFactura})

      if(!facturaFound){
        throw new HttpException('No existe la factura', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
      }

      //OBTENEMOS LOS DATOS DE FORMA DE PAGO
      claveProductoSatFound = await this.claveProductoSatRepository.findOneBy({idClaveProductoSat:Number(facturaFound.idClaveProductoF)})

      idCliente=facturaFound.idClienteF

      subtotalFacturas+=Number(facturaFound.subtotalF)
      ivaFacturas+=Number(facturaFound.ivaF)
      totalFacturas+=Number(facturaFound.totalF)

      doctoRelacionadoVar.push({
          IdDocumento: String(facturaFound.uuidF),
          Serie: String(facturaFound.serieLocalF),
          Folio: String(facturaFound.folioLocalF),
          MonedaDR: 'MXN',
          EquivalenciaDR: 1,
          NumParcialidad: 1, // o la parcialidad que corresponda
          ImpSaldoAnt: Number(facturaFound.totalF),
          ImpPagado: Number(facturaFound.totalF),
          ImpSaldoInsoluto: 0,
          ObjetoImpDR: "02",
          TotalTraslados: Number(facturaFound.ivaF),
          TotalRetenidos: 0,
          ImpuestosDR: {
              TrasladosDR40: [
                  {
                      BaseDR: Number(facturaFound.subtotalF),
                      ImpuestoDR: "002",
                      TipoFactorDR: "Tasa",
                      TasaOCuotaDR: 0.160000,
                      ImporteDR: Number(facturaFound.ivaF)
                  }
              ]
          }
      });

    }

    //OBTENEMOS LOS DATOS DEL CLIENT
    const clienteFound = await this.clienteRepository.findOneBy({idCliente:idCliente})

    //OBTENEMOS LOS DATOS DE FORMA DE PAGO
    const formaPagoFound = await this.formaPagoRepository.findOneBy({idFormaPago:clienteFound?.idFormaPagoC})

    const addComplementoPago= {
          usuario:process.env.CORREO_SICOFI!,
          contrasena:process.env.PASSWORD_SICOFI!,
          DatosCFDI: {
              Serie: String(empresaFound?.serieE),
              Folio: String(numFolio),
              Fecha: fechaActual,
              FormadePago: String(formaPagoFound?.claveFormaPago),
              Subtotal: 0,
              Moneda: "XXX",//no cambia
              Total: 0,
              Descuento:"0.00",
              TipodeComprobante: "P",//no cambia
              MetodoPago: 'PUE',
              LugarDeExpedicion: String(empresaFound?.codigoPostalE),
              //MensajePDF: mensajeFacturaPdf,
              Exportacion:"01"//no cambia
          },
          ReceptorCFDI: {
            RFC: String(clienteFound?.rfcC),
            RazonSocial: String(clienteFound?.nomCliente),
            UsoCfdi: 'CP01',
            DomicilioFiscalReceptor: String(clienteFound?.codigoPostalC),
            RegimenFiscalReceptor: String(clienteFound?.idRegimenFiscalC),
            Email: String(clienteFound?.correoC)
          },
          Pagos: {
              Totales: {
                  TotalRetencionesIVA: 0.0,
                  TotalRetencionesISR: 0.0,
                  TotalRetencionesIEPS: 0.0,
                  TotalTrasladosBaseIVA16: Number(subtotalFacturas),
                  TotalTrasladosImpuestoIVA16: Number(ivaFacturas),
                  TotalTrasladosBaseIVA8: 0.0,
                  TotalTrasladosImpuestoIVA8: 0.0,
                  TotalTrasladosBaseIVA0: 0.0,
                  TotalTrasladosImpuestoIVA0: 0.0,
                  TotalTrasladosBaseIVAExento: 0.0,
                  MontoTotalPagos: Number(totalFacturas)
              },
              CFDIPagos40: [
                  {
                      FechaPago: fechaActual,
                      FechaPagoManual: "",
                      FormaDePagoP: String(formaPagoFound?.claveFormaPago),
                      MonedaP: "MXN",
                      TipoCambioP: 1.0,
                      Monto: Number(totalFacturas),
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
                                  BaseP: Number(subtotalFacturas),
                                  ImpuestoP: "002",
                                  TipoFactorP: "Tasa",
                                  TasaOCuotaP: 0.16,
                                  ImporteP: Number(ivaFacturas)
                              }
                          ]
                      }
                  }
              ]
          }
      }

    //FACTURAR
      const responseSicofi = await axios.post(
        `${process.env.URL_SICOFI}/comprobante40/pagos40`,
        addComplementoPago, // body
        {
          headers: {
            'Authorization':`Bearer ${tokenSicofi}`
          },
          responseType: 'text',
        },
      );

      const respuesta = JSON.parse(responseSicofi.data);

      const facturaData = parseCFDI(respuesta.xml);

      const addFacturaSac={
        idTipoF:2,
        idClienteF: Number(clienteFound?.idCliente),
        serieLocalF: String(empresaFound?.serieE),
        folioLocalF: String(numFolio),
        fechaFacturaF: facturaData.fecha,
        idFormaPagoF: Number(formaPagoFound?.idFormaPago),
        metodoPagoF: 'PUE',
        subtotalF: Number(subtotalFacturas),
        ivaF: Number(ivaFacturas),
        totalF: Number(totalFacturas),
        idClaveProductoF: Number(claveProductoSatFound?.idClaveProductoSat),
        uuidF: facturaData.uuid,
        fechaTimbradoF: facturaData.fechaTimbrado,
        certificadoSatF: facturaData.certificadoSAT,
        certificadoEmisorF: facturaData.certificadoEmisor,
        selloCfdiF: facturaData.selloCFDI,
        selloSatF: facturaData.selloSAT,
        cadenaOriginalF: facturaData.cadenaOriginal,
        qrDataF: facturaData.qrData,
        objetoImpF: '02',
        lugarExpedicionF: String(empresaFound?.codigoPostalE),
        xmlF:responseSicofi.data,
        idEstatusF:3
      }

      const newFactura= this.facturaRepository.create(addFacturaSac);
      const facturaSave=await this.facturaRepository.save(newFactura);

      if(!facturaSave){
        throw new HttpException('Error al registrar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
      }

      //RECORREMOS TODOS LOS IDS DE LAS FACTURAS
      for(const idFactura of ids){

        //OBTENEMOS LOS DATOS DE LA FACTURA
        const facturaFound = await this.facturaRepository.findOneBy({idFactura:idFactura})

        if(!facturaFound){
          throw new HttpException('No existe la factura', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
        }

        //ACTUALIZAMOS EL ESTADO DE LA FACTURA
        await this.facturaRepository.update(
          { 
            idFactura:facturaFound.idFactura
          }, // Criterio: donde el ID esté en la lista userIds
          { idComplementoPagoF: facturaSave.idFactura,
            idEstatusF:3
          } // Valores a actualizar
        )

      }  

      return 'ok'

  }

  findAll() {
    return this.facturaRepository.query(`SELECT idFactura,idTipoF,idSeguroF,idClienteF,numOperacionSafeLinkSeg,numSeguridadSafeLinkSeg,nomClienteBase,nomCliente,rfcC,correoC,diasVencimientoC,serieLocalF,folioLocalF,metodoPagoF,subtotalF,ivaF,totalF,uuidF,idComplementoPagoF,fechaAltaF,idEstatusF,fijarF FROM facturas LEFT JOIN seguros ON facturas.idSeguroF=seguros.idSeguro LEFT JOIN clientes ON facturas.idClienteF=clientes.idCliente LEFT JOIN cliente_base ON clientes.idClienteBaseC=cliente_base.idClienteBase LEFT JOIN domicilio_cliente ON seguros.idDomicilioClienteSeg=domicilio_cliente.idDomicilioCliente ORDER BY fijarF DESC, idFactura DESC`)
  }

  async findOneId(idFactura:number){
    return await this.facturaRepository.findOneBy({idFactura:idFactura})
  }

  async fijarFactura(idFactura: number) {

    const facturaFound=await this.facturaRepository.findOneBy({idFactura:idFactura});

    if(!facturaFound){
      throw new HttpException('La factura no existe', HttpStatus.NOT_FOUND);//codigo 404
    }
    
    let fijarFactura
    if(facturaFound.fijarF==0){
      fijarFactura=1
    }else{
      fijarFactura=0
    }    

    //ACTUALIZAMOS EL DATO DE FIJAR O NO
    await this.facturaRepository.update(
      { 
        idFactura:idFactura
      }, // Criterio: donde el ID esté en la lista userIds
      { fijarF: fijarFactura} // Valores a actualizar
    )

    return fijarFactura;
  }

  async solicitarFactura(ids: number[]) {

    //VERIFIFCAR SI ES UN ELEMENTO PARA HACER LA SOLICITUD INDIVIDUAL
    //HACER LA SOLICITUD PARA VARIAS
    //MODIFICAR LOS ESTATUS DE LOS CERTIFICADOS

    let costoSeguro=0,ivaSeguro=0,totalSeguro=0,idCliente=0,idSeguro


    //RECORREMOS CADA ID PARA OBTENER LOS DATOS
    for (const id of ids){

      //OBTENEMOS LOS DATOS DEL SEGURO
      const seguroFound = await this.seguroRepository.findOneBy({idSeguro:id})

      costoSeguro+=Number(seguroFound?.costoPrimaCobradaSinIvaSeg)
      ivaSeguro+=Number(seguroFound?.ivaPrimaCobradaClienteSeg)
      totalSeguro+=Number(seguroFound?.costoPrimaCobradaClienteSeg)

      idCliente=Number(seguroFound?.idClienteSeg)
      idSeguro=Number(seguroFound?.idSeguro)

    }

    //ARMAMOS LOS DATOS DE LA FACTURA
    const addFacturaSac={
      idTipoF:1,
      idSeguroF: ids.length===1 ? idSeguro : null,
      idClienteF: Number(idCliente),
      subtotalF: Number(costoSeguro),
      ivaF: Number(ivaSeguro),
      totalF: Number(totalSeguro),
      idEstatusF:1
    }

    //CREAMOS LA SOLICITUD DE FACTURA
    const newFactura= this.facturaRepository.create(addFacturaSac);
    const facturaSave=await this.facturaRepository.save(newFactura);

    if(!facturaSave){
      throw new HttpException('Error al registrar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    //RECORREMOS LOS IDS PARA ACTUALIZAR DATOS
    for (const id of ids){

      await this.certificadoSeguroRepository.update(
        { 
          idSeguroCS:id,
          idEstatusCS:2
        }, // Criterio: donde el ID esté en la lista userIds
        { 
          idFacturaCS: facturaSave.idSeguroF,
          idEstatusCS: 3
        } // Valores a actualizar
      )

      //ACTUALIZAMOS EL ESTADO DEL SEGURO
      await this.seguroRepository.update(
        { 
          idSeguro:id
        }, // Criterio: donde el ID esté en la lista userIds
        { idFacturaSeg: facturaSave.idFactura,
        } // Valores a actualizar
      ) 

    } 

    return 'ok';
  }

  async procesarFacturasPue(ids: number[]) {

    //RECORREMOS CADA ID PARA OBTENER LOS DATOS
    for (const id of ids){

      //ACTUALIZAMOS EL ESTADO DE LA FACTURA LOS PONEMOS COMO PAGADAS
      await this.facturaRepository.update(
        { 
          idFactura:id
        }, // Criterio: donde el ID esté en la lista userIds
        { idEstatusF: 3,
        } // Valores a actualizar
      ) 

    }

    return 'ok';
  }

  async facturasSolicitudes(idFactura:number) {
    const facturaFound = await this.facturaRepository.findOneBy({idFactura:idFactura})

    if(facturaFound?.idTipoF==1){
      return this.seguroRepository.query(`SELECT idSeguro,idProveedorSeg,idClienteBaseSeg,nomClienteBase,idBeneficiarioSeg,nomBeneficiario,rfcB,codigoPostalB,e4.nomEstado AS estadoB,municipioB,coloniaB,calleB,numExteriorB,numInteriorB,nomBeneficiarioDosSeg,numGuiaSeg,idCargaViajaSeg,idCargaViajaDosSeg,remolqueFullSeg,cargaSobredimensionadaSeg,aseguraContenedorSeg,fechaCoberturaSeg,horaCoberturaSeg,fechaLlegadaSeg,numCajaSeg,calcularCajaSeg,numContenedorUnoSeg,idTipoContenedorUnoSeg,idCantidadContenedorUnoSeg,c1.nomContenedor AS nomContenedorUno,calcularContenedorUnoSeg,numContenedorDosSeg,idTipoContenedorDosSeg,idCantidadContenedorDosSeg,c2.nomContenedor AS nomContenedorDos,calcularContenedorDosSeg,nomLineaTransporteSeg,idLineaTransporteSeg,nomLineaTransporte,idVehiculoSeg,nomVehiculo,placasSeg,marcaSeg,serieSeg,colorSeg,modeloSeg,aceptoModeloSeg,motorSeg,nomChoferSeg,idTransporteSeg,nomTransporte,idBuqueSeg,nomBuque,numViajeBuqueSeg,idEmbarqueSeg,nomEmbarque,tieneGpsSeg,idTrasladoSeg,nomTraslado,idPaisOrigenSeg,p1.nomPais AS nomPaisOrigen,referenciaSeg,idPaisOrigenCoberturaSeg,p2.nomPais AS nomPaisOrigenCobertura,idPaisDestinoCoberturaSeg,p3.nomPais AS nomPaisDestinoCobertura,municipioOrigenCoberturaSeg,municipioDestinoCoberturaSeg,redondoSeg,idPaisDestinoRedondoSeg,p4.nomPais AS nomPaisDestinoRedondo,idEstadoOrigenCoberturaSeg,e1.nomEstado AS nomEstadoOrigenCobertura,idEstadoDestinoCoberturaSeg,e2.nomEstado AS nomEstadoDestinoCobertura,idEstadoDestinoRedondoSeg,e3.nomEstado AS nomEstadoDestinoRedondo,ciudadDestinoRedondoSeg,idUbicacionBienesSeg,nomUbicacionBien,idPuertoCargaSeg,pa1.nomPuertoAeropuerto AS nomPuertoCarga,idPuertoDescargaSeg,pa2.nomPuertoAeropuerto AS nomPuertoDescarga,rutaViajeSeg,mercanciaSeg,idMercanciaSeg,nomComodity,idEmpaqueSeg,nomEmpaque,idMonedaSeg,nomMoneda,costoMercanciaSeg,incrementalSeg,tipoCambioMxnSeg,costoMercanciaMxnSeg,estadoMercanciaSeg,seguroContratadoSeg,cuotaAsignadaProvSeg,gastoExpedicionProvSeg,primaNetaMercanciaProvSeg,cuotaAsignadaContenedorProvSeg,gastoExpedicionContenedorProvSeg,valorMaximoContenedorUnoProvSeg,valorMaximoContenedorDosProvSeg,costoContenedorUnoProvSeg,costoContenedorDosProvSeg,costoPrimaNetaContenedorProvSeg,costoPrimaNetaAgenteProvSeg,ivaAsignadoSeg,ivaPrimaTotalProvSeg,costoPrimaTotalProvSeg,costoContenedorUnoClienteSeg,costoContenedorDosClienteSeg,cuotaAsignadaClienteSeg,isCuotaMinimaSeg,costoPrimaCobradaSinIvaSeg,ivaPrimaCobradaClienteSeg,costoPrimaCobradaClienteSeg,idCarreteraSeg,nomCarretera,observacionSeg,idClienteSeg,nomCliente,rfcC,correoC,nomFormaPago,idDomicilioClienteSeg,codigoPostalDC,e5.nomEstado AS estadoDC,municipioDC,coloniaDC,calleDC,numExteriorDC,numInteriorDC,idCoberturaMercanciaSeg,co1.nomCobertura AS nomCoberturaMercancia,idCoberturaContenedorSeg,co2.nomCobertura AS nomCoberturaContenedor,idDeducibleMercanciaSeg,d1.nomDeducible AS nomDeducibleMercancia,idDeducibleContenedorSeg,d2.nomDeducible AS nomDeducibleContenedor,idCertificadoSeg,certificadoUnoCS,fechaAltaCS,idEstatusCS,idAseguradoSeg,nomAsegurado,idTipoSolicitudSeg,idUsuarioSeg,nomUsuario,fechaAltaSeg,idEstatusSeg,idFacturaSeg,idSeguroSafeLinkSeg,numOperacionSafeLinkSeg,numSeguridadSafeLinkSeg,fijarSeg FROM seguros LEFT JOIN cliente_base ON seguros.idClienteBaseSeg=cliente_base.idClienteBase LEFT JOIN beneficiarios ON seguros.idBeneficiarioSeg=beneficiarios.idBeneficiario LEFT JOIN contenedores c1 ON seguros.idTipoContenedorUnoSeg=c1.idContenedor LEFT JOIN contenedores c2 ON seguros.idTipoContenedorDosSeg=c2.idContenedor LEFT JOIN linea_transporte ON seguros.idLineaTransporteSeg=linea_transporte.idLineaTransporte LEFT JOIN vehiculos ON seguros.idVehiculoSeg=vehiculos.idVehiculo LEFT JOIN transportes ON seguros.idTransporteSeg=transportes.idTransporte LEFT JOIN buques ON seguros.idBuqueSeg=buques.idBuque LEFT JOIN embarques ON seguros.idEmbarqueSeg=embarques.idEmbarque LEFT JOIN traslados ON seguros.idTrasladoSeg=traslados.idTraslado LEFT JOIN paises p1 ON seguros.idPaisOrigenSeg=p1.idPais LEFT JOIN paises p2 ON seguros.idPaisOrigenCoberturaSeg=p2.idPais LEFT JOIN paises p3 ON seguros.idPaisDestinoCoberturaSeg=p3.idPais LEFT JOIN paises p4 ON seguros.idPaisDestinoRedondoSeg=p4.idPais LEFT JOIN estados e1 ON seguros.idEstadoOrigenCoberturaSeg=e1.idEstado LEFT JOIN estados e2 ON seguros.idEstadoDestinoCoberturaSeg=e2.idEstado LEFT JOIN estados e3 ON seguros.idEstadoDestinoRedondoSeg=e3.idEstado LEFT JOIN estados e4 ON beneficiarios.idEstadoB=e4.idEstado LEFT JOIN ubicaciones_bienes ON seguros.idUbicacionBienesSeg=ubicaciones_bienes.idUbicacionBien LEFT JOIN puerto_aeropuerto pa1 ON seguros.idPuertoCargaSeg=pa1.idPuertoAeropuerto LEFT JOIN puerto_aeropuerto pa2 ON seguros.idPuertoDescargaSeg=pa2.idPuertoAeropuerto LEFT JOIN comodities ON seguros.idMercanciaSeg=comodities.idComodity LEFT JOIN empaques ON seguros.idEmpaqueSeg=empaques.idEmpaque LEFT JOIN monedas ON seguros.idMonedaSeg=monedas.idMoneda LEFT JOIN carreteras ON seguros.idCarreteraSeg=carreteras.idCarretera LEFT JOIN clientes ON seguros.idClienteSeg=clientes.idCliente LEFT JOIN forma_pago ON clientes.idFormaPagoC=forma_pago.idFormaPago LEFT JOIN domicilio_cliente ON seguros.idDomicilioClienteSeg=domicilio_cliente.idDomicilioCliente LEFT JOIN estados e5 ON domicilio_cliente.idEstadoDC=e5.idEstado LEFT JOIN coberturas co1 ON seguros.idCoberturaMercanciaSeg=co1.idCobertura LEFT JOIN coberturas co2 ON seguros.idCoberturaContenedorSeg=co2.idCobertura LEFT JOIN deducibles d1 ON seguros.idDeducibleMercanciaSeg=d1.idDeducible LEFT JOIN deducibles d2 ON seguros.idDeducibleContenedorSeg=d2.idDeducible LEFT JOIN asegurados ON seguros.idAseguradoSeg=asegurados.idAsegurado LEFT JOIN certificado_seguro ON seguros.idCertificadoSeg=certificado_seguro.idCertificadoSeguro LEFT JOIN usuarios ON seguros.idUsuarioSeg=usuarios.idUsuario WHERE idFacturaSeg=${idFactura}`);
    }else{
      return this.facturaRepository.query(`SELECT idFactura,idTipoF,idSeguroF,idClienteF,numOperacionSafeLinkSeg,numSeguridadSafeLinkSeg,nomClienteBase,nomCliente,rfcC,correoC,diasVencimientoC,serieLocalF,folioLocalF,metodoPagoF,subtotalF,ivaF,totalF,uuidF,idComplementoPagoF,fechaAltaF,idEstatusF,fijarF FROM facturas LEFT JOIN seguros ON facturas.idSeguroF=seguros.idSeguro LEFT JOIN clientes ON facturas.idClienteF=clientes.idCliente LEFT JOIN cliente_base ON clientes.idClienteBaseC=cliente_base.idClienteBase LEFT JOIN domicilio_cliente ON seguros.idDomicilioClienteSeg=domicilio_cliente.idDomicilioCliente WHERE idComplementoPagoF=${idFactura}`)
    }
  }

  async eliminarSolicitud(idFactura: number,idUsuarioReq) {
    
    //OBTENEMOS LOS DATOS DE LA FACTURA
    const facturaFound = await this.facturaRepository.findOneBy({idFactura:idFactura})

    if(!facturaFound){
      throw new HttpException('No existe la factura', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    let facturaSave
    //VARIAS SOLICITUDES EN UNA FACTURA
    if(!facturaFound?.idSeguroF){

      //OBTENEMOS LOS DATOS DEL SEGURO
      const segurosFound = await this.seguroRepository.find({where:{idFacturaSeg:facturaFound?.idFactura}})

      for (const seguro of segurosFound){

        await this.certificadoSeguroRepository.update(
          { 
            idSeguroCS:seguro.idSeguro,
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
            idSeguro:seguro.idSeguro
          }, // Criterio: donde el ID esté en la lista userIds
          { idFacturaSeg: 0,
            idEstatusSeg:3
          } // Valores a actualizar
        ) 

      }

    //UNA SOLICITUD EN FACTURA
    }else{

      await this.certificadoSeguroRepository.update(
        { 
          idSeguroCS:facturaFound?.idSeguroF,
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
          idSeguro:facturaFound?.idSeguroF
        }, // Criterio: donde el ID esté en la lista userIds
        { idFacturaSeg: 0,
          idEstatusSeg:3
        } // Valores a actualizar
      ) 

    }

    //ELIMINAMOS EL REGISTRO
    const deleteFactura = await this.facturaRepository.delete({
      idFactura: idFactura,
    });

    return deleteFactura

  }

  async cancelarFactura(idFactura: number,idUsuarioReq) {

    //OBTENEMOS EL TOKEN DE SICOFI
    const tokenSicofi = await this.loginSicofi()
    
    //OBTENEMOS LOS DATOS DE LA FACTURA
    const facturaFound = await this.facturaRepository.findOneBy({idFactura:idFactura})

    if(!facturaFound){
      throw new HttpException('No existe la factura', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const cancelFactura = {
      usuario:process.env.CORREO_SICOFI!,
      contrasena:process.env.PASSWORD_SICOFI!,
      UUID: String(facturaFound.uuidF),
      Version: '4.0',
      MotivoCancelacion: '02',
    }

    //CANCELAMOS LA FACTURA EN SICOFI
    const responseSicofi = await axios.post(
      `${process.env.URL_SICOFI}/cancela`,
      cancelFactura, // body
      {
        headers: {
          'Authorization':`Bearer ${tokenSicofi}`
        },
        responseType: 'text',
      },
    );

    //FACTURA
    if(facturaFound.idTipoF==1){

      //VARIAS SOLICITUDES EN UNA FACTURA
      if(!facturaFound.idSeguroF){

        //OBTENEMOS LOS DATOS DEL SEGURO
        const segurosFound = await this.seguroRepository.find({where:{idFacturaSeg:facturaFound.idFactura}})

        for (const seguro of segurosFound){

          await this.certificadoSeguroRepository.update(
            { 
              idSeguroCS:seguro.idSeguro,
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
              idSeguro:seguro.idSeguro
            }, // Criterio: donde el ID esté en la lista userIds
            { idFacturaSeg: 0,
              idEstatusSeg:3
            } // Valores a actualizar
          ) 

        }

      //UNA SOLICITUD EN FACTURA
      }else{

        await this.certificadoSeguroRepository.update(
          { 
            idSeguroCS:facturaFound?.idSeguroF,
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
            idSeguro:facturaFound?.idSeguroF
          }, // Criterio: donde el ID esté en la lista userIds
          { idFacturaSeg: 0,
            idEstatusSeg:3
          } // Valores a actualizar
        ) 

      }

    //COMPLEMENTO DE PAGO
    }else{

      //OBTENEMOS LOS DATOS DEL SEGURO
        const facturasFound = await this.facturaRepository.find({where:{idComplementoPagoF:idFactura}})

        for (const factura of facturasFound){

          //ACTUALIZAMOS EL ESTADO DEL SEGURO
          await this.facturaRepository.update(
            { 
              idFactura:factura.idFactura
            }, // Criterio: donde el ID esté en la lista userIds
            { idComplementoPagoF: 0,
              idEstatusF:2
            } // Valores a actualizar
          ) 

        }

    }

    //ELIMINAMOS EL REGISTRO
    const cancelarFactura = await this.facturaRepository.update(
      { 
        idFactura:idFactura
      }, // Criterio: donde el ID esté en la lista userIds
      { 
        idEstatusF:0,
        xmlF:responseSicofi.data.acuse
      } // Valores a actualizar
    );

    return cancelarFactura

  }

  //OBTENEMOS EL TOKEN MEDIANTE EL LOGIN O DE LA TABLA PROCESO
  async loginSicofi () {

    const tokenFound=await this.procesoRepository.findOneBy({idProceso:1});

    let tokenSicofi
    if(fechaHoy!=tokenFound?.fechaProceso){

      //LOGIN
      const responseLogin = await axios.post(
        `${process.env.URL_SICOFI}/auth/token`,
        {}, // body
        {
          auth:{
            username:process.env.CORREO_SICOFI!,
            password:process.env.PASSWORD_SICOFI!,
          },
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
          },
        },
      );
    
      tokenSicofi=responseLogin.data.token

      await this.procesoRepository.update(
      { 
        idProceso:1
      }, // Criterio: donde el ID esté en la lista userIds
      { fechaProceso:fechaHoy,
        tokenSicofi:tokenSicofi
       } // Valores a actualizar
    )

    }else{
      tokenSicofi=tokenFound.tokenSicofi
    }

    return tokenSicofi
  }

  //REGISTRAR EN BITACORA
    registerBitacora(bitacora:RegisterBitacoraFacturaDto){
      const newBitacora= this.bitacoraRepository.create(bitacora);
      return this.bitacoraRepository.save(newBitacora);
    }

}
