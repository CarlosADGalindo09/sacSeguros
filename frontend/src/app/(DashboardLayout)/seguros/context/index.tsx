import  { create } from 'zustand';
import {tipoDataSeguro} from '../type/type-seguro'
import axios from 'axios';
import { host } from '@/app/(DashboardLayout)/host.constants';
import { tipoDataBeneficiario } from '../../catalogos/beneficiarios/type/type-beneficiario';
import { tipoDataLineaTransporte } from '../../configuracion/linea-transporte/type/type-linea-transporte';
import { tipoDataTipoVehiculo } from '../../configuracion/vehiculos/type/type-vehiculo';
import { tipoDataTransporte } from '../../types/transporte/type-transporte';
import { tipoDataEmbarque } from '../../types/embarque/type-embarque';
import { tipoDataTraslado } from '../../configuracion/traslados/type/type-traslado';
import { tipoDataPais } from '../../types/pais/type-pais';
import { tipoDataEstado } from '../../types/estado/type-estado';
import { tipoDataMercancia } from '../../configuracion/mercancias/type/type-mercancia';
import { tipoDataEmpaque } from '../../configuracion/empaques/type/type-empaque';
import { tipoDataMoneda } from '../../configuracion/monedas/type/type-moneda';
import { tipoDataCliente } from '@/app/(DashboardLayout)/catalogos/clientes/type/type-cliente';
import { tipoDataDomicilioCliente } from '../../types/domicilio-cliente/type-domicilio-cliente';
import { tipoDataContenedor } from '../../configuracion/contenedores/type/type-contenedor';
import { tipoDataCarretera } from '../../types/carretera/type-carretera';
import { tipoDataClienteBase } from '../../catalogos/cliente-base/type/type-cliente-base';
import { tipoDataCodigoPostal } from '../../types/codigo-postal/type-codigo-postal';
import { tipoDataRegimenFiscal } from '../../types/regimen-fiscal/type-regimen-fiscal';
import { tipoDataFormaPago } from '../../types/forma-pago/type-forma-pago';
import { tipoDataCertificadoSeguro } from '../../types/certificado-seguro/type-certificado-seguro';
import { formatToDate, formatToDateMysql, formatToDateTime, formatToTime } from '@/app/api/globalFetcher';
import { tipoDataTipoMercancia } from '../../types/tipo-mercancia/type-tipo-mercancia';
import { tipoDataUbicacionBien } from '../../types/ubicaciones-bienes/type-ubicaciones-bienes';
import { tipoDataUsuario } from '../../configuracion/usuarios/type/type-usuario';
import { tipoDataComodities } from '../../types/comodities/type-comodities';
import { tipoDataBuque } from '../../types/buques/type-buques';
import { tipoDataPuerto } from '../../types/puertos/type-puertos';
import { tipoDataCantidadContenedor } from '../../types/cantidad-contenedor/type-cantidad-contenedor';
import { tipoDataTipoCambio } from '../../configuracion/tipo-cambio/type/type-tipo-cambio';
import { tipoDataCuotasProveedor } from '../../configuracion/cuotas-proveedor/type/type-cuotas-proveedor';
import { tipoDataEmpresa } from '../../configuracion/empresa/type/type-empresa';
import { tipoDataCotizacion } from '../../cotizaciones/type/type-cotizacion';
import { tipoDataUsoCfdi } from '../../types/uso-cfdi/type-uso-cfdi';
import { tipoDataClavesServicios } from '../../types/claves-servicios/type-claves-servicios';

interface Alert {
    icon:string;
    type: 'success' | 'failure' | 'info';
    message:string;
}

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

    const parser = new DOMParser();
    const doc = parser.parseFromString(xml, "text/xml");

    const comprobante =
        doc.getElementsByTagName("cfdi:Comprobante")[0] ||
        doc.getElementsByTagName("Comprobante")[0];

    const emisor =
        doc.getElementsByTagName("cfdi:Emisor")[0] ||
        doc.getElementsByTagName("Emisor")[0];

    const receptor =
        doc.getElementsByTagName("cfdi:Receptor")[0] ||
        doc.getElementsByTagName("Receptor")[0];

    const timbre =
        doc.getElementsByTagName("tfd:TimbreFiscalDigital")[0] ||
        doc.getElementsByTagName("TimbreFiscalDigital")[0];

    const conceptosNodes = Array.from(
        doc.getElementsByTagName("cfdi:Concepto").length
            ? doc.getElementsByTagName("cfdi:Concepto")
            : doc.getElementsByTagName("Concepto")
    );

    const conceptos = conceptosNodes.map((concepto) => ({
        claveProdServ: concepto.getAttribute("ClaveProdServ") || "",
        cantidad: Number(concepto.getAttribute("Cantidad") || 0),
        claveUnidad: concepto.getAttribute("ClaveUnidad") || "",
        unidad: concepto.getAttribute("Unidad") || "",
        descripcion: concepto.getAttribute("Descripcion") || "",
        valorUnitario: Number(concepto.getAttribute("ValorUnitario") || 0),
        importe: Number(concepto.getAttribute("Importe") || 0),
        objetoImp: concepto.getAttribute("ObjetoImp") || ""
    }));

    const uuid = timbre?.getAttribute("UUID") || "";

    const selloCFDI =
        timbre?.getAttribute("SelloCFD") || "";

    const selloSAT =
        timbre?.getAttribute("SelloSAT") || "";

    const fechaTimbrado =
        timbre?.getAttribute("FechaTimbrado") || "";

    const certificadoSAT =
        timbre?.getAttribute("NoCertificadoSAT") || "";

    const certificadoEmisor =
        comprobante?.getAttribute("NoCertificado") || "";

    const total = Number(
        comprobante?.getAttribute("Total") || 0
    );

    const rfcEmisor =
        emisor?.getAttribute("Rfc") || "";

    const rfcReceptor =
        receptor?.getAttribute("Rfc") || "";

    const ultimos8 =
        selloCFDI.substring(
            Math.max(0, selloCFDI.length - 8)
        );

    const cadenaOriginal =
        `||1.1|${uuid}|${fechaTimbrado}|${selloCFDI}|${certificadoSAT}||`;

    const qrData =
        `https://verificacfdi.facturaelectronica.sat.gob.mx/default.aspx?id=${uuid}&re=${rfcEmisor}&rr=${rfcReceptor}&tt=${total.toFixed(6)}&fe=${ultimos8}`;

    return {
        serie: comprobante?.getAttribute("Serie") || "",
        folio: comprobante?.getAttribute("Folio") || "",
        fecha: comprobante?.getAttribute("Fecha") || "",
        subtotal: Number(comprobante?.getAttribute("SubTotal") || 0),
        total,
        moneda: comprobante?.getAttribute("Moneda") || "",
        formaPago: comprobante?.getAttribute("FormaPago") || "",
        metodoPago: comprobante?.getAttribute("MetodoPago") || "",
        lugarExpedicion:
            comprobante?.getAttribute("LugarExpedicion") || "",

        emisor: {
            rfc: rfcEmisor,
            nombre: emisor?.getAttribute("Nombre") || "",
            regimenFiscal:
                emisor?.getAttribute("RegimenFiscal") || ""
        },

        receptor: {
            rfc: rfcReceptor,
            nombre: receptor?.getAttribute("Nombre") || "",
            regimenFiscal:
                receptor?.getAttribute("RegimenFiscalReceptor") || "",
            usoCFDI:
                receptor?.getAttribute("UsoCFDI") || "",
            domicilioFiscal:
                receptor?.getAttribute("DomicilioFiscalReceptor") || ""
        },

        conceptos,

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

const now = new Date();

/* const today = now.toLocaleDateString('en-MX', {
  timeZone: 'America/Mexico_City'
}); */

const today = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Mexico_City',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit'
}).format(new Date());

const hora = now.toLocaleTimeString('es-MX', {
  timeZone: 'America/Mexico_City',
  hour12: false
});

// DEFINIMOS EL TIPO DE CONTEXTO
export type SeguroStore = {
    seguros: tipoDataSeguro[];
    seguroEditar: tipoDataSeguro | null;
    seguroFactura: tipoDataSeguro | null;
    getSeguroFactura:(idSeguro:number) => Promise<void>;
    getSeguroEditar:(formSeguro: Omit<tipoDataSeguro,'acciones'>) => Promise<void>;
    getSeguro:() => Promise<void>;
    getMisSeguro:(id:number) => Promise<void>;
    addSeguroContenedorApar: (inputs:any,formSeguro: Omit<tipoDataSeguro,'acciones'>) => Promise<void>;
    addSeguroCargaApar: (formSeguro: Omit<tipoDataSeguro,'acciones'>) => Promise<void>;
    addSeguroCargaSafeLink: (formSeguro: Omit<tipoDataSeguro,'acciones'>,idUsuario:number) => Promise<void>;
    addSeguroContenedorSafeLink: (inputs:any,formSeguro: Omit<tipoDataSeguro,'acciones'>,idUsuario:number) => Promise<void>;
    updateSeguro:(idSeguro:number,formSeguro: Omit<tipoDataSeguro,'acciones'>,idUsuario:number) => Promise<void>;
    updateCertificarSeguro:(formSeguro: Omit<tipoDataSeguro,'acciones'>,idUsuario:number) => Promise<void>;
    deleteSeguro:(id:number) => Promise<void>;
    sendSolicitudSafeLink: (idSeguro:number,idUsuario:number) => Promise<void>;

    //CERTIFICADO
    getCertificadoSeguro:(id:number | undefined)=> Promise<void>;
    certificadoSeguro:tipoDataCertificadoSeguro[];
    addCertificadoSeguro: (formCertificadoSeguro: any,tipoSolicitud:number) => Promise<void>;
    updateCertificadoSeguro:(id:number,formCertificadoSeguro: Omit<tipoDataCertificadoSeguro,'acciones'>) => Promise<void>;
    deleteCertificadoSeguro:(id:number,formCertificadoSeguro: Omit<tipoDataCertificadoSeguro,'acciones'>) => Promise<void>;
    messageNoAddCertificado:() => Promise<void>;

    //SAFELINK
    loginSafeLinkPersonalSac: (idUsuario:number) => Promise<void>;
    loginSafeLinkPersonalCliente: () => Promise<void>;
    tokenSafeLink:string | null;
    handleDownloadFilePdfSafeLink:(idSeguro:number,idUsuario:number)=> Promise<void>;
    sendMailPdfSafeLink: (idSeguro:tipoDataSeguro,idUsuario:number,emails:string[]) => Promise<void>;

    //SAC
    downloadFileExcelClient:(idSeguro:number)=> Promise<void>;
    sendMailExcelCliente:(idSeguro:number)=> Promise<void>;

    //FACTURA
    //LOGIN SICOFI
    loginSicofi: () => Promise<void>;
    tokenSicofi:string | null;
    facturarSeguro:(formFactura:any,tokenSicofi:string) => Promise<void>;

    //FORMAS DE PAGO
    getFormasPago:()=> Promise<void>;
    formasPago:tipoDataFormaPago[];

    //USO DE CFDI
    getUsoCfdi:()=> Promise<void>;
    usoCfdi:tipoDataUsoCfdi[];

    //CLAVES DE SERVICIOS
    getClavesServicios:()=> Promise<void>;
    clavesServicios:tipoDataClavesServicios[];

    //EXTRAS
    //FIJAR SEGURO
    fijarSeguro:(id:number) => Promise<void>;

    //VERIFICAR SI EXISTE LA GUIA
    verifyGuiaExiste:(fechaAlta:string)=> Promise<void>;

    //VERIFICAMOS EL NUMERO DE CONTENEDOR
    verifyNumContenedor:(fechaAlta:string)=> Promise<void>;

    //VERIFICAMOS EL NUMERO DE CERTIFICADO
    verifyCertificadoSeguro:(certificadoSeguro:string)=> Promise<void>;

    //MENSAJE DE CLIENTE BLOQUEADO
    mensajeClienteBloqueado:()=> Promise<void>;

    //COTIZACIONES
    getCotizacionesMercancia:()=> Promise<void>;
    cotizacionesMercancia:tipoDataCotizacion[];
    getCotizacionesContenedor:()=> Promise<void>;
    cotizacionesContenedor:tipoDataCotizacion[];

    //BENEFICIARIOS
    getBeneficiariosClienteBase:(idClienteBase:number)=> Promise<void>;
    getBeneficiarios:(idUsuario:number)=> Promise<void>;
    addBeneficiarioAdicional: (formBeneficiario: Omit<tipoDataBeneficiario,'acciones'>,idUsuario:number) => Promise<void>;
    beneficiarios:tipoDataBeneficiario[];

    //LINEAS DE TRANSPORTE
    getLineasTransporte:()=> Promise<void>;    
    addLineaTransporteAdicional: (nomLineaTransporte: string) => Promise<void>;
    lineasTransporte:tipoDataLineaTransporte[];

    //VEHICULOS
    getVehiculos:()=> Promise<void>;
    addVehiculoAdicional: (nomVehiculo: string) => Promise<void>;
    vehiculos:tipoDataTipoVehiculo[];

    //TRANSPORTES
    getTransportes:()=> Promise<void>;
    transportes:tipoDataTransporte[];

    //EMBARQUES
    getEmbarques:()=> Promise<void>;
    embarques:tipoDataEmbarque[];

    //TRASLADOS
    getTraslados:()=> Promise<void>;
    addTrasladoAdicional: (nomTraslado: string) => Promise<void>;
    traslados:tipoDataTraslado[];

    //PAISES
    getPaises:()=> Promise<void>;
    paises:tipoDataPais[];

    //ESTADOS
    getEstados:(idPais:number,id:number)=> Promise<void>;
    estadosOrigen:tipoDataEstado[];
    estadosDestino:tipoDataEstado[];
    estadosBeneficiario:tipoDataEstado[];
    estadosClientes:tipoDataEstado[];
    estadosDomicilioCliente:tipoDataEstado[];
    estadosRedondo:tipoDataEstado[];

    //MERCANCIAS
    getMercancias:()=> Promise<void>;
    mercancias:tipoDataMercancia[];
    tiposMercancias:tipoDataTipoMercancia[];
    getTiposMercancias:()=> Promise<void>;
    addMercanciasAdicional: (formMercancia: Omit<tipoDataMercancia,'acciones'>) => Promise<void>; 

    //EMPAQUES
    getEmpaques:()=> Promise<void>;
    addEmpaqueAdicional: (nomEmpaque: string) => Promise<void>;
    empaques:tipoDataEmpaque[];

    //MONEDAS
    getMonedas:(idTipoSolicitud:number)=> Promise<void>;
    addMonedaAdicional: (formMoneda: Omit<tipoDataMoneda,'acciones'>) => Promise<void>;
    monedas:tipoDataMoneda[];

    //CLIENTES
    getClientesClienteBase:(idClienteBase:number)=> Promise<void>;
    getClientes:(idUsuario:number)=> Promise<void>;
    getClienteDetalle:(idCliente:number)=> Promise<void>;
    addClienteAdicional: (formCliente: Omit<tipoDataCliente,'acciones'>) => Promise<void>;
    clienteDetalle:tipoDataCliente;
    clientes:tipoDataCliente[];

    //DOMICILIOS CLIENTES
    getDomiciliosClientes:(idCliente:number)=> Promise<void>;
    addDomicilioClienteAdicional: (formDomicilioCliente: Omit<tipoDataDomicilioCliente,'acciones'>) => Promise<void>;
    domiciliosClientes:tipoDataDomicilioCliente[];

    //CONTENEDORES
    getContenedores:(id:number)=> Promise<void>;
    contenedoresApar:tipoDataContenedor[];
    contenedoresSafe:tipoDataContenedor[];

    //CARRETERAS
    getCarreteras:()=> Promise<void>;
    carreteras:tipoDataCarretera[];    

    //CLIENTES BASE
    getClientesBase:()=> Promise<void>;
    addClienteBaseAdicional: (formClienteBase: Omit<tipoDataClienteBase,'acciones'>) => Promise<void>;
    clientesBase:tipoDataClienteBase[];

    //BUQUES
    getBuques:(id:number)=> Promise<void>;//ESTE ID SOLO ES PARA QUE NO SE QUEDEN LOS DATOS CARGADOS
    buques:tipoDataBuque[] | null;

    //PUERTPS
    getPuertos:(idTransporte:number)=> Promise<void>;
    puertos:tipoDataPuerto[] | null;

    //UBICACION DE LOS BIENES
    getUbicacionesBienes:(idTransporte:number)=> Promise<void>;
    ubicacionesBienes:tipoDataUbicacionBien[];

    //TIPO DE CAMBIO
    getTipoCambio:()=> Promise<void>;
    tipoCambio:tipoDataTipoCambio[];

    //CUOTAS PROVEEDOR
    getCuotasProveedor:()=> Promise<void>;
    cuotasProveedor:tipoDataCuotasProveedor | null;

    //COMODITIES
    getComodities:(idSolicitud:number)=> Promise<void>;
    comodities:tipoDataComodities[];

    //SUMAS ASEGURADA DE LOS CONTENEDORES
    getCantidadContenedorApar:()=> Promise<void>;
    getCantidadContenedorSafeLink:()=> Promise<void>;
    cantidadContenedor:tipoDataCantidadContenedor[];
    cantidadContenedorCliente:tipoDataCantidadContenedor[];

    //COMPONENTES EXTRA
    //CODIGO POSTAL
    getCodigosPostal:()=> Promise<void>;
    codigosPostal:tipoDataCodigoPostal[];

    //REGIMEN FISCAL
    getRegimenesFiscal:()=> Promise<void>;
    regimenesFiscal:tipoDataRegimenFiscal[];

    //EMPRESA
    getEmpresa:() => Promise<void>;
    empresa: tipoDataEmpresa;

    //LIMPIAR ALERTA 
    clearAlert: ()=>void;
    loading: boolean;
    error:string | null;
    alert:Alert | null;
};


//CREAMOS EL STORE CON ZUSTAND
export const useSeguroStore=create<SeguroStore>((set)=>({
    seguros:[],
    seguroEditar:null,
    seguroFactura:null,
    getSeguroFactura:async(idSeguro)=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataSeguro>(`${host.secret}/seguros/detalles/${idSeguro}`,{withCredentials:true});
            set({
                seguroFactura:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    getSeguroEditar:async(formSeguro)=>{
        set({
            seguroEditar:formSeguro
        });
    },
    getSeguro:async()=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataSeguro[]>(`${host.secret}/seguros`,{withCredentials:true});
            set({
                seguros:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    getMisSeguro:async(id:number)=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataSeguro[]>(`${host.secret}/seguros/${id}`,{withCredentials:true});
            set({
                seguros:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    addSeguroContenedorApar: async(inputs,formSeguro)=>{

        set({
            loading: true,
            error: null
        });

        try {

            const nuevosSeguros: tipoDataSeguro[] = [];

            for (const input of inputs) {

                const addSeguro = {
                    idProveedorSeg: 1,
                    idClienteBaseSeg: formSeguro.idClienteBaseSeg,
                    idBeneficiarioSeg: formSeguro.idBeneficiarioSeg,
                    nomBeneficiarioDosSeg: formSeguro.nomBeneficiarioDosSeg?.trim(),
                    numGuiaSeg: input.numGuiaSeg?.trim(),
                    numContenedorUnoSeg: input.numContenedorUnoSeg?.trim(),
                    idTipoContenedorUnoSeg: input.idTipoContenedorUnoSeg,
                    calcularContenedorUnoSeg: input.calcularContenedorUnoSeg,
                    fechaCoberturaSeg: formSeguro.fechaCoberturaSeg,
                    horaCoberturaSeg: formSeguro.horaCoberturaSeg,
                    fechaLlegadaSeg: formSeguro.fechaLlegadaSeg,
                    idCarreteraSeg: formSeguro.idCarreteraSeg,
                    idEstadoOrigenCoberturaSeg: formSeguro.idEstadoOrigenCoberturaSeg,
                    idEstadoDestinoCoberturaSeg: formSeguro.idEstadoDestinoCoberturaSeg,
                    municipioOrigenCoberturaSeg: formSeguro.municipioOrigenCoberturaSeg?.trim(),
                    municipioDestinoCoberturaSeg: formSeguro.municipioDestinoCoberturaSeg?.trim(),
                    observacionSeg: formSeguro.observacionSeg?.trim(),
                    idClienteSeg: formSeguro.idClienteSeg,
                    idDomicilioClienteSeg: formSeguro.idDomicilioClienteSeg,
                    idTipoSolicitudSeg: 2,
                    idAseguradoSeg: 0,
                    idUsuarioSeg: 0,
                    idEstatusSeg: 0
                };

                const response = await axios.post<tipoDataSeguro>(
                    `${host.secret}/seguros`,
                    addSeguro,
                    { withCredentials: true }
                );

                nuevosSeguros.push(response.data);
            }

            set((state) => ({
                //seguros: [...state.seguros, ...nuevosSeguros],
                loading: false,
                error: null,
                alert: {
                    icon: 'solar:verified-check-bold',
                    type: 'success',
                    message: `${nuevosSeguros.length} registro(s) agregado(s) con éxito`
                }
            }));

        } catch (error: any) {
            set({
                loading: false,
                error: 'Error al agregar el registro',
                alert: {
                    icon: 'ic:baseline-cancel',
                    type: 'failure',
                    message:
                        error?.response?.data?.message ||
                        'Ocurrió un error al guardar los registros'
                }
            });
        }
    },
    addSeguroCargaApar: async(formSeguro)=>{
        
        set({loading:true,error:null});
        try {

            const addSeguro={
                idProveedorSeg:1,
                idClienteBaseSeg:formSeguro.idClienteBaseSeg,
                idBeneficiarioSeg:formSeguro.idBeneficiarioSeg,
                nomBeneficiarioDosSeg:formSeguro.nomBeneficiarioDosSeg?.trim(),
                numGuiaSeg:formSeguro.numGuiaSeg?.trim(),
                referenciaSeg:formSeguro.referenciaSeg?.trim(),
                idCargaViajaSeg:formSeguro.idCargaViajaSeg,
                aseguraContenedorSeg:formSeguro.aseguraContenedorSeg,
                remolqueFullSeg:formSeguro.remolqueFullSeg,
                fechaCoberturaSeg:formSeguro.fechaCoberturaSeg,
                horaCoberturaSeg:formSeguro.horaCoberturaSeg,
                fechaLlegadaSeg:formSeguro.fechaLlegadaSeg,
                numCajaSeg:formSeguro.numCajaSeg?.trim(),
                calcularCajaSeg:formSeguro.calcularCajaSeg,
                numContenedorUnoSeg:formSeguro.numContenedorUnoSeg?.trim(),
                idTipoContenedorUnoSeg:formSeguro.idTipoContenedorUnoSeg,
                calcularContenedorUnoSeg:formSeguro.calcularContenedorUnoSeg,
                numContenedorDosSeg:formSeguro.numContenedorDosSeg?.trim(),
                idTipoContenedorDosSeg:formSeguro.idTipoContenedorDosSeg,
                calcularContenedorDosSeg:formSeguro.calcularContenedorDosSeg,
                nomLineaTransporteSeg:formSeguro.nomLineaTransporteSeg?.trim(),
                idLineaTransporteSeg:formSeguro.idLineaTransporteSeg,
                idVehiculoSeg:formSeguro.idVehiculoSeg,
                placasSeg:formSeguro.placasSeg?.trim(),
                marcaSeg:formSeguro.marcaSeg?.trim(),
                colorSeg:formSeguro.colorSeg?.trim(),
                serieSeg:formSeguro.serieSeg?.trim(),
                modeloSeg:formSeguro.modeloSeg?.trim(),
                aceptoModeloSeg:formSeguro.aceptoModeloSeg,
                motorSeg:formSeguro.motorSeg?.trim(),
                nomChoferSeg:formSeguro.nomChoferSeg?.trim(),
                idTransporteSeg:formSeguro.idTransporteSeg,
                idBuqueSeg:formSeguro.idBuqueSeg,
                numViajeBuqueSeg:formSeguro.numViajeBuqueSeg?.trim(),
                idEmbarqueSeg:formSeguro.idEmbarqueSeg,
                tieneGpsSeg:formSeguro.tieneGpsSeg,
                estadoMercanciaSeg:formSeguro.estadoMercanciaSeg,
                seguroContratadoSeg:formSeguro.seguroContratadoSeg,
                idTrasladoSeg:formSeguro.idTrasladoSeg,
                idPaisOrigenSeg:formSeguro.idPaisOrigenSeg,
                idPaisOrigenCoberturaSeg:formSeguro.idPaisOrigenCoberturaSeg,
                idPaisDestinoCoberturaSeg:formSeguro.idPaisDestinoCoberturaSeg,
                idEstadoOrigenCoberturaSeg:formSeguro.idEstadoOrigenCoberturaSeg,
                idEstadoDestinoCoberturaSeg:formSeguro.idEstadoDestinoCoberturaSeg,
                municipioOrigenCoberturaSeg:formSeguro.municipioOrigenCoberturaSeg?.trim(),
                municipioDestinoCoberturaSeg:formSeguro.municipioDestinoCoberturaSeg?.trim(),
                idUbicacionBienesSeg:formSeguro.idUbicacionBienesSeg,
                idPuertoCargaSeg:formSeguro.idPuertoCargaSeg,
                idPuertoDescargaSeg:formSeguro.idPuertoDescargaSeg,
                rutaViajeSeg:formSeguro.rutaViajeSeg?.trim(),
                mercanciaSeg:formSeguro.mercanciaSeg?.trim(),
                idMercanciaSeg:formSeguro.idMercanciaSeg,
                cargaSobredimensionadaSeg:formSeguro.cargaSobredimensionadaSeg,
                idEmpaqueSeg:formSeguro.idEmpaqueSeg,
                idMonedaSeg:formSeguro.idMonedaSeg,
                costoMercanciaSeg:formSeguro.costoMercanciaSeg,
                observacionSeg:formSeguro.observacionSeg?.trim(),
                idClienteSeg:formSeguro.idClienteSeg,
                idDomicilioClienteSeg:formSeguro.idDomicilioClienteSeg,
                idTipoSolicitudSeg:1,
                idAseguradoSeg:0,
                idUsuarioSeg:0,
                idEstatusSeg:0,
            }

            const response = await axios.post<tipoDataSeguro>(`${host.secret}/seguros`,addSeguro,{withCredentials:true});

            set((state)=>({
                //seguros:[...state.seguros,response.data],
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro agregado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al agregar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    addSeguroCargaSafeLink: async(formSeguro,idUsuario)=>{

        const [hoursIni, minutesIni] = hora.split(':').map(Number);
        const totalMilliseconds = (hoursIni * 3600000) + (minutesIni * 60000);
        let costoMercanciaMxnVar=0
        let tipoCambioMxnVar=null
        let responseSafeLinkCarga,responseSafeLinkContenedorUno,responseSafeLinkContenedorDos,sumaAseguradaContenedorUno,sumaAseguradaContenedorDos
        set({loading:true,error:null});
        try {

            //OBTENEMOS CORREO Y CONTRASEÑA DEL USUARIO DE SAFELINK
            const usuarioFound = await axios.get<tipoDataUsuario>(`${host.secret}/usuarios/verifyConfirm/${idUsuario}`,{withCredentials:true});

            let formLogin
            if(usuarioFound.data.idPerfilU!=3){
                formLogin={
                    email:usuarioFound.data.correoU,
                    password:usuarioFound.data.contrasenaSafeLinkU,
                };
            }else{
                formLogin={
                    email:host.emailSafeLink,
                    password:host.passwordSafeLink,
                };
            }

            //INICIAMOS SESION EN SAFELINK
            const responseLoginSafeLink = await axios.post(`${host.urlLoginApiSafeLink}/login`,formLogin,{headers:{'Content-Type':'application/json','x-api-key':host.apiKey}});

            const getTipoCambioSafeLink = await axios.get(`${host.urlApiSafeLink}/getTipoCambio/date/${today}`,{headers:{'Content-Type':'application/json','x-api-key':`${host.apiKey}`,'Authorization':`Bearer ${responseLoginSafeLink.data.token}`}});

            tipoCambioMxnVar=Number(getTipoCambioSafeLink.data.data.tipo_cambio)

            //SI ES DIFERENTE DE PESO MXN SE OBTIENE EL TIPO DE CAMBIO
            if(formSeguro.idMonedaSeg!=1){
                costoMercanciaMxnVar = tipoCambioMxnVar*Number(formSeguro.costoMercanciaSeg)
            }else{
                costoMercanciaMxnVar = Number(formSeguro.costoMercanciaSeg)
            }

            //SI ESTA DENTRO DEL TIEMPO NO LABORAL DE SAC
            /* if (totalMilliseconds >= 0 && totalMilliseconds<=28800000 && usuarioFound.data.idPerfilU==3) {

                //OBTENEMOS EL ATRIBUTO MARINE DE SAFELINK DE CARGA
                const getAtributoMarineSafeLinkCarga = await axios.get(`${host.urlApiSafeLink}/findAtributoMarine`,{params:{
                    idOficinaProducto:formSeguro.idTipoSolicitudSeg,
                    idMoneda:1,
                    sumaAsegurada:costoMercanciaMxnVar,
                    idBeneficiario:formSeguro.idBeneficiarioSafeLink,
                    idPaisOrigen:formSeguro.idPaisOrigenCoberturaSeg,
                    idPaisDestino:formSeguro.idPaisDestinoCoberturaSeg,
                },headers:{'Content-Type':'application/json','x-api-key':`${host.apiKey}`,'Authorization':`Bearer ${responseLoginSafeLink.data.token}`}});

                const addSeguroSafeLinkCarga={
                    idEstadoOrigen: formSeguro.idEstadoOrigenCoberturaSeg,
                    idEstadoDestino:formSeguro.idEstadoDestinoCoberturaSeg,
                    idRazonSocial: host.idRazonSocialSafeLink,
                    idBeneficiario: formSeguro.idBeneficiarioSafeLink,
                    idTipoCambioFuturo: getTipoCambioSafeLink.data.data.id,
                    idModalidad: formSeguro.idTransporteSeg,
                    idAtributoMarine: getAtributoMarineSafeLinkCarga.data.atributo.id,
                    idMoneda: 1,
                    idTipoBienes: formSeguro.estadoMercanciaSeg,
                    idUbicacionesBienes: formSeguro.idUbicacionBienesSeg,
                    sumaAsegurada:costoMercanciaMxnVar,
                    deducible: false,
                    redondo: null,
                    ciudadOrigen: formSeguro.municipioOrigenCoberturaSeg,
                    ciudadDestino: formSeguro.municipioDestinoCoberturaSeg,
                    fechaInicioCobertura:formSeguro.fechaCoberturaSeg,
                    fechaFinCobertura:formSeguro.fechaLlegadaSeg,
                    haveRc: null,
                    idCommodity: formSeguro.idMercanciaSeg,
                    descripcionCarga:formSeguro.mercanciaSeg,
                    idPuertoAeropuertoOrigen:formSeguro.idPuertoCargaSeg,
                    idPuertoAeropuertoDestino:formSeguro.idPuertoDescargaSeg,
                    idBuque:formSeguro.idBuqueSeg,
                    numViaje: formSeguro.numViajeBuqueSeg,
                    idEstadoDestinoRedondo: null,
                    ciudadDestinoRedondo: null,
                    porcentajeIncrementable: formSeguro.incrementalSeg,
                    mysafelink: host.idMySafeLink,
                    datosAdicionales:formSeguro.observacionSeg,
                    ruta:formSeguro.rutaViajeSeg,
                    referencias: formSeguro.referenciaSeg,
                    ventaClienteFinal: null
                }

                //MANDAMOS DATOS PARA AGREGAR LA SOLICITUD DE CARGA
                responseSafeLinkCarga = await axios.post(`${host.urlApiSafeLink}/genDraft`,addSeguroSafeLinkCarga,{headers:{'Content-Type':'application/json','x-api-key':`${host.apiKeyPruebas}`,'Authorization':`Bearer ${responseLoginSafeLink.data.token}`}});

                const tipoContenedorMap: Record<number, number> = {
                    1: 1,
                    2: 4,
                    3: 5,
                };             

                //SI SE ASEGURA EL CONTENEDOR
                if(formSeguro.aseguraContenedorSeg==1){

                    const idTipoContenedorSafeLink =
                    tipoContenedorMap[Number(formSeguro.idCargaViajaSeg)];

                    sumaAseguradaContenedorUno = Number(formSeguro.calcularContenedorUnoSeg)*Number(tipoCambioMxnVar)

                    const getAtributoMarineSafeLinkContenedor = await axios.get(`${host.urlApiSafeLink}/findAtributoMarine`,{params:{
                        idOficinaProducto:18018,
                        idMoneda:1,
                        idTipoContenedor:Number(idTipoContenedorSafeLink),
                        sumaAsegurada:Number(sumaAseguradaContenedorUno),
                        idBeneficiario:formSeguro.idBeneficiarioSafeLink,
                        idPaisOrigen:formSeguro.idPaisOrigenCoberturaSeg,
                        idPaisDestino:formSeguro.idPaisDestinoCoberturaSeg,
                    },headers:{'Content-Type':'application/json','x-api-key':`${host.apiKey}`,'Authorization':`Bearer ${responseLoginSafeLink.data.token}`}});  

                    const addSeguroSafeLinkContenedorUno={
                        idEstadoOrigen: formSeguro.idEstadoOrigenCoberturaSeg,
                        idEstadoDestino: formSeguro.idEstadoDestinoCoberturaSeg,
                        idRazonSocial: host.idRazonSocialSafeLink,
                        idBeneficiario: formSeguro.idBeneficiarioSafeLink,
                        idTipoCambioFuturo: getTipoCambioSafeLink.data.data.id,
                        idModalidad: formSeguro.idTransporteSeg,
                        idAtributoMarine: getAtributoMarineSafeLinkContenedor.data.atributo.id,
                        idMoneda: 1,
                        idUbicacionesBienes: formSeguro.idUbicacionBienesSeg,
                        sumaAsegurada:Number(sumaAseguradaContenedorUno),
                        deducible: false,
                        redondo: formSeguro.redondoSeg==1 ? true : null,
                        ciudadOrigen: formSeguro.municipioOrigenCoberturaSeg,
                        ciudadDestino: formSeguro.municipioDestinoCoberturaSeg,
                        fechaInicioCobertura:formSeguro.fechaCoberturaSeg,
                        fechaFinCobertura:formSeguro.fechaLlegadaSeg,
                        idTipoContenedor: Number(idTipoContenedorSafeLink),
                        idTamanioContenedor: Number(formSeguro.idTipoContenedorUnoSeg),
                        numContenedor: formSeguro.numContenedorUnoSeg,
                        idPuertoAeropuertoOrigen:formSeguro.idPuertoCargaSeg,
                        idPuertoAeropuertoDestino:formSeguro.idPuertoDescargaSeg,
                        idBuque:formSeguro.idBuqueSeg,
                        numViaje: formSeguro.numViajeBuqueSeg,
                        idEstadoDestinoRedondo: formSeguro.redondoSeg==1 ? formSeguro.idEstadoDestinoRedondoSeg : null,
                        ciudadDestinoRedondo: formSeguro.redondoSeg==1 ? formSeguro.ciudadDestinoRedondoSeg : null,
                        datosAdicionales:formSeguro.observacionSeg,
                        ruta:formSeguro.rutaViajeSeg,
                        referencias: formSeguro.referenciaSeg,
                        ventaClienteFinal: null,
                    }

                    //MANDAMOS DATOS PARA AGREGAR LA SOLICITUD CONTENEDOR UNO
                    responseSafeLinkContenedorUno = await axios.post(`${host.urlApiSafeLink}/genDraft`,addSeguroSafeLinkContenedorUno,{headers:{'Content-Type':'application/json','x-api-key':`${host.apiKeyPruebas}`,'Authorization':`Bearer ${responseLoginSafeLink.data.token}`}});

                    //SI HAY DOS REMOLQUES
                    if(formSeguro.remolqueFullSeg==1){
                        const idTipoContenedorSafeLink =
                        tipoContenedorMap[Number(formSeguro.idCargaViajaDosSeg)];

                        sumaAseguradaContenedorDos = Number(formSeguro.calcularContenedorDosSeg)*Number(tipoCambioMxnVar)

                        const getAtributoMarineSafeLinkContenedor = await axios.get(`${host.urlApiSafeLink}/findAtributoMarine`,{params:{
                            idOficinaProducto:18018,
                            idMoneda:1,
                            idTipoContenedor:Number(idTipoContenedorSafeLink),
                            sumaAsegurada:Number(sumaAseguradaContenedorDos),
                            idBeneficiario:formSeguro.idBeneficiarioSafeLink,
                            idPaisOrigen:formSeguro.idPaisOrigenCoberturaSeg,
                            idPaisDestino:formSeguro.idPaisDestinoCoberturaSeg,
                        },headers:{'Content-Type':'application/json','x-api-key':`${host.apiKey}`,'Authorization':`Bearer ${responseLoginSafeLink.data.token}`}});  

                        const addSeguroSafeLinkContenedorDos={
                            idEstadoOrigen: formSeguro.idEstadoOrigenCoberturaSeg,
                            idEstadoDestino: formSeguro.idEstadoDestinoCoberturaSeg,
                            idRazonSocial: host.idRazonSocialSafeLink,
                            idBeneficiario: formSeguro.idBeneficiarioSafeLink,
                            idTipoCambioFuturo: getTipoCambioSafeLink.data.data.id,
                            idModalidad: formSeguro.idTransporteSeg,
                            idAtributoMarine: getAtributoMarineSafeLinkContenedor.data.atributo.id,
                            idMoneda: 1,
                            idUbicacionesBienes: formSeguro.idUbicacionBienesSeg,
                            sumaAsegurada:Number(sumaAseguradaContenedorDos),
                            deducible: false,
                            redondo: formSeguro.redondoSeg==1 ? true : null,
                            ciudadOrigen: formSeguro.municipioOrigenCoberturaSeg,
                            ciudadDestino: formSeguro.municipioDestinoCoberturaSeg,
                            fechaInicioCobertura:formSeguro.fechaCoberturaSeg,
                            fechaFinCobertura:formSeguro.fechaLlegadaSeg,
                            idTipoContenedor: Number(idTipoContenedorSafeLink),
                            idTamanioContenedor: Number(formSeguro.idTipoContenedorDosSeg),
                            numContenedor: formSeguro.numContenedorDosSeg,
                            idPuertoAeropuertoOrigen:formSeguro.idPuertoCargaSeg,
                            idPuertoAeropuertoDestino:formSeguro.idPuertoDescargaSeg,
                            idBuque:formSeguro.idBuqueSeg,
                            numViaje: formSeguro.numViajeBuqueSeg,
                            idEstadoDestinoRedondo: formSeguro.redondoSeg==1 ? formSeguro.idEstadoDestinoRedondoSeg : null,
                            ciudadDestinoRedondo: formSeguro.redondoSeg==1 ? formSeguro.ciudadDestinoRedondoSeg : null,
                            datosAdicionales:formSeguro.observacionSeg,
                            ruta:formSeguro.rutaViajeSeg,
                            referencias: formSeguro.referenciaSeg,
                            ventaClienteFinal: null,
                        }

                        //MANDAMOS DATOS PARA AGREGAR LA SOLICITUD CONTENEDOR DOS
                        responseSafeLinkContenedorDos = await axios.post(`${host.urlApiSafeLink}/genDraft`,addSeguroSafeLinkContenedorDos,{headers:{'Content-Type':'application/json','x-api-key':`${host.apiKeyPruebas}`,'Authorization':`Bearer ${responseLoginSafeLink.data.token}`}});
                    }

                }
            
            } */
                    
            const addSeguroCarga={
                idProveedorSeg:2,
                idClienteBaseSeg:usuarioFound.data.idPerfilU!=3 ? formSeguro.idClienteBaseSeg : 0,
                idBeneficiarioSeg:formSeguro.idBeneficiarioSeg,
                nomBeneficiarioDosSeg:formSeguro.nomBeneficiarioDosSeg?.trim(),
                numGuiaSeg:formSeguro.numGuiaSeg?.trim(),
                referenciaSeg:formSeguro.referenciaSeg?.trim(),
                idCargaViajaSeg:formSeguro.idCargaViajaSeg,
                idCargaViajaDosSeg:formSeguro.idCargaViajaDosSeg,
                remolqueFullSeg:formSeguro.remolqueFullSeg,
                fechaCoberturaSeg:formSeguro.fechaCoberturaSeg,
                horaCoberturaSeg:formSeguro.horaCoberturaSeg,
                fechaLlegadaSeg:formSeguro.fechaLlegadaSeg,
                numCajaSeg:formSeguro.numCajaSeg?.trim(),
                numContenedorUnoSeg:formSeguro.numContenedorUnoSeg?.trim(),
                idTipoContenedorUnoSeg:formSeguro.idTipoContenedorUnoSeg,
                idCantidadContenedorUnoSeg:formSeguro.idCantidadContenedorUnoSeg,
                calcularContenedorUnoSeg: Number(formSeguro.calcularContenedorUnoSeg),
                numContenedorDosSeg:formSeguro.numContenedorDosSeg?.trim(),
                idTipoContenedorDosSeg:formSeguro.idTipoContenedorDosSeg,
                idCantidadContenedorDosSeg:formSeguro.idCantidadContenedorDosSeg,
                calcularContenedorDosSeg: Number(formSeguro.calcularContenedorDosSeg),
                nomLineaTransporteSeg:formSeguro.nomLineaTransporteSeg?.trim(),
                idLineaTransporteSeg:formSeguro.idLineaTransporteSeg,
                idVehiculoSeg:formSeguro.idVehiculoSeg,
                placasSeg:formSeguro.placasSeg?.trim(),
                marcaSeg:formSeguro.marcaSeg?.trim(),
                serieSeg:formSeguro.serieSeg?.trim(),
                colorSeg:formSeguro.colorSeg?.trim(),
                modeloSeg:formSeguro.modeloSeg?.trim(),
                aceptoModeloSeg:formSeguro.aceptoModeloSeg,
                motorSeg:formSeguro.motorSeg?.trim(),
                nomChoferSeg:formSeguro.nomChoferSeg?.trim(),
                idTransporteSeg:formSeguro.idTransporteSeg,
                idBuqueSeg:formSeguro.idBuqueSeg,
                numViajeBuqueSeg:formSeguro.numViajeBuqueSeg?.trim(),
                idEmbarqueSeg:formSeguro.idEmbarqueSeg,
                tieneGpsSeg:formSeguro.tieneGpsSeg,
                estadoMercanciaSeg:formSeguro.estadoMercanciaSeg,
                seguroContratadoSeg:formSeguro.seguroContratadoSeg,//verificar
                idTrasladoSeg:formSeguro.idTrasladoSeg,
                idPaisOrigenSeg:formSeguro.idPaisOrigenSeg,
                idPaisOrigenCoberturaSeg:formSeguro.idPaisOrigenCoberturaSeg,
                idPaisDestinoCoberturaSeg:formSeguro.idPaisDestinoCoberturaSeg,
                idEstadoOrigenCoberturaSeg:formSeguro.idEstadoOrigenCoberturaSeg,
                idEstadoDestinoCoberturaSeg:formSeguro.idEstadoDestinoCoberturaSeg,
                municipioOrigenCoberturaSeg:formSeguro.municipioOrigenCoberturaSeg?.trim(),
                municipioDestinoCoberturaSeg:formSeguro.municipioDestinoCoberturaSeg?.trim(),
                redondoSeg: null,
                idPaisDestinoRedondoSeg: null,
                idEstadoDestinoRedondoSeg: null,
                ciudadDestinoRedondoSeg: null,
                idUbicacionBienesSeg:formSeguro.idUbicacionBienesSeg,
                idPuertoCargaSeg:formSeguro.idPuertoCargaSeg,
                idPuertoDescargaSeg:formSeguro.idPuertoDescargaSeg,
                rutaViajeSeg:formSeguro.rutaViajeSeg?.trim(),
                mercanciaSeg:formSeguro.mercanciaSeg?.trim(),
                idMercanciaSeg:formSeguro.idMercanciaSeg,
                cargaSobredimensionadaSeg:formSeguro.cargaSobredimensionadaSeg,
                aseguraContenedorSeg:formSeguro.aseguraContenedorSeg,
                idEmpaqueSeg:formSeguro.idEmpaqueSeg,
                idMonedaSeg:1,
                costoMercanciaSeg:formSeguro.costoMercanciaSeg,
                costoMercanciaMxnSeg:costoMercanciaMxnVar,
                incrementalSeg:formSeguro.incrementalSeg,
                //idCarreteraSeg:formSeguro.idCarreteraSeg,
                observacionSeg:formSeguro.observacionSeg?.trim(),
                idClienteSeg:formSeguro.idClienteSeg,
                idDomicilioClienteSeg:formSeguro.idDomicilioClienteSeg,
                idTipoSolicitudSeg:formSeguro.idTipoSolicitudSeg,
                idAseguradoSeg:0,
                idUsuarioSeg:0,
                //idEstatusSeg: responseSafeLinkCarga?.data.data.id ? 1 : 0,
                idEstatusSeg: 0,

                //SAFELINK
                tipoCambioMxnSeg:tipoCambioMxnVar,
                //idSeguroSafeLinkSeg:responseSafeLinkCarga?.data.data.id || null,
                //numOperacionSafeLinkSeg:responseSafeLinkCarga?.data.data.no_operacion || null,
                //numSeguridadSafeLinkSeg:responseSafeLinkCarga?.data.data.no_seguridad || null,

                //costoPrimaNetaAgenteProvSeg:responseSafeLinkCarga?.data.data.totalOperacion.subTotal || null,
                //ivaPrimaTotalProvSeg:responseSafeLinkCarga?.data.data.totalOperacion.montoIva || null,
                //costoPrimaTotalProvSeg:responseSafeLinkCarga?.data.data.totalOperacion.importe || null, 
            } 

            const responseCarga = await axios.post<tipoDataSeguro>(`${host.secret}/seguros`,addSeguroCarga,{withCredentials:true});

            //SI SE ASEGURA EL CONTENEDOR
            if(formSeguro.aseguraContenedorSeg==1){

                const addSeguroContenedorUno={
                    idProveedorSeg:2,
                    idClienteBaseSeg:usuarioFound.data.idPerfilU!=3 ? formSeguro.idClienteBaseSeg : 0,
                    idBeneficiarioSeg:formSeguro.idBeneficiarioSeg,
                    nomBeneficiarioDosSeg:formSeguro.nomBeneficiarioDosSeg?.trim(),
                    numGuiaSeg:formSeguro.numGuiaSeg?.trim(),
                    numContenedorUnoSeg:formSeguro.numContenedorUnoSeg?.trim(),
                    idTipoContenedorUnoSeg:formSeguro.idTipoContenedorUnoSeg,
                    idCantidadContenedorUnoSeg:formSeguro.idCantidadContenedorUnoSeg,
                    calcularContenedorUnoSeg: Number(formSeguro.calcularContenedorUnoSeg),
                    idMonedaSeg:2,
                    fechaCoberturaSeg:formSeguro.fechaCoberturaSeg,
                    horaCoberturaSeg:formSeguro.horaCoberturaSeg,
                    fechaLlegadaSeg: formSeguro.fechaLlegadaSeg,
                    idCarreteraSeg: 3,
                    idPaisOrigenCoberturaSeg: formSeguro.idPaisOrigenCoberturaSeg,
                    idPaisDestinoCoberturaSeg: formSeguro.idPaisDestinoCoberturaSeg,
                    idEstadoOrigenCoberturaSeg: formSeguro.idEstadoOrigenCoberturaSeg,
                    idEstadoDestinoCoberturaSeg: formSeguro.idEstadoDestinoCoberturaSeg,
                    municipioOrigenCoberturaSeg: formSeguro.municipioOrigenCoberturaSeg?.trim(),
                    municipioDestinoCoberturaSeg: formSeguro.municipioDestinoCoberturaSeg?.trim(),
                    redondoSeg: formSeguro.redondoSeg,
                    idPaisDestinoRedondoSeg: formSeguro.idPaisDestinoRedondoSeg,
                    idEstadoDestinoRedondoSeg: formSeguro.idEstadoDestinoRedondoSeg,
                    ciudadDestinoRedondoSeg: formSeguro.ciudadDestinoRedondoSeg,
                    idTransporteSeg: formSeguro.idTransporteSeg,
                    idBuqueSeg: formSeguro.idBuqueSeg,
                    numViajeBuqueSeg: formSeguro.numViajeBuqueSeg,
                    idUbicacionBienesSeg: formSeguro.idUbicacionBienesSeg,
                    idPuertoCargaSeg: formSeguro.idPuertoCargaSeg,
                    idPuertoDescargaSeg: formSeguro.idPuertoDescargaSeg,
                    observacionSeg: formSeguro.observacionSeg?.trim(),
                    idClienteSeg: formSeguro.idClienteSeg,
                    idDomicilioClienteSeg: formSeguro.idDomicilioClienteSeg,
                    idTipoSolicitudSeg:18018,
                    idAseguradoSeg: 0,
                    idUsuarioSeg: 0,
                    //idEstatusSeg: responseSafeLinkContenedorUno?.data.data.id ? 1 : 0,
                    idEstatusSeg: 0,

                    //SAFELINK
                    tipoCambioMxnSeg:tipoCambioMxnVar,
                    //idSeguroSafeLinkSeg:responseSafeLinkContenedorUno?.data.data.id || null,
                    //numOperacionSafeLinkSeg:responseSafeLinkContenedorUno?.data.data.no_operacion || null,
                    //numSeguridadSafeLinkSeg:responseSafeLinkContenedorUno?.data.data.no_seguridad || null,

                    //costoPrimaNetaAgenteProvSeg:responseSafeLinkContenedorUno?.data.data.totalOperacion.subTotal || null,
                    //ivaPrimaTotalProvSeg:responseSafeLinkContenedorUno?.data.data.totalOperacion.montoIva || null,
                    //costoPrimaTotalProvSeg:responseSafeLinkContenedorUno?.data.data.totalOperacion.importe || null,

                };

                const responseContenedorUno = await axios.post<tipoDataSeguro>(`${host.secret}/seguros`,addSeguroContenedorUno,{withCredentials:true});

                //SI HAY DOS REMOLQUES
                if(formSeguro.remolqueFullSeg==1){

                    const addSeguroContenedorDos={
                        idProveedorSeg:2,
                        idClienteBaseSeg:usuarioFound.data.idPerfilU!=3 ? formSeguro.idClienteBaseSeg : 0,
                        idBeneficiarioSeg:formSeguro.idBeneficiarioSeg,
                        nomBeneficiarioDosSeg:formSeguro.nomBeneficiarioDosSeg?.trim(),
                        numGuiaSeg:formSeguro.numGuiaSeg?.trim(),
                        numContenedorUnoSeg:formSeguro.numContenedorDosSeg?.trim(),
                        idTipoContenedorUnoSeg:formSeguro.idTipoContenedorDosSeg,
                        idCantidadContenedorUnoSeg:formSeguro.idCantidadContenedorUnoSeg,
                        calcularContenedorUnoSeg: Number(formSeguro.calcularContenedorDosSeg),
                        idMonedaSeg:2,
                        fechaCoberturaSeg:formSeguro.fechaCoberturaSeg,
                        horaCoberturaSeg:formSeguro.horaCoberturaSeg,
                        fechaLlegadaSeg: formSeguro.fechaLlegadaSeg,
                        idCarreteraSeg: 3,
                        idPaisOrigenCoberturaSeg: formSeguro.idPaisOrigenCoberturaSeg,
                        idPaisDestinoCoberturaSeg: formSeguro.idPaisDestinoCoberturaSeg,
                        idEstadoOrigenCoberturaSeg: formSeguro.idEstadoOrigenCoberturaSeg,
                        idEstadoDestinoCoberturaSeg: formSeguro.idEstadoDestinoCoberturaSeg,
                        municipioOrigenCoberturaSeg: formSeguro.municipioOrigenCoberturaSeg?.trim(),
                        municipioDestinoCoberturaSeg: formSeguro.municipioDestinoCoberturaSeg?.trim(),
                        redondoSeg: formSeguro.redondoSeg,
                        idPaisDestinoRedondoSeg: formSeguro.idPaisDestinoRedondoSeg,
                        idEstadoDestinoRedondoSeg: formSeguro.idEstadoDestinoRedondoSeg,
                        ciudadDestinoRedondoSeg: formSeguro.ciudadDestinoRedondoSeg,
                        idTransporteSeg: formSeguro.idTransporteSeg,
                        idBuqueSeg: formSeguro.idBuqueSeg,
                        numViajeBuqueSeg: formSeguro.numViajeBuqueSeg,
                        idUbicacionBienesSeg: formSeguro.idUbicacionBienesSeg,
                        idPuertoCargaSeg: formSeguro.idPuertoCargaSeg,
                        idPuertoDescargaSeg: formSeguro.idPuertoDescargaSeg,
                        observacionSeg: formSeguro.observacionSeg?.trim(),
                        idClienteSeg: formSeguro.idClienteSeg,
                        idDomicilioClienteSeg: formSeguro.idDomicilioClienteSeg,
                        idTipoSolicitudSeg:18018,
                        idAseguradoSeg: 0,
                        idUsuarioSeg: 0,
                        //idEstatusSeg: responseSafeLinkContenedorDos?.data.data.id ? 1 : 0,
                        idEstatusSeg: 0,

                        //SAFELINK
                        tipoCambioMxnSeg:tipoCambioMxnVar,
                        //idSeguroSafeLinkSeg:responseSafeLinkContenedorDos?.data.data.id || null,
                        //numOperacionSafeLinkSeg:responseSafeLinkContenedorDos?.data.data.no_operacion || null,
                        //numSeguridadSafeLinkSeg:responseSafeLinkContenedorDos?.data.data.no_seguridad || null,

                        //costoPrimaNetaAgenteProvSeg:responseSafeLinkContenedorDos?.data.data.totalOperacion.subTotal || null,
                        //ivaPrimaTotalProvSeg:responseSafeLinkContenedorDos?.data.data.totalOperacion.montoIva || null,
                        //costoPrimaTotalProvSeg:responseSafeLinkContenedorDos?.data.data.totalOperacion.importe || null,

                    };

                    const responseContenedorDos = await axios.post<tipoDataSeguro>(`${host.secret}/seguros`,addSeguroContenedorDos,{withCredentials:true});

                }

            }

            set((state)=>({
                //tokenSafeLink:responseSafeLink.headers['x-token'],
                //seguros:[...state.seguros,response.data],
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro agregado con exito!'}
            }));
        } catch (error:any) {
            console.log(error)
            set({error:'Error al agregar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    addSeguroContenedorSafeLink: async(inputs,formSeguro,idUsuario)=>{
        
        const [hoursIni, minutesIni] = hora.split(':').map(Number);
        const totalMilliseconds = (hoursIni * 3600000) + (minutesIni * 60000);
        let responseSafeLinkContenedor,sumaAseguradaContenedor
        set({loading:true,error:null});
        try {

            const nuevosSeguros: tipoDataSeguro[] = [];
            //let responseSafeLink:any

            //OBTENEMOS CORREO Y CONTRASEÑA DEL USUARIO DE SAFELINK
            const usuarioFound = await axios.get<tipoDataUsuario>(`${host.secret}/usuarios/verifyConfirm/${idUsuario}`,{withCredentials:true});

            let formLogin
            if(usuarioFound.data.idPerfilU!=3){
                formLogin={
                    email:usuarioFound.data.correoU,
                    password:usuarioFound.data.contrasenaSafeLinkU,
                };
            }else{
                formLogin={
                    email:host.emailSafeLink,
                    password:host.passwordSafeLink,
                };
            }

            //INICIAMOS SESION EN SAFELINK
            const responseLoginSafeLink = await axios.post(`${host.urlLoginApiSafeLink}/login`,formLogin,{headers:{'Content-Type':'application/json','x-api-key':host.apiKey}});

            const getTipoCambioSafeLink = await axios.get(`${host.urlApiSafeLink}/getTipoCambio/date/${today}`,{headers:{'Content-Type':'application/json','x-api-key':`${host.apiKey}`,'Authorization':`Bearer ${responseLoginSafeLink.data.token}`}});

            for (const input of inputs) {

                

                //SI ESTA DENTRO DEL TIEMPO NO LABORAL DE SAC
                /* if (totalMilliseconds >= 0 && totalMilliseconds<=28800000 && usuarioFound.data.idPerfilU==3){

                    const tipoContenedorMap: Record<number, number> = {
                        1: 1,
                        2: 4,
                        3: 5,
                    };

                    const idTipoContenedorSafeLink =
                        tipoContenedorMap[Number(input.idContenedorForma)];

                    //OBTENEMOS LA SUMA ASEGURADA EM MXN
                    sumaAseguradaContenedor = Number(input.calcularContenedorUnoSeg)*Number(getTipoCambioSafeLink.data.data.tipo_cambio)

                    const getAtributoMarineSafeLink = await axios.get(`${host.urlApiSafeLink}/findAtributoMarine`,{params:{
                        idOficinaProducto:18018,
                        idMoneda:1,
                        idTipoContenedor:Number(idTipoContenedorSafeLink),
                        sumaAsegurada:Number(sumaAseguradaContenedor),
                        idBeneficiario:formSeguro.idBeneficiarioSafeLink,
                        idPaisOrigen:formSeguro.idPaisOrigenCoberturaSeg,
                        idPaisDestino:formSeguro.idPaisDestinoCoberturaSeg,
                    },headers:{'Content-Type':'application/json','x-api-key':`${host.apiKey}`,'Authorization':`Bearer ${responseLoginSafeLink.data.token}`}});

                    const addSeguroSafeLink={
                        idEstadoOrigen: formSeguro.idEstadoOrigenCoberturaSeg,
                        idEstadoDestino: formSeguro.idEstadoDestinoCoberturaSeg,
                        idRazonSocial: host.idRazonSocialSafeLink,
                        idBeneficiario: formSeguro.idBeneficiarioSafeLink,
                        idTipoCambioFuturo: getTipoCambioSafeLink.data.data.id,
                        idModalidad: formSeguro.idTransporteSeg,
                        idAtributoMarine: getAtributoMarineSafeLink.data.atributo.id,
                        idMoneda: 1,
                        idUbicacionesBienes: formSeguro.idUbicacionBienesSeg,
                        sumaAsegurada:Number(sumaAseguradaContenedor),
                        deducible: false,
                        redondo: formSeguro.redondoSeg==1 ? true : null,
                        ciudadOrigen: formSeguro.municipioOrigenCoberturaSeg,
                        ciudadDestino: formSeguro.municipioDestinoCoberturaSeg,
                        fechaInicioCobertura:formSeguro.fechaCoberturaSeg,
                        fechaFinCobertura:formSeguro.fechaLlegadaSeg,
                        idTipoContenedor: Number(idTipoContenedorSafeLink),
                        idTamanioContenedor: Number(input.idTipoContenedorUnoSeg),
                        numContenedor: input.numContenedorUnoSeg,
                        idPuertoAeropuertoOrigen:formSeguro.idPuertoCargaSeg,
                        idPuertoAeropuertoDestino:formSeguro.idPuertoDescargaSeg,
                        idBuque:formSeguro.idBuqueSeg,
                        numViaje: formSeguro.numViajeBuqueSeg,
                        idEstadoDestinoRedondo: formSeguro.redondoSeg==1 ? formSeguro.idEstadoDestinoRedondoSeg : null,
                        ciudadDestinoRedondo: formSeguro.redondoSeg==1 ? formSeguro.ciudadDestinoRedondoSeg : null,
                        datosAdicionales:formSeguro.observacionSeg,
                        ruta:formSeguro.rutaViajeSeg,
                        referencias: formSeguro.referenciaSeg,
                        ventaClienteFinal: null,
                    }
                    
                    //MANDAMOS DATOS PARA AGREGAR LA SOLICITUD
                    responseSafeLinkContenedor = await axios.post(`${host.urlApiSafeLink}/genDraft`,addSeguroSafeLink,{headers:{'Content-Type':'application/json','x-api-key':`${host.apiKeyPruebas}`,'Authorization':`Bearer ${responseLoginSafeLink.data.token}`}}); 

                } */
                //SI ESTA DENTRO DEL TIEMPO NO LABORAL DE SAC

                const addSeguro={
                    idProveedorSeg:2,
                    idClienteBaseSeg:usuarioFound.data.idPerfilU!=3 ? formSeguro.idClienteBaseSeg : 0,
                    idBeneficiarioSeg:formSeguro.idBeneficiarioSeg,
                    nomBeneficiarioDosSeg:formSeguro.nomBeneficiarioDosSeg?.trim(),
                    numGuiaSeg:input.numGuiaSeg?.trim(),
                    idCargaViajaSeg:Number(input.idContenedorForma),
                    numContenedorUnoSeg:input.numContenedorUnoSeg?.trim(),
                    idTipoContenedorUnoSeg:input.idTipoContenedorUnoSeg,
                    idCantidadContenedorUnoSeg:input.idCantidadContenedorUnoSeg,
                    calcularContenedorUnoSeg: Number(input.calcularContenedorUnoSeg),
                    idMonedaSeg:2,
                    fechaCoberturaSeg:formSeguro.fechaCoberturaSeg,
                    horaCoberturaSeg:formSeguro.horaCoberturaSeg,
                    fechaLlegadaSeg: formSeguro.fechaLlegadaSeg,
                    idCarreteraSeg: formSeguro.idCarreteraSeg,
                    idPaisOrigenCoberturaSeg: formSeguro.idPaisOrigenCoberturaSeg,
                    idPaisDestinoCoberturaSeg: formSeguro.idPaisDestinoCoberturaSeg,
                    idEstadoOrigenCoberturaSeg: formSeguro.idEstadoOrigenCoberturaSeg,
                    idEstadoDestinoCoberturaSeg: formSeguro.idEstadoDestinoCoberturaSeg,
                    municipioOrigenCoberturaSeg: formSeguro.municipioOrigenCoberturaSeg?.trim(),
                    municipioDestinoCoberturaSeg: formSeguro.municipioDestinoCoberturaSeg?.trim(),
                    redondoSeg: formSeguro.redondoSeg,
                    idPaisDestinoRedondoSeg: formSeguro.idPaisDestinoRedondoSeg,
                    idEstadoDestinoRedondoSeg: formSeguro.idEstadoDestinoRedondoSeg,
                    ciudadDestinoRedondoSeg: formSeguro.ciudadDestinoRedondoSeg,
                    idTransporteSeg: formSeguro.idTransporteSeg,
                    idBuqueSeg: formSeguro.idBuqueSeg,
                    numViajeBuqueSeg: formSeguro.numViajeBuqueSeg,
                    idUbicacionBienesSeg: formSeguro.idUbicacionBienesSeg,
                    idPuertoCargaSeg: formSeguro.idPuertoCargaSeg,
                    idPuertoDescargaSeg: formSeguro.idPuertoDescargaSeg,
                    observacionSeg: formSeguro.observacionSeg?.trim(),
                    idClienteSeg: formSeguro.idClienteSeg,
                    idDomicilioClienteSeg: formSeguro.idDomicilioClienteSeg,
                    idTipoSolicitudSeg:18018,
                    idAseguradoSeg: 0,
                    idUsuarioSeg: 0,
                    //idEstatusSeg: responseSafeLinkContenedor?.data.data.id ? 1 : 0,
                    idEstatusSeg: 0,

                    //SAFELINK
                    tipoCambioMxnSeg:getTipoCambioSafeLink.data.data.tipo_cambio,
                    //idSeguroSafeLinkSeg:responseSafeLinkContenedor?.data.data.id || null,
                    //numOperacionSafeLinkSeg:responseSafeLinkContenedor?.data.data.no_operacion || null,
                    //numSeguridadSafeLinkSeg:responseSafeLinkContenedor?.data.data.no_seguridad || null,

                    //costoPrimaNetaAgenteProvSeg:responseSafeLinkContenedor?.data.data.totalOperacion.subTotal || null,
                    //ivaPrimaTotalProvSeg:responseSafeLinkContenedor?.data.data.totalOperacion.montoIva || null,
                    //costoPrimaTotalProvSeg:responseSafeLinkContenedor?.data.data.totalOperacion.importe || null, 

                };

                const responseSac = await axios.post<tipoDataSeguro>(`${host.secret}/seguros`,addSeguro,{withCredentials:true});
                
                nuevosSeguros.push(responseSac.data);

            }

            set((state)=>({
                //tokenSafeLink:responseSafeLink.headers['x-token'],
                //seguros:[...state.seguros,...nuevosSeguros],
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:`${nuevosSeguros.length} registro(s) agregado(s) con éxito`}
            }));
        } catch (error:any) {
            console.log(error)
            set({
                loading: false,
                error: 'Error al agregar el registro',
                alert: {
                    icon: 'ic:baseline-cancel',
                    type: 'failure',
                    message:
                        error?.response?.data?.message ||
                        'Ocurrió un error al guardar los registros'
                }
            });
        }
    },
    updateSeguro: async(idSeguro,formSeguro,idUsuario)=>{

        set({loading:true,error:null});
        let tipoCambioMxnVar,costoMercanciaMxnVar,responseSafeLink,updateSeguro
        try {

            //OBTENEMOS CORREO Y CONTRASEÑA DEL USUARIO DE SAFELINK
            const usuarioFound = await axios.get<tipoDataUsuario>(`${host.secret}/usuarios/verifyConfirm/${idUsuario}`,{withCredentials:true});

            let formLogin
            if(usuarioFound.data.idPerfilU!=3){
                formLogin={
                    email:usuarioFound.data.correoU,
                    password:usuarioFound.data.contrasenaSafeLinkU,
                };
            }

            //INICIAMOS SESION EN SAFELINK
            const responseLoginSafeLink = await axios.post(`${host.urlLoginApiSafeLink}/login`,formLogin,{headers:{'Content-Type':'application/json','x-api-key':host.apiKey}});

            const getTipoCambioSafeLink = await axios.get(`${host.urlApiSafeLink}/getTipoCambio/date/${today}`,{headers:{'Content-Type':'application/json','x-api-key':`${host.apiKey}`,'Authorization':`Bearer ${responseLoginSafeLink.data.token}`}});

            tipoCambioMxnVar=Number(getTipoCambioSafeLink.data.data.tipo_cambio)

            //VERIFICAMOS QUE TIPO DE SOLICITUD VAMOS A EDITAR
            //CONTENEDOR
            if(Number(formSeguro.idTipoSolicitudSeg)==18018){

                //VERIFICAMOS SI LA SOLICITUD NO ESTA CERTIFICADA, SI NO ESTA SE MANDAN LOS DATOS A SAFELINK
                /* if(Number(formSeguro.idEstatusSeg)==1){         

                    const tipoContenedorMap: Record<number, number> = {
                        1: 1,
                        2: 4,
                        3: 5,
                    };

                    const idTipoContenedorSafeLink =
                        tipoContenedorMap[Number(formSeguro.idCargaViajaSeg)];

                    const sumaAseguradaContenedor = Number(formSeguro.calcularContenedorUnoSeg)*Number(getTipoCambioSafeLink.data.data.tipo_cambio)

                    const getAtributoMarineSafeLink = await axios.get(`${host.urlApiSafeLink}/findAtributoMarine`,{params:{
                        idOficinaProducto:18018,
                        idMoneda:1,
                        idTipoContenedor:Number(idTipoContenedorSafeLink),
                        sumaAsegurada:Number(sumaAseguradaContenedor),
                        idBeneficiario:formSeguro.idBeneficiarioSafeLink,
                        idPaisOrigen:formSeguro.idPaisOrigenCoberturaSeg,
                        idPaisDestino:formSeguro.idPaisDestinoCoberturaSeg,
                    },headers:{'Content-Type':'application/json','x-api-key':`${host.apiKey}`,'Authorization':`Bearer ${responseLoginSafeLink.data.token}`}});

                    const addSeguroSafeLink={
                        idEstadoOrigen: formSeguro.idEstadoOrigenCoberturaSeg,
                        idEstadoDestino: formSeguro.idEstadoDestinoCoberturaSeg,
                        idRazonSocial: host.idRazonSocialSafeLink,
                        idBeneficiario: formSeguro.idBeneficiarioSafeLink,
                        idTipoCambioFuturo: getTipoCambioSafeLink.data.data.id,
                        idModalidad: formSeguro.idTransporteSeg,
                        idAtributoMarine: getAtributoMarineSafeLink.data.atributo.id,
                        idMoneda: 1,
                        idUbicacionesBienes: formSeguro.idUbicacionBienesSeg,
                        sumaAsegurada:Number(sumaAseguradaContenedor),
                        deducible: false,
                        redondo: formSeguro.redondoSeg==1 ? true : null,
                        ciudadOrigen: formSeguro.municipioOrigenCoberturaSeg,
                        ciudadDestino: formSeguro.municipioDestinoCoberturaSeg,
                        fechaInicioCobertura:formSeguro.fechaCoberturaSeg,
                        fechaFinCobertura:formSeguro.fechaLlegadaSeg,
                        idTipoContenedor: Number(idTipoContenedorSafeLink),
                        idTamanioContenedor: Number(formSeguro.idTipoContenedorUnoSeg),
                        numContenedor: formSeguro.numContenedorUnoSeg,
                        idPuertoAeropuertoOrigen:formSeguro.idPuertoCargaSeg,
                        idPuertoAeropuertoDestino:formSeguro.idPuertoDescargaSeg,
                        idBuque:formSeguro.idBuqueSeg,
                        numViaje: formSeguro.numViajeBuqueSeg,
                        idEstadoDestinoRedondo: formSeguro.redondoSeg==1 ? formSeguro.idEstadoDestinoRedondoSeg : null,
                        ciudadDestinoRedondo: formSeguro.redondoSeg==1 ? formSeguro.ciudadDestinoRedondoSeg : null,
                        datosAdicionales:formSeguro.observacionSeg,
                        ruta:formSeguro.rutaViajeSeg,
                        referencias: formSeguro.referenciaSeg,
                        ventaClienteFinal: null,
                    }
                    
                    //MANDAMOS DATOS PARA AGREGAR LA SOLICITUD
                    responseSafeLink = await axios.post(`${host.urlApiSafeLink}/updateOperacion/${Number(formSeguro.idSeguroSafeLinkSeg)}`,addSeguroSafeLink,{headers:{'Content-Type':'application/json','x-api-key':`${host.apiKeyPruebas}`,'Authorization':`Bearer ${responseLoginSafeLink.data.token}`}});

                } */

                updateSeguro={
                    idClienteBaseSeg:usuarioFound.data.idPerfilU!=3 ? formSeguro.idClienteBaseSeg : 0,
                    idBeneficiarioSeg:formSeguro.idBeneficiarioSeg,
                    nomBeneficiarioDosSeg:formSeguro.nomBeneficiarioDosSeg?.trim(),
                    numGuiaSeg:formSeguro.numGuiaSeg?.trim(),
                    idCargaViajaSeg:Number(formSeguro.idCargaViajaSeg),
                    numContenedorUnoSeg:formSeguro.numContenedorUnoSeg?.trim(),
                    idTipoContenedorUnoSeg:formSeguro.idTipoContenedorUnoSeg,
                    idCantidadContenedorUnoSeg:formSeguro.idCantidadContenedorUnoSeg,
                    calcularContenedorUnoSeg: Number(formSeguro.calcularContenedorUnoSeg),
                    idMonedaSeg:2,
                    fechaCoberturaSeg:formSeguro.fechaCoberturaSeg,
                    horaCoberturaSeg:formSeguro.horaCoberturaSeg,
                    fechaLlegadaSeg: formSeguro.fechaLlegadaSeg,
                    idCarreteraSeg: formSeguro.idCarreteraSeg,
                    idPaisOrigenCoberturaSeg: formSeguro.idPaisOrigenCoberturaSeg,
                    idPaisDestinoCoberturaSeg: formSeguro.idPaisDestinoCoberturaSeg,
                    idEstadoOrigenCoberturaSeg: formSeguro.idEstadoOrigenCoberturaSeg,
                    idEstadoDestinoCoberturaSeg: formSeguro.idEstadoDestinoCoberturaSeg,
                    municipioOrigenCoberturaSeg: formSeguro.municipioOrigenCoberturaSeg?.trim(),
                    municipioDestinoCoberturaSeg: formSeguro.municipioDestinoCoberturaSeg?.trim(),
                    redondoSeg: formSeguro.redondoSeg,
                    idPaisDestinoRedondoSeg: formSeguro.idPaisDestinoRedondoSeg,
                    idEstadoDestinoRedondoSeg: formSeguro.idEstadoDestinoRedondoSeg,
                    ciudadDestinoRedondoSeg: formSeguro.ciudadDestinoRedondoSeg,
                    idTransporteSeg: formSeguro.idTransporteSeg,
                    idBuqueSeg: formSeguro.idBuqueSeg,
                    numViajeBuqueSeg: formSeguro.numViajeBuqueSeg,
                    idUbicacionBienesSeg: formSeguro.idUbicacionBienesSeg,
                    idPuertoCargaSeg: formSeguro.idPuertoCargaSeg,
                    idPuertoDescargaSeg: formSeguro.idPuertoDescargaSeg,
                    observacionSeg: formSeguro.observacionSeg?.trim(),
                    idClienteSeg: formSeguro.idClienteSeg,
                    idDomicilioClienteSeg: formSeguro.idDomicilioClienteSeg,

                    //SAFELINK
                    tipoCambioMxnSeg:getTipoCambioSafeLink.data.data.tipo_cambio,
                    //idSeguroSafeLinkSeg:responseSafeLink?.data.data.id || null,
                    //numOperacionSafeLinkSeg:responseSafeLink?.data.data.no_operacion || null,
                    //numSeguridadSafeLinkSeg:responseSafeLink?.data.data.no_seguridad || null,

                    //costoPrimaNetaAgenteProvSeg:responseSafeLink?.data.data.totalOperacion.subTotal || null,
                    //ivaPrimaTotalProvSeg:responseSafeLink?.data.data.totalOperacion.montoIva || null,
                    //costoPrimaTotalProvSeg:responseSafeLink?.data.data.totalOperacion.importe || null, 

                };

            //CARGA
            }else{

                //VERIFICAMOS SI LA SOLICITUD NO ESTA CERTIFICADA, SI NO ESTA SE MANDAN LOS DATOS A SAFELINK
                /* if(Number(formSeguro.idEstatusSeg)==1){

                    //SI ES DIFERENTE DE PESO MXN SE OBTIENE EL TIPO DE CAMBIO
                    if(formSeguro.idMonedaSeg!=1){
                        costoMercanciaMxnVar = tipoCambioMxnVar*Number(formSeguro.costoMercanciaSeg)
                    }else{
                        costoMercanciaMxnVar = Number(formSeguro.costoMercanciaSeg)
                    }

                    //OBTENEMOS EL ATRIBUTO MARINE DE SAFELINK DE CARGA
                    const getAtributoMarineSafeLinkCarga = await axios.get(`${host.urlApiSafeLink}/findAtributoMarine`,{params:{
                        idOficinaProducto:formSeguro.idTipoSolicitudSeg,
                        idMoneda:1,
                        sumaAsegurada:costoMercanciaMxnVar,
                        idBeneficiario:formSeguro.idBeneficiarioSafeLink,
                        idPaisOrigen:formSeguro.idPaisOrigenCoberturaSeg,
                        idPaisDestino:formSeguro.idPaisDestinoCoberturaSeg,
                    },headers:{'Content-Type':'application/json','x-api-key':`${host.apiKey}`,'Authorization':`Bearer ${responseLoginSafeLink.data.token}`}});

                    const addSeguroSafeLinkCarga={
                        idEstadoOrigen: formSeguro.idEstadoOrigenCoberturaSeg,
                        idEstadoDestino:formSeguro.idEstadoDestinoCoberturaSeg,
                        idRazonSocial: host.idRazonSocialSafeLink,
                        idBeneficiario: formSeguro.idBeneficiarioSafeLink,
                        idTipoCambioFuturo: getTipoCambioSafeLink.data.data.id,
                        idModalidad: formSeguro.idTransporteSeg,
                        idAtributoMarine: getAtributoMarineSafeLinkCarga.data.atributo.id,
                        idMoneda: 1,
                        idTipoBienes: formSeguro.estadoMercanciaSeg,
                        idUbicacionesBienes: formSeguro.idUbicacionBienesSeg,
                        sumaAsegurada:costoMercanciaMxnVar,
                        deducible: false,
                        redondo: formSeguro.redondoSeg==1 ? true : null,
                        ciudadOrigen: formSeguro.municipioOrigenCoberturaSeg,
                        ciudadDestino: formSeguro.municipioDestinoCoberturaSeg,
                        fechaInicioCobertura:formSeguro.fechaCoberturaSeg,
                        fechaFinCobertura:formSeguro.fechaLlegadaSeg,
                        haveRc: null,
                        idCommodity: formSeguro.idMercanciaSeg,
                        descripcionCarga:formSeguro.mercanciaSeg,
                        idPuertoAeropuertoOrigen:formSeguro.idPuertoCargaSeg,
                        idPuertoAeropuertoDestino:formSeguro.idPuertoDescargaSeg,
                        idBuque:formSeguro.idBuqueSeg,
                        numViaje: formSeguro.numViajeBuqueSeg,
                        idEstadoDestinoRedondo: formSeguro.redondoSeg==1 ? formSeguro.idEstadoDestinoRedondoSeg : null,
                        ciudadDestinoRedondo: formSeguro.redondoSeg==1 ? formSeguro.ciudadDestinoRedondoSeg : null,
                        porcentajeIncrementable: formSeguro.incrementalSeg,
                        mysafelink: host.idMySafeLink,
                        datosAdicionales:formSeguro.observacionSeg,
                        ruta:formSeguro.rutaViajeSeg,
                        referencias: formSeguro.referenciaSeg,
                        ventaClienteFinal: null
                    }

                    //MANDAMOS DATOS PARA AGREGAR LA SOLICITUD DE CARGA
                    responseSafeLink = await axios.post(`${host.urlApiSafeLink}/updateOperacion/${formSeguro.idSeguroSafeLinkSeg}`,addSeguroSafeLinkCarga,{headers:{'Content-Type':'application/json','x-api-key':`${host.apiKeyPruebas}`,'Authorization':`Bearer ${responseLoginSafeLink.data.token}`}});  
                    
                    console.log(responseSafeLink?.data)

                } */

                updateSeguro={
                    idClienteBaseSeg:usuarioFound.data.idPerfilU!=3 ? formSeguro.idClienteBaseSeg : 0,
                    idBeneficiarioSeg:formSeguro.idBeneficiarioSeg,
                    nomBeneficiarioDosSeg:formSeguro.nomBeneficiarioDosSeg?.trim(),
                    numGuiaSeg:formSeguro.numGuiaSeg?.trim(),
                    referenciaSeg:formSeguro.referenciaSeg?.trim(),
                    idCargaViajaSeg:formSeguro.idCargaViajaSeg,
                    idCargaViajaDosSeg:formSeguro.idCargaViajaDosSeg,
                    remolqueFullSeg:formSeguro.remolqueFullSeg,
                    fechaCoberturaSeg:formSeguro.fechaCoberturaSeg,
                    horaCoberturaSeg:formSeguro.horaCoberturaSeg,
                    fechaLlegadaSeg:formSeguro.fechaLlegadaSeg,
                    numCajaSeg:formSeguro.numCajaSeg?.trim(),
                    numContenedorUnoSeg:formSeguro.numContenedorUnoSeg?.trim(),
                    idTipoContenedorUnoSeg:formSeguro.idTipoContenedorUnoSeg,
                    idCantidadContenedorUnoSeg:formSeguro.idCantidadContenedorUnoSeg,
                    calcularContenedorUnoSeg: Number(formSeguro.calcularContenedorUnoSeg),
                    numContenedorDosSeg:formSeguro.numContenedorDosSeg?.trim(),
                    idTipoContenedorDosSeg:formSeguro.idTipoContenedorDosSeg,
                    idCantidadContenedorDosSeg:formSeguro.idCantidadContenedorDosSeg,
                    calcularContenedorDosSeg: Number(formSeguro.calcularContenedorDosSeg),
                    nomLineaTransporteSeg:formSeguro.nomLineaTransporteSeg?.trim(),
                    idLineaTransporteSeg:formSeguro.idLineaTransporteSeg,
                    idVehiculoSeg:formSeguro.idVehiculoSeg,
                    placasSeg:formSeguro.placasSeg?.trim(),
                    marcaSeg:formSeguro.marcaSeg?.trim(),
                    serieSeg:formSeguro.serieSeg?.trim(),
                    colorSeg:formSeguro.colorSeg?.trim(),
                    modeloSeg:formSeguro.modeloSeg?.trim(),
                    aceptoModeloSeg:formSeguro.aceptoModeloSeg,
                    motorSeg:formSeguro.motorSeg?.trim(),
                    nomChoferSeg:formSeguro.nomChoferSeg?.trim(),
                    idTransporteSeg:formSeguro.idTransporteSeg,
                    idBuqueSeg:formSeguro.idBuqueSeg,
                    numViajeBuqueSeg:formSeguro.numViajeBuqueSeg?.trim(),
                    idEmbarqueSeg:formSeguro.idEmbarqueSeg,
                    tieneGpsSeg:formSeguro.tieneGpsSeg,
                    estadoMercanciaSeg:formSeguro.estadoMercanciaSeg,
                    seguroContratadoSeg:formSeguro.seguroContratadoSeg,//verificar
                    idTrasladoSeg:formSeguro.idTrasladoSeg,
                    idPaisOrigenSeg:formSeguro.idPaisOrigenSeg,
                    idPaisOrigenCoberturaSeg:formSeguro.idPaisOrigenCoberturaSeg,
                    idPaisDestinoCoberturaSeg:formSeguro.idPaisDestinoCoberturaSeg,
                    idEstadoOrigenCoberturaSeg:formSeguro.idEstadoOrigenCoberturaSeg,
                    idEstadoDestinoCoberturaSeg:formSeguro.idEstadoDestinoCoberturaSeg,
                    municipioOrigenCoberturaSeg:formSeguro.municipioOrigenCoberturaSeg?.trim(),
                    municipioDestinoCoberturaSeg:formSeguro.municipioDestinoCoberturaSeg?.trim(),
                    redondoSeg: formSeguro.redondoSeg,
                    idPaisDestinoRedondoSeg: formSeguro.idPaisDestinoRedondoSeg,
                    idEstadoDestinoRedondoSeg: formSeguro.idEstadoDestinoRedondoSeg,
                    ciudadDestinoRedondoSeg: formSeguro.ciudadDestinoRedondoSeg,
                    idUbicacionBienesSeg:formSeguro.idUbicacionBienesSeg,
                    idPuertoCargaSeg:formSeguro.idPuertoCargaSeg,
                    idPuertoDescargaSeg:formSeguro.idPuertoDescargaSeg,
                    rutaViajeSeg:formSeguro.rutaViajeSeg?.trim(),
                    mercanciaSeg:formSeguro.mercanciaSeg?.trim(),
                    idMercanciaSeg:formSeguro.idMercanciaSeg,
                    cargaSobredimensionadaSeg:formSeguro.cargaSobredimensionadaSeg,
                    aseguraContenedorSeg:formSeguro.aseguraContenedorSeg,
                    idEmpaqueSeg:formSeguro.idEmpaqueSeg,
                    idMonedaSeg:1,
                    costoMercanciaSeg:formSeguro.costoMercanciaSeg,
                    costoMercanciaMxnSeg:costoMercanciaMxnVar,
                    incrementalSeg:formSeguro.incrementalSeg,
                    //idCarreteraSeg:formSeguro.idCarreteraSeg,
                    observacionSeg:formSeguro.observacionSeg?.trim(),
                    idClienteSeg:formSeguro.idClienteSeg,
                    idDomicilioClienteSeg:formSeguro.idDomicilioClienteSeg,

                    //SAFELINK
                    tipoCambioMxnSeg:tipoCambioMxnVar,
                    //idSeguroSafeLinkSeg:responseSafeLink?.data.data.id || null,
                    //numOperacionSafeLinkSeg:responseSafeLink?.data.data.no_operacion || null,
                    //numSeguridadSafeLinkSeg:responseSafeLink?.data.data.no_seguridad || null,

                    //costoPrimaNetaAgenteProvSeg:responseSafeLink?.data.data.totalOperacion.subTotal || null,
                    //ivaPrimaTotalProvSeg:responseSafeLink?.data.data.totalOperacion.montoIva || null,
                    //costoPrimaTotalProvSeg:responseSafeLink?.data.data.totalOperacion.importe || null, 
                } 

            }


            const response = await axios.patch<tipoDataSeguro>(`${host.secret}/seguros/${idSeguro}`,updateSeguro,{withCredentials:true});

            set((state)=>({
                //seguros:state.seguros.map((seguro)=>(seguro.idSeguro===id ? response.data:seguro)),
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro actualizado con exito!'}
            }));
        } catch (error:any) {
            console.log(error)
            set({error:'Error al actualizar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    updateCertificarSeguro: async(formSeguro,idUsuario)=>{

        set({loading:true,error:null});
        let tipoCambioMxnVar,updateSeguro:tipoDataSeguro

        try {

            /* //OBTENEMOS CORREO Y CONTRASEÑA DEL USUARIO DE SAFELINK
            const usuarioFound = await axios.get<tipoDataUsuario>(`${host.secret}/usuarios/verifyConfirm/${idUsuario}`,{withCredentials:true});

            let formLogin
            if(usuarioFound.data.idPerfilU!=3){
                formLogin={
                    email:usuarioFound.data.correoU,
                    password:usuarioFound.data.contrasenaSafeLinkU,
                };
            }

            //INICIAMOS SESION EN SAFELINK
            const responseLoginSafeLink = await axios.post(`${host.urlLoginApiSafeLink}/login`,formLogin,{headers:{'Content-Type':'application/json','x-api-key':host.apiKey}});

            const getTipoCambioSafeLink = await axios.get(`${host.urlApiSafeLink}/getTipoCambio/date/${today}`,{headers:{'Content-Type':'application/json','x-api-key':`${host.apiKey}`,'Authorization':`Bearer ${responseLoginSafeLink.data.token}`}});

            tipoCambioMxnVar=Number(getTipoCambioSafeLink.data.data.tipo_cambio) */

            updateSeguro={
                    idEstatusSeg:2,
                }

            if(formSeguro.idTipoSolicitudSeg==18018){

                const sumaAseguradaContenedor = Number(formSeguro.calcularContenedorUnoSeg)*Number(formSeguro.tipoCambioMxnSeg)

                updateSeguro.calcularContenedorUnoSeg=sumaAseguradaContenedor

            }else{

                if(formSeguro.aseguraContenedorSeg==1){

                    const sumaAseguradaContenedorUno = Number(formSeguro.calcularContenedorUnoSeg)*Number(formSeguro.tipoCambioMxnSeg)

                    updateSeguro.calcularContenedorUnoSeg=sumaAseguradaContenedorUno

                    if(formSeguro.remolqueFullSeg==1){

                        const sumaAseguradaContenedorDos = Number(formSeguro.calcularContenedorDosSeg)*Number(formSeguro.tipoCambioMxnSeg)

                        updateSeguro.calcularContenedorDosSeg=sumaAseguradaContenedorDos

                    }

                }

            }
            
            const response = await axios.patch<tipoDataSeguro>(`${host.secret}/seguros/${Number(formSeguro.idSeguro)}`,updateSeguro,{withCredentials:true});

            set((state)=>({
                //seguros:state.seguros.map((seguro)=>(seguro.idSeguro===id ? response.data:seguro)),
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro actualizado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al actualizar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    deleteSeguro: async(id)=>{
        set({loading:true,error:null});
        try {
            await axios.delete(`${host.secret}/seguros/${id}`,{withCredentials:true});
            set((state)=>({
                //seguros:state.seguros.filter((seguro)=>(seguro.idSeguro!==id)),
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro eliminado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al eliminar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    sendSolicitudSafeLink: async(idSeguro,idUsuario)=>{
        
        let sendSeguroSafeLink,sumaAseguradaContenedor
        set({loading:true,error:null});
        try {
            const responseSeguro = await axios.get<tipoDataSeguro>(`${host.secret}/seguros/detalles/${idSeguro}`,{withCredentials:true});

            //OBTENEMOS CORREO Y CONTRASEÑA DEL USUARIO DE SAFELINK
            const usuarioFound = await axios.get<tipoDataUsuario>(`${host.secret}/usuarios/verifyConfirm/${idUsuario}`,{withCredentials:true});

            const formLogin={
                email:usuarioFound.data.correoU,
                password:usuarioFound.data.contrasenaSafeLinkU,
            };

            //INICIAMOS SESION EN SAFELINK
            const responseLoginSafeLink = await axios.post(`${host.urlLoginApiSafeLink}/login`,formLogin,{headers:{'Content-Type':'application/json','x-api-key':host.apiKey}});

            const getTipoCambioSafeLink = await axios.get(`${host.urlApiSafeLink}/getTipoCambio/date/${today}`,{headers:{'Content-Type':'application/json','x-api-key':`${host.apiKey}`,'Authorization':`Bearer ${responseLoginSafeLink.data.token}`}});

            //CONTENEDOR
            if(responseSeguro.data.idTipoSolicitudSeg==18018){

                const responseContenedor = await axios.get<tipoDataContenedor>(`${host.secret}/contenedores/${Number(responseSeguro.data.idTipoContenedorUnoSeg)}`,{withCredentials:true});

                const tipoContenedorMap: Record<number, number> = {
                    1: 1,
                    2: 4,
                    3: 5,
                };

                const idTipoContenedorSafeLink =
                    tipoContenedorMap[Number(responseContenedor.data.idTipoContenedorC)];

                sumaAseguradaContenedor = Number(responseSeguro.data.calcularContenedorUnoSeg)*Number(getTipoCambioSafeLink.data.data.tipo_cambio)

                //OBTENEMOS EL ATRIBUTO MARINE DE SAFELINK
                const getAtributoMarineSafeLink = await axios.get(`${host.urlApiSafeLink}/findAtributoMarine`,{params:{
                    idOficinaProducto:18018,
                    idMoneda:1,
                    idTipoContenedor:Number(idTipoContenedorSafeLink),
                    sumaAsegurada:Number(sumaAseguradaContenedor),
                    idBeneficiario:responseSeguro.data.idBeneficiarioSafeLink,
                    idPaisOrigen:responseSeguro.data.idPaisOrigenCoberturaSeg,
                    idPaisDestino:responseSeguro.data.idPaisDestinoCoberturaSeg,
                },headers:{'Content-Type':'application/json','x-api-key':`${host.apiKey}`,'Authorization':`Bearer ${responseLoginSafeLink.data.token}`}});

                sendSeguroSafeLink={
                    idEstadoOrigen: responseSeguro.data.idEstadoOrigenCoberturaSeg,
                    idEstadoDestino: responseSeguro.data.idEstadoDestinoCoberturaSeg,
                    idRazonSocial: host.idRazonSocialSafeLink,
                    idBeneficiario: responseSeguro.data.idBeneficiarioSafeLink,
                    idTipoCambioFuturo: getTipoCambioSafeLink.data.data.id,
                    idModalidad: responseSeguro.data.idTransporteSeg,
                    idAtributoMarine: getAtributoMarineSafeLink.data.atributo.id,
                    idMoneda: 1,
                    idUbicacionesBienes: responseSeguro.data.idUbicacionBienesSeg,
                    sumaAsegurada:Number(sumaAseguradaContenedor),
                    deducible: false,
                    redondo:responseSeguro.data.redondoSeg==1 ? true : null,
                    ciudadOrigen: responseSeguro.data.municipioOrigenCoberturaSeg,
                    ciudadDestino: responseSeguro.data.municipioDestinoCoberturaSeg,
                    fechaInicioCobertura:formatToDateMysql(responseSeguro.data.fechaCoberturaSeg),
                    fechaFinCobertura:formatToDateMysql(responseSeguro.data.fechaLlegadaSeg),
                    idTipoContenedor: Number(idTipoContenedorSafeLink),
                    idTamanioContenedor: Number(responseSeguro.data.idTipoContenedorUnoSeg),
                    numContenedor: responseSeguro.data.numContenedorUnoSeg,
                    idPuertoAeropuertoOrigen:responseSeguro.data.idPuertoCargaSeg,
                    idPuertoAeropuertoDestino:responseSeguro.data.idPuertoDescargaSeg,
                    idBuque:responseSeguro.data.idBuqueSeg,
                    numViaje: responseSeguro.data.numViajeBuqueSeg,
                    idEstadoDestinoRedondo: responseSeguro.data.redondoSeg==1 
                                                ? responseSeguro.data.idEstadoDestinoRedondoSeg 
                                                : null,
                    ciudadDestinoRedondo: responseSeguro.data.redondoSeg==1 
                                            ? responseSeguro.data.ciudadDestinoRedondoSeg 
                                            : null,
                    datosAdicionales:responseSeguro.data.observacionSeg,
                    ruta:responseSeguro.data.rutaViajeSeg,
                    referencias: responseSeguro.data.referenciaSeg,
                    ventaClienteFinal: null,
                }

            //CARGA
            }else{

                //OBTENEMOS EL ATRIBUTO MARINE DE SAFELINK
                const getAtributoMarineSafeLink = await axios.get(`${host.urlApiSafeLink}/findAtributoMarine`,{params:{
                    idOficinaProducto:responseSeguro.data.idTipoSolicitudSeg,
                    idMoneda:1,
                    sumaAsegurada:responseSeguro.data.costoMercanciaMxnSeg,
                    idBeneficiario:responseSeguro.data.idBeneficiarioSafeLink,
                    idPaisOrigen:responseSeguro.data.idPaisOrigenCoberturaSeg,
                    idPaisDestino:responseSeguro.data.idPaisDestinoCoberturaSeg,
                },headers:{'Content-Type':'application/json','x-api-key':`${host.apiKey}`,'Authorization':`Bearer ${responseLoginSafeLink.data.token}`}});

                sendSeguroSafeLink={
                    idEstadoOrigen: responseSeguro.data.idEstadoOrigenCoberturaSeg,
                    idEstadoDestino:responseSeguro.data.idEstadoDestinoCoberturaSeg,
                    idRazonSocial: host.idRazonSocialSafeLink,
                    idBeneficiario: responseSeguro.data.idBeneficiarioSafeLink,
                    idTipoCambioFuturo: getTipoCambioSafeLink.data.data.id,
                    idModalidad: responseSeguro.data.idTransporteSeg,
                    idAtributoMarine: getAtributoMarineSafeLink.data.atributo.id,
                    idMoneda: 1,
                    idTipoBienes: responseSeguro.data.estadoMercanciaSeg,
                    idUbicacionesBienes: responseSeguro.data.idUbicacionBienesSeg,
                    sumaAsegurada:responseSeguro.data.costoMercanciaMxnSeg,
                    deducible: false,
                    redondo: responseSeguro.data.redondoSeg==1 ? true : null,
                    ciudadOrigen: responseSeguro.data.municipioOrigenCoberturaSeg,
                    ciudadDestino: responseSeguro.data.municipioDestinoCoberturaSeg,
                    fechaInicioCobertura:formatToDateMysql(responseSeguro.data.fechaCoberturaSeg),
                    fechaFinCobertura:formatToDateMysql(responseSeguro.data.fechaLlegadaSeg),
                    haveRc: null,
                    idCommodity: responseSeguro.data.idMercanciaSeg,
                    descripcionCarga:responseSeguro.data.mercanciaSeg,
                    idPuertoAeropuertoOrigen:responseSeguro.data.idPuertoCargaSeg,
                    idPuertoAeropuertoDestino:responseSeguro.data.idPuertoDescargaSeg,
                    idBuque:responseSeguro.data.idBuqueSeg,
                    numViaje: responseSeguro.data.numViajeBuqueSeg,
                    idEstadoDestinoRedondo: responseSeguro.data.redondoSeg==1 
                                                ? responseSeguro.data.idEstadoDestinoRedondoSeg 
                                                : null,
                    ciudadDestinoRedondo: responseSeguro.data.redondoSeg==1 
                                            ? responseSeguro.data.ciudadDestinoRedondoSeg 
                                            : null,
                    porcentajeIncrementable: responseSeguro.data.incrementalSeg,
                    mysafelink: host.idMySafeLink,
                    datosAdicionales:responseSeguro.data.observacionSeg,
                    ruta:responseSeguro.data.rutaViajeSeg,
                    referencias: responseSeguro.data.referenciaSeg,
                    ventaClienteFinal: null
                }

            }

            //MANDAMOS DATOS PARA AGREGAR LA SOLICITUD
            const responseSafeLink = await axios.post(`${host.urlApiSafeLink}/genDraft`,sendSeguroSafeLink,{headers:{'Content-Type':'application/json','x-api-key':`${host.apiKey}`,'Authorization':`Bearer ${responseLoginSafeLink.data.token}`}});
                    
            const addSeguro={
                idMonedaSeg:1,
                calcularContenedorUnoSeg:sumaAseguradaContenedor,
                //SAFELINK
                idEstatusSeg:2,
                idSeguroSafeLinkSeg:responseSafeLink.data.data.id,
                numOperacionSafeLinkSeg:responseSafeLink.data.data.no_operacion,
                numSeguridadSafeLinkSeg:responseSafeLink.data.data.no_seguridad,

                costoPrimaNetaAgenteProvSeg:responseSafeLink.data.data.totalOperacion.subTotal,
                ivaPrimaTotalProvSeg:responseSafeLink.data.data.totalOperacion.montoIva,
                costoPrimaTotalProvSeg:responseSafeLink.data.data.totalOperacion.importe, 
            }

            const response = await axios.patch<tipoDataSeguro>(`${host.secret}/seguros/${idSeguro}`,addSeguro,{withCredentials:true});

            set((state)=>({
                //tokenSafeLink:responseSafeLink.headers['x-token'],
                //seguros:[...state.seguros,response.data],
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Solicitud procesada con exito!'}
            }));
        } catch (error:any) {
            console.log(error)
            set({error:'Error al procesar la solicitud',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },

    //CERTIFICADOS
    getCertificadoSeguro:async(id)=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataCertificadoSeguro[]>(`${host.secret}/certificado-seguro/${id}`,{withCredentials:true});
            set({
                certificadoSeguro:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    certificadoSeguro:[],
    addCertificadoSeguro: async(formCertificadoSeguro,tipoSolicitud)=>{
        
        set({loading:true,error:null});
        try {

            const idSeguro=Number(formCertificadoSeguro.idSeguroCS)
            let addCertificadoSeguro
            //CARGA
            if(tipoSolicitud==1){

                addCertificadoSeguro={
                    idMercanciaSeg:formCertificadoSeguro.mercanciaCS,
                    idMonedaSeg:formCertificadoSeguro.idMonedaCS,
                    tipoCambioMxnSeg:formCertificadoSeguro.tipoCambioCS,
                    costoMercanciaMxnSeg:formCertificadoSeguro.costoMercanciaMxnCS,
                    primaNetaMercanciaProvSeg:formCertificadoSeguro.primaNetaMercanciaCS,
                    cuotaAsignadaProvSeg:formCertificadoSeguro.cuotaProveedorCS,
                    costoPrimaNetaAgenteProvSeg:formCertificadoSeguro.primaNetaAgenteCS,
                    ivaPrimaTotalProvSeg:formCertificadoSeguro.ivaPagarProvCS,
                    costoPrimaTotalProvSeg:formCertificadoSeguro.primaTotalProvCS,
                    costoPrimaCobradaSinIvaSeg:formCertificadoSeguro.primaNetaCobradaCS,
                    ivaPrimaCobradaClienteSeg:formCertificadoSeguro.ivaPrimaNetaCobradaCS,
                    costoPrimaCobradaClienteSeg:formCertificadoSeguro.primaNetaCobradaTotalCS,
                    seguroContratadoSeg:formCertificadoSeguro.tipoCoberturaCS,
                    cuotaAsignadaClienteSeg:formCertificadoSeguro.cuotaAplicadaClienteCS,
                    gastoExpedicionProvSeg:formCertificadoSeguro.gastoExpedicionMercanciaCS,
                    idCoberturaMercanciaSeg:formCertificadoSeguro.idCoberturaMercanciaCS,
                    idDeducibleMercanciaSeg:formCertificadoSeguro.idDeducibleMercanciaCS,
                    idCotizacionSeg:formCertificadoSeguro.cotizacionCS,
                    idEstatusSeg:3
                };
            
            //CONTENEDOR
            }else if(tipoSolicitud==2){

                if(formCertificadoSeguro.verifyTipo==1){

                    addCertificadoSeguro={
                        idMonedaSeg:formCertificadoSeguro.idMonedaCS,
                        tipoCambioMxnSeg:formCertificadoSeguro.tipoCambioCS,
                        costoContenedorUnoProvSeg:formCertificadoSeguro.primaNetaContenedorCS,
                        valorMaximoContenedorUnoProvSeg:formCertificadoSeguro.sumaAseguradaContProv,
                        costoPrimaNetaContenedorProvSeg:formCertificadoSeguro.sumaAseguradaContProv,
                        ivaPrimaTotalProvSeg:formCertificadoSeguro.ivaPagarProvCS,
                        costoPrimaTotalProvSeg:formCertificadoSeguro.primaTotalProvCS,
                        idEstatusSeg:1
                    };

                }else if(formCertificadoSeguro.verifyTipo==2){

                    addCertificadoSeguro={
                        idMonedaSeg:formCertificadoSeguro.idMonedaCS,
                        tipoCambioMxnSeg:formCertificadoSeguro.tipoCambioCS,
                        costoContenedorUnoClienteSeg:formCertificadoSeguro.primaNetaContenedorSacCS,
                        costoPrimaCobradaSinIvaSeg:formCertificadoSeguro.primaNetaContenedorSacCS,
                        ivaPrimaCobradaClienteSeg:formCertificadoSeguro.ivaPagarSacCS,
                        costoPrimaCobradaClienteSeg:formCertificadoSeguro.primaTotalSacCS,
                        idEstatusSeg:1 
                    };
                    
                }else if(formCertificadoSeguro.verifyTipo==3){

                    addCertificadoSeguro={
                        idMonedaSeg:formCertificadoSeguro.idMonedaCS,
                        tipoCambioMxnSeg:formCertificadoSeguro.tipoCambioCS,
                        costoContenedorUnoProvSeg:formCertificadoSeguro.primaNetaContenedorCS,
                        valorMaximoContenedorUnoProvSeg:formCertificadoSeguro.sumaAseguradaContProv,
                        costoPrimaNetaContenedorProvSeg:formCertificadoSeguro.sumaAseguradaContProv,
                        ivaPrimaTotalProvSeg:formCertificadoSeguro.ivaPagarProvCS,
                        costoPrimaTotalProvSeg:formCertificadoSeguro.primaTotalProvCS,
                        costoContenedorUnoClienteSeg:formCertificadoSeguro.primaNetaContenedorSacCS,
                        costoPrimaCobradaSinIvaSeg:formCertificadoSeguro.primaNetaContenedorSacCS,
                        ivaPrimaCobradaClienteSeg:formCertificadoSeguro.ivaPagarSacCS,
                        costoPrimaCobradaClienteSeg:formCertificadoSeguro.primaTotalSacCS,
                        idEstatusSeg:1
                    };
                    
                }else if(formCertificadoSeguro.verifyTipo==4){

                    addCertificadoSeguro={
                        idEstatusSeg:1
                    };
                    
                }

            //CARGA SAFELINK
            }else if(tipoSolicitud==3){

                addCertificadoSeguro={
                    costoPrimaCobradaSinIvaSeg:formCertificadoSeguro.primaNetaCobradaCS,
                    ivaPrimaCobradaClienteSeg:formCertificadoSeguro.ivaPrimaNetaCobradaCS,
                    costoPrimaCobradaClienteSeg:formCertificadoSeguro.primaNetaCobradaTotalCS,
                    cuotaAsignadaClienteSeg:formCertificadoSeguro.cuotaAplicadaClienteCS,
                    idCotizacionSeg:formCertificadoSeguro.cotizacionCS,
                    idEstatusSeg:3
                };
            
            //CONTENEDOR SAFELINK
            }else if(tipoSolicitud==4){

                addCertificadoSeguro={
                    costoPrimaCobradaSinIvaSeg:formCertificadoSeguro.primaNetaContenedorSacCS,
                    ivaPrimaCobradaClienteSeg:formCertificadoSeguro.ivaPagarSacCS,
                    costoPrimaCobradaClienteSeg:formCertificadoSeguro.primaTotalSacCS,
                    idCotizacionSeg:formCertificadoSeguro.cotizacionCS,
                    idEstatusSeg:3
                };
            
            }
            
            const response = await axios.patch<tipoDataCertificadoSeguro[]>(`${host.secret}/seguros/certificado/${idSeguro}`,addCertificadoSeguro,{withCredentials:true});
            
            set((state)=>({
                //certificadoSeguro:response.data,
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro agregado con exito!'}
            })); 
        } catch (error:any) {
            set({error:'Error al agregar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    //APAR
    updateCertificadoSeguro: async(id,formCertificadoSeguro)=>{

        set({loading:true,error:null});
        try {
            const updateCertificadoSeguro={
                certificadoUnoCS:formCertificadoSeguro.certificadoUnoCS?.trim(),
                archivoUnoCS:formCertificadoSeguro.archivoUnoCS,
                certificadoDosCS:formCertificadoSeguro.certificadoDosCS?.trim(),
                archivoDosCS:formCertificadoSeguro.archivoDosCS,
                certificadoTresCS:formCertificadoSeguro.certificadoTresCS?.trim(),
                archivoTresCS:formCertificadoSeguro.archivoTresCS,
                fechaSubioCertificadoCS:today,
                idEstatusCS:1
            };
            const response = await axios.patch<tipoDataCertificadoSeguro>(`${host.secret}/certificado-seguro/certificados/${id}`,updateCertificadoSeguro,{headers:{'Content-Type':'multipart/form-data'},withCredentials:true});

            set((state)=>({
                /* certificadoSeguro:state.certificadoSeguro.map((contenedorSeguroMer)=>(contenedorSeguroMer.idContenedorSeguroMer===id ? response.data:contenedorSeguroMer)), */
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro actualizado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al actualizar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    deleteCertificadoSeguro: async(id,formCertificadoSeguro)=>{
        set({loading:true,error:null});
        try {
            const updateCertificadoSeguro={
                motivoCS:formCertificadoSeguro.motivoCS,
            };
            const response = await axios.patch<tipoDataCertificadoSeguro>(`${host.secret}/certificado-seguro/delete/${id}`,updateCertificadoSeguro,{withCredentials:true});
            set((state)=>({
                //certificadoSeguro:state.certificadoSeguro.map((certificado)=>(certificado.idCertificadoSeguro===id ? response.data:certificado)),
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro actualizado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al actualizar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    messageNoAddCertificado: async()=>{
        set({
            error:'Error al actualizar el registro',
            loading:false,
            alert:{
                icon:'ic:baseline-cancel',
                type:'failure',
                message:'No se puede agregar un nuevo certificado hasta que se elimine el existente!'
            }
        });
    },
    
    //SAFELINK LOGINS NO SE USAN AHORITA
    loginSafeLinkPersonalSac: async(idUsuario)=>{
        set({loading:true,error:null});
        try {

            //OBTENEMOS LA FECHA DEL PROCESO
            const fechaProceso = await axios.get(`${host.secret}/proceso/${1}`,{withCredentials:true});
        
            if(fechaProceso.data.fechaProceso!=today){

                //OBTENEMOS CORREO Y CONTRASEÑA DEL USUARIO DE SAFELINK
                const usuarioFound = await axios.get<tipoDataUsuario>(`${host.secret}/usuarios/verifyConfirm/${idUsuario}`,{withCredentials:true});

                const formLogin={
                    email:usuarioFound.data.correoU,
                    password:usuarioFound.data.contrasenaSafeLinkU,
                };

                //INICIAMOS SESION EN SAFELINK
                const responseSafeLink = await axios.post(`${host.urlLoginApiSafeLink}/login`,formLogin,{headers:{'Content-Type':'application/json','x-api-key':host.apiKey}});

                const getContenedoresSafeLink = await axios.get(`${host.urlApiSafeLink}/getTiposContenedores`,{
                params:{
                    idOficinaProducto:18018,
                },headers:{'Content-Type':'application/json','x-api-key':`${host.apiKey}`,'Authorization':`Bearer ${responseSafeLink.data.token}`}});

                const data = getContenedoresSafeLink.data.data

                const sumasAseguradas = {
                    sumaContenedorSecoUno: Math.trunc((data.find((d:any) => d.id === 1)?.sumasAseguradasMXN?.[0] ?? 0)*100)/100,
                    
                    sumaContenedorSecoDos: Math.trunc((data.find((d:any) => d.id === 1)?.sumasAseguradasMXN?.[1] ?? 0)*100)/100,

                    sumaContenedorRefrigeradoUno: Math.trunc((data.find((d:any) => d.id === 4)?.sumasAseguradasMXN?.[0] ?? 0)*100)/100,
                    sumaContenedorRefrigeradoDos: Math.trunc((data.find((d:any) => d.id === 4)?.sumasAseguradasMXN?.[1] ?? 0)*100)/100,

                    sumaContenedorIsotanqueUno: Math.trunc((data.find((d:any) => d.id === 5)?.sumasAseguradasMXN?.[0] ?? 0)*100)/100,
                    sumaContenedorIsotanqueDos: Math.trunc((data.find((d:any) => d.id === 5)?.sumasAseguradasMXN?.[1] ?? 0)*100)/100,
                };

                console.log(sumasAseguradas)

                const responseSac = await axios.patch(`${host.secret}/cantidad-contenedor/${1}`,sumasAseguradas,{withCredentials:true}); 

            }

            /* set((state)=>({
                tokenSafeLink:'Bearer '+responseSafeLink.data.token,
            })); */
        } catch (error:any) {
            set({error:'Error al iniciar sesion en SafeLink',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.responseSafeLink.data.message}});
        }
    },
    loginSafeLinkPersonalCliente: async()=>{
        set({loading:true,error:null});
        try {

            //OBTENEMOS LA FECHA DEL PROCESO
            const fechaProceso = await axios.get(`${host.secret}/proceso/${1}`,{withCredentials:true});
        
            if(fechaProceso.data.fechaProceso!=today){

                const formLogin={
                    email:host.emailSafeLink,
                    password:host.passwordSafeLink,
                };

                //INICIAMOS SESION EN SAFELINK
                const responseSafeLink = await axios.post(`${host.urlLoginApiSafeLink}/login`,formLogin,{headers:{'Content-Type':'application/json','x-api-key':host.apiKey}});

                const getContenedoresSafeLink = await axios.get(`${host.urlApiSafeLink}/getTiposContenedores`,{
                params:{
                    idOficinaProducto:18018,
                },headers:{'Content-Type':'application/json','x-api-key':`${host.apiKey}`,'Authorization':`Bearer ${responseSafeLink.data.token}`}});

                const data = getContenedoresSafeLink.data.data

                const sumasAseguradas = {
                    sumaContenedorSecoUno: data.find((d:any) => d.id === 1)?.sumasAseguradasMXN?.[0] ?? 0,
                    
                    sumaContenedorSecoDos: data.find((d:any) => d.id === 1)?.sumasAseguradasMXN?.[1] ?? 0,

                    sumaContenedorRefrigeradoUno: data.find((d:any) => d.id === 4)?.sumasAseguradasMXN?.[0] ?? 0,
                    sumaContenedorRefrigeradoDos: data.find((d:any) => d.id === 4)?.sumasAseguradasMXN?.[1] ?? 0,

                    sumaContenedorIsotanqueUno: data.find((d:any) => d.id === 5)?.sumasAseguradasMXN?.[0] ?? 0,
                    sumaContenedorIsotanqueDos: data.find((d:any) => d.id === 5)?.sumasAseguradasMXN?.[1] ?? 0,
                };

                const responseSac = await axios.patch(`${host.secret}/cantidad-contenedor/${1}`,sumasAseguradas,{withCredentials:true}); 

            }

            /* set((state)=>({
                tokenSafeLink:'Bearer '+responseSafeLink.data.token,
            })); */
        } catch (error:any) {
            set({error:'Error al iniciar sesion en SafeLink',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.responseSafeLink.data.message}});
        }
    },
    tokenSafeLink:null,
    handleDownloadFilePdfSafeLink: async(idSeguro,idUsuario)=>{
        set({loading:true,error:null});
        try {
            //OBTENEMOS CORREO Y CONTRASEÑA DEL USUARIO DE SAFELINK
            const usuarioFound = await axios.get<tipoDataUsuario>(`${host.secret}/usuarios/verifyConfirm/${idUsuario}`,{withCredentials:true});

            let formLogin
            if(usuarioFound.data.idPerfilU!=3){
                formLogin={
                    email:usuarioFound.data.correoU,
                    password:usuarioFound.data.contrasenaSafeLinkU,
                };
            }else{
                formLogin={
                    email:host.emailSafeLink,
                    password:host.passwordSafeLink,
                };
            }

            //INICIAMOS SESION EN SAFELINK
            const responseLoginSafeLink = await axios.post(`${host.urlLoginApiSafeLink}/login`,formLogin,{headers:{'Content-Type':'application/json','x-api-key':host.apiKey}});

            //INICIAMOS SESION EN SAFELINK
            const responseSafeLink = await axios.get(`${host.urlApiSafeLink}/getPdf/${idSeguro}`,{
                responseType: 'blob',
                headers:{
                    'x-api-key':host.apiKey,
                    'Authorization':`Bearer ${responseLoginSafeLink.data.token}`
                }
            });

            const fileURL = URL.createObjectURL(responseSafeLink.data);

            const link = document.createElement('a');
            link.href = fileURL;
            link.download = `poliza_${idSeguro}.pdf`;

            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            URL.revokeObjectURL(fileURL);

            set(({
                //tokenSafeLink:responseSafeLink.headers['x-token'],
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Archivo descargado correctamente!'}
            }));
        } catch (error:any) {
            set({error:'Error al iniciar sesion en SafeLink',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    sendMailPdfSafeLink:async(seguro,idUsuario,emails)=>{
        set({loading:true,error:null});
        try {

            //OBTENEMOS CORREO Y CONTRASEÑA DEL USUARIO DE SAFELINK
            const usuarioFound = await axios.get<tipoDataUsuario>(`${host.secret}/usuarios/verifyConfirm/${idUsuario}`,{withCredentials:true});

            let formLogin
            if(usuarioFound.data.idPerfilU!=3){
                formLogin={
                    email:usuarioFound.data.correoU,
                    password:usuarioFound.data.contrasenaSafeLinkU,
                };
            }else{
                formLogin={
                    email:host.emailSafeLink,
                    password:host.passwordSafeLink,
                };
            }

            //INICIAMOS SESION EN SAFELINK
            const responseLoginSafeLink = await axios.post(`${host.urlLoginApiSafeLink}/login`,formLogin,{headers:{'Content-Type':'application/json','x-api-key':host.apiKey}});

            //OBTENEMOS EL PDF
            const responseSafeLinkPdf = await axios.get(
            `${host.urlApiSafeLink}/getPdf/${seguro.idSeguroSafeLinkSeg}`,
            {
                responseType: 'blob',
                headers: {
                'x-api-key': host.apiKey,
                Authorization: `Bearer ${responseLoginSafeLink.data.token}`,
                },
            }
            );

            const formData = new FormData();

            formData.append(
            'file',
            responseSafeLinkPdf.data,
            `certificado_${seguro.numOperacionSafeLinkSeg}.pdf`
            );

            const emailsArray = emails

            emailsArray.push(String(seguro.correoC)); 

            formData.append('emails', JSON.stringify(emailsArray))
            formData.append('idSeguro', String(seguro.idSeguro))

            const responseSac = await axios.post(
                `${host.secret}/seguros/send-certificado-email`,
                formData,
                {
                    headers: {
                    'Content-Type': 'multipart/form-data',
                    },
                    withCredentials:true
                }
            );

            set(({
                //tokenSafeLink:responseSafeLink.headers['x-token'],
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Correo enviado con exito!'}
            }));
        } catch (error:any) {
            console.log(error)
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },

    //SAC
    downloadFileExcelClient: async(idSeguro)=>{
        set({loading:true,error:null});
        try {
            //INICIAMOS SESION EN SAFELINK
            const responseSac = await axios.get(`${host.secret}/seguros/excel/${idSeguro}`,{
                withCredentials:true,
                responseType: 'blob',
            });

            const disposition = responseSac.headers['content-disposition'];

            let filename = 'archivo.xlsx';

            if (disposition) {
                const match = disposition.match(/filename="?([^"]+)"?/);

                if (match?.[1]) {
                    filename = match[1];
                }
            }

            const contentType = responseSac.headers['content-type'];

            const blob = new Blob([responseSac.data], {
            type: typeof contentType === 'string'
                ? contentType
                : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            });

            const url = window.URL.createObjectURL(blob);

            const link = document.createElement('a');
            link.href = url;
            link.download = filename;

            document.body.appendChild(link);
            link.click();

            link.remove();
            window.URL.revokeObjectURL(url);

            set(({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Archivo descargado correctamente!'}
            }));
        } catch (error:any) {
            set({error:'Error al iniciar sesion en SafeLink',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    sendMailExcelCliente:async(idSeguro)=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get(`${host.secret}/seguros/send-mail/${idSeguro}`,{withCredentials:true});
            set(({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Solicitud enviada con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },

    
    //FACTURA
    //LOGIN SICOFI
    loginSicofi: async()=>{
        set({loading:true,error:null});
        try {
            const formLogin={
                usuario:host.correoSicofi,
                contrasena:host.passwordSicofi,
            };

            //INICIAMOS SESION EN SAFELINK
            const responseSicofi = await axios.post(`${host.urlLoginSicofi}/auth/token`,formLogin,{headers:{'Content-Type':'application/json'}});

            console.log(responseSicofi)

            set(({
                tokenSicofi:'Bearer '+responseSicofi.data.token,
            }));
        } catch (error:any) {
            console.log(error)
            set({error:'Error al iniciar sesion en Sicofi',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.responseSicofi.data.message}});
        }
    },
    tokenSicofi:null,
    facturarSeguro: async(formFactura,tokenSicofi)=>{
        set({loading:true,error:null});
        try {

            //MENSAJE EN FACTURA
            let mensajeFacturaPdf
            if(formFactura.seguroFactura==18018){
                mensajeFacturaPdf=`Amparado por el Certificado No. ${formFactura.seguroFactura.numSeguridadSafeLinkSeg}, No. Guía de Embarque/BL/Pedimento: ${formFactura.seguroFactura.numGuiaSeg}, Referencía: ${formFactura.seguroFactura.referenciaSeg}, No. de contenedores: ${formFactura.seguroFactura.numContenedorUnoSeg} ${formFactura.seguroFactura.numContenedorDosSeg} ${formFactura.seguroFactura.numCajaSeg}`
            }else{
                mensajeFacturaPdf=`Amparado por el Certificado No. ${formFactura.seguroFactura.numSeguridadSafeLinkSeg}, No. Guía de Embarque/BL/Pedimento: ${formFactura.seguroFactura.numGuiaSeg}, Referencía: ${formFactura.seguroFactura.referenciaSeg}, No. de contenedores: ${formFactura.seguroFactura.numContenedorUnoSeg} ${formFactura.seguroFactura.numContenedorDosSeg} ${formFactura.seguroFactura.numCajaSeg}, SE INCLUYE EN LA SUMA ASEGURADA GASTOS LOGISTICOS CON VALOR DE ${formFactura.seguroFactura.costoMercanciaMxnSeg}`
            }
            
            const factura=
                {
                Usuario: host.correoSicofi,
                Contrasena: host.passwordSicofi,
                DatosCFDI40: {
                    Folio: "117631",
                    Fecha: new Date(),
                    FormadePago: formFactura.idFormaPagoFound.claveFormaPago,
                    Subtotal: String(formFactura.seguroFactura.costoPrimaCobradaSinIvaSeg),
                    Moneda: "MXN",//no cambia
                    Total: String(formFactura.seguroFactura.costoPrimaCobradaClienteSeg),
                    Descuento:"0.00",
                    TipodeComprobante: "FA",//no cambia
                    MetodoPago: formFactura.metodoPagoF,
                    LugarDeExpedicion: formFactura.empresa.codigoPostalE,
                    MensajePDF: mensajeFacturaPdf,
                    Exportacion:"01"//no cambia
                },
                ReceptorCFDI40: {
                    RFC: formFactura.clienteDetalle.rfcC,
                    RazonSocial: formFactura.clienteDetalle.nomCliente,
                    UsoCfdi: formFactura.idUsoCfdiFound.claveCfdi,
                    DomicilioFiscalReceptor: formFactura.clienteDetalle.codigoPostalC,
                    RegimenFiscalReceptor: String(formFactura.clienteDetalle.idRegimenFiscalC),
                    Email: formFactura.clienteDetalle.correoC
                },
                ConceptosCFDI40: {
                    Conceptos: [
                        {
                            ClaveProdServ: formFactura.idClaveServiciosFound.claveCPS,
                            Cantidad: "1",//no cambia
                            ClaveUnidad: formFactura.idClaveServiciosFound.claveUnidadCPS,
                            Unidad: formFactura.idClaveServiciosFound.unidadCPS,
                            Descripcion: formFactura.idClaveServiciosFound.descripcionCPS,
                            ValorUnitario: String(formFactura.seguroFactura.costoPrimaCobradaSinIvaSeg),
                            Importe: String(formFactura.seguroFactura.costoPrimaCobradaSinIvaSeg),
                            Descuento:"0.00",
                            ObjetoImp: "02", //cuando es complemento de pago es 01
                            Traslados: [
                                {
                                    Base: "1",//no cambia
                                    Impuesto: "002",//no cambia
                                    TipoFactor: "Tasa",//no cambia
                                    TasaOCuota: "0.160000",//no cambia
                                    Importe: String(formFactura.seguroFactura.ivaPrimaCobradaClienteSeg)
                                }
                            ]
                        }
                    ]
                }
            }

            /* const responseSicofi = await axios.post(`${host.urlSicofi}/Comprobante40/Factura40`,factura,{withCredentials:true}); */

            const xml=`<?xml version="1.0" encoding="UTF-8"?>
<cfdi:Comprobante Version="4.0" Folio="788512" Fecha="2025-08-18T16:52:55" Sello="b5EE5AodaoBONjNs39aKNozU3ui5ytqRV1DW2zXDj3pcihCj4yPsnfGYoe1K/JQrOtFAoL4BM+YVNuBGo4Lpl2+PJyLwyZqtgSRo0EmuHSI9P5+XuQiuVofoCG+bNKaMEP8rh4UEionNSU12OH7Nj7Yn2e5eiF7Y6DIWZZ818xNWpyUyBCr5iXLuCZTVoBueP/n9YwrwGdAfUZHs24uPWXJYECIdXdWVevzTKGNSDJKHazu+hvtzspYjcTRLfoLgy+mZt4lghma0K35Yt7YTS/UZYu9CJmg6V0TSY57Nld25rMSDCwCI9HfcamYI9lObR4tjDOW9RYmT3AiOT3LvZQ==" FormaPago="01" MetodoPago="PUE" NoCertificado="30001000000500003416" Certificado="MIIFsDCCA5igAwIBAgIUMzAwMDEwMDAwMDA1MDAwMDM0MTYwDQYJKoZIhvcNAQELBQAwggErMQ8wDQYDVQQDDAZBQyBVQVQxLjAsBgNVBAoMJVNFUlZJQ0lPIERFIEFETUlOSVNUUkFDSU9OIFRSSUJVVEFSSUExGjAYBgNVBAsMEVNBVC1JRVMgQXV0aG9yaXR5MSgwJgYJKoZIhvcNAQkBFhlvc2Nhci5tYXJ0aW5lekBzYXQuZ29iLm14MR0wGwYDVQQJDBQzcmEgY2VycmFkYSBkZSBjYWxpejEOMAwGA1UEEQwFMDYzNzAxCzAJBgNVBAYTAk1YMRkwFwYDVQQIDBBDSVVEQUQgREUgTUVYSUNPMREwDwYDVQQHDAhDT1lPQUNBTjERMA8GA1UELRMIMi41LjQuNDUxJTAjBgkqhkiG9w0BCQITFnJlc3BvbnNhYmxlOiBBQ0RNQS1TQVQwHhcNMjMwNTE4MTE0MzUxWhcNMjcwNTE4MTE0MzUxWjCB1zEnMCUGA1UEAxMeRVNDVUVMQSBLRU1QRVIgVVJHQVRFIFNBIERFIENWMScwJQYDVQQpEx5FU0NVRUxBIEtFTVBFUiBVUkdBVEUgU0EgREUgQ1YxJzAlBgNVBAoTHkVTQ1VFTEEgS0VNUEVSIFVSR0FURSBTQSBERSBDVjElMCMGA1UELRMcRUtVOTAwMzE3M0M5IC8gVkFEQTgwMDkyN0RKMzEeMBwGA1UEBRMVIC8gVkFEQTgwMDkyN0hTUlNSTDA1MRMwEQYDVQQLEwpTdWN1cnNhbCAxMIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAtmecO6n2GS0zL025gbHGQVxznPDICoXzR2uUngz4DqxVUC/w9cE6FxSiXm2ap8Gcjg7wmcZfm85EBaxCx/0J2u5CqnhzIoGCdhBPuhWQnIh5TLgj/X6uNquwZkKChbNe9aeFirU/JbyN7Egia9oKH9KZUsodiM/pWAH00PCtoKJ9OBcSHMq8Rqa3KKoBcfkg1ZrgueffwRLws9yOcRWLb02sDOPzGIm/jEFicVYt2Hw1qdRE5xmTZ7AGG0UHs+unkGjpCVeJ+BEBn0JPLWVvDKHZAQMj6s5Bku35+d/MyATkpOPsGT/VTnsouxekDfikJD1f7A1ZpJbqDpkJnss3vQIDAQABox0wGzAMBgNVHRMBAf8EAjAAMAsGA1UdDwQEAwIGwDANBgkqhkiG9w0BAQsFAAOCAgEAFaUgj5PqgvJigNMgtrdXZnbPfVBbukAbW4OGnUhNrA7SRAAfv2BSGk16PI0nBOr7qF2mItmBnjgEwk+DTv8Zr7w5qp7vleC6dIsZFNJoa6ZndrE/f7KO1CYruLXr5gwEkIyGfJ9NwyIagvHHMszzyHiSZIA850fWtbqtythpAliJ2jF35M5pNS+YTkRB+T6L/c6m00ymN3q9lT1rB03YywxrLreRSFZOSrbwWfg34EJbHfbFXpCSVYdJRfiVdvHnewN0r5fUlPtR9stQHyuqewzdkyb5jTTw02D2cUfL57vlPStBj7SEi3uOWvLrsiDnnCIxRMYJ2UA2ktDKHk+zWnsDmaeleSzonv2CHW42yXYPCvWi88oE1DJNYLNkIjua7MxAnkNZbScNw01A6zbLsZ3y8G6eEYnxSTRfwjd8EP4kdiHNJftm7Z4iRU7HOVh79/lRWB+gd171s3d/mI9kte3MRy6V8MMEMCAnMboGpaooYwgAmwclI2XZCczNWXfhaWe0ZS5PmytD/GDpXzkX0oEgY9K/uYo5V77NdZbGAjmyi8cE2B2ogvyaN2XfIInrZPgEffJ4AB7kFA2mwesdLOCh0BLD9itmCve3A1FGR4+stO2ANUoiI3w3Tv2yQSg4bjeDlJ08lXaaFCLW2peEXMXjQUk7fmpb5MNuOUTW6BE=" SubTotal="1.00" Moneda="MXN" TipoCambio="1"
 Total="1.00" TipoDeComprobante="I" LugarExpedicion="55621" Exportacion="01" xmlns:cfdi="http://www.sat.gob.mx/cfd/4" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="http://www.sat.gob.mx/cfd/4 http://www.sat.gob.mx/sitio_internet/cfd/4/cfdv40.xsd">
    <cfdi:Emisor Rfc="EKU9003173C9" Nombre="ESCUELA KEMPER URGATE" RegimenFiscal="601"/>
    <cfdi:Receptor Rfc="EKU9003173C9" Nombre="ESCUELA KEMPER URGATE" DomicilioFiscalReceptor="55060" RegimenFiscalReceptor="601" UsoCFDI="S01"/>
    <cfdi:Conceptos>
        <cfdi:Concepto ClaveProdServ="84141602" Cantidad="1.00" ClaveUnidad="E48" Unidad="Unidad de servicio" Descripcion="GASOLINA MAGNA FLEET CARGA DE SALDOS" ValorUnitario="1.00" Importe="1.00" ObjetoImp="02">
            <cfdi:Impuestos>
                <cfdi:Traslados>
                    <cfdi:Traslado Base="1.00" Impuesto="002" TipoFactor="Tasa" TasaOCuota="0.160000" Importe="0.16"/>
                </cfdi:Traslados>
                <cfdi:Retenciones>
                    <cfdi:Retencion Base="1.00" Impuesto="002" TipoFactor="Tasa" TasaOCuota="0.160000" Importe="0.16"/>
                </cfdi:Retenciones>
            </cfdi:Impuestos>
        </cfdi:Concepto>
    </cfdi:Conceptos>
    <cfdi:Impuestos TotalImpuestosRetenidos="0.16" TotalImpuestosTrasladados="0.16">
        <cfdi:Retenciones>
            <cfdi:Retencion Impuesto="002" Importe="0.16"/>
        </cfdi:Retenciones>
        <cfdi:Traslados>
            <cfdi:Traslado Base="1.00" Impuesto="002" TipoFactor="Tasa" TasaOCuota="0.160000" Importe="0.16"/>
        </cfdi:Traslados>
    </cfdi:Impuestos>
    <cfdi:Complemento>
        <tfd:TimbreFiscalDigital xmlns:tfd="http://www.sat.gob.mx/TimbreFiscalDigital" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="http://www.sat.gob.mx/TimbreFiscalDigital http://www.sat.gob.mx/sitio_internet/cfd/TimbreFiscalDigital/TimbreFiscalDigitalv11.xsd" Version="1.1" UUID="E725400A-85B0-4E76-8B2C-F2BD44F65860" FechaTimbrado="2025-08-18T16:52:56" RfcProvCertif="TBN040609RKA" SelloCFD="b5EE5AodaoBONjNs39aKNozU3ui5ytqRV1DW2zXDj3pcihCj4yPsnfGYoe1K/JQrOtFAoL4BM+YVNuBGo4Lpl2+PJyLwyZqtgSRo0EmuHSI9P5+XuQiuVofoCG+bNKaMEP8rh4UEionNSU12OH7Nj7Yn2e5eiF7Y6DIWZZ818xNWpyUyBCr5iXLuCZTVoBueP/n9YwrwGdAfUZHs24uPWXJYECIdXdWVevzTKGNSDJKHazu+hvtzspYjcTRLfoLgy+mZt4lghma0K35Yt7YTS/UZYu9CJmg6V0TSY57Nld25rMSDCwCI9HfcamYI9lObR4tjDOW9RYmT3AiOT3LvZQ==" NoCertificadoSAT="30001000000500003456" SelloSAT="htmc8orwP9Rnp6Bw5Ravnf/pwTu2K6MEt5S5wfDcVfpeSd6VLVkPczfMNj+CeDrEVVcdTiSQY/ITFp+b+MTnkqYbdbKLo+1/EJWHcyi+m0dYQRUAobOvTVxx8ijs8pT44t72d+7gxzbJMoDJsEfGO7KHJNTdutxhseZ5hZbKPyqNF0WGb3bx78c8ofF2BsUU5pVPlJgay5M/cdqBUZOJtlSazz8AnbkWxMEIziNyFYUGIjSkqsVtNoxMOxXdeJDZTB9B04zim061BEnSwnG78E/hEDjMrDA9sDkCfGJyinTWiY8TpI8yy5aPAAtVhL+5c9189ptjy0b/4kyI2QSVew=="/>
    </cfdi:Complemento>
</cfdi:Comprobante> `


            const facturaData = parseCFDI(xml);

            const addFactura={
                idSeguroF:formFactura.seguroFactura.idSeguro,
                idClienteF: formFactura.clienteDetalle.idCliente,
                serieLocalF: 'SRS',
                folioLocalF: '123456',
                fechaFacturaF: facturaData.fecha,
                idFormaPagoF: formFactura.idFormaPagoFound.idFormaPago,
                metodoPagoF: formFactura.metodoPagoF,
                subtotalF: formFactura.seguroFactura.costoPrimaCobradaSinIvaSeg,
                ivaF: formFactura.seguroFactura.ivaPrimaCobradaClienteSeg,
                totalF: formFactura.seguroFactura.costoPrimaCobradaClienteSeg,
                idClaveProductoF: formFactura.idClaveServiciosFound.idClaveProductoSat,
                uuidF: facturaData.uuid,
                fechaTimbradoF: facturaData.fechaTimbrado,
                certificadoSatF: facturaData.certificadoSAT,
                certificadoEmisorF: facturaData.certificadoEmisor,
                selloCfdiF: facturaData.selloCFDI,
                selloSatF: facturaData.selloSAT,
                cadenaOriginalF: facturaData.cadenaOriginal,
                qrDataF: facturaData.qrData,
                objetoImpF: '02',
                lugarExpedicionF: formFactura.empresa.codigoPostalE,
            }

            const response = await axios.post(
                `${host.secret}/facturas`,
                addFactura,
                { withCredentials: true }
            );

            set(({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Factura generada con exito!'}
            })); 
        } catch (error:any) {
            console.log(error)
            set({error:'Error al actualizar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },   

    //FORMAS DE PAGO
    getFormasPago:async()=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataFormaPago[]>(`${host.secret}/forma-pago`,{withCredentials:true});
            set({
                formasPago:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    formasPago:[],

    //USO CFDI
    getUsoCfdi:async()=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataUsoCfdi[]>(`${host.secret}/uso-cfdi`,{withCredentials:true});
            set({
                usoCfdi:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    usoCfdi:[],

    //CLAVES DE SERVICIO
    getClavesServicios:async()=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataClavesServicios[]>(`${host.secret}/clave-producto-sat`,{withCredentials:true});
            set({
                clavesServicios:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    clavesServicios:[],

    //EXTRAS
    //FIJAR SEGURO
    fijarSeguro: async(idSeguro)=>{
        set({loading:true,error:null});
        try {
            
            const response = await axios.get(`${host.secret}/seguros/fijar/${idSeguro}`,{withCredentials:true});

            if(response.data==0){
                set((state)=>({
                    /* certificadoSeguro:state.certificadoSeguro.map((contenedorSeguroMer)=>(contenedorSeguroMer.idContenedorSeguroMer===id ? response.data:contenedorSeguroMer)), */
                    loading:false,
                    alert:{icon:'solar:verified-check-bold',type:'success',message:'Solicitud desbloqueada!'}
                }));
            }else{
                set((state)=>({
                    /* certificadoSeguro:state.certificadoSeguro.map((contenedorSeguroMer)=>(contenedorSeguroMer.idContenedorSeguroMer===id ? response.data:contenedorSeguroMer)), */
                    loading:false,
                    alert:{icon:'solar:verified-check-bold',type:'success',message:'Solicitud fijada!'}
                }));
            }
            
        } catch (error:any) {
            set({error:'Error al actualizar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },

    //VERIFICAR SI EXISTE LA GUIA
    verifyGuiaExiste:async(fechaAlta)=>{

        set({
            loading:false,
            alert:{icon:'ic:baseline-cancel',type:'failure',message:`Ya existe un No. de Guia / BL / Pedimento / Factura, fecha: ${formatToDate(fechaAlta.substring(0, 10))}.`}
        });
            
    },

    //VERIFICAR NUMERO DE PROVEEDOR
    verifyNumContenedor:async(fechaAlta)=>{

        set({
            loading:false,
            alert:{icon:'ic:baseline-cancel',type:'failure',message:`Ya existe una solicitud con ese número de contenedor, fecha: ${formatToDate(fechaAlta.substring(0, 10))}.`}
        });


        /* set({loading:true,error:null});
        try {
            const response = await axios.get(`${host.secret}/seguros/verify-contenedor/${numContenedor}`,{withCredentials:true});
            
            if(response.data!=false){
                set({
                    loading:false,
                    alert:{icon:'ic:baseline-cancel',type:'failure',message:`Ya existe una solicitud con ese número de contenedor, fecha: ${formatToDate(response.data.substring(0, 10))}.`}
                });
            }else{
                set({
                    loading:false,
                });
            }
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        } */
    },

    //VERIFICAR SI NO ES IGUAL EL NUMERO DE CERTIFICADO
    verifyCertificadoSeguro:async(certificadoSeguro:string)=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get(`${host.secret}/certificado-seguro/verify-certificado/${certificadoSeguro}`,{withCredentials:true});

            if(response.data==true){
                set({
                    alert:{icon:'ic:baseline-cancel',type:'failure',message:`Este certificado ya esta registrado`},
                    loading:false
                });
            } 
            
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },

    //MENSAJE DE CLIENTE BLOQUEADO
    mensajeClienteBloqueado:async()=>{

        set({
            loading:false,
            alert:{icon:'ic:baseline-cancel',type:'failure',message:`Este cliente esta bloqueado!`}
        });

    },

    //COTIZACIONES
    getCotizacionesMercancia:async()=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataCotizacion[]>(`${host.secret}/cotizaciones/activas-mercancia`,{withCredentials:true});
            set({
                cotizacionesMercancia:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    cotizacionesMercancia:[],
    getCotizacionesContenedor:async()=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataCotizacion[]>(`${host.secret}/cotizaciones/activas-contenedor`,{withCredentials:true});
            set({
                cotizacionesContenedor:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    cotizacionesContenedor:[],

    //BENEFICIARIOS
    getBeneficiariosClienteBase:async(idClienteBase:number)=>{
        set({loading:true,error:null});

        if(idClienteBase===0){
            set({
                beneficiarios:[],
                loading:false
            });
        }else{

            try {
                const response = await axios.get<tipoDataBeneficiario[]>(`${host.secret}/beneficiarios/seguros/${idClienteBase}`,{withCredentials:true});
                set({
                    beneficiarios:response.data,
                    loading:false
                });
            } catch (error:any) {
                set({error:'Error al obtener registros',loading:false,
                    alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
            }

        }
        
    },
    getBeneficiarios:async(idUsuario:number)=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataBeneficiario[]>(`${host.secret}/beneficiarios/${idUsuario}`,{withCredentials:true});
            set({
                beneficiarios:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    addBeneficiarioAdicional: async(formBeneficiario,idUsuario)=>{
        set({loading:true,error:null});
        try {
            //OBTENEMOS CORREO Y CONTRASEÑA DEL USUARIO DE SAFELINK
            const usuarioFound = await axios.get<tipoDataUsuario>(`${host.secret}/usuarios/verifyConfirm/${idUsuario}`,{withCredentials:true});

            let formLogin
            if(usuarioFound.data.idPerfilU!=3){
                formLogin={
                    email:usuarioFound.data.correoU,
                    password:usuarioFound.data.contrasenaSafeLinkU,
                };
            }else{
                formLogin={
                    email:host.emailSafeLink,
                    password:host.passwordSafeLink,
                };
            }

            //INICIAMOS SESION EN SAFELINK
            const responseLoginSafeLink = await axios.post(`${host.urlLoginApiSafeLink}/login`,formLogin,{headers:{'Content-Type':'application/json','x-api-key':host.apiKey}});

            const addBeneficiarioSafeLink={
                idNacionalidad:formBeneficiario.idPaisB,
                idPaisSat:formBeneficiario.idPaisB,
                nombre:formBeneficiario.nomBeneficiario?.trim(),
                rfc:formBeneficiario.rfcB?.trim(),
                clavePaisSat:formBeneficiario.clavePaisB,
                paisSat:formBeneficiario.nomPaisB,
                email:formBeneficiario.correoB?.trim(),
                mySafeLink:host.idMySafeLink,
                idCliente:host.idClienteSafeLink,
                domicilio:{
                    idEstado:formBeneficiario.idEstadoB,
                    municipio:formBeneficiario.municipioB?.trim(),
                    codigoPostal:formBeneficiario.codigoPostalB?.trim(),
                    calle:formBeneficiario.calleB?.trim(),
                    numExt:formBeneficiario.numExteriorB?.trim(),
                    colonia:formBeneficiario.coloniaB?.trim(),
                    numInt:formBeneficiario.numInteriorB?.trim()
                }
            }

            //MANDAMOS DATOS PARA AGREGAR EL BENEFICIARIO
            const responseSafeLink = await axios.post(`${host.urlApiSafeLink}/genBeneficiario`,addBeneficiarioSafeLink,{headers:{'Content-Type':'application/json','x-api-key':`${host.apiKey}`,'Authorization':`Bearer ${responseLoginSafeLink.data.token}`}});


            const addBeneficiario={
                idClienteBaseB:formBeneficiario.idClienteBaseB,
                nomBeneficiario:formBeneficiario.nomBeneficiario?.trim(),
                rfcB:formBeneficiario.rfcB?.trim(),
                correoB:formBeneficiario.correoB?.trim(),
                codigoPostalB:formBeneficiario.codigoPostalB?.trim(),
                idPaisB:formBeneficiario.idPaisB,
                idEstadoB:formBeneficiario.idEstadoB,
                municipioB:formBeneficiario.municipioB?.trim(),
                coloniaB:formBeneficiario.coloniaB?.trim(),
                calleB:formBeneficiario.calleB?.trim(),
                numExteriorB:formBeneficiario.numExteriorB?.trim(),
                numInteriorB:formBeneficiario.numInteriorB?.trim(),
                idUsuarioB:0,
                idBeneficiarioSafeLink:responseSafeLink.data.data.id,
            };

            const response = await axios.post<tipoDataBeneficiario>(`${host.secret}/beneficiarios`,addBeneficiario,{withCredentials:true});

            set((state)=>({
                //tokenSafeLink:responseSafeLink.headers['x-token'],
                beneficiarios:[...state.beneficiarios,response.data],
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro agregado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al agregar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    beneficiarios:[],

    //LINEA DE TRANSPORTE
    getLineasTransporte:async()=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataLineaTransporte[]>(`${host.secret}/linea-transporte`,{withCredentials:true});
            set({
                lineasTransporte:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    addLineaTransporteAdicional: async(nomLineaTransporte)=>{
        set({loading:true,error:null});
        try {
            const addLineaTransporte={nomLineaTransporte:nomLineaTransporte?.trim()};

            const response = await axios.post<tipoDataLineaTransporte>(`${host.secret}/linea-transporte`,addLineaTransporte,{withCredentials:true});

            set((state)=>({
                lineasTransporte:[...state.lineasTransporte,response.data],
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro agregado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al agregar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    lineasTransporte:[],

    //VEHICULOS
    getVehiculos:async()=>{
        set({loading:true,error:null});
        try {

            const response = await axios.get<tipoDataTipoVehiculo[]>(`${host.secret}/vehiculos`,{withCredentials:true});

            set({
                vehiculos:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    addVehiculoAdicional: async(nomVehiculo)=>{
        set({loading:true,error:null});
        try {

            const addVehiculo={nomVehiculo:nomVehiculo?.trim()};

            const response = await axios.post<tipoDataTipoVehiculo>(`${host.secret}/vehiculos`,addVehiculo,{withCredentials:true});

            set((state)=>({
                vehiculos:[...state.vehiculos,response.data],
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro agregado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al agregar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    vehiculos:[],

    //TRANSPORTES
    getTransportes:async()=>{
        set({loading:true,error:null});

        try {

            const response = await axios.get<tipoDataTransporte[]>(`${host.secret}/transportes`,{withCredentials:true});

            set({
                transportes:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    transportes:[],

    //EMBARQUES
    getEmbarques:async()=>{
        set({loading:true,error:null});

        try {

            const response = await axios.get<tipoDataEmbarque[]>(`${host.secret}/embarques`,{withCredentials:true});

            set({
                embarques:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    embarques:[],

    //TRASLADOS
    getTraslados:async()=>{
        set({loading:true,error:null});
        
        try {

            const response = await axios.get<tipoDataTraslado[]>(`${host.secret}/traslados`,{withCredentials:true});

            set({
                traslados:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    addTrasladoAdicional: async(nomTraslado)=>{
        set({loading:true,error:null});
        
        try {

            const addTraslado={nomTraslado:nomTraslado?.trim()};

            const response = await axios.post<tipoDataTraslado>(`${host.secret}/traslados`,addTraslado,{withCredentials:true});

            set((state)=>({
                traslados:[...state.traslados,response.data],
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro agregado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al agregar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    traslados:[],

    //PAISES
    getPaises:async()=>{
        set({loading:true,error:null});

        try {

            const response = await axios.get<tipoDataPais[]>(`${host.secret}/paises`,{withCredentials:true});

            set({
                paises:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    paises:[],

    //ESTADOS
    getEstados:async(idPais,id)=>{
        set({loading:true,error:null});

        try {

            const response = await axios.get<tipoDataEstado[]>(`${host.secret}/estados/${idPais}`,{withCredentials:true});

            //ORIGEN
            if(id===1){
                set({
                    estadosOrigen:response.data,
                    loading:false
                });
            //DESTINO   
            }else if(id===2){
                set({
                    estadosDestino:response.data,
                    loading:false
                });
            //BENEFICIARIO
            }else if(id===3){
                set({
                    estadosBeneficiario:response.data,
                    loading:false
                });
            //CLIENTES
            }else if(id===4){
                set({
                    estadosClientes:response.data,
                    loading:false
                });
            //DOMICILIOS CLIENTES
            }else if(id===5){
                set({
                    estadosDomicilioCliente:response.data,
                    loading:false
                });
            //REDONDO
            }else if(id===6){
                set({
                    estadosRedondo:response.data,
                    loading:false
                });
            }

        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    estadosOrigen:[],
    estadosDestino:[],
    estadosBeneficiario:[],
    estadosClientes:[],
    estadosDomicilioCliente:[],
    estadosRedondo:[],

    //MERCANCIAS
    getMercancias:async()=>{
        set({loading:true,error:null});

        try {

            const response = await axios.get<tipoDataMercancia[]>(`${host.secret}/mercancias`,{withCredentials:true});

            set({
                mercancias:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    mercancias:[],
    getTiposMercancias:async()=>{
        set({loading:true,error:null});
        
        try {

            const response = await axios.get<tipoDataTipoMercancia[]>(`${host.secret}/tipo-mercancia`,{withCredentials:true});

            set({
                tiposMercancias:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    addMercanciasAdicional: async(formMercancia)=>{
        set({loading:true,error:null});
        try {

            const addMercancia={
                nomMercancia:formMercancia.nomMercancia?.trim(),
                idTipoMercanciaM:formMercancia.idTipoMercanciaM,
                valorMaximoM:formMercancia.valorMaximoM,
                excluidoM:formMercancia.excluidoM
            };

            const response = await axios.post<tipoDataMercancia>(`${host.secret}/mercancias`,addMercancia,{withCredentials:true});

            set((state)=>({
                mercancias:[...state.mercancias,response.data],
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro agregado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al agregar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    }, 
    tiposMercancias:[],
    
    //EMPAQUES
    getEmpaques:async()=>{
        set({loading:true,error:null});

        try {

            const response = await axios.get<tipoDataEmpaque[]>(`${host.secret}/empaques`,{withCredentials:true});

            set({
                empaques:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    addEmpaqueAdicional: async(nomEmpaque)=>{
        set({loading:true,error:null});

        try {

            const addEmpaque={nomEmpaque:nomEmpaque?.trim()};

            const response = await axios.post<tipoDataEmpaque>(`${host.secret}/empaques`,addEmpaque,{withCredentials:true});

            set((state)=>({
                empaques:[...state.empaques,response.data],
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro agregado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al agregar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    empaques:[],

    //MONEDAS
    getMonedas:async(idTipoSolicitud)=>{
        set({loading:true,error:null});

        try {

            const response = await axios.get<tipoDataMoneda[]>(`${host.secret}/monedas/seguros/${idTipoSolicitud}`,{withCredentials:true});

            set({
                monedas:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    addMonedaAdicional: async(formMoneda)=>{
        set({loading:true,error:null});

        try {

            const addMoneda={
                nomMoneda:formMoneda.nomMoneda,
                codigoM:formMoneda.codigoM
            };

            const response = await axios.post<tipoDataMoneda>(`${host.secret}/monedas`,addMoneda,{withCredentials:true});

            set((state)=>({
                monedas:[...state.monedas,response.data],
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro agregado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al agregar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    monedas:[],

    //CLIENTES
    getClientesClienteBase:async(idClienteBase:number)=>{
        set({loading:true,error:null});

        try {

            const response = await axios.get<tipoDataCliente[]>(`${host.secret}/clientes/seguros/${idClienteBase}`,{withCredentials:true});

            set({
                clientes:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    getClientes:async(idUsuario:number)=>{
        set({loading:true,error:null});

        try {

            const response = await axios.get<tipoDataCliente[]>(`${host.secret}/clientes/${idUsuario}`,{withCredentials:true});

            set({
                clientes:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    getClienteDetalle:async(idCliente:number)=>{
        set({loading:true,error:null});

        try {

            const response = await axios.get<tipoDataCliente>(`${host.secret}/clientes/detalles/${idCliente}`,{withCredentials:true});

            set({
                clienteDetalle:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    addClienteAdicional: async(formCliente)=>{
        set({loading:true,error:null});

        try {

            const addCliente={
                idClienteBaseC:formCliente.idClienteBaseC,
                nomCliente:formCliente.nomCliente?.trim(),
                rfcC:formCliente.rfcC?.trim(),
                idRegimenFiscalC:formCliente.idRegimenFiscalC,
                idFormaPagoC:formCliente.idFormaPagoC,
                correoC:formCliente.correoC?.trim(),
                codigoPostalC:formCliente.codigoPostalC?.trim(),
                idPaisC:formCliente.idPaisC,
                idEstadoC:formCliente.idEstadoC,
                municipioC:formCliente.municipioC?.trim(),
                coloniaC:formCliente.coloniaC?.trim(),
                calleC:formCliente.calleC?.trim(),
                numExteriorC:formCliente.numExteriorC?.trim(),
                numInteriorC:formCliente.numInteriorC?.trim(),
                diasVencimientoC:formCliente.diasVencimientoC,
                cuotaBasicaNormalC:formCliente.cuotaBasicaNormalC,
                cuotaTodoRiesgoNormalC:formCliente.cuotaTodoRiesgoNormalC,
                cuotaContenedorUnoC:formCliente.cuotaContenedorUnoC,
                cuotaContenedorDosC:formCliente.cuotaContenedorDosC,
                calculoCuotaBasica:formCliente.calculoCuotaBasica,
                calcularContenedorSecoC:formCliente.calcularContenedorSecoC,
                defaultC:true,
                idUsuarioC:0
            };

            const response = await axios.post<tipoDataCliente>(`${host.secret}/clientes`,addCliente,{withCredentials:true});

            set((state)=>({
                clientes:[...state.clientes,response.data],
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro agregado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al agregar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    clienteDetalle:[],
    clientes:[],

    //DOMICILIOS CLIENTE
    getDomiciliosClientes:async(idCliente:number)=>{
        set({loading:true,error:null});

        try {

            const response = await axios.get<tipoDataDomicilioCliente[]>(`${host.secret}/domicilio-cliente/${idCliente}`,{withCredentials:true});

            set({
                domiciliosClientes:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    addDomicilioClienteAdicional: async(formDomicilioCliente)=>{
        set({loading:true,error:null});
        
        try {

            const addDomicilioCliente={
                idClienteDC:formDomicilioCliente.idClienteDC,
                codigoPostalDC:formDomicilioCliente.codigoPostalDC?.trim(),
                idPaisDC:formDomicilioCliente.idPaisDC,
                idEstadoDC:formDomicilioCliente.idEstadoDC,
                municipioDC:formDomicilioCliente.municipioDC?.trim(),
                coloniaDC:formDomicilioCliente.coloniaDC?.trim(),
                calleDC:formDomicilioCliente.calleDC?.trim(),
                numExteriorDC:formDomicilioCliente.numExteriorDC?.trim(),
                numInteriorDC:formDomicilioCliente.numInteriorDC?.trim(),
                diasVencimientoDC:formDomicilioCliente.diasVencimientoDC,
                defaultDC:formDomicilioCliente.defaultDC
            };

            const response = await axios.post<tipoDataDomicilioCliente>(`${host.secret}/domicilio-cliente`,addDomicilioCliente,{withCredentials:true});

            set((state)=>({
                domiciliosClientes:[...state.domiciliosClientes,response.data],
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro agregado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al agregar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    domiciliosClientes:[],

    //CONTENEDORES
    getContenedores:async(id)=>{
        set({loading:true,error:null});

        try {

            const response = await axios.get<tipoDataContenedor[]>(`${host.secret}/contenedores/seguros/${id}`,{withCredentials:true});

            //APAR
            if(id===2){
                set({
                    contenedoresApar:response.data,
                    loading:false
                });
            }else{
                set({
                    contenedoresSafe:response.data,
                    loading:false
                });
            }
            
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    contenedoresApar:[],
    contenedoresSafe:[],

    //CARRETERAS
    getCarreteras:async()=>{
        set({loading:true,error:null});

        try {
            const response = await axios.get<tipoDataCarretera[]>(`${host.secret}/carreteras`,{withCredentials:true});

            set({
                carreteras:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    carreteras:[],

    //CLIENTES BASE
    getClientesBase:async()=>{
        set({loading:true,error:null});

        try {

            const response = await axios.get<tipoDataClienteBase[]>(`${host.secret}/cliente-base`,{withCredentials:true});

            set({
                clientesBase:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    addClienteBaseAdicional: async(formClienteBase)=>{
        set({loading:true,error:null});
        try {
            const addClienteBase={
                nomClienteBase:formClienteBase.nomClienteBase?.trim(),
            };
            const response = await axios.post<tipoDataClienteBase>(`${host.secret}/cliente-base`,addClienteBase,{withCredentials:true});
            set((state)=>({
                clientesBase:[...state.clientesBase,response.data],
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro agregado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al agregar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    clientesBase:[],

    //BUQUES
    getBuques:async(id)=>{
        if(id===0){
            set({
                    buques:null,
                    loading:false
                });
        }else{
            set({loading:true,error:null});
            try {
                const response = await axios.get<tipoDataBuque[]>(`${host.secret}/buques`,{withCredentials:true});
                set({
                    buques:response.data,
                    loading:false
                });
            } catch (error:any) {
                set({error:'Error al obtener registros',loading:false,
                    alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
            }
        }
    },
    buques:[],

    //PUERTOS
    getPuertos:async(idTransporte)=>{
        if(idTransporte===0){
            set({
                puertos:null,
                loading:false
            });
        }else{
            set({loading:true,error:null});
            try {
                const response = await axios.get<tipoDataPuerto[]>(`${host.secret}/puerto-aeropuerto/${idTransporte}`,{withCredentials:true});
                set({
                    puertos:response.data,
                    loading:false
                });
            } catch (error:any) {
                set({error:'Error al obtener registros',loading:false,
                    alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
            }
        }
    },
    puertos:[],

    //UBICACION DE LOS BIENES
    getUbicacionesBienes:async(idTransporte)=>{
        set({loading:true,error:null});
        try {

            if(idTransporte==-1){
                set({
                    ubicacionesBienes:[],
                    loading:false
                });
            }else{
                const response = await axios.get<tipoDataUbicacionBien[]>(`${host.secret}/ubicaciones-bienes/${idTransporte}`,{withCredentials:true});
                set({
                    ubicacionesBienes:response.data,
                    loading:false
                });
            }
            
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    ubicacionesBienes:[],

    //TIPO DE CAMBIO
    getTipoCambio:async()=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataTipoCambio[]>(`${host.secret}/tipo-cambio/calculo-certificado`,{withCredentials:true});
            set({
                tipoCambio:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    tipoCambio:[],

    //CUOTAS DEL PROVEEDOR
    getCuotasProveedor:async()=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataCuotasProveedor>(`${host.secret}/cuotas-proveedor/`,{withCredentials:true});
            set({
                cuotasProveedor:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    cuotasProveedor:null,

    //COMODITIES PARA SAFELINK
    getComodities:async(idSolicitud)=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataComodities[]>(`${host.secret}/comodities/${idSolicitud}`,{withCredentials:true});
            set({
                comodities:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    comodities:[],

    //SUMAS ASEGURADAS DE LOS CONTENEDORES
    getCantidadContenedorApar:async()=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataCantidadContenedor[]>(`${host.secret}/cantidad-contenedor/proveedor-uno`,{withCredentials:true});

            set({
                cantidadContenedorCliente:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    getCantidadContenedorSafeLink:async()=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataCantidadContenedor[]>(`${host.secret}/cantidad-contenedor/proveedor-dos`,{withCredentials:true});

            set({
                cantidadContenedor:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    cantidadContenedor:[],
    cantidadContenedorCliente:[],

    //COMPONENTES EXTRA
    //CODIGO POSTAL
    getCodigosPostal:async()=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataCodigoPostal[]>(`${host.secret}/codigo-postal`,{withCredentials:true});
            set({
                codigosPostal:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    codigosPostal:[],

    //REGIMEN FISCAL
    getRegimenesFiscal:async()=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataRegimenFiscal[]>(`${host.secret}/regimen-fiscal`,{withCredentials:true});
            set({
                regimenesFiscal:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    regimenesFiscal:[],

    //EMPRESA
    getEmpresa:async()=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataEmpresa>(`${host.secret}/empresa`,{withCredentials:true});
            set({
                empresa:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    empresa:[],
    
    //LIMPIAR LA ALERTA
    clearAlert:()=>set({alert:null}),
    loading:false,
    error:null,
    alert:null,
}))
