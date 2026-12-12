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

import { useHomeStore } from '../../home/context';
import { tipoDataContenedor } from '../../types/contenedor/type-contenedor';
import { crearPeticionCancelable, descargarArchivo, esCancelacion, getBlobErrorMessage, getErrorMessage } from '@/lib/http';
import { crearListadoPaginado } from '@/lib/listado-paginado';

//REN-02: LA TABLA DE SEGUROS PIDE AL SERVIDOR SOLO LA PAGINA QUE MUESTRA (GET /seguros/listado), CON LAS COLUMNAS DE LA TABLA.
//PARA EDITAR, VISTA PREVIA, CORREO O CERTIFICAR SE PIDE EL REGISTRO COMPLETO CON obtenerSeguroCompleto
export const useListadoSeguros = crearListadoPaginado<tipoDataSeguro>('seguros');

//MEM-02: SOLO EL DETALLE QUE SE ESTA VIENDO; EL ANTERIOR SE CANCELA
const peticionDetalle = crearPeticionCancelable();

// DEFINIMOS EL TIPO DE CONTEXTO
export type SeguroStore = {
    //SOLICITUD DE CARGA QUE NECESITA MONITOREO ESPECIALIZADO (SE MUESTRA EL AVISO EN UN MODAL)
    seguroMonitoreoEspecializado: tipoDataSeguro | null;
    setSeguroMonitoreoEspecializado: (seguro: tipoDataSeguro | null) => void;
    seguroDetalle: tipoDataSeguro | null;
    getSeguroDetalle: (idSeguro: number) => Promise<void>;//ya
    //MEM-02: CANCELA LA CONSULTA DEL DETALLE AL SALIR DE LA PANTALLA
    cancelarSeguroDetalle: () => void;
    //REGISTRO COMPLETO DE UN SEGURO (LA FILA DEL LISTADO SOLO TRAE LAS COLUMNAS DE LA TABLA). null SI FALLO
    obtenerSeguroCompleto: (idSeguro: number) => Promise<tipoDataSeguro | null>;
    addSeguroCarga: (formSeguro: Omit<tipoDataSeguro, 'acciones'>) => Promise<boolean>;//ya
    addSeguroContenedor: (inputs: any, formSeguro: Omit<tipoDataSeguro, 'acciones'>) => Promise<boolean>;//ya
    updateSeguro: (idSeguro: number, formSeguro: Omit<tipoDataSeguro, 'acciones'>) => Promise<boolean>;//ya
    deleteSeguro: (id: number) => Promise<boolean>;//ya
    descargarFormatoExcelCliente: (idSeguro: number) => Promise<void>;//ya

    //SAFELINK
    certificarDraftSafelink: (formSeguro: Omit<tipoDataSeguro, 'acciones'>) => Promise<boolean>;//ya
    enviarSeguroCertificarSafelink: (idSeguro: number) => Promise<void>;//ya
    descargarCertificadoPdfSafelink: (idSeguro: number) => Promise<void>;//ya
    //REGRESA true SI SE ENVIO
    enviarCertificadoPdfMailSafelink: (seguro: tipoDataSeguro, emails: string[]) => Promise<boolean>;
    updateDatosComplementarios: (idSeguro: number, datos: Record<string, string>) => Promise<boolean>;
    searchCommoditySafelink: (mercancia:string) => Promise<number>;//ya

    //CERTIFICADO
    addCertificadoSeguro: (formCertificadoSeguro: any, tipoSolicitud: number) => Promise<void>;//ya

    //SAC
    //sendMailExcelCliente: (idSeguro: number) => Promise<void>;

    //FACTURA
    facturarSeguro: (formFactura: any) => Promise<boolean>;//ya
    enviarSolicitudFactura: (selectedIds: number[]) => Promise<void>;//ya
    descargarFacturaZip:(idFactura:number)=> Promise<void>;

    //EXTRAS
    //FIJAR SEGURO
    fijarSeguro: (id: number) => Promise<void>;//ya

    //MONITOREO SATELITAL
    monitoreoSatelital: (id: number) => Promise<void>;//ya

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
    seguroMonitoreoEspecializado: null,
    setSeguroMonitoreoEspecializado: (seguro) => set({ seguroMonitoreoEspecializado: seguro }),
    seguroDetalle: null,
    cancelarSeguroDetalle: () => peticionDetalle.cancelar(),
    getSeguroDetalle: async (idSeguro) => {
        useHomeStore.setState({
            loading:true,
        });

        //AL ENTRAR A OTRO SEGURO NO SE MUESTRA EL ANTERIOR MIENTRAS LLEGA (AL RECARGAR EL MISMO SE CONSERVA)
        if (Number(get().seguroDetalle?.idSeguro) !== Number(idSeguro)) set({ seguroDetalle: null });

        try {
            const response = await axios.get<tipoDataSeguro>(`${host.secret}/seguros/detalles/${idSeguro}`, { withCredentials: true, signal: peticionDetalle.nueva() });

            set({
                seguroDetalle: response.data,
            });

            useHomeStore.setState({
                loading:false,
            });
        } catch (error: any) {
            //MEM-02: SE CANCELO PORQUE SE PIDIO OTRO DETALLE O SE SALIO DE LA PANTALLA: NO ES UN ERROR
            if (esCancelacion(error)) {
                useHomeStore.setState({ loading:false });
                return;
            }
            useHomeStore.setState({
                loading:false,
                alert:{
                    icon:'ic:baseline-cancel',
                    type:'failure',
                    message:getErrorMessage(error)
                }
            });
        }
    },
    obtenerSeguroCompleto: async (idSeguro) => {
        useHomeStore.setState({
            loading:true,
        });

        try {
            const response = await axios.get<tipoDataSeguro>(`${host.secret}/seguros/detalles/${idSeguro}`, { withCredentials: true });

            useHomeStore.setState({
                loading:false,
            });

            return response.data ?? null;
        } catch (error: any) {
            useHomeStore.setState({
                loading:false,
                alert:{
                    icon:'ic:baseline-cancel',
                    type:'failure',
                    message:getErrorMessage(error)
                }
            });

            return null;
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
                idTransportistaSeg: Number(formSeguro.idTransportistaSeg) > 0 ? Number(formSeguro.idTransportistaSeg) : null,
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

            const responseCarga = await axios.post<tipoDataSeguro>(`${host.secret}/seguros/carga`, addSeguroCarga, { withCredentials: true });

            //SI LA SOLICITUD NECESITA MONITOREO ESPECIALIZADO SE MUESTRA EL AVISO
            if (Boolean(Number(responseCarga.data?.isMonitoreoEspecializadoSeg))) {
                set({ seguroMonitoreoEspecializado: responseCarga.data });
            }

            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro agregado con exito!'}
            });


            //REN-02: SE VUELVE A PEDIR LA PAGINA ACTUAL DEL LISTADO
            await useListadoSeguros.getState().recargar();

            return false;

        } catch (error: any) {
            useHomeStore.setState({
                loading:false,
                alert:{
                    icon:'ic:baseline-cancel',
                    type:'failure',
                    message:getErrorMessage(error)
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


            //REN-02: SE VUELVE A PEDIR LA PAGINA ACTUAL DEL LISTADO
            await useListadoSeguros.getState().recargar();

            return false;

        } catch (error: any) {
            useHomeStore.setState({
                loading:false,
                alert:{
                    icon:'ic:baseline-cancel',
                    type:'failure',
                    message:getErrorMessage(error)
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
                    idTransportistaSeg: Number(formSeguro.idTransportistaSeg) > 0 ? Number(formSeguro.idTransportistaSeg) : null,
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


            const responseUpdate = await axios.patch<tipoDataSeguro>(`${host.secret}/seguros/${idSeguro}`, updateSeguro, { withCredentials: true });

            //SI LA SOLICITUD NECESITA MONITOREO ESPECIALIZADO SE MUESTRA EL AVISO
            if (Boolean(Number(responseUpdate.data?.isMonitoreoEspecializadoSeg))) {
                set({ seguroMonitoreoEspecializado: responseUpdate.data });
            }

            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro actualizado con exito!'}
            });


            //REN-02: SE VUELVE A PEDIR LA PAGINA ACTUAL DEL LISTADO
            await useListadoSeguros.getState().recargar();
            
                return false;

        } catch (error: any) {
            useHomeStore.setState({
                loading:false,
                alert:{
                    icon:'ic:baseline-cancel',
                    type:'failure',
                    message:getErrorMessage(error)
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


            //REN-02: SE VUELVE A PEDIR LA PAGINA ACTUAL DEL LISTADO
            await useListadoSeguros.getState().recargar();

            return false;

        } catch (error: any) {
            useHomeStore.setState({
                loading:false,
                alert:{
                    icon:'ic:baseline-cancel',
                    type:'failure',
                    message:getErrorMessage(error)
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

            descargarArchivo(responseSac, 'archivo.xlsx');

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
                    message: await getBlobErrorMessage(error)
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


            //REN-02: SE VUELVE A PEDIR LA PAGINA ACTUAL DEL LISTADO
            await useListadoSeguros.getState().recargar();

            return false;

        } catch (error: any) {
            useHomeStore.setState({
                loading:false,
                alert:{
                    icon:'ic:baseline-cancel',
                    type:'failure',
                    message:getErrorMessage(error)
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

            await axios.post(`${host.secret}/seguros/send-safelink/${idSeguro}`, null, { withCredentials: true });

            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Solicitud procesada con exito!'}
            });


            //REN-02: SE VUELVE A PEDIR LA PAGINA ACTUAL DEL LISTADO
            await useListadoSeguros.getState().recargar();

        } catch (error: any) {
            useHomeStore.setState({
                loading:false,
                alert:{
                    icon:'ic:baseline-cancel',
                    type:'failure',
                    message:getErrorMessage(error)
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

            descargarArchivo(responseSac, 'facturaPdf.pdf', 'application/pdf');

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
                    message: await getBlobErrorMessage(error)
                }
            });
        }
    },
    enviarCertificadoPdfMailSafelink: async (seguro, emails) => {
        useHomeStore.setState({
            loading:true,
        });

        try {

            //CORREO DEL CLIENTE MAS LOS ADICIONALES (SIN VACIOS: ANTES SE MANDABA "undefined" SI EL CLIENTE NO TENIA CORREO)
            const emailsArray = [...emails, seguro.correoC].filter((correo): correo is string => !!correo?.trim());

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

            return true;
        } catch (error: any) {
            useHomeStore.setState({
                loading:false,
                alert:{
                    icon:'ic:baseline-cancel',
                    type:'failure',
                    message:getErrorMessage(error)
                }
            });

            return false;
        }
    },
    //CORRIGE LOS DATOS QUE NO AFECTAN LA POLIZA NI EL CALCULO (VEHICULO, CHOFER Y SEGUNDO BENEFICIARIO), AUN CON EL SEGURO CERTIFICADO
    updateDatosComplementarios: async (idSeguro, datos) => {
        useHomeStore.setState({
            loading:true,
        });

        try {
            await axios.patch(`${host.secret}/seguros/datos-complementarios/${idSeguro}`, datos, { withCredentials: true });

            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Datos actualizados con exito!'}
            });

            //REN-02: SE VUELVE A PEDIR LA PAGINA ACTUAL DEL LISTADO
            await useListadoSeguros.getState().recargar();

            return true;
        } catch (error: any) {
            useHomeStore.setState({
                loading:false,
                alert:{
                    icon:'ic:baseline-cancel',
                    type:'failure',
                    message:getErrorMessage(error)
                }
            });

            return false;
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
                    message:getErrorMessage(error)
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

                //EL SERVIDOR CALCULA LOS IMPORTES; SE MANDA LO CAPTURADO Y EL TOTAL MOSTRADO PARA COMPARARLO
                addCertificadoSeguro = {
                    cuotaCapturada: formCertificadoSeguro.cuotaCapturada,
                    primaNetaCapturada: formCertificadoSeguro.primaNetaCapturada,
                    idCotizacionSeg: formCertificadoSeguro.cotizacionCS,
                    costoMonitoreoSatelitalSeg: Number(formCertificadoSeguro.costoMonitoreoSatelitalCS ?? 0),
                    totalClienteSeg: formCertificadoSeguro.totalClienteCalculo,
                };

                //CONTENEDOR SAFELINK
            } else if (tipoSolicitud == 2) {

                addCertificadoSeguro = {
                    costoContenedorCapturado: formCertificadoSeguro.costoContenedorCapturado,
                    idMonedaCapturada: formCertificadoSeguro.idMonedaCapturada,
                    idCotizacionSeg: formCertificadoSeguro.cotizacionCS,
                    totalClienteSeg: formCertificadoSeguro.totalClienteCalculo,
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
                    message:getErrorMessage(error)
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
                    message:getErrorMessage(error)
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


            //REN-02: SE VUELVE A PEDIR LA PAGINA ACTUAL DEL LISTADO
            await useListadoSeguros.getState().recargar();

            return false;

        } catch (error: any) {
            useHomeStore.setState({
                loading:false,
                alert:{
                    icon:'ic:baseline-cancel',
                    type:'failure',
                    message:getErrorMessage(error)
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
            const response = await axios.post(`${host.secret}/facturas/solicitar-factura`, null,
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


            //REN-02: SE VUELVE A PEDIR LA PAGINA ACTUAL DEL LISTADO
            await useListadoSeguros.getState().recargar();

        } catch (error: any) {
            useHomeStore.setState({
                loading:false,
                alert:{
                    icon:'ic:baseline-cancel',
                    type:'failure',
                    message:getErrorMessage(error)
                }
            });
        }
    },
    descargarFacturaZip: async (idFactura) => {
        useHomeStore.setState({
            loading:true,
        });

        try {
            //UN SOLO ARCHIVO COMPRIMIDO CON EL XML Y EL PDF DE LA FACTURA
            const responseSac = await axios.get(`${host.secret}/facturas/download-zip/${idFactura}`, { withCredentials: true, responseType: 'blob' });

            descargarArchivo(responseSac, `factura-${idFactura}.zip`, 'application/zip');

            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Factura descargada con exito!'}
            });

        } catch (error: unknown) {
            useHomeStore.setState({
                loading:false,
                alert:{
                    icon:'ic:baseline-cancel',
                    type:'failure',
                    message: await getBlobErrorMessage(error)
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

            const response = await axios.patch(`${host.secret}/seguros/fijar/${idSeguro}`, null, { withCredentials: true });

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


            //REN-02: SE VUELVE A PEDIR LA PAGINA ACTUAL DEL LISTADO
            await useListadoSeguros.getState().recargar();

        } catch (error: any) {
            useHomeStore.setState({
                loading:false,
                alert:{
                    icon:'ic:baseline-cancel',
                    type:'failure',
                    message:getErrorMessage(error)
                }
            });
        }
    },

    
    //MONITOREO SATELITAL
    monitoreoSatelital: async (idSeguro) => {
        useHomeStore.setState({
            loading:true,
        });

        try {

            const response = await axios.patch(`${host.secret}/seguros/monitoreo-satelital/${idSeguro}`, null, { withCredentials: true });

            if (response.data == 0) {
                useHomeStore.setState({
                    loading:false,
                    alert:{icon:'solar:verified-check-bold',type:'success',message:'Se quito monitoreo satelital con exito!'}
                });
            } else {
                useHomeStore.setState({
                    loading:false,
                    alert:{icon:'solar:verified-check-bold',type:'success',message:'Se agrego monitoreo satelital con exito!'}
                });
            }


            //REN-02: SE VUELVE A PEDIR LA PAGINA ACTUAL DEL LISTADO
            await useListadoSeguros.getState().recargar();

        } catch (error: any) {
            useHomeStore.setState({
                loading:false,
                alert:{
                    icon:'ic:baseline-cancel',
                    type:'failure',
                    message:getErrorMessage(error)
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
                    message:getErrorMessage(error)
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
                    message:getErrorMessage(error)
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
                    message:getErrorMessage(error)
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
                    message:getErrorMessage(error)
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
                    message:getErrorMessage(error)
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
                    message:getErrorMessage(error)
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
                    message:getErrorMessage(error)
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
                    message:getErrorMessage(error)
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
                    message:getErrorMessage(error)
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
                    message:getErrorMessage(error)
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
                    message:getErrorMessage(error)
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
                    message:getErrorMessage(error)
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
                    message:getErrorMessage(error)
                }
            });
        }
    },
    arraySumasAseguradasContenedor: [],
}))
