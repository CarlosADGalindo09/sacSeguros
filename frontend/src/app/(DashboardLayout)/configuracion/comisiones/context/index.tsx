import  { create } from 'zustand';
import {tipoDataComision,tipoDataRangoComision} from '../type/type-comision'
import axios from 'axios';
import { host } from '@/app/(DashboardLayout)/host.constants';
import { tipoDataMoneda } from '../../monedas/type/type-moneda';

interface Alert {
    icon:string;
    type: 'success' | 'failure' | 'info';
    message:string;
}

// DEFINIMOS EL TIPO DE CONTEXTO
export type ComisionStore = {
    comisiones: tipoDataComision[];
    loading: boolean;
    error:string | null;
    alert:Alert | null;
    getComisionEditar:(formSeguro: Omit<tipoDataComision,'acciones'> | null) => Promise<void>;
    comisionEditar: tipoDataComision | null;
    getComision:() => Promise<void>;
    addComision: (formComision: Omit<tipoDataComision,'acciones'>) => Promise<void>;
    updateComision:(id:number,formComision: Omit<tipoDataComision,'acciones'>) => Promise<void>;
    deleteComision:(id:number) => Promise<void>;
    clearAlert: ()=>void
    //EXTRAS
    getRangoComision:(id:number | undefined)=> Promise<void>;
    getRangoComisionAdd:()=> Promise<void>;
    addRangoComision: (formRangoComision: Omit<tipoDataRangoComision,'acciones'>) => Promise<void>;
    addRangoComisionEdit: (formRangoComision: Omit<tipoDataRangoComision,'acciones'>,idComision:number) => Promise<void>;
    updateRangoComision:(id:number,formRangoComision: Omit<tipoDataRangoComision,'acciones'>) => Promise<void>;
    deleteRangoComision:(id:number) => Promise<void>;
    rangoComision:tipoDataRangoComision[];
    addMonedaAdicional: (formMoneda: Omit<tipoDataMoneda,'acciones'>) => Promise<void>;
    getMonedas:()=> Promise<void>;
    monedas:tipoDataMoneda[];
};


//CREAMOS EL STORE CON ZUSTAND
export const useComisionStore=create<ComisionStore>((set)=>({
    comisiones:[],
    loading:false,
    error:null,
    alert:null,
    getComisionEditar:async(formComision)=>{
        set({
            comisionEditar:formComision
        });
    },
    comisionEditar:null,
    getComision:async()=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataComision[]>(`${host.secret}/api/comisiones`,{withCredentials:true});
            set({
                comisiones:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    addComision: async(formComision)=>{
        set({loading:true,error:null});
        try {
            const addComision={
                nomComisionC:formComision.nomComisionC?.trim(),
                idMonedaC:formComision.idMonedaC,
                comisionContenedorSecoUnoC:formComision.comisionContenedorSecoUnoC,
                porcentajeContenedorSecoUnoC:formComision.porcentajeContenedorSecoUnoC,
                comisionContenedorSecoDosC:formComision.comisionContenedorSecoDosC,
                porcentajeContenedorSecoDosC:formComision.porcentajeContenedorSecoDosC,
                comisionContenedorRefrigerado:formComision.comisionContenedorRefrigerado,
                porcentajeContenedorRefrigerado:formComision.porcentajeContenedorRefrigerado,
            };
            const response = await axios.post<tipoDataComision>(`${host.secret}/api/comisiones`,addComision,{withCredentials:true});
            set((state)=>({
                comisiones:[...state.comisiones,response.data],
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro agregado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al agregar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    updateComision: async(id,formComision)=>{
        set({loading:true,error:null});
        try {
            const updateComision={
                nomComisionC:formComision.nomComisionC?.trim(),
                idMonedaC:formComision.idMonedaC,
                comisionContenedorSecoUnoC:formComision.comisionContenedorSecoUnoC,
                porcentajeContenedorSecoUnoC:formComision.porcentajeContenedorSecoUnoC,
                comisionContenedorSecoDosC:formComision.comisionContenedorSecoDosC,
                porcentajeContenedorSecoDosC:formComision.porcentajeContenedorSecoDosC,
                comisionContenedorRefrigerado:formComision.comisionContenedorRefrigerado,
                porcentajeContenedorRefrigerado:formComision.porcentajeContenedorRefrigerado,
            };
            const response = await axios.patch<tipoDataComision>(`${host.secret}/api/comisiones/${id}`,updateComision,{withCredentials:true});
            set((state)=>({
                comisiones:state.comisiones.map((comision)=>(comision.idComision===id ? response.data:comision)),
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro actualizado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al actualizar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    deleteComision: async(id)=>{
        set({loading:true,error:null});
        try {
            await axios.delete(`${host.secret}/api/comisiones/${id}`,{withCredentials:true});
            set((state)=>({
                comisiones:state.comisiones.filter((comision)=>(comision.idComision!==id)),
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
    getRangoComision:async(id)=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataRangoComision[]>(`${host.secret}/api/rango-comision/${id}`,{withCredentials:true});
            set({
                rangoComision:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    getRangoComisionAdd:async()=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataRangoComision[]>(`${host.secret}/api/rango-comision`,{withCredentials:true});
            set({
                rangoComision:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    addRangoComision: async(formRangoComision)=>{
        set({loading:true,error:null});
        try {
            const addRangoComision={
                idComisionRC:0,
                idTipoSeguroRC:formRangoComision.idTipoSeguroRC,
                vendidoUnoRC:formRangoComision.vendidoUnoRC,
                vendidoDosRC:formRangoComision.vendidoDosRC,
                comisionRangoRC:formRangoComision.comisionRangoRC,
                porcentajeRangoRC:formRangoComision.porcentajeRangoRC,
                idUsuarioRC:0,
            };
            const response = await axios.post<tipoDataRangoComision>(`${host.secret}/api/rango-comision`,addRangoComision,{withCredentials:true});
            set((state)=>({
                rangoComision:[...state.rangoComision,response.data],
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro agregado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al agregar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    addRangoComisionEdit: async(formRangoComision,idComision:number)=>{
        set({loading:true,error:null});
        try {
            const addRangoComision={
                idComisionRC:idComision,
                idTipoSeguroRC:formRangoComision.idTipoSeguroRC,
                vendidoUnoRC:formRangoComision.vendidoUnoRC,
                vendidoDosRC:formRangoComision.vendidoDosRC,
                comisionRangoRC:formRangoComision.comisionRangoRC,
                porcentajeRangoRC:formRangoComision.porcentajeRangoRC,
                idUsuarioRC:0,
            };
            const response = await axios.post<tipoDataRangoComision>(`${host.secret}/api/rango-comision/update`,addRangoComision,{withCredentials:true});
            set((state)=>({
                rangoComision:[...state.rangoComision,response.data],
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro agregado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al agregar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    updateRangoComision: async(id,formRangoComision)=>{
        set({loading:true,error:null});
        try {
            const updateRangoComision={
                idTipoSeguroRC:formRangoComision.idTipoSeguroRC,
                vendidoUnoRC:formRangoComision.vendidoUnoRC,
                vendidoDosRC:formRangoComision.vendidoDosRC,
                comisionRangoRC:formRangoComision.comisionRangoRC,
                porcentajeRangoRC:formRangoComision.porcentajeRangoRC,
            };
            const response = await axios.patch<tipoDataRangoComision>(`${host.secret}/api/rango-comision/${id}`,updateRangoComision,{withCredentials:true});
            set((state)=>({
                rangoComision:state.rangoComision.map((rangoComision)=>(rangoComision.idRangoComision===id ? response.data:rangoComision)),
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro actualizado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al actualizar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    deleteRangoComision: async(id)=>{
        set({loading:true,error:null});
        try {
            await axios.delete(`${host.secret}/api/rango-comision/${id}`,{withCredentials:true});
            set((state)=>({
                rangoComision:state.rangoComision.filter((comision)=>(comision.idRangoComision!==id)),
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro eliminado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al eliminar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    rangoComision:[],
    addMonedaAdicional: async(formMoneda)=>{
        set({loading:true,error:null});
        try {
            const addMoneda={
                nomMoneda:formMoneda.nomMoneda?.trim(),
                codigoM:formMoneda.codigoM?.trim()
            };
            const response = await axios.post<tipoDataMoneda>(`${host.secret}/api/monedas`,addMoneda,{withCredentials:true});
            set((state)=>({
                /* monedas:[...state.monedas,response.data], */
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro agregado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al agregar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    getMonedas:async()=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataMoneda[]>(`${host.secret}/api/monedas`,{withCredentials:true});
            set({
                monedas:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    monedas:[],
}))