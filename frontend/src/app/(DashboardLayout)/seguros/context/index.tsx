import  { create } from 'zustand';
import {tipoDataSeguro,tipoDataContenedorSeguroMer,tipoDataCajaSeguroMer} from '../type/type-seguro'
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
import { tipoDataMunicipio } from '../../types/municipio/type-municipio';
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
import { formatToDate } from '@/app/api/globalFetcher';
import { tipoDataProveedor } from '../../catalogos/proveedores/type/type-proveedor';
import { tipoDataTipoMercancia } from '../../types/tipo-mercancia/type-tipo-mercancia';

interface Alert {
    icon:string;
    type: 'success' | 'failure' | 'info';
    message:string;
}

// DEFINIMOS EL TIPO DE CONTEXTO
export type SeguroStore = {
    seguros: tipoDataSeguro[];
    seguroEditar: tipoDataSeguro | null;
    getSeguroEditar:(formSeguro: Omit<tipoDataSeguro,'acciones'>) => Promise<void>;
    loading: boolean;
    error:string | null;
    alert:Alert | null;
    getSeguro:() => Promise<void>;
    getMisSeguro:(id:number) => Promise<void>;
    addSeguro: (inputs:any,formSeguro: Omit<tipoDataSeguro,'acciones'>) => Promise<void>;
    updateSeguro:(id:number,formSeguro: Omit<tipoDataSeguro,'acciones'>) => Promise<void>;
    deleteSeguro:(id:number) => Promise<void>;
    deleteRegisterCajasContenedores:(id:number) => Promise<void>;
    clearAlert: ()=>void;
    //TABLAS DE SOLICITUDES
    //MERCANCIA
    getContenedoresSeguroMer:(id:number | undefined)=> Promise<void>;
    getContenedoresSeguroMerAdd:()=> Promise<void>;
    contenedoresSeguroMer:tipoDataContenedorSeguroMer[];
    addContenedoresSeguroMer: (formContenedoresSeguroMer: Omit<tipoDataContenedorSeguroMer,'acciones'>) => Promise<void>;
    updateContenedoresSeguroMer:(id:number,formContenedoresSeguroMer: Omit<tipoDataContenedorSeguroMer,'acciones'>) => Promise<void>;
    deleteContenedoresSeguroMer:(id:number) => Promise<void>;

    getCajasSeguroMer:(id:number)=> Promise<void>;
    getCajasSeguroMerAdd:()=> Promise<void>;
    cajasSeguroMer:tipoDataCajaSeguroMer[];
    addCajaSeguroMer: (formCajaSeguroMer: Omit<tipoDataCajaSeguroMer,'acciones'>) => Promise<void>;
    updateCajaSeguroMer:(id:number,formCajaSeguroMer: Omit<tipoDataCajaSeguroMer,'acciones'>) => Promise<void>;
    deleteCajaSeguroMer:(id:number) => Promise<void>;
    //EXTRAS
    getBeneficiariosClienteBase:(idClienteBase:number)=> Promise<void>;
    getBeneficiarios:(idUsuario:number)=> Promise<void>;
    addBeneficiarioAdicional: (formBeneficiario: Omit<tipoDataBeneficiario,'acciones'>) => Promise<void>;
    beneficiarios:tipoDataBeneficiario[];
    getLineasTransporte:()=> Promise<void>;    
    addLineaTransporteAdicional: (nomLineaTransporte: string) => Promise<void>;
    lineasTransporte:tipoDataLineaTransporte[];
    getVehiculos:()=> Promise<void>;
    addVehiculoAdicional: (nomVehiculo: string) => Promise<void>;
    vehiculos:tipoDataTipoVehiculo[];
    getTransportes:()=> Promise<void>;
    transportes:tipoDataTransporte[];
    getEmbarques:()=> Promise<void>;
    embarques:tipoDataEmbarque[];
    getTraslados:()=> Promise<void>;
    addTrasladoAdicional: (nomTraslado: string) => Promise<void>;
    traslados:tipoDataTraslado[];
    getPaises:()=> Promise<void>;
    paises:tipoDataPais[];
    getEstados:()=> Promise<void>;
    getEstadosContenedor:()=> Promise<void>;
    estados:tipoDataEstado[];
    getMunicipios:()=> Promise<void>;
    municipios:tipoDataMunicipio[];
    getMercancias:()=> Promise<void>;
    mercancias:tipoDataMercancia[];
    tiposMercancias:tipoDataTipoMercancia[];
    getTiposMercancias:()=> Promise<void>;
    addMercanciasAdicional: (formMercancia: Omit<tipoDataMercancia,'acciones'>) => Promise<void>; 
    getEmpaques:()=> Promise<void>;
    addEmpaqueAdicional: (nomEmpaque: string) => Promise<void>;
    empaques:tipoDataEmpaque[];
    getMonedas:()=> Promise<void>;
    addMonedaAdicional: (formMoneda: Omit<tipoDataMoneda,'acciones'>) => Promise<void>;
    monedas:tipoDataMoneda[];
    getClientesClienteBase:(idClienteBase:number)=> Promise<void>;
    getClientes:(idUsuario:number)=> Promise<void>;
    getClienteCertificado:(idCliente:number)=> Promise<void>;
    addClienteAdicional: (formCliente: Omit<tipoDataCliente,'acciones'>) => Promise<void>;
    clienteCertificado:tipoDataCliente;
    clientes:tipoDataCliente[];
    getDomiciliosClientes:(idCliente:number)=> Promise<void>;
    addDomicilioClienteAdicional: (formDomicilioCliente: Omit<tipoDataDomicilioCliente,'acciones'>) => Promise<void>;
    domiciliosClientes:tipoDataDomicilioCliente[];
    getContenedores:()=> Promise<void>;
    contenedores:tipoDataContenedor[];
    getCarreteras:()=> Promise<void>;
    carreteras:tipoDataCarretera[];    
    getClientesBase:()=> Promise<void>;
    addClienteBaseAdicional: (formClienteBase: Omit<tipoDataClienteBase,'acciones'>) => Promise<void>;
    clientesBase:tipoDataClienteBase[];
    getCodigosPostal:()=> Promise<void>;
    codigosPostal:tipoDataCodigoPostal[];
    getRegimenesFiscal:()=> Promise<void>;
    regimenesFiscal:tipoDataRegimenFiscal[];
    getFormasPago:()=> Promise<void>;
    formasPago:tipoDataFormaPago[];
    getProveedores:()=> Promise<void>;
    proveedores:tipoDataProveedor[];
    //CERTIFICADO
    getCertificadoSeguro:(id:number | undefined)=> Promise<void>;
    certificadoSeguro:tipoDataCertificadoSeguro[];
    addCertificadoSeguro: (formCertificadoSeguro: Omit<tipoDataCertificadoSeguro,'acciones'>) => Promise<void>;
    updateCertificadoSeguro:(id:number,formCertificadoSeguro: Omit<tipoDataCertificadoSeguro,'acciones'>) => Promise<void>;
    deleteCertificadoSeguro:(id:number,formCertificadoSeguro: Omit<tipoDataCertificadoSeguro,'acciones'>) => Promise<void>;
    upFacturaSeguro:(id:number,formCertificadoSeguro: Omit<tipoDataCertificadoSeguro,'acciones'>) => Promise<void>;
    verifyNumContenedorMercancia:(numContenedor:string)=> Promise<void>;
    verifyNumContenedorContenedor:(numContenedor:string)=> Promise<void>;
    verifyCertificadoSeguro:(certificadoSeguro:string)=> Promise<void>;
};


//CREAMOS EL STORE CON ZUSTAND
export const useSeguroStore=create<SeguroStore>((set)=>({
    seguros:[],
    seguroEditar:null,
    getSeguroEditar:async(formSeguro)=>{
        set({
            seguroEditar:formSeguro
        });
    },
    loading:false,
    error:null,
    alert:null,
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
    addSeguro: async(inputs,formSeguro)=>{

        set({loading:true,error:null});
        try {

            let addSeguro={};
            for (const input of inputs) {

                //MERCANCIA
                if(formSeguro.idTipoSeguroSeg==1){

                    addSeguro={
                        idClienteBaseSeg:formSeguro.idClienteBaseSeg,
                        idBeneficiarioSeg:formSeguro.idBeneficiarioSeg,
                        nomBeneficiarioDosSeg:formSeguro.nomBeneficiarioDosSeg?.trim(),
                        numGuiaSeg:formSeguro.numGuiaSeg?.trim(),
                        numContenedorSeg:input.numContenedorSeg?.trim(),
                        idContenedorSeg:input.idContenedorSeg,
                        remolqueFullSeg:formSeguro.remolqueFullSeg,
                        cargaSobredimensionadaSeg:formSeguro.cargaSobredimensionadaSeg,
                        aseguraContenedorSeg:formSeguro.aseguraContenedorSeg,
                        fechaCoberturaSeg:formSeguro.fechaCoberturaSeg,
                        horaCoberturaSeg:formSeguro.horaCoberturaSeg,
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
                        idEmbarqueSeg:formSeguro.idEmbarqueSeg,
                        tieneGpsSeg:formSeguro.tieneGpsSeg,
                        idTrasladoSeg:formSeguro.idTrasladoSeg,
                        idPaisOrigenSeg:formSeguro.idPaisOrigenSeg,
                        referenciaSeg:formSeguro.referenciaSeg?.trim(),
                        idPaisOrigenCoberturaSeg:formSeguro.idPaisOrigenCoberturaSeg,
                        idPaisDestinoCoberturaSeg:formSeguro.idPaisDestinoCoberturaSeg,
                        idEstadoOrigenCoberturaSeg:formSeguro.idEstadoOrigenCoberturaSeg,
                        idEstadoDestinoCoberturaSeg:formSeguro.idEstadoDestinoCoberturaSeg,
                        idMunicipioOrigenCoberturaSeg:formSeguro.idMunicipioOrigenCoberturaSeg,
                        idMunicipioDestinoCoberturaSeg:formSeguro.idMunicipioDestinoCoberturaSeg,
                        mercanciaSeg:formSeguro.mercanciaSeg?.trim(),
                        idMercanciaSeg:formSeguro.idMercanciaSeg,
                        idEmpaqueSeg:formSeguro.idEmpaqueSeg,
                        fechaLlegadaSeg:formSeguro.fechaLlegadaSeg,
                        idMonedaSeg:formSeguro.idMonedaSeg,
                        costoEmbarqueSeg:formSeguro.costoEmbarqueSeg,
                        estadoEmbarqueSeg:formSeguro.estadoEmbarqueSeg,
                        seguroContratadoSeg:0,
                        medidaSeguridadSeg:formSeguro.medidaSeguridadSeg,
                        observacionSeg:formSeguro.observacionSeg?.trim(),
                        idClienteSeg:formSeguro.idClienteSeg,
                        idDomicilioClienteSeg:formSeguro.idDomicilioClienteSeg,
                        idCertificadoSeg:0,
                        idAseguradoSeg:0,
                        idTipoSeguroSeg:formSeguro.idTipoSeguroSeg,
                        idUsuarioSeg:0,
                    };

                //CONTENEDOR
                }else{

                    addSeguro={
                        idClienteBaseSeg:formSeguro.idClienteBaseSeg,
                        idBeneficiarioSeg:formSeguro.idBeneficiarioSeg,
                        nomBeneficiarioDosSeg:formSeguro.nomBeneficiarioDosSeg?.trim(),
                        numGuiaSeg:input.numGuiaSeg?.trim(),
                        numContenedorSeg:input.numContenedorSeg?.trim(),
                        idContenedorSeg:input.idContenedorSeg,
                        remolqueFullSeg:formSeguro.remolqueFullSeg,
                        cargaSobredimensionadaSeg:formSeguro.cargaSobredimensionadaSeg,
                        aseguraContenedorSeg:formSeguro.aseguraContenedorSeg,
                        fechaCoberturaSeg:formSeguro.fechaCoberturaSeg,
                        horaCoberturaSeg:formSeguro.horaCoberturaSeg,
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
                        idEmbarqueSeg:formSeguro.idEmbarqueSeg,
                        tieneGpsSeg:formSeguro.tieneGpsSeg,
                        idTrasladoSeg:formSeguro.idTrasladoSeg,
                        idPaisOrigenSeg:formSeguro.idPaisOrigenSeg,
                        referenciaSeg:formSeguro.referenciaSeg?.trim(),
                        idPaisOrigenCoberturaSeg:formSeguro.idPaisOrigenCoberturaSeg,
                        idPaisDestinoCoberturaSeg:formSeguro.idPaisDestinoCoberturaSeg,
                        idEstadoOrigenCoberturaSeg:formSeguro.idEstadoOrigenCoberturaSeg,
                        idEstadoDestinoCoberturaSeg:formSeguro.idEstadoDestinoCoberturaSeg,
                        idMunicipioOrigenCoberturaSeg:formSeguro.idMunicipioOrigenCoberturaSeg,
                        idMunicipioDestinoCoberturaSeg:formSeguro.idMunicipioDestinoCoberturaSeg,
                        mercanciaSeg:formSeguro.mercanciaSeg?.trim(),
                        idMercanciaSeg:formSeguro.idMercanciaSeg,
                        idEmpaqueSeg:formSeguro.idEmpaqueSeg,
                        fechaLlegadaSeg:formSeguro.fechaLlegadaSeg,
                        idMonedaSeg:formSeguro.idMonedaSeg,
                        costoEmbarqueSeg:formSeguro.costoEmbarqueSeg,
                        estadoEmbarqueSeg:formSeguro.estadoEmbarqueSeg,
                        seguroContratadoSeg:0,
                        medidaSeguridadSeg:formSeguro.medidaSeguridadSeg,
                        observacionSeg:formSeguro.observacionSeg?.trim(),
                        idClienteSeg:formSeguro.idClienteSeg,
                        idDomicilioClienteSeg:formSeguro.idDomicilioClienteSeg,
                        idCertificadoSeg:0,
                        idAseguradoSeg:0,
                        idTipoSeguroSeg:formSeguro.idTipoSeguroSeg,
                        idUsuarioSeg:0,
                    };

                }

                const response = await axios.post<tipoDataSeguro>(`${host.secret}/seguros`,addSeguro,{withCredentials:true});

                set((state)=>({
                    seguros:[...state.seguros,response.data],
                }));
            
            }
            
            set((state)=>({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro agregado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al agregar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    updateSeguro: async(id,formSeguro)=>{
        set({loading:true,error:null});
        try {
            const updateSeguro={
                idClienteBaseSeg:formSeguro.idClienteBaseSeg,
                idBeneficiarioSeg:formSeguro.idBeneficiarioSeg,
                nomBeneficiarioDosSeg:formSeguro.nomBeneficiarioDosSeg?.trim(),
                numGuiaSeg:formSeguro.numGuiaSeg?.trim(),
                numContenedorSeg:formSeguro.numContenedorSeg?.trim(),
                remolqueFullSeg:formSeguro.remolqueFullSeg,
                cargaSobredimensionadaSeg:formSeguro.cargaSobredimensionadaSeg,
                aseguraContenedorSeg:formSeguro.aseguraContenedorSeg,
                fechaCoberturaSeg:formSeguro.fechaCoberturaSeg,
                horaCoberturaSeg:formSeguro.horaCoberturaSeg,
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
                idEmbarqueSeg:formSeguro.idEmbarqueSeg,
                tieneGpsSeg:formSeguro.tieneGpsSeg,
                idTrasladoSeg:formSeguro.idTrasladoSeg,
                idPaisOrigenSeg:formSeguro.idPaisOrigenSeg,
                referenciaSeg:formSeguro.referenciaSeg?.trim(),
                idPaisOrigenCoberturaSeg:formSeguro.idPaisOrigenCoberturaSeg,
                idPaisDestinoCoberturaSeg:formSeguro.idPaisDestinoCoberturaSeg,
                idEstadoOrigenCoberturaSeg:formSeguro.idEstadoOrigenCoberturaSeg,
                idEstadoDestinoCoberturaSeg:formSeguro.idEstadoDestinoCoberturaSeg,
                idMunicipioOrigenCoberturaSeg:formSeguro.idMunicipioOrigenCoberturaSeg,
                idMunicipioDestinoCoberturaSeg:formSeguro.idMunicipioDestinoCoberturaSeg,
                mercanciaSeg:formSeguro.mercanciaSeg?.trim(),
                idMercanciaSeg:formSeguro.idMercanciaSeg,
                idEmpaqueSeg:formSeguro.idEmpaqueSeg,
                fechaLlegadaSeg:formSeguro.fechaLlegadaSeg,
                idMonedaSeg:formSeguro.idMonedaSeg,
                costoEmbarqueSeg:formSeguro.costoEmbarqueSeg,
                estadoEmbarqueSeg:formSeguro.estadoEmbarqueSeg,
                observacionSeg:formSeguro.observacionSeg?.trim(),
                idClienteSeg:formSeguro.idClienteSeg,
                idDomicilioClienteSeg:formSeguro.idDomicilioClienteSeg,
            };
            const response = await axios.patch<tipoDataSeguro>(`${host.secret}/seguros/${id}`,updateSeguro,{withCredentials:true});
            set((state)=>({
                seguros:state.seguros.map((seguro)=>(seguro.idSeguro===id ? response.data:seguro)),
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
                seguros:state.seguros.filter((seguro)=>(seguro.idSeguro!==id)),
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro eliminado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al eliminar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    deleteRegisterCajasContenedores: async(id)=>{
        set({loading:true,error:null});
        try {
            await axios.delete(`${host.secret}/seguros/delete-contenedores-cajas/${id}`,{withCredentials:true});
            /* set((state)=>({
                seguros:state.seguros.filter((seguro)=>(seguro.idSeguro!==id)),
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro eliminado con exito!'}
            })); */
        } catch (error:any) {
            set({error:'Error al eliminar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    clearAlert:()=>set({alert:null}),
    //TABLAS DE SOLICITUDES
    getContenedoresSeguroMer:async(id)=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataContenedorSeguroMer[]>(`${host.secret}/contenedor-mercancia/${id}`,{withCredentials:true});
            set({
                contenedoresSeguroMer:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    getContenedoresSeguroMerAdd:async()=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataContenedorSeguroMer[]>(`${host.secret}/contenedor-mercancia`,{withCredentials:true});
            set({
                contenedoresSeguroMer:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    contenedoresSeguroMer:[],
    addContenedoresSeguroMer: async(formContenedoresSeguroMer)=>{
        set({loading:true,error:null});
        try {
            const addContenedoresSeguroMer={
                idSeguroCSM:0,
                numContenedorCSM:formContenedoresSeguroMer.numContenedorCSM?.trim(),
                idContenedorCSM:formContenedoresSeguroMer.idContenedorCSM,
                idUsuarioCSM:0,
            };
            const response = await axios.post<tipoDataContenedorSeguroMer>(`${host.secret}/contenedor-mercancia`,addContenedoresSeguroMer,{withCredentials:true});
            set((state)=>({
                contenedoresSeguroMer:[...state.contenedoresSeguroMer,response.data],
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro agregado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al agregar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    updateContenedoresSeguroMer: async(id,formContenedoresSeguroMer)=>{
        set({loading:true,error:null});
        try {
            const updateContenedoresSeguroMer={
                numContenedorCSM:formContenedoresSeguroMer.numContenedorCSM?.trim(),
                idContenedorCSM:formContenedoresSeguroMer.idContenedorCSM,
            };
            const response = await axios.patch<tipoDataContenedorSeguroMer>(`${host.secret}/contenedor-mercancia/${id}`,updateContenedoresSeguroMer,{withCredentials:true});
            set((state)=>({
                contenedoresSeguroMer:state.contenedoresSeguroMer.map((contenedorSeguroMer)=>(contenedorSeguroMer.idContenedorSeguroMer===id ? response.data:contenedorSeguroMer)),
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro actualizado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al actualizar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    deleteContenedoresSeguroMer: async(id)=>{
        set({loading:true,error:null});
        try {
            await axios.delete(`${host.secret}/contenedor-mercancia/${id}`,{withCredentials:true});
            set((state)=>({
                contenedoresSeguroMer:state.contenedoresSeguroMer.filter((contenedorSeguroMer)=>(contenedorSeguroMer.idContenedorSeguroMer!==id)),
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro eliminado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al eliminar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },    
    getCajasSeguroMer:async(id)=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataCajaSeguroMer[]>(`${host.secret}/caja-mercancia/${id}`,{withCredentials:true});
            set({
                cajasSeguroMer:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    getCajasSeguroMerAdd:async()=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataCajaSeguroMer[]>(`${host.secret}/caja-mercancia`,{withCredentials:true});
            set({
                cajasSeguroMer:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    cajasSeguroMer:[],
    addCajaSeguroMer: async(formCajasSeguroMer)=>{
        set({loading:true,error:null});
        try {
            const addCajasSeguroMer={
                idSeguroCSM:0,
                numCajaCSM:formCajasSeguroMer.numCajaCSM?.trim(),
                tipoCajaCSM:formCajasSeguroMer.tipoCajaCSM,
                idUsuarioCSM:0
            };
            const response = await axios.post<tipoDataCajaSeguroMer>(`${host.secret}/caja-mercancia`,addCajasSeguroMer,{withCredentials:true});
            set((state)=>({
                cajasSeguroMer:[...state.cajasSeguroMer,response.data],
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro agregado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al agregar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    updateCajaSeguroMer: async(id,formCajasSeguroMer)=>{
        set({loading:true,error:null});
        try {
            const updateCajasSeguroMer={
                numCajaCSM:formCajasSeguroMer.numCajaCSM?.trim(),
                tipoCajaCSM:formCajasSeguroMer.tipoCajaCSM,
            };
            const response = await axios.patch<tipoDataCajaSeguroMer>(`${host.secret}/caja-mercancia/${id}`,updateCajasSeguroMer,{withCredentials:true});
            set((state)=>({
                cajasSeguroMer:state.cajasSeguroMer.map((cajaSeguroMer)=>(cajaSeguroMer.idCajaSeguroMer===id ? response.data:cajaSeguroMer)),
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro actualizado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al actualizar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    deleteCajaSeguroMer: async(id)=>{
        set({loading:true,error:null});
        try {
            await axios.delete(`${host.secret}/caja-mercancia/${id}`,{withCredentials:true});
            set((state)=>({
                cajasSeguroMer:state.cajasSeguroMer.filter((contenedorSeguroMer)=>(contenedorSeguroMer.idCajaSeguroMer!==id)),
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro eliminado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al eliminar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },   
    /* getContenedoresSegurosCon:async(id)=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataContenedorSeguroCon[]>(`${host.secret}/contenedor-contenedor/${id}`,{withCredentials:true});
            set({
                contenedoresSegurosCon:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    getContenedoresSegurosConAdd:async()=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataContenedorSeguroCon[]>(`${host.secret}/contenedor-contenedor`,{withCredentials:true});
            set({
                contenedoresSegurosCon:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    contenedoresSegurosCon:[],
    addContenedorSeguroCon: async(formContenedorSeguroCon)=>{
        set({loading:true,error:null});
        try {
            const addContenedorSeguroCon={
                idSeguroCSC:0,
                numGuiaCSC:formContenedorSeguroCon.numGuiaCSC,
                numContenedorCSC:formContenedorSeguroCon.numContenedorCSC,
                idContenedorCSC:formContenedorSeguroCon.idContenedorCSC,
                fechaCoberturaCSC:formContenedorSeguroCon.fechaCoberturaCSC,
                horaCoberturaCSC:formContenedorSeguroCon.horaCoberturaCSC,
                fechaLlegadaCSC:formContenedorSeguroCon.fechaLlegadaCSC,
                idEstadoOrigenCoberturaCSC:formContenedorSeguroCon.idEstadoOrigenCoberturaCSC,
                idEstadoDestinoCoberturaCSC:formContenedorSeguroCon.idEstadoDestinoCoberturaCSC,
                idMunicipioOrigenCoberturaCSC:formContenedorSeguroCon.idMunicipioOrigenCoberturaCSC,
                idMunicipioDestinoCoberturaCSC:formContenedorSeguroCon.idMunicipioDestinoCoberturaCSC,
                medidaSeguridadCSC:formContenedorSeguroCon.medidaSeguridadCSC,
                observacionCSC:formContenedorSeguroCon.observacionCSC,
                idUsuarioCSC:0
            };
            const response = await axios.post<tipoDataContenedorSeguroCon>(`${host.secret}/contenedor-contenedor`,addContenedorSeguroCon,{withCredentials:true});
            set((state)=>({
                contenedoresSegurosCon:[...state.contenedoresSegurosCon,response.data],
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro agregado con exito!'}
            }));
        } catch (error:any) {
            console.log(error)
            set({error:'Error al agregar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    updateContenedorSeguroCon: async(id,formContenedorSeguroCon)=>{
        set({loading:true,error:null});
        try {
            const updateContenedorSeguroCon={
                numGuiaCSC:formContenedorSeguroCon.numGuiaCSC,
                numContenedorCSC:formContenedorSeguroCon.numContenedorCSC,
                idContenedorCSC:formContenedorSeguroCon.idContenedorCSC,
                fechaCoberturaCSC:formContenedorSeguroCon.fechaCoberturaCSC,
                horaCoberturaCSC:formContenedorSeguroCon.horaCoberturaCSC,
                fechaLlegadaCSC:formContenedorSeguroCon.fechaLlegadaCSC,
                idEstadoOrigenCoberturaCSC:formContenedorSeguroCon.idEstadoOrigenCoberturaCSC,
                idEstadoDestinoCoberturaCSC:formContenedorSeguroCon.idEstadoDestinoCoberturaCSC,
                idMunicipioOrigenCoberturaCSC:formContenedorSeguroCon.idMunicipioOrigenCoberturaCSC,
                idMunicipioDestinoCoberturaCSC:formContenedorSeguroCon.idMunicipioDestinoCoberturaCSC,
                medidaSeguridadCSC:formContenedorSeguroCon.medidaSeguridadCSC,
                observacionCSC:formContenedorSeguroCon.observacionCSC,
            };
            const response = await axios.patch<tipoDataContenedorSeguroCon>(`${host.secret}/contenedor-contenedor/${id}`,updateContenedorSeguroCon,{withCredentials:true});
            set((state)=>({
                contenedoresSegurosCon:state.contenedoresSegurosCon.map((contenedorSegurosCon)=>(contenedorSegurosCon.idContenedorSeguroCon===id ? response.data:contenedorSegurosCon)),
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro actualizado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al actualizar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    deleteContenedorSeguroCon: async(id)=>{
        set({loading:true,error:null});
        try {
            await axios.delete(`${host.secret}/contenedor-contenedor/${id}`,{withCredentials:true});
            set((state)=>({
                contenedoresSegurosCon:state.contenedoresSegurosCon.filter((contenedorSeguroMer)=>(contenedorSeguroMer.idContenedorSeguroCon!==id)),
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro eliminado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al eliminar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },    */
    //EXTRAS
    getBeneficiariosClienteBase:async(idClienteBase:number)=>{
        set({loading:true,error:null});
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
    addBeneficiarioAdicional: async(formBeneficiario)=>{
        set({loading:true,error:null});
        try {
            const addBeneficiario={
                idClienteBaseB:formBeneficiario.idClienteBaseB,
                nomBeneficiario:formBeneficiario.nomBeneficiario?.trim(),
                rfcB:formBeneficiario.rfcB?.trim(),
                codigoPostalB:formBeneficiario.codigoPostalB?.trim(),
                paisB:formBeneficiario.paisB?.trim(),
                estadoB:formBeneficiario.estadoB?.trim(),
                municipioB:formBeneficiario.municipioB?.trim(),
                coloniaB:formBeneficiario.coloniaB?.trim(),
                calleB:formBeneficiario.calleB?.trim(),
                numExteriorB:formBeneficiario.numExteriorB?.trim(),
                numInteriorB:formBeneficiario.numInteriorB?.trim(),
                idUsuarioB:0
            };
            const response = await axios.post<tipoDataBeneficiario>(`${host.secret}/beneficiarios`,addBeneficiario,{withCredentials:true});
            set((state)=>({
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
    getEstados:async()=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataEstado[]>(`${host.secret}/estados`,{withCredentials:true});
            set({
                estados:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    getEstadosContenedor:async()=>{
        set({loading:true,error:null});
        const idPais=142;
        try {
            const response = await axios.get<tipoDataEstado[]>(`${host.secret}/estados/${idPais}`,{withCredentials:true});
            set({
                estados:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    estados:[],
    getMunicipios:async()=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataMunicipio[]>(`${host.secret}/municipios-seguros`,{withCredentials:true});
            set({
                municipios:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    municipios:[],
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
    tiposMercancias:[],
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
    getMonedas:async()=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataMoneda[]>(`${host.secret}/monedas`,{withCredentials:true});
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
    getClienteCertificado:async(idCliente:number)=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataCliente>(`${host.secret}/clientes/certificado/${idCliente}`,{withCredentials:true});

            set({
                clienteCertificado:response.data,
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
                paisC:formCliente.paisC?.trim(),
                estadoC:formCliente.estadoC?.trim(),
                municipioC:formCliente.municipioC?.trim(),
                coloniaC:formCliente.coloniaC?.trim(),
                calleC:formCliente.calleC?.trim(),
                numExteriorC:formCliente.numExteriorC?.trim(),
                numInteriorC:formCliente.numInteriorC?.trim(),
                diasVencimientoC:formCliente.diasVencimientoC,
                cuotaBasicaNormalC:formCliente.cuotaBasicaNormalC,
                cuotaBasicaVariosC:formCliente.cuotaBasicaVariosC,
                cuotaBasicaMotoC:formCliente.cuotaBasicaMotoC,
                cuotaBasicaVidrioC:formCliente.cuotaBasicaVidrioC,
                cuotaBasicaMineralesC:formCliente.cuotaBasicaMineralesC,
                cuotaTodoRiesgoNormalC:formCliente.cuotaTodoRiesgoNormalC,
                cuotaTodoRiesgoVariosC:formCliente.cuotaTodoRiesgoVariosC,
                cuotaTodoRiesgoMotoC:formCliente.cuotaTodoRiesgoMotoC,
                cuotaTodoRiesgoVidrioC:formCliente.cuotaTodoRiesgoVidrioC,
                cuotaTodoRiesgoMineralesC:formCliente.cuotaTodoRiesgoMineralesC,
                cuotaContenedorSecoUnoC:formCliente.cuotaContenedorSecoUnoC,
                cuotaContenedorSecoDosC:formCliente.cuotaContenedorSecoDosC,
                cuotaContenedorRefrigeradoC:formCliente.cuotaContenedorRefrigeradoC,
                cuotaContenedorUnoC:formCliente.cuotaContenedorUnoC,
                cuotaContenedorDosC:formCliente.cuotaContenedorDosC,
                calculoCuotaBasica:formCliente.calculoCuotaBasica,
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
    clienteCertificado:[],
    clientes:[],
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
                paisDC:formDomicilioCliente.paisDC?.trim(),
                estadoDC:formDomicilioCliente.estadoDC?.trim(),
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
    getContenedores:async()=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataContenedor[]>(`${host.secret}/contenedores`,{withCredentials:true});
            set({
                contenedores:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    contenedores:[],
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
    getProveedores:async()=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataProveedor[]>(`${host.secret}/proveedores`,{withCredentials:true});
            set({
                proveedores:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    proveedores:[],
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
    addCertificadoSeguro: async(formCertificadoSeguro)=>{
        const today = new Date();
        set({loading:true,error:null});
        try {
            const addCertificadoSeguro={
                idSeguroCS:formCertificadoSeguro.idSeguroCS,
                idProveedorCS:formCertificadoSeguro.idProveedorCS,
                mercanciaCS:formCertificadoSeguro.mercanciaCS?.trim(),
                idMonedaCS:formCertificadoSeguro.idMonedaCS,
                tipoCoberturaCS:formCertificadoSeguro.tipoCoberturaCS,
                cuotaAplicadaCS:formCertificadoSeguro.cuotaAplicadaCS,
                idUsuarioCS:0,
                fechaAltaCS:today,
            };
            const response = await axios.post<tipoDataCertificadoSeguro>(`${host.secret}/certificado-seguro`,addCertificadoSeguro,{withCredentials:true});
            
            set((state)=>({
                certificadoSeguro:[...state.certificadoSeguro,response.data],
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro agregado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al agregar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    updateCertificadoSeguro: async(id,formCertificadoSeguro)=>{
        
        const today = new Date();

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
                fechaSubioCertificadoCS:'1',
                idEstatusCS:2,
            };
            const response = await axios.patch<tipoDataCertificadoSeguro>(`${host.secret}/certificado-seguro/delete/${id}`,updateCertificadoSeguro,{withCredentials:true});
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
    upFacturaSeguro: async(id,formCertificadoSeguro)=>{
        set({loading:true,error:null});
        try {
            const updateCertificadoSeguro={
                certificadoUnoCS:formCertificadoSeguro.certificadoUnoCS?.trim(),
                archivoUnoCS:formCertificadoSeguro.archivoUnoCS,
                certificadoDosCS:formCertificadoSeguro.certificadoDosCS?.trim(),
                archivoDosCS:formCertificadoSeguro.archivoDosCS,
                certificadoTresCS:formCertificadoSeguro.certificadoTresCS?.trim(),
                archivoTresCS:formCertificadoSeguro.archivoTresCS,
            };
            const response = await axios.patch<tipoDataCertificadoSeguro>(`${host.secret}/certificado-seguro/facturas/${id}`,updateCertificadoSeguro,{withCredentials:true});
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
    verifyNumContenedorMercancia:async(numContenedor)=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get(`${host.secret}/contenedor-mercancia/verify-contenedor/${numContenedor}`,{withCredentials:true});
            
            if(response.data!==false){
                set({
                    loading:false,
                    alert:{icon:'ic:baseline-cancel',type:'failure',message:`Ya existe una solicitud con ese número de contenedor, fecha: ${formatToDate(response.data.substring(0, 10))}.`}
                });
            }
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    verifyNumContenedorContenedor:async(numContenedor)=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get(`${host.secret}/seguros/verify-contenedor/${numContenedor}`,{withCredentials:true});

            if(response.data!==false){
                set({
                    loading:false,
                    alert:{icon:'ic:baseline-cancel',type:'failure',message:`Ya existe una solicitud con ese numero de contenedor, fecha: ${formatToDate(response.data.substring(0, 10))}.`}
                });
            }
            
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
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
    }
}))