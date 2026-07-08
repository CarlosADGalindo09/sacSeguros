import  { create } from 'zustand';
import {tipoDataMercancia} from '../type/type-mercancia'
import axios from 'axios';
import { host } from '@/app/(DashboardLayout)/host.constants';
import { tipoDataTipoMercancia } from '@/app/(DashboardLayout)/types/tipo-mercancia/type-tipo-mercancia';

interface Alert {
    icon:string;
    type: 'success' | 'failure' | 'info';
    message:string;
}

// DEFINIMOS EL TIPO DE CONTEXTO
export type MercanciaStore = {
    mercancias: tipoDataMercancia[];
    loading: boolean;
    error:string | null;
    alert:Alert | null;
    getMercancia:() => Promise<void>;
    addMercancia: (formMercancia: Omit<tipoDataMercancia,'acciones'>) => Promise<void>;
    updateMercancia:(id:number,formMercancia: Omit<tipoDataMercancia,'acciones'>) => Promise<void>;
    deleteMercancia:(id:number) => Promise<void>;
    clearAlert: ()=>void;
    getTipoMercancia:()=> Promise<void>;
    tipoMercancia:tipoDataTipoMercancia[];
};


//CREAMOS EL STORE CON ZUSTAND
export const useMercanciaStore=create<MercanciaStore>((set)=>({
    mercancias:[],
    loading:false,
    error:null,
    alert:null,
    getMercancia:async()=>{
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
    addMercancia: async(formMercancia)=>{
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
                //mercancias:[...state.mercancias,response.data],
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro agregado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al agregar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    updateMercancia: async(id,formMercancia)=>{
        set({loading:true,error:null});
        try {
            const updateMercancia={
                nomMercancia:formMercancia.nomMercancia?.trim(),
                idTipoMercanciaM:formMercancia.idTipoMercanciaM,
                valorMaximoM:formMercancia.valorMaximoM,
                excluidoM:formMercancia.excluidoM
            };

            const response = await axios.patch<tipoDataMercancia>(`${host.secret}/mercancias/${id}`,updateMercancia,{withCredentials:true});
            set((state)=>({
                //mercancias:state.mercancias.map((mercancia)=>(mercancia.idMercancia===id ? response.data:mercancia)),
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro actualizado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al actualizar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    deleteMercancia: async(id)=>{
        set({loading:true,error:null});
        try {
            await axios.delete(`${host.secret}/mercancias/${id}`,{withCredentials:true});
            set((state)=>({
                //mercancias:state.mercancias.filter((mercancia)=>(mercancia.idMercancia!==id)),
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro eliminado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al eliminar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    clearAlert:()=>set({alert:null}),
    getTipoMercancia:async()=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataTipoMercancia[]>(`${host.secret}/tipo-mercancia`,{withCredentials:true});
            set({
                tipoMercancia:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    tipoMercancia:[],
}))