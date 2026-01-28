import  { create } from 'zustand';
import {tipoDataTraslado} from '../type/type-traslado'
import axios from 'axios';
import { host } from '@/app/(DashboardLayout)/host.constants';

interface Alert {
    icon:string;
    type: 'success' | 'failure' | 'info';
    message:string;
}

// DEFINIMOS EL TIPO DE CONTEXTO
export type TrasladoStore = {
    traslados: tipoDataTraslado[];
    loading: boolean;
    error:string | null;
    alert:Alert | null;
    getTraslado:() => Promise<void>;
    addTraslado: (nomTraslado: string) => Promise<void>;
    updateTraslado:(id:number,nomTraslado: string) => Promise<void>;
    deleteTraslado:(id:number) => Promise<void>;
    clearAlert: ()=>void
};


//CREAMOS EL STORE CON ZUSTAND
export const useTrasladoStore=create<TrasladoStore>((set)=>({
    traslados:[],
    loading:false,
    error:null,
    alert:null,
    getTraslado:async()=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataTraslado[]>(`${host.secret}/api/traslados`,{withCredentials:true});
            set({
                traslados:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    addTraslado: async(nomTraslado)=>{
        set({loading:true,error:null});
        try {
            const addTraslado={nomTraslado:nomTraslado?.trim()};
            const response = await axios.post<tipoDataTraslado>(`${host.secret}/api/traslados`,addTraslado,{withCredentials:true});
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
    updateTraslado: async(id,nomTraslado)=>{
        set({loading:true,error:null});
        try {
            const updateTraslado={nomTraslado:nomTraslado?.trim()};
            const response = await axios.patch<tipoDataTraslado>(`${host.secret}/api/traslados/${id}`,updateTraslado,{withCredentials:true});
            set((state)=>({
                traslados:state.traslados.map((traslado)=>(traslado.idTraslado===id ? response.data:traslado)),
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro actualizado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al actualizar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    deleteTraslado: async(id)=>{
        set({loading:true,error:null});
        try {
            await axios.delete(`${host.secret}/api/traslados/${id}`,{withCredentials:true});
            set((state)=>({
                traslados:state.traslados.filter((traslado)=>(traslado.idTraslado!==id)),
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro eliminado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al eliminar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    clearAlert:()=>set({alert:null})
}))