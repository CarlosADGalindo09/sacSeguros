import  { create } from 'zustand';
import { tipoDataComisionistaCliente, tipoDataCliente, tipoDataDistribuidorCliente } from '../type/type-cliente';
import axios from 'axios';
import { host } from '@/app/(DashboardLayout)/host.constants';
import { tipoDataClienteBase } from '../../cliente-base/type/type-cliente-base';
import { tipoDataRegimenFiscal } from '@/app/(DashboardLayout)/types/regimen-fiscal/type-regimen-fiscal';
import { tipoDataFormaPago } from '@/app/(DashboardLayout)/types/forma-pago/type-forma-pago';
import { tipoDataPais } from '@/app/(DashboardLayout)/types/pais/type-pais';
import { tipoDataEstado } from '@/app/(DashboardLayout)/types/estado/type-estado';
import { tipoDataMunicipio } from '@/app/(DashboardLayout)/types/municipio/type-municipio';
import { tipoDataCodigoPostal } from '@/app/(DashboardLayout)/types/codigo-postal/type-codigo-postal';
import { tipoDataDomicilioCliente } from '@/app/(DashboardLayout)/types/domicilio-cliente/type-domicilio-cliente';
import { tipoDataDistribuidor } from '../../distribuidores/type/type-distribuidor';
import { tipoDataComisionista } from '../../comisionistas/type/type-comisionista';
import { tipoDataComision } from '@/app/(DashboardLayout)/configuracion/comisiones/type/type-comision';
import { tipoDataCantidadContenedor } from '@/app/(DashboardLayout)/types/cantidad-contenedor/type-cantidad-contenedor';

interface Alert {
    icon:string;
    type: 'success' | 'failure' | 'info';
    message:string;
}

// DEFINIMOS EL TIPO DE CONTEXTO
export type ClienteStore = {
    clientes: tipoDataCliente[];
    loading: boolean;
    error:string | null;
    alert:Alert | null;
    getClienteDetalles:(id:number) => Promise<void>;
    clienteDetalles:tipoDataCliente;
    getCliente:() => Promise<void>;
    getMisCliente:(id:number) => Promise<void>;
    addCliente: (formCliente: Omit<tipoDataCliente,'acciones'>) => Promise<void>;
    updateCliente:(id:number,formCliente: Omit<tipoDataCliente,'acciones'>) => Promise<void>;
    deleteCliente:(id:number) => Promise<void>;
    clearAlert: ()=>void
    //EXTRAS    
    bloquearCliente:(idCliente:number) => Promise<void>;
    addComisionistaAdicional: (nomComisionista: string) => Promise<void>;
    getComisionistas:() => Promise<void>;
    comisionistas:tipoDataComisionista[];
    getComisionistaC:(id:number)=> Promise<void>;
    addComisionistaC: (formComisionista: Omit<tipoDataComisionistaCliente,'acciones'>) => Promise<void>;
    deleteComisionistaC:(id:number) => Promise<void>;
    comisionistasClientes:tipoDataComisionistaCliente[];
    addDistribuidorAdicional: (formDistribuidor: Omit<tipoDataDistribuidor,'acciones'>) => Promise<void>;
    getDistribuidores:() => Promise<void>;
    distribuidores:tipoDataDistribuidor[];
    getDistribuidorC:(id:number)=> Promise<void>;
    addDistribuidorC: (formDistribuidor: Omit<tipoDataDistribuidorCliente,'acciones'>) => Promise<void>;
    deleteDistribuidorC:(id:number) => Promise<void>;
    distribuidoresClientes:tipoDataDistribuidorCliente[];
    getDomicilioClienteC:(id:number)=> Promise<void>;
    addDomicilioClienteC: (formDomicilioCliente: Omit<tipoDataDomicilioCliente,'acciones'>) => Promise<void>;
    updateDomicilioClienteC:(id:number,formDomicilioCliente: Omit<tipoDataDomicilioCliente,'acciones'>) => Promise<void>;
    deleteDomicilioClienteC:(id:number) => Promise<void>;
    domiciliosClientes:tipoDataDomicilioCliente[];
    getClientesBase:()=> Promise<void>;
    addClienteBaseC: (formClienteBase: Omit<tipoDataClienteBase,'acciones'>) => Promise<void>;
    clientesBase:tipoDataClienteBase[];
    getRegimenesFiscal:()=> Promise<void>;
    regimenesFiscal:tipoDataRegimenFiscal[];
    getFormasPago:()=> Promise<void>;
    formasPago:tipoDataFormaPago[];
    getPaises:()=> Promise<void>;
    paises:tipoDataPais[];
    getEstados:(idPais:number)=> Promise<void>;
    estados:tipoDataEstado[];
    getCodigosPostal:()=> Promise<void>;
    codigosPostal:tipoDataCodigoPostal[];
    getEsquemasComisiones:()=> Promise<void>;
    esquemasComisiones:tipoDataComision[];
    getCantidadContenedor:()=> Promise<void>;
    cantidadContenedor:tipoDataCantidadContenedor[];
};


//CREAMOS EL STORE CON ZUSTAND
export const useClienteStore=create<ClienteStore>((set)=>({
    clientes:[],
    loading:false,
    error:null,
    alert:null,
    getClienteDetalles:async(id:number)=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataCliente>(`${host.secret}/clientes/detalles/${id}`,{withCredentials:true});
            set({
                clienteDetalles:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    clienteDetalles:[],
    getCliente:async()=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataCliente[]>(`${host.secret}/clientes`,{withCredentials:true});
            set({
                clientes:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    getMisCliente:async(id:number)=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataCliente[]>(`${host.secret}/clientes/${id}`,{withCredentials:true});
            set({
                clientes:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    addCliente: async(formCliente)=>{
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
                costoContenedorSecoSafeC:formCliente.costoContenedorSecoSafeC || 0,
                costoContenedorRefrigeradoSafeC:formCliente.costoContenedorRefrigeradoSafeC || 0,
                costoContenedorIsotanqueSafeC:formCliente.costoContenedorIsotanqueSafeC || 0,
                costoMinimoSafeLinkC:formCliente.costoMinimoSafeLinkC || 0,
                defaultC:true,
                idUsuarioC:0
            };
            const response = await axios.post<tipoDataCliente>(`${host.secret}/clientes`,addCliente,{withCredentials:true});
            set((state)=>({
                //clientes:[...state.clientes,response.data],
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro agregado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al agregar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    updateCliente: async(id,formCliente)=>{
        set({loading:true,error:null});
        try {
            const updateCliente={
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
                costoContenedorSecoSafeC:formCliente.costoContenedorSecoSafeC || 0,
                costoContenedorRefrigeradoSafeC:formCliente.costoContenedorRefrigeradoSafeC || 0,
                costoContenedorIsotanqueSafeC:formCliente.costoContenedorIsotanqueSafeC || 0,
                costoMinimoSafeLinkC:formCliente.costoMinimoSafeLinkC || 0,
            };
            const response = await axios.patch<tipoDataCliente>(`${host.secret}/clientes/${id}`,updateCliente,{withCredentials:true});
            set((state)=>({
                //clientes:state.clientes.map((cliente)=>(cliente.idCliente===id ? response.data:cliente)),
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro actualizado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al actualizar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    deleteCliente: async(id)=>{
        set({loading:true,error:null});
        try {
            await axios.delete(`${host.secret}/clientes/${id}`,{withCredentials:true});
            set((state)=>({
                //clientes:state.clientes.filter((cliente)=>(cliente.idCliente!==id)),
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro eliminado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al eliminar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    clearAlert:()=>set({alert:null}),
    //EXTRAS
    
    bloquearCliente: async(idCliente)=>{
        set({loading:true,error:null});
        try {
            
            const response = await axios.get(`${host.secret}/clientes/bloqueo/${idCliente}`,{withCredentials:true});

            if(response.data==1){
                set((state)=>({
                    /* certificadoSeguro:state.certificadoSeguro.map((contenedorSeguroMer)=>(contenedorSeguroMer.idContenedorSeguroMer===id ? response.data:contenedorSeguroMer)), */
                    loading:false,
                    alert:{icon:'solar:verified-check-bold',type:'success',message:'Cliente desbloqueado!'}
                }));
            }else{
                set((state)=>({
                    /* certificadoSeguro:state.certificadoSeguro.map((contenedorSeguroMer)=>(contenedorSeguroMer.idContenedorSeguroMer===id ? response.data:contenedorSeguroMer)), */
                    loading:false,
                    alert:{icon:'solar:verified-check-bold',type:'success',message:'Cliente bloqueado!'}
                }));
            }
            
        } catch (error:any) {
            set({error:'Error al actualizar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    addComisionistaAdicional: async(nomComisionista)=>{
        set({loading:true,error:null});
        try {
            const addComisionista={nomComisionista:nomComisionista?.trim()};
            const response = await axios.post<tipoDataComisionista>(`${host.secret}/comisionistas`,addComisionista,{withCredentials:true});
            set((state)=>({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro agregado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al agregar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    getComisionistas:async()=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataComisionista[]>(`${host.secret}/comisionistas`,{withCredentials:true});
            set({
                comisionistas:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    comisionistas:[],
    getComisionistaC:async(id)=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataComisionistaCliente[]>(`${host.secret}/comisionista-cliente/${id}`,{withCredentials:true});
            set({
                comisionistasClientes:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    addComisionistaC: async(formComisionista)=>{
        set({loading:true,error:null});
        try {
            const addComisionista={
                idClienteCC:formComisionista.idClienteCC,
                idComisionistaCC:formComisionista.idComisionistaCC,
                idEsquemaComisionCC:formComisionista.idEsquemaComisionCC
            };
            const response = await axios.post<tipoDataComisionistaCliente>(`${host.secret}/comisionista-cliente`,addComisionista,{withCredentials:true});
            set((state)=>({
                //comisionistasClientes:[...state.comisionistasClientes,response.data],
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro agregado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al agregar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    deleteComisionistaC: async(id)=>{
        set({loading:true,error:null});
        try {
            await axios.delete(`${host.secret}/comisionista-cliente/${id}`,{withCredentials:true});
            set((state)=>({
                //comisionistasClientes:state.comisionistasClientes.filter((Comisionista)=>(Comisionista.idComisionistaCliente!==id)),
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro eliminado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al eliminar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    comisionistasClientes:[],
    addDistribuidorAdicional: async(formDistribuidor)=>{
        set({loading:true,error:null});
        try {
            const addDistribuidor={
                nomDistribuidor:formDistribuidor.nomDistribuidor?.trim(),
                cuotaBasicaNormalD:formDistribuidor.cuotaBasicaNormalD,
                cuotaTodoRiesgoNormalD:formDistribuidor.cuotaTodoRiesgoNormalD,
                costoMinimoBasicaD:formDistribuidor.costoMinimoBasicaD,
                costoMinimoTodoRiesgoD:formDistribuidor.costoMinimoTodoRiesgoD,
            };
            const response = await axios.post<tipoDataDistribuidor>(`${host.secret}/distribuidores`,addDistribuidor,{withCredentials:true});
            set((state)=>({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro agregado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al agregar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    getDistribuidores:async()=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataDistribuidor[]>(`${host.secret}/distribuidores`,{withCredentials:true});
            set({
                distribuidores:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    distribuidores:[],
    getDistribuidorC:async(id)=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataDistribuidorCliente[]>(`${host.secret}/distribuidor-cliente/${id}`,{withCredentials:true});
            set({
                distribuidoresClientes:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    addDistribuidorC: async(formDistribuidor)=>{
        set({loading:true,error:null});
        try {
            const addDistribuidor={
                idClienteDC:formDistribuidor.idClienteDC,
                idDistribuidorDC:formDistribuidor.idDistribuidorDC,
            };
            const response = await axios.post<tipoDataDistribuidorCliente>(`${host.secret}/distribuidor-cliente`,addDistribuidor,{withCredentials:true});
            set((state)=>({
                //distribuidoresClientes:[...state.distribuidoresClientes,response.data],
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro agregado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al agregar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    deleteDistribuidorC: async(id)=>{
        set({loading:true,error:null});
        try {
            await axios.delete(`${host.secret}/distribuidor-cliente/${id}`,{withCredentials:true});
            set((state)=>({
                //distribuidoresClientes:state.distribuidoresClientes.filter((distribuidor)=>(distribuidor.idDistribuidorCliente!==id)),
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro eliminado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al eliminar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    distribuidoresClientes:[],
    getDomicilioClienteC:async(idCliente)=>{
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
    addDomicilioClienteC: async(formDomicilioCliente)=>{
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
                //domiciliosClientes:[...state.domiciliosClientes,response.data],
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro agregado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al agregar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    updateDomicilioClienteC: async(id,formDomicilioCliente)=>{
        set({loading:true,error:null});
        try {
            const updateCliente={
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
            const response = await axios.patch<tipoDataDomicilioCliente>(`${host.secret}/domicilio-cliente/${id}`,updateCliente,{withCredentials:true});
            set((state)=>({
                //domiciliosClientes:state.domiciliosClientes.map((domicilioCliente)=>(domicilioCliente.idDomicilioCliente===id ? response.data:domicilioCliente)),
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro actualizado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al actualizar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    deleteDomicilioClienteC: async(id)=>{
        set({loading:true,error:null});
        try {
            await axios.delete(`${host.secret}/domicilio-cliente/${id}`,{withCredentials:true});
            set((state)=>({
                //domiciliosClientes:state.domiciliosClientes.filter((domicilioCliente)=>(domicilioCliente.idDomicilioCliente!==id)),
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro eliminado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al eliminar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    domiciliosClientes:[],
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
    addClienteBaseC: async(formClienteBase)=>{
        set({loading:true,error:null});
        try {
            const addClienteBase={
                nomClienteBase:formClienteBase.nomClienteBase?.trim(),
            };
            const response = await axios.post<tipoDataClienteBase>(`${host.secret}/cliente-base`,addClienteBase,{withCredentials:true});
            set((state)=>({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro agregado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al agregar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    clientesBase:[],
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
    getEstados:async(idPais)=>{
        set({loading:true,error:null});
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
    getEsquemasComisiones:async()=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataComision[]>(`${host.secret}/comisiones`,{withCredentials:true});
            set({
                esquemasComisiones:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    esquemasComisiones:[],
    getCantidadContenedor:async()=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataCantidadContenedor[]>(`${host.secret}/cantidad-contenedor/proveedor-uno`,{withCredentials:true});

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
}))