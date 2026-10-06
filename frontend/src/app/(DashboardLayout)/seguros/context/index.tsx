import { create } from 'zustand';
import { tipoDataSeguro } from '../type/type-seguro'
import axios from 'axios';
import qs from 'qs';
import { host } from '@/app/(DashboardLayout)/host.constants';
import { tipoDataEstado } from '../../types/estado/type-estado';
import { tipoDataCliente } from '@/app/(DashboardLayout)/catalogos/clientes/type/type-cliente';
import { formatToDate } from '@/app/api/globalFetcher';
import { tipoDataUbicacionBien } from '../../types/ubicaciones-bienes/type-ubicaciones-bienes';
import { tipoDataComodities } from '../../types/comodities/type-comodities';
import { tipoDataBuque } from '../../types/buques/type-buques';
import { tipoDataPuerto } from '../../types/puertos/type-puertos';
import { tipoDataSumasAseguradasContenedor } from '../../types/sumas-aseguradas-contenedor/sumas-aseguradas-contenedor';
import { tipoDataCotizacion } from '../../cotizaciones/type/type-cotizacion';

import { useSessionStore } from '@/app/auth/context';
import { useHomeStore } from '../../home/context';
import { tipoDataContenedor } from '../../types/contenedor/type-contenedor';

// DEFINIMOS EL TIPO DE CONTEXTO
export type SeguroStore = {
    seguros: tipoDataSeguro[];//ya
    //seguroEditar: tipoDataSeguro | null;
    seguroDetalle: tipoDataSeguro | null;
    getSeguroDetalle: (idSeguro: number) => Promise<void>;
    //getSeguroEditar: (formSeguro: Omit<tipoDataSeguro, 'acciones'>) => Promise<void>;
    getSeguro: () => Promise<void>;//ya
    getMisSeguro: (id: number) => Promise<void>;//ya
    addSeguroCarga: (formSeguro: Omit<tipoDataSeguro, 'acciones'>) => Promise<boolean>;//ya
    addSeguroContenedor: (inputs: any, formSeguro: Omit<tipoDataSeguro, 'acciones'>) => Promise<boolean>;//ya
    updateSeguro: (idSeguro: number, formSeguro: Omit<tipoDataSeguro, 'acciones'>) => Promise<boolean>;//ya
    deleteSeguro: (id: number) => Promise<boolean>;//ya
    descargarFormatoExcelCliente: (idSeguro: number) => Promise<void>;//ya

    //SAFELINK
    certificarDraftSafelink: (formSeguro: Omit<tipoDataSeguro, 'acciones'>) => Promise<boolean>;//ya
    enviarSeguroCertificarSafelink: (idSeguro: number) => Promise<void>;//ya
    descargarCertificadoPdfSafelink: (idSeguro: number) => Promise<void>;//ya
    enviarCertificadoPdfMailSafelink: (idSeguro: tipoDataSeguro, emails: string[]) => Promise<void>;//ya
    searchCommoditySafelink: (mercancia:string) => Promise<number>;//ya

    //CERTIFICADO
    addCertificadoSeguro: (formCertificadoSeguro: any, tipoSolicitud: number) => Promise<void>;//ya

    //SAC
    //sendMailExcelCliente: (idSeguro: number) => Promise<void>;

    //FACTURA
    facturarSeguro: (formFactura: any) => Promise<boolean>;
    enviarSolicitudFactura: (selectedIds: number[]) => Promise<void>;
    descargarFacturaPdf: (idFactura: number) => Promise<void>;
    descargarFacturaXml: (idFactura: number) => Promise<void>;

    //EXTRAS
    //FIJAR SEGURO
    fijarSeguro: (id: number) => Promise<void>;//ya

    //VERIFICAR SI EXISTE LA GUIA
    verifyGuiaExiste: (numGuia:string,idSeguro:number) => Promise<boolean>;//ya

    //VERIFICAMOS EL NUMERO DE CONTENEDOR
    verifyNumContenedor: (numContenedor:string,idSeguro:number) => Promise<boolean>;//ya

    //COTIZACIONES
    getCotizacionesMercancia: () => Promise<void>;//ya
    cotizacionesMercancia: tipoDataCotizacion[];
    getCotizacionesContenedor: () => Promise<void>;//ya
    cotizacionesContenedor: tipoDataCotizacion[];

    //ESTADOS
    getEstados: (idPais: number, id: number) => Promise<void>;//ya
    estadosOrigen: tipoDataEstado[];//ya
    estadosDestino: tipoDataEstado[];//ya
    estadosRedondo: tipoDataEstado[];//ya

    //CLIENTES
    getClientesClienteBase: (idClienteBase: number) => Promise<void>;//ya
    getClienteDetalle: (idCliente: number) => Promise<void>;//ya
    clienteDetalle: tipoDataCliente;
    clientes: tipoDataCliente[];//ya

    //MENSAJE DE CLIENTE BLOQUEADO
    mensajeClienteBloqueado: () => Promise<void>;//ya

    //CONTENEDORES
    getContenedores:()=> Promise<void>;//ya
    arrayContenedores:tipoDataContenedor[];//ya

    //SUMAS ASEGURADA DE LOS CONTENEDORES
    getSumasAseguradasContenedores: () => Promise<void>;//ya
    arraySumasAseguradasContenedor: tipoDataSumasAseguradasContenedor[];//ya

    //BUQUES
    //ESTE ID SOLO ES PARA QUE NO SE QUEDEN LOS DATOS CARGADOS
    getBuques: (id: number) => Promise<void>;//ya
    buques: tipoDataBuque[] | null;//ya

    //PUERTPS
    getPuertos: (idTransporte: number) => Promise<void>;//ya
    puertos: tipoDataPuerto[] | null;//ya

    //UBICACION DE LOS BIENES
    getUbicacionesBienes: (idTransporte: number) => Promise<void>;//ya
    ubicacionesBienes: tipoDataUbicacionBien[];//ya

    //COMODITIES
    getComodities: () => Promise<void>;//ya
    comodities: tipoDataComodities[];//ya
};

//CREAMOS EL STORE CON ZUSTAND
export const useSeguroStore = create<SeguroStore>((set, get) => ({
    seguros: [],
    //seguroEditar: null,
    seguroDetalle: null,
    getSeguroDetalle: async (idSeguro) => {
        useHomeStore.setState({
            loading:true,
        });

        try {
            const response = await axios.get<tipoDataSeguro>(`${host.secret}/seguros/detalles/${idSeguro}`, { withCredentials: true });

            set({
                seguroDetalle: response.data,
            });

            useHomeStore.setState({
                loading:false,
            });
        } catch (error: any) {
            useHomeStore.setState({
                loading:false,
                alert:{
                    icon:'ic:baseline-cancel',
                    type:'failure',
                    message:error.response.data.message
                }
            });
        }
    },
    /* getSeguroEditar: async (formSeguro) => {
        set({
            seguroEditar: formSeguro
        });
    }, */
    getSeguro: async () => {

        useHomeStore.setState({
            loading:true,
        });

        try {
            const response = await axios.get<tipoDataSeguro[]>(`${host.secret}/seguros`, { withCredentials: true });

            set({
                seguros: response.data,
            });

            useHomeStore.setState({
                loading:false,
            });
        } catch (error: any) {
            useHomeStore.setState({
                loading:false,
                alert:{
                    icon:'ic:baseline-cancel',
                    type:'failure',
                    message:error.response.data.message
                }
            });
        }
    },
    getMisSeguro: async (id: number) => {
        useHomeStore.setState({
            loading:true,
        });

        try {
            const response = await axios.get<tipoDataSeguro[]>(`${host.secret}/seguros/${id}`, { withCredentials: true });

            set({
                seguros: response.data,
            });

            useHomeStore.setState({
                loading:false,
            });
        } catch (error: any) {
            useHomeStore.setState({
                loading:false,
                alert:{
                    icon:'ic:baseline-cancel',
                    type:'failure',
                    message:error.response.data.message
                }
            });
        }
    },
    addSeguroCarga: async (formSeguro) => {

        useHomeStore.setState({
            loading:true,
        });

        try {

            const addSeguroCarga = {
                idProveedorSeg: 1,
                idTipoSolicitudSeg: formSeguro.idTipoSolicitudSeg,
                idClienteBaseSeg: formSeguro.idClienteBaseSeg,
                idBeneficiarioSeg: formSeguro.idBeneficiarioSeg,
                nomBeneficiarioDosSeg: formSeguro.nomBeneficiarioDosSeg?.trim(),
                numGuiaSeg: formSeguro.numGuiaSeg?.trim(),
                fechaCoberturaSeg: formSeguro.fechaCoberturaSeg,
                horaCoberturaSeg: formSeguro.horaCoberturaSeg,
                fechaLlegadaSeg: formSeguro.fechaLlegadaSeg,
                nomLineaTransporteSeg: formSeguro.nomLineaTransporteSeg?.trim(),
                idLineaTransporteSeg: formSeguro.idLineaTransporteSeg,
                idVehiculoSeg: formSeguro.idVehiculoSeg,
                placasSeg: formSeguro.placasSeg?.trim(),
                marcaSeg: formSeguro.marcaSeg?.trim(),
                serieSeg: formSeguro.serieSeg?.trim(),
                colorSeg: formSeguro.colorSeg?.trim(),
                modeloSeg: formSeguro.modeloSeg?.trim(),
                motorSeg: formSeguro.motorSeg?.trim(),
                nomChoferSeg: formSeguro.nomChoferSeg?.trim(),
                idTransporteSeg: formSeguro.idTransporteSeg,
                idBuqueSeg: formSeguro.idBuqueSeg,
                numViajeBuqueSeg: formSeguro.numViajeBuqueSeg?.trim(),
                idEmbarqueSeg: formSeguro.idEmbarqueSeg,
                isGpsSeg: Boolean(formSeguro.isGpsSeg),
                isMalEstadoMercanciaSeg: Boolean(formSeguro.isMalEstadoMercanciaSeg),
                isContinuidadTransitoSeg: Boolean(formSeguro.isContinuidadTransitoSeg),
                idCarreteraSeg:formSeguro.idCarreteraSeg,
                idTrasladoSeg: formSeguro.idTrasladoSeg,
                idPaisOrigenSeg: formSeguro.idPaisOrigenSeg,
                idPaisOrigenCoberturaSeg: formSeguro.idPaisOrigenCoberturaSeg,
                idEstadoOrigenCoberturaSeg: formSeguro.idEstadoOrigenCoberturaSeg,
                municipioOrigenCoberturaSeg: formSeguro.municipioOrigenCoberturaSeg?.trim(),
                idPaisDestinoCoberturaSeg: formSeguro.idPaisDestinoCoberturaSeg,
                idEstadoDestinoCoberturaSeg: formSeguro.idEstadoDestinoCoberturaSeg,
                municipioDestinoCoberturaSeg: formSeguro.municipioDestinoCoberturaSeg?.trim(),
                isRedondoSeg: Boolean(formSeguro.isRedondoSeg),
                idPaisDestinoRedondoSeg: Boolean(formSeguro.isRedondoSeg) ? formSeguro.idPaisDestinoRedondoSeg : null,
                idEstadoDestinoRedondoSeg: Boolean(formSeguro.isRedondoSeg) ? formSeguro.idEstadoDestinoRedondoSeg : null,
                municipioDestinoRedondoSeg: Boolean(formSeguro.isRedondoSeg) ? formSeguro.municipioDestinoRedondoSeg : null,
                rutaViajeSeg: formSeguro.rutaViajeSeg?.trim(),
                idUbicacionBienesSeg: formSeguro.idUbicacionBienesSeg,
                idPuertoCargaSeg: formSeguro.idPuertoCargaSeg,
                idPuertoDescargaSeg: formSeguro.idPuertoDescargaSeg,
                mercanciaSeg: formSeguro.mercanciaSeg?.trim(),
                idComoditySeg: formSeguro.idComoditySeg,
                isCargaSobredimensionadaSeg: Boolean(formSeguro.isCargaSobredimensionadaSeg),
                idEmpaqueSeg: formSeguro.idEmpaqueSeg,
                idMonedaSeg: formSeguro.idMonedaSeg,
                costoMercanciaSeg: formSeguro.costoMercanciaSeg,
                costoMercanciaMxnSeg: 0,
                incrementalSeg: formSeguro.incrementalSeg,
                isContenedorAseguradoSeg: Boolean(formSeguro.isContenedorAseguradoSeg),
                isRemolqueFullSeg: Boolean(formSeguro.isRemolqueFullSeg),
                idTipoContenedorUnoSeg: formSeguro.idTipoContenedorUnoSeg,
                numContenedorUnoSeg: formSeguro.numContenedorUnoSeg?.trim(),
                idTamanoContenedorUnoSeg: formSeguro.idTamanoContenedorUnoSeg,
                idSumaAseguradaContenedorUnoSeg: formSeguro.idSumaAseguradaContenedorUnoSeg,
                sumaAseguradaContenedorUnoSeg: Number(formSeguro.sumaAseguradaContenedorUnoSeg),
                idTipoContenedorDosSeg: formSeguro.idTipoContenedorDosSeg,
                numContenedorDosSeg: formSeguro.numContenedorDosSeg?.trim(),
                idTamanoContenedorDosSeg: formSeguro.idTamanoContenedorDosSeg,
                idSumaAseguradaContenedorDosSeg: formSeguro.idSumaAseguradaContenedorDosSeg,
                sumaAseguradaContenedorDosSeg: Number(formSeguro.sumaAseguradaContenedorDosSeg),       
                observacionSeg: formSeguro.observacionSeg?.trim(),
                idClienteSeg: formSeguro.idClienteSeg,
                idDomicilioClienteSeg: formSeguro.idDomicilioClienteSeg,
                idUsuarioSeg: 0,
                idEstatusSeg: 0,
            }

            await axios.post<tipoDataSeguro>(`${host.secret}/seguros/carga`, addSeguroCarga, { withCredentials: true });

            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro agregado con exito!'}
            });

            // obtenemos los datos del sessionStore
            const currentUser = useSessionStore.getState().user;

            currentUser?.idPerfilU != 3
                ? await get().getSeguro()
                : await get().getMisSeguro(currentUser?.idUsuario);

            return false;

        } catch (error: any) {
            useHomeStore.setState({
                loading:false,
                alert:{
                    icon:'ic:baseline-cancel',
                    type:'failure',
                    message:error.response.data.message
                }
            });

            return true;
        }
    },
    addSeguroContenedor: async (inputs, formSeguro) => {
        useHomeStore.setState({
            loading:true,
        });

        try {

            const seguros = inputs.map((input:any) => ({
                idProveedorSeg: 1,
                idTipoSolicitudSeg: 18018,
                idClienteBaseSeg: formSeguro.idClienteBaseSeg,
                idBeneficiarioSeg: formSeguro.idBeneficiarioSeg,
                nomBeneficiarioDosSeg: formSeguro.nomBeneficiarioDosSeg?.trim(),
                numGuiaSeg: input.numGuiaSeg?.trim(),
                fechaCoberturaSeg: formSeguro.fechaCoberturaSeg,
                horaCoberturaSeg: formSeguro.horaCoberturaSeg,
                fechaLlegadaSeg: formSeguro.fechaLlegadaSeg,
                idTransporteSeg: formSeguro.idTransporteSeg,
                idBuqueSeg: formSeguro.idBuqueSeg,
                numViajeBuqueSeg: formSeguro.numViajeBuqueSeg,
                idCarreteraSeg: formSeguro.idCarreteraSeg,
                idPaisOrigenCoberturaSeg: formSeguro.idPaisOrigenCoberturaSeg,
                idEstadoOrigenCoberturaSeg: formSeguro.idEstadoOrigenCoberturaSeg,municipioOrigenCoberturaSeg:
                    formSeguro.municipioOrigenCoberturaSeg?.trim(),
                idPaisDestinoCoberturaSeg: formSeguro.idPaisDestinoCoberturaSeg,
                idEstadoDestinoCoberturaSeg: formSeguro.idEstadoDestinoCoberturaSeg,
                municipioDestinoCoberturaSeg:
                    formSeguro.municipioDestinoCoberturaSeg?.trim(),
                isRedondoSeg: Boolean(formSeguro.isRedondoSeg),
                idPaisDestinoRedondoSeg: formSeguro.idPaisDestinoRedondoSeg,
                idEstadoDestinoRedondoSeg: formSeguro.idEstadoDestinoRedondoSeg,
                municipioDestinoRedondoSeg:
                    formSeguro.municipioDestinoRedondoSeg?.trim(),
                rutaViajeSeg:formSeguro.rutaViajeSeg?.trim(),
                idUbicacionBienesSeg: formSeguro.idUbicacionBienesSeg,
                idPuertoCargaSeg: formSeguro.idPuertoCargaSeg,
                idPuertoDescargaSeg: formSeguro.idPuertoDescargaSeg,
                idMonedaSeg: 2,
                idTipoContenedorUnoSeg: Number(input.idTipoContenedor),
                numContenedorUnoSeg: input.numContenedorUnoSeg?.trim(),
                idTamanoContenedorUnoSeg: input.idTamanoContenedor,
                idSumaAseguradaContenedorUnoSeg: input.idSumaAseguradaContenedor,
                sumaAseguradaContenedorUnoSeg: Number(input.sumaAseguradaContenedor),
                observacionSeg: formSeguro.observacionSeg?.trim(),
                idClienteSeg: formSeguro.idClienteSeg,
                idDomicilioClienteSeg: formSeguro.idDomicilioClienteSeg,
                idUsuarioSeg: 0,
                idEstatusSeg: 0,

                //de carga                
                isGpsSeg:false, 
                isMalEstadoMercanciaSeg:false,   
                isContinuidadTransitoSeg:false,
                isRemolqueFullSeg:false,
                isCargaSobredimensionadaSeg:false,
                isContenedorAseguradoSeg:true
            }));

            const responseSac = await axios.post<tipoDataSeguro>(`${host.secret}/seguros/contenedor`, seguros, { withCredentials: true });

            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:`${seguros.length} registro(s) agregado(s) con éxito`}
            });

            // obtenemos los datos del sessionStore
            const currentUser = useSessionStore.getState().user;

            currentUser?.idPerfilU != 3
                ? await get().getSeguro()
                : await get().getMisSeguro(currentUser?.idUsuario);

            return false;

        } catch (error: any) {
            useHomeStore.setState({
                loading:false,
                alert:{
                    icon:'ic:baseline-cancel',
                    type:'failure',
                    message:error.response.data.message
                }
            });

            return true;
        }
    },
    updateSeguro: async (idSeguro, formSeguro) => {

        useHomeStore.setState({
            loading:true,
        });

        let updateSeguro
        try {

            //VERIFICAMOS QUE TIPO DE SOLICITUD VAMOS A EDITAR
            //CONTENEDOR
            if (Number(formSeguro.idTipoSolicitudSeg) == 18018) {

                updateSeguro = {
                    idClienteBaseSeg: formSeguro.idClienteBaseSeg,
                    idBeneficiarioSeg: formSeguro.idBeneficiarioSeg,
                    nomBeneficiarioDosSeg: formSeguro.nomBeneficiarioDosSeg?.trim(),
                    numGuiaSeg: formSeguro.numGuiaSeg?.trim(),
                    idTipoContenedorUnoSeg: Number(formSeguro.idTipoContenedorUnoSeg),
                    numContenedorUnoSeg: formSeguro.numContenedorUnoSeg?.trim(),
                    idTamanoContenedorUnoSeg: formSeguro.idTamanoContenedorUnoSeg,
                    idSumaAseguradaContenedorUnoSeg: formSeguro.idSumaAseguradaContenedorUnoSeg,
                    sumaAseguradaContenedorUnoSeg: Number(formSeguro.sumaAseguradaContenedorUnoSeg),
                    idMonedaSeg: 2,
                    fechaCoberturaSeg: formSeguro.fechaCoberturaSeg,
                    horaCoberturaSeg: formSeguro.horaCoberturaSeg,
                    fechaLlegadaSeg: formSeguro.fechaLlegadaSeg,
                    idCarreteraSeg: formSeguro.idCarreteraSeg,
                    idPaisOrigenCoberturaSeg: formSeguro.idPaisOrigenCoberturaSeg,
                    idPaisDestinoCoberturaSeg: formSeguro.idPaisDestinoCoberturaSeg,
                    idEstadoOrigenCoberturaSeg: formSeguro.idEstadoOrigenCoberturaSeg,
                    idEstadoDestinoCoberturaSeg: formSeguro.idEstadoDestinoCoberturaSeg,
                    municipioOrigenCoberturaSeg: formSeguro.municipioOrigenCoberturaSeg?.trim(),
                    municipioDestinoCoberturaSeg: formSeguro.municipioDestinoCoberturaSeg?.trim(),
                    isRedondoSeg: Boolean(formSeguro.isRedondoSeg),
                    idPaisDestinoRedondoSeg: formSeguro.idPaisDestinoRedondoSeg,
                    idEstadoDestinoRedondoSeg: formSeguro.idEstadoDestinoRedondoSeg,
                    municipioDestinoRedondoSeg: formSeguro.municipioDestinoRedondoSeg,
                    idTransporteSeg: formSeguro.idTransporteSeg,
                    idBuqueSeg: formSeguro.idBuqueSeg,
                    numViajeBuqueSeg: formSeguro.numViajeBuqueSeg,
                    idUbicacionBienesSeg: formSeguro.idUbicacionBienesSeg,
                    idPuertoCargaSeg: formSeguro.idPuertoCargaSeg,
                    idPuertoDescargaSeg: formSeguro.idPuertoDescargaSeg,
                    observacionSeg: formSeguro.observacionSeg?.trim(),
                    idClienteSeg: formSeguro.idClienteSeg,
                    idDomicilioClienteSeg: formSeguro.idDomicilioClienteSeg,

                    //de carga                
                    isGpsSeg:false, 
                    isMalEstadoMercanciaSeg:false,   
                    isContinuidadTransitoSeg:false,
                    isRemolqueFullSeg:false,
                    isCargaSobredimensionadaSeg:false,
                    isContenedorAseguradoSeg:true
                };

                //CARGA
            } else {

                updateSeguro = {
                    idClienteBaseSeg: formSeguro.idClienteBaseSeg,
                    idBeneficiarioSeg: formSeguro.idBeneficiarioSeg,
                    nomBeneficiarioDosSeg: formSeguro.nomBeneficiarioDosSeg?.trim(),
                    numGuiaSeg: formSeguro.numGuiaSeg?.trim(),
                    fechaCoberturaSeg: formSeguro.fechaCoberturaSeg,
                    horaCoberturaSeg: formSeguro.horaCoberturaSeg,
                    fechaLlegadaSeg: formSeguro.fechaLlegadaSeg,
                    nomLineaTransporteSeg: formSeguro.nomLineaTransporteSeg?.trim(),
                    idLineaTransporteSeg: formSeguro.idLineaTransporteSeg,
                    idVehiculoSeg: formSeguro.idVehiculoSeg,
                    placasSeg: formSeguro.placasSeg?.trim(),
                    marcaSeg: formSeguro.marcaSeg?.trim(),
                    serieSeg: formSeguro.serieSeg?.trim(),
                    colorSeg: formSeguro.colorSeg?.trim(),
                    modeloSeg: formSeguro.modeloSeg?.trim(),
                    motorSeg: formSeguro.motorSeg?.trim(),
                    nomChoferSeg: formSeguro.nomChoferSeg?.trim(),
                    idTransporteSeg: formSeguro.idTransporteSeg,
                    idBuqueSeg: formSeguro.idBuqueSeg,
                    numViajeBuqueSeg: formSeguro.numViajeBuqueSeg?.trim(),
                    idEmbarqueSeg: formSeguro.idEmbarqueSeg,
                    isGpsSeg: Boolean(formSeguro.isGpsSeg),
                    isMalEstadoMercanciaSeg: Boolean(formSeguro.isMalEstadoMercanciaSeg),
                    isContinuidadTransitoSeg: Boolean(formSeguro.isContinuidadTransitoSeg),
                    idCarreteraSeg:formSeguro.idCarreteraSeg,
                    idTrasladoSeg: formSeguro.idTrasladoSeg,
                    idPaisOrigenSeg: formSeguro.idPaisOrigenSeg,
                    idPaisOrigenCoberturaSeg: formSeguro.idPaisOrigenCoberturaSeg,
                    idEstadoOrigenCoberturaSeg: formSeguro.idEstadoOrigenCoberturaSeg,
                    municipioOrigenCoberturaSeg: formSeguro.municipioOrigenCoberturaSeg?.trim(),
                    idPaisDestinoCoberturaSeg: formSeguro.idPaisDestinoCoberturaSeg,
                    idEstadoDestinoCoberturaSeg: formSeguro.idEstadoDestinoCoberturaSeg,
                    municipioDestinoCoberturaSeg: formSeguro.municipioDestinoCoberturaSeg?.trim(),
                    isRedondoSeg: Boolean(formSeguro.isRedondoSeg) ? true : null,
                    idPaisDestinoRedondoSeg: Boolean(formSeguro.isRedondoSeg) ? formSeguro.idPaisDestinoRedondoSeg : null,
                    idEstadoDestinoRedondoSeg: Boolean(formSeguro.isRedondoSeg) ? formSeguro.idEstadoDestinoRedondoSeg : null,
                    municipioDestinoRedondoSeg: Boolean(formSeguro.isRedondoSeg) ? formSeguro.municipioDestinoRedondoSeg : null,
                    rutaViajeSeg: formSeguro.rutaViajeSeg?.trim(),
                    idUbicacionBienesSeg: formSeguro.idUbicacionBienesSeg,
                    idPuertoCargaSeg: formSeguro.idPuertoCargaSeg,
                    idPuertoDescargaSeg: formSeguro.idPuertoDescargaSeg,
                    mercanciaSeg: formSeguro.mercanciaSeg?.trim(),
                    idComoditySeg: formSeguro.idComoditySeg,
                    isCargaSobredimensionadaSeg: Boolean(formSeguro.isCargaSobredimensionadaSeg),
                    idEmpaqueSeg: formSeguro.idEmpaqueSeg,
                    idMonedaSeg: formSeguro.idMonedaSeg,
                    costoMercanciaSeg: formSeguro.costoMercanciaSeg,
                    costoMercanciaMxnSeg: 0,
                    incrementalSeg: formSeguro.incrementalSeg,
                    isContenedorAseguradoSeg: Boolean(formSeguro.isContenedorAseguradoSeg),
                    isRemolqueFullSeg: Boolean(formSeguro.isRemolqueFullSeg),
                    idTipoContenedorUnoSeg: formSeguro.idTipoContenedorUnoSeg,
                    numContenedorUnoSeg: formSeguro.numContenedorUnoSeg?.trim(),
                    idTamanoContenedorUnoSeg: formSeguro.idTamanoContenedorUnoSeg,
                    idSumaAseguradaContenedorUnoSeg: formSeguro.idSumaAseguradaContenedorUnoSeg,
                    sumaAseguradaContenedorUnoSeg: Number(formSeguro.sumaAseguradaContenedorUnoSeg),
                    idTipoContenedorDosSeg: formSeguro.idTipoContenedorDosSeg,
                    numContenedorDosSeg: formSeguro.numContenedorDosSeg?.trim(),
                    idTamanoContenedorDosSeg: formSeguro.idTamanoContenedorDosSeg,
                    idSumaAseguradaContenedorDosSeg: formSeguro.idSumaAseguradaContenedorDosSeg,
                    sumaAseguradaContenedorDosSeg: Number(formSeguro.sumaAseguradaContenedorDosSeg),       
                    observacionSeg: formSeguro.observacionSeg?.trim(),
                    idClienteSeg: formSeguro.idClienteSeg,
                    idDomicilioClienteSeg: formSeguro.idDomicilioClienteSeg,
                }

            }


            await axios.patch<tipoDataSeguro>(`${host.secret}/seguros/${idSeguro}`, updateSeguro, { withCredentials: true });

            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro actualizado con exito!'}
            });

            // obtenemos los datos del sessionStore
            const currentUser = useSessionStore.getState().user;

            currentUser?.idPerfilU != 3
                ? await get().getSeguro()
                : await get().getMisSeguro(currentUser?.idUsuario);
            
                return false;

        } catch (error: any) {
            useHomeStore.setState({
                loading:false,
                alert:{
                    icon:'ic:baseline-cancel',
                    type:'failure',
                    message:error.response.data.message
                }
            });

            return true;
        }
    },
    deleteSeguro: async (idSeguro) => {
        useHomeStore.setState({
            loading:true,
        });

        try {
            await axios.delete(`${host.secret}/seguros/${idSeguro}`, { withCredentials: true });

            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro eliminado con exito!'}
            });

            // obtenemos los datos del sessionStore
            const currentUser = useSessionStore.getState().user;

            currentUser?.idPerfilU != 3
                ? await get().getSeguro()
                : await get().getMisSeguro(currentUser?.idUsuario);

            return false;

        } catch (error: any) {
            useHomeStore.setState({
                loading:false,
                alert:{
                    icon:'ic:baseline-cancel',
                    type:'failure',
                    message:error.response.data.message
                }
            });

            return true;
        }
    },
    descargarFormatoExcelCliente: async (idSeguro) => {
        useHomeStore.setState({
            loading:true,
        });

        try {
            //INICIAMOS SESION EN SAFELINK
            const responseSac = await axios.get(`${host.secret}/seguros/excel/${idSeguro}`, {
                withCredentials: true,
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

            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Archivo descargado con exito!'}
            });
        } catch (error: any) {
            useHomeStore.setState({
                loading:false,
                alert:{
                    icon:'ic:baseline-cancel',
                    type:'failure',
                    message:error.response.data.message
                }
            });
        }
    },

    //SAFELINK
    certificarDraftSafelink: async (formSeguro) => {

        useHomeStore.setState({
            loading:true,
        });

        try {

            await axios.patch<tipoDataSeguro>(`${host.secret}/seguros/certificar/${Number(formSeguro.idSeguro)}`, formSeguro, { withCredentials: true });

            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Solicitud certificado con exito!'}
            });

            // obtenemos los datos del sessionStore
            const currentUser = useSessionStore.getState().user;

            currentUser?.idPerfilU != 3
                ? await get().getSeguro()
                : await get().getMisSeguro(currentUser?.idUsuario);

            return false;

        } catch (error: any) {
            useHomeStore.setState({
                loading:false,
                alert:{
                    icon:'ic:baseline-cancel',
                    type:'failure',
                    message:error.response.data.message
                }
            });

            return true;
        }
    },
    enviarSeguroCertificarSafelink: async (idSeguro) => {
        useHomeStore.setState({
            loading:true,
        });

        try {

            await axios.get(`${host.secret}/seguros/send-safelink/${idSeguro}`, { withCredentials: true });

            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Solicitud procesada con exito!'}
            });

            // obtenemos los datos del sessionStore
            const currentUser = useSessionStore.getState().user;

            currentUser?.idPerfilU != 3
                ? await get().getSeguro()
                : await get().getMisSeguro(currentUser?.idUsuario);

        } catch (error: any) {
            useHomeStore.setState({
                loading:false,
                alert:{
                    icon:'ic:baseline-cancel',
                    type:'failure',
                    message:error.response.data.message
                }
            });
        }
    },
    descargarCertificadoPdfSafelink: async (idSeguro) => {
        useHomeStore.setState({
            loading:true,
        });

        try {

            //SOLICITAMOS EL PDF DEL CERTIFICADO
            const responseSac = await axios.get(`${host.secret}/seguros/download-certificado-pdf/${idSeguro}`, { withCredentials: true, responseType: 'blob' });

            const disposition = responseSac.headers['content-disposition'];

            let filename = 'facturaPdf.pdf';

            if (disposition) {
                const match = disposition.match(/filename="?([^"]+)"?/);

                if (match?.[1]) {
                    filename = match[1];
                }
            }

            const url = window.URL.createObjectURL(
                new Blob([responseSac.data], {
                    type: 'application/pdf',
                })
            );

            const link = document.createElement('a');
            link.href = url;
            link.download = filename;
            link.click();

            window.URL.revokeObjectURL(url);

            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Certificado descargado con exito!'}
            });

        } catch (error: any) {
            useHomeStore.setState({
                loading:false,
                alert:{
                    icon:'ic:baseline-cancel',
                    type:'failure',
                    message:error.response.data.message
                }
            });
        }
    },
    enviarCertificadoPdfMailSafelink: async (seguro, emails) => {
        useHomeStore.setState({
            loading:true,
        });

        try {

            const emailsArray = [
                ...emails,
                String(seguro.correoC),//si quieres hacer pruebas quita este
            ];

            await axios.post(`${host.secret}/seguros/send-certificado-email`, 
                {
                    emails: emailsArray,
                    idSeguro: seguro.idSeguro,
                }, 
                { withCredentials: true });

            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Correo enviado con exito!'}
            });
        } catch (error: any) {
            useHomeStore.setState({
                loading:false,
                alert:{
                    icon:'ic:baseline-cancel',
                    type:'failure',
                    message:error.response.data.message
                }
            });
        }
    },
    searchCommoditySafelink: async (mercancia) => {
        useHomeStore.setState({
            loading:true,
        });

        try {

            const responseSafelink = await axios.get(`${host.secret}/comodities/get-commodity-safelink/${mercancia}`, { withCredentials: true });

            if(responseSafelink.data>0){
                
                useHomeStore.setState({
                    loading:false,
                    alert:{icon:'solar:verified-check-bold',type:'success',message:'Commoditie encontrado con exito!'}
                });

                return responseSafelink.data;
            }

            useHomeStore.setState({
                loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:'No se pudo encontrar el commoditie!'}
            });

            return responseSafelink.data;
        } catch (error: any) {
            useHomeStore.setState({
                loading:false,
                alert:{
                    icon:'ic:baseline-cancel',
                    type:'failure',
                    message:error.response.data.message
                }
            });

            return 0;
        }
    },

    //CERTIFICADOS
    addCertificadoSeguro: async (formCertificadoSeguro, tipoSolicitud) => {

        useHomeStore.setState({
            loading:true,
        });

        try {

            const idSeguro = Number(formCertificadoSeguro.idSeguroCS)
            let addCertificadoSeguro
            //CARGA SAFELINK
            if (tipoSolicitud == 1) {

                addCertificadoSeguro = {
                    subtotalClienteSeg: formCertificadoSeguro.subtotalClienteCalculo,
                    ivaTotalClienteSeg: formCertificadoSeguro.ivaTotalClienteCalculo,
                    totalClienteSeg: formCertificadoSeguro.totalClienteCalculo,
                    cuotaAsignadaClienteSeg: formCertificadoSeguro.cuotaAplicadaClienteCS,
                    idCotizacionSeg: formCertificadoSeguro.cotizacionCS,
                    isCuotaMinimaSeg: Boolean(formCertificadoSeguro.isCuotaMinimaSeg),
                    idEstatusSeg: 3
                };

                //CONTENEDOR SAFELINK
            } else if (tipoSolicitud == 2) {

                addCertificadoSeguro = {
                    subtotalClienteSeg: formCertificadoSeguro.primaNetaContenedorSacCS,
                    ivaTotalClienteSeg: formCertificadoSeguro.ivaPagarSacCS,
                    totalClienteSeg: formCertificadoSeguro.primaTotalSacCS,
                    idCotizacionSeg: formCertificadoSeguro.cotizacionCS,
                    isCuotaMinimaSeg: false,
                    idEstatusSeg: 3
                };

            }

            const response = await axios.patch(`${host.secret}/seguros/save-calculos/${idSeguro}`, addCertificadoSeguro, { withCredentials: true });

            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro agregado con exito!'}
            });

        } catch (error: any) {
            useHomeStore.setState({
                loading:false,
                alert:{
                    icon:'ic:baseline-cancel',
                    type:'failure',
                    message:error.response.data.message
                }
            });
        }
    },   

    //SAC
    /* sendMailExcelCliente: async (idSeguro) => {
        useHomeStore.setState({
            loading:true,
        });

        try {
            const response = await axios.get(`${host.secret}/seguros/send-mail/${idSeguro}`, { withCredentials: true });
            
            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Correo enviado con exito!'}
            });
        } catch (error: any) {
            useHomeStore.setState({
                loading:false,
                alert:{
                    icon:'ic:baseline-cancel',
                    type:'failure',
                    message:error.response.data.message
                }
            });
        }
    }, */

    //FACTURA estas 4 ya estan revisadas
    facturarSeguro: async (formFactura) => {
        useHomeStore.setState({
            loading:true,
        });

        try {

            const iniciarFactura = {
                metodoPagoF: formFactura.metodoPagoF,
                idFormaPagoF: formFactura.idFormaPagoF,
                idClaveProductoF: formFactura.idClaveConceptoF,
                idUsoCfdiF: formFactura.idUsoCfdiF,
                idSeguroF: formFactura.idSeguro,
                idClienteF: formFactura.idClienteSeg,
            }

            const response = await axios.post(
                `${host.secret}/facturas/seguros`,
                iniciarFactura,
                { withCredentials: true }
            );

            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'factura generada con exito!'}
            });

            // obtenemos los datos del sessionStore
            const currentUser = useSessionStore.getState().user;

            currentUser?.idPerfilU != 3
                ? await get().getSeguro()
                : await get().getMisSeguro(currentUser?.idUsuario);

            return false;

        } catch (error: any) {
            useHomeStore.setState({
                loading:false,
                alert:{
                    icon:'ic:baseline-cancel',
                    type:'failure',
                    message:error.response.data.message
                }
            });

            return true;
        }
    },
    enviarSolicitudFactura: async (selectedIds) => {
        useHomeStore.setState({
            loading:true,
        });

        try {
            const response = await axios.get(`${host.secret}/facturas/solicitar-factura`,
                {
                    params: {
                        ids: selectedIds
                    },
                    paramsSerializer: params =>
                        qs.stringify(params, { arrayFormat: 'repeat' }),
                    withCredentials: true
                }
            );

            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Solicitud enviada con exito!'}
            });

            // obtenemos los datos del sessionStore
            const currentUser = useSessionStore.getState().user;

            currentUser?.idPerfilU != 3
                ? await get().getSeguro()
                : await get().getMisSeguro(currentUser?.idUsuario)

        } catch (error: any) {
            useHomeStore.setState({
                loading:false,
                alert:{
                    icon:'ic:baseline-cancel',
                    type:'failure',
                    message:error.response.data.message
                }
            });
        }
    },
    descargarFacturaPdf: async (idFactura) => {
        useHomeStore.setState({
            loading:true,
        });

        try {

            const responseSac = await axios.get(`${host.secret}/facturas/download-pdf/${idFactura}`, { withCredentials: true, responseType: 'blob' });

            const disposition = responseSac.headers['content-disposition'];

            let filename = 'facturaPdf.pdf';

            if (disposition) {
                const match = disposition.match(/filename="?([^"]+)"?/);

                if (match?.[1]) {
                    filename = match[1];
                }
            }

            const url = window.URL.createObjectURL(
                new Blob([responseSac.data], {
                    type: 'application/pdf',
                })
            );

            const link = document.createElement('a');
            link.href = url;
            link.download = filename;
            link.click();

            window.URL.revokeObjectURL(url);

            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Factura descargada con exito!'}
            });

        } catch (error: any) {
            useHomeStore.setState({
                loading:false,
                alert:{
                    icon:'ic:baseline-cancel',
                    type:'failure',
                    message:error.response.data.message
                }
            });
        }
    },
    descargarFacturaXml: async (idFactura) => {
        useHomeStore.setState({
            loading:true,
        });

        try {

            const responseSac = await axios.get(`${host.secret}/facturas/download-xml/${idFactura}`, { withCredentials: true, responseType: "blob" });

            const disposition = responseSac.headers['content-disposition'];

            let filename = 'facturaXml.xml';

            if (disposition) {
                const match = disposition.match(/filename="?([^"]+)"?/);

                if (match?.[1]) {
                    filename = match[1];
                }
            }

            const url = window.URL.createObjectURL(
                new Blob([responseSac.data], {
                    type: 'application/xml',
                })
            );

            const link = document.createElement('a');
            link.href = url;
            link.download = filename;
            link.click();

            window.URL.revokeObjectURL(url);

            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'XML descargado con exito!'}
            });

        } catch (error: any) {
            useHomeStore.setState({
                loading:false,
                alert:{
                    icon:'ic:baseline-cancel',
                    type:'failure',
                    message:error.response.data.message
                }
            });
        }
    },

    //EXTRAS
    //FIJAR SEGURO
    fijarSeguro: async (idSeguro) => {
        useHomeStore.setState({
            loading:true,
        });

        try {

            const response = await axios.get(`${host.secret}/seguros/fijar/${idSeguro}`, { withCredentials: true });

            if (response.data == 0) {
                useHomeStore.setState({
                    loading:false,
                    alert:{icon:'solar:verified-check-bold',type:'success',message:'Solicitud desbloqueada con exito!'}
                });
            } else {
                useHomeStore.setState({
                    loading:false,
                    alert:{icon:'solar:verified-check-bold',type:'success',message:'Solicitud fijada con exito!'}
                });
            }

            // obtenemos los datos del sessionStore
            const currentUser = useSessionStore.getState().user;

            currentUser?.idPerfilU != 3
                ? await get().getSeguro()
                : await get().getMisSeguro(currentUser?.idUsuario)

        } catch (error: any) {
            useHomeStore.setState({
                loading:false,
                alert:{
                    icon:'ic:baseline-cancel',
                    type:'failure',
                    message:error.response.data.message
                }
            });
        }
    },

    //VERIFICAR SI EXISTE LA GUIA
    verifyGuiaExiste: async (numGuia,idSeguro) => {
        useHomeStore.setState({
            loading:true,
        });

        try {
            const response = await axios.get(`${host.secret}/seguros/verify-guia-existe/${numGuia}/${idSeguro}`, { withCredentials: true });

            if (response.data!=false) {
                useHomeStore.setState({
                    loading:false,
                    alert:{
                        icon:'ic:baseline-cancel',
                        type:'failure',
                        message:`Ya existe un No. de Guia / BL / Pedimento / Factura, fecha: ${formatToDate(response.data.fechaAlta.substring(0, 10))}.`
                    }
                });

                return true;
            }else{
                useHomeStore.setState({
                    loading:false,
                });

                return false;
            }

        } catch (error: any) {
            useHomeStore.setState({
                loading:false,
                alert:{
                    icon:'ic:baseline-cancel',
                    type:'failure',
                    message:error.response.data.message
                }
            });

            return false;
        }
    },

    //VERIFICAR NUMERO DE PROVEEDOR
    verifyNumContenedor: async (numContenedor,idSeguro) => {
        useHomeStore.setState({
            loading:true,
        });

        try {
            const response = await axios.get(`${host.secret}/seguros/verify-contenedor-existe/${numContenedor}/${idSeguro}`, { withCredentials: true });

            if (response.data!=false) {
                useHomeStore.setState({
                    loading:false,
                    alert:{
                        icon:'ic:baseline-cancel',
                        type:'failure',
                        message:`Ya existe una solicitud con ese número de contenedor, fecha: ${formatToDate(response.data.fechaAlta.substring(0, 10))}.`
                    }
                });

                return true;
            }else{
                useHomeStore.setState({
                    loading:false,
                });

                return false;
            }

        } catch (error: any) {
            useHomeStore.setState({
                loading:false,
                alert:{
                    icon:'ic:baseline-cancel',
                    type:'failure',
                    message:error.response.data.message
                }
            });
            
            return false;
        }
    },

    //COTIZACIONES
    getCotizacionesMercancia: async () => {
        useHomeStore.setState({
            loading:true,
        });

        try {
            const response = await axios.get(`${host.secret}/cotizaciones/activas-mercancia`, { withCredentials: true });

            set({
                cotizacionesMercancia: response.data,
            });

            useHomeStore.setState({
                loading:false,
            });

        } catch (error: any) {
            useHomeStore.setState({
                loading:false,
                alert:{
                    icon:'ic:baseline-cancel',
                    type:'failure',
                    message:error.response.data.message
                }
            });
        }
    },
    cotizacionesMercancia: [],
    getCotizacionesContenedor: async () => {
        useHomeStore.setState({
            loading:true,
        });

        try {
            const response = await axios.get<tipoDataCotizacion[]>(`${host.secret}/cotizaciones/activas-contenedor`, { withCredentials: true });

            set({
                cotizacionesContenedor: response.data,
            });

            useHomeStore.setState({
                loading:false,
            });
        } catch (error: any) {
            useHomeStore.setState({
                loading:false,
                alert:{
                    icon:'ic:baseline-cancel',
                    type:'failure',
                    message:error.response.data.message
                }
            });
        }
    },
    cotizacionesContenedor: [],

    //ESTADOS
    getEstados: async (idPais, id) => {
        useHomeStore.setState({
            loading:true,
        });

        try {
            const response = await axios.get<tipoDataEstado[]>(`${host.secret}/estados/${idPais}`, { withCredentials: true });

            //ORIGEN
            if (id === 1) {
                set({
                    estadosOrigen: response.data,
                });
                //DESTINO   
            } else if (id === 2) {
                set({
                    estadosDestino: response.data,
                });
                //REDONDO
            } else if (id === 3) {
                set({
                    estadosRedondo: response.data,
                });
            }

            useHomeStore.setState({
                loading:false,
            });

        } catch (error: any) {
            useHomeStore.setState({
                loading:false,
                alert:{
                    icon:'ic:baseline-cancel',
                    type:'failure',
                    message:error.response.data.message
                }
            });
        }
    },
    estadosOrigen: [],
    estadosDestino: [],
    estadosRedondo: [],

    //CLIENTES
    //ESTE ES PARA PERSONAL SAC
    getClientesClienteBase: async (idClienteBase: number) => {
        useHomeStore.setState({
            loading:true,
        });


        if (idClienteBase == 0) {
            set({
                clientes: [],
            });

            useHomeStore.setState({
                loading:false,
            });
        } else {
            try {

                const response = await axios.get<tipoDataCliente[]>(`${host.secret}/clientes/seguros/${idClienteBase}`, { withCredentials: true });

                set({
                    clientes: response.data,
                });

                useHomeStore.setState({
                    loading:false,
                });
            } catch (error: any) {
                useHomeStore.setState({
                loading:false,
                alert:{
                    icon:'ic:baseline-cancel',
                    type:'failure',
                    message:error.response.data.message
                }
            });
            }
        }


    },
    getClienteDetalle: async (idCliente: number) => {
        useHomeStore.setState({
            loading:true,
        });

        try {

            const response = await axios.get<tipoDataCliente>(`${host.secret}/clientes/detalles/${idCliente}`, { withCredentials: true });

            set({
                clienteDetalle: response.data,
            });

            useHomeStore.setState({
                loading:false,
            });
        } catch (error: any) {
            useHomeStore.setState({
                loading:false,
                alert:{
                    icon:'ic:baseline-cancel',
                    type:'failure',
                    message:error.response.data.message
                }
            });
        }
    }, 
    clienteDetalle: [],
    clientes: [],

    //MENSAJE DE CLIENTE BLOQUEADO
    mensajeClienteBloqueado: async () => {

        useHomeStore.setState({
            loading:false,
            alert:{
                icon:'ic:baseline-cancel',
                type:'failure',
                message:`Este cliente esta bloqueado!`
            }
        });

    },

    //CONTENEDORES
    getContenedores:async()=>{
        useHomeStore.setState({
            loading:true,
        });

        try {

            const response = await axios.get<tipoDataContenedor[]>(`${host.secret}/contenedores`,{withCredentials:true});

            set({
                arrayContenedores:response.data,
            });

            useHomeStore.setState({
                loading:false,
            });
            
        } catch (error:any) {
            useHomeStore.setState({
                loading:false,
                alert:{
                    icon:'ic:baseline-cancel',
                    type:'failure',
                    message:error.response.data.message
                }
            });
        }
    },
    arrayContenedores:[],

    //BUQUES
    getBuques: async (id) => {
        if (id === 0) {
            set({
                buques: null,
            });
        } else {
            useHomeStore.setState({
                loading:true,
            });

            try {
                const response = await axios.get<tipoDataBuque[]>(`${host.secret}/buques`, { withCredentials: true });

                set({
                    buques: response.data,
                });

                useHomeStore.setState({
                    loading:false,
                });
            } catch (error: any) {
                useHomeStore.setState({
                loading:false,
                alert:{
                    icon:'ic:baseline-cancel',
                    type:'failure',
                    message:error.response.data.message
                }
            });
            }
        }
    },
    buques: [],

    //PUERTOS
    getPuertos: async (idTransporte) => {
        if (idTransporte === 0) {
            set({
                puertos: null,
            });
        } else {
            useHomeStore.setState({
                loading:true,
            });

            try {
                const response = await axios.get<tipoDataPuerto[]>(`${host.secret}/puerto-aeropuerto/${idTransporte}`, { withCredentials: true });
                
                set({
                    puertos: response.data,
                });

                useHomeStore.setState({
                    loading:false,
                });
            } catch (error: any) {
                useHomeStore.setState({
                loading:false,
                alert:{
                    icon:'ic:baseline-cancel',
                    type:'failure',
                    message:error.response.data.message
                }
            });
            }
        }
    },
    puertos: [],

    //UBICACION DE LOS BIENES
    getUbicacionesBienes: async (idTransporte) => {
        useHomeStore.setState({
            loading:true,
        });

        try {

            if (idTransporte == -1) {
                set({
                    ubicacionesBienes: [],
                });
            } else {
                const response = await axios.get<tipoDataUbicacionBien[]>(`${host.secret}/ubicaciones-bienes/${idTransporte}`, { withCredentials: true });

                set({
                    ubicacionesBienes: response.data,
                });
            }

            useHomeStore.setState({
                loading:false,
            });

        } catch (error: any) {
            useHomeStore.setState({
                loading:false,
                alert:{
                    icon:'ic:baseline-cancel',
                    type:'failure',
                    message:error.response.data.message
                }
            });
        }
    },
    ubicacionesBienes: [],

    //COMODITIES PARA SAFELINK
    getComodities: async () => {
        useHomeStore.setState({
            loading:true,
        });

        try {
            const response = await axios.get<tipoDataComodities[]>(`${host.secret}/comodities`, { withCredentials: true });

            set({
                comodities: response.data,
            });

            useHomeStore.setState({
                loading:false,
            });
        } catch (error: any) {
            useHomeStore.setState({
                loading:false,
                alert:{
                    icon:'ic:baseline-cancel',
                    type:'failure',
                    message:error.response.data.message
                }
            });
        }
    },
    comodities: [],

    //SUMAS ASEGURADAS DE LOS CONTENEDORES
    getSumasAseguradasContenedores: async () => {
        useHomeStore.setState({
            loading:true,
        });

        try {
            const response = await axios.get<tipoDataSumasAseguradasContenedor[]>(`${host.secret}/sumas-aseguradas-contenedor`, { withCredentials: true });

            set({
                arraySumasAseguradasContenedor: response.data,
            });

            useHomeStore.setState({
                loading:false,
            });
        } catch (error: any) {
            useHomeStore.setState({
                loading:false,
                alert:{
                    icon:'ic:baseline-cancel',
                    type:'failure',
                    message:error.response.data.message
                }
            });
        }
    },
    arraySumasAseguradasContenedor: [],
}))
