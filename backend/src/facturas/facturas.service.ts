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
import { InicioFacturasDto } from './dto/inicio-factura.dto';
import { Clientes } from 'src/clientes/entities/clientes.entity';
import { FormaPago } from 'src/forma-pago/entities/forma-pago.entity';
import { ClaveProductoSat } from 'src/clave-producto-sat/entities/clave-producto-sat.entity';
import { UsoCfdi } from 'src/uso-cfdi/entities/uso-cfdi.entity';
import { Empresa } from 'src/empresa/entities/empresa.entity';
import { DomicilioCliente } from 'src/domicilio-cliente/entities/domicilio-cliente.entity';

const fechaActual = new Date();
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

  async create(dateIniciarFactura: InicioFacturasDto,idUsuarioReq) {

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
    const mensajeFacturaPdf=`AMPARADO POR EL CERTIFICADO No. ${seguroFound?.numOperacionSafeLinkSeg}, No. GUÍA DE EMBARQUE / BL / PEDIMENTO: ${seguroFound?.numGuiaSeg}, ${seguroFound?.referenciaSeg ? `REFERENCÍA: ${seguroFound?.referenciaSeg},` : ''} ${seguroFound?.numContenedorUnoSeg ? `No. DE CONTENEDORES: ${seguroFound?.numContenedorUnoSeg}` : ''} ${seguroFound?.numContenedorDosSeg ? `, ${seguroFound?.numContenedorUnoSeg}` : ''}`

    const [lastIdFactura] = await this.facturaRepository.find({
      order: {
        idFactura: 'DESC',
      },
      take: 1,
    });
                                                          //MODIFICAR
    const numFolio = Number(lastIdFactura?.folioLocalF || 16555) + 1
    
    const addFactura=
        {
        usuario:process.env.CORREO_SICOFI!,
        contrasena:process.env.PASSWORD_SICOFI!,
        DatosCFDI40: {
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
            DomicilioFiscalReceptor: String(domicilioClienteFound?.codigoPostalDC),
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
      idSeguroF:Number(seguroFound?.idSeguro),
      idClienteF: Number(clienteFound?.idCliente),
      serieLocalF: 'SRS',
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
      idEstatusF:dateIniciarFactura.metodoPagoF=='PUE' ? 2 : 1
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
        idFacturaCS: facturaSave.idSeguroF,
        facturaCS: factura,
        idEstatusCS: 3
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

  findAll() {
    return this.facturaRepository.query(`SELECT idFactura,idSeguroF,idClienteF,numOperacionSafeLinkSeg,numSeguridadSafeLinkSeg,nomClienteBase,nomCliente,rfcC,correoC,diasVencimientoDC,serieLocalF,folioLocalF,metodoPagoF,subtotalF,ivaF,totalF,uuidF,fechaAltaF,idEstatusF,fijarF FROM facturas LEFT JOIN seguros ON facturas.idSeguroF=seguros.idSeguro LEFT JOIN cliente_base ON seguros.idClienteBaseSeg=cliente_base.idClienteBase LEFT JOIN clientes ON facturas.idClienteF=clientes.idCliente LEFT JOIN domicilio_cliente ON seguros.idDomicilioClienteSeg=domicilio_cliente.idDomicilioCliente ORDER BY fijarF DESC, idFactura DESC`)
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

  remove(id: number,idUsuarioReq) {
    return `This action removes a #${id} factura`;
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
