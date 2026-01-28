import  { create } from 'zustand';
import {tipoDataLineaTransporte} from '../type/type-linea-transporte'
import axios from 'axios';
import { host } from '@/app/(DashboardLayout)/host.constants';

interface Alert {
    icon:string;
    type: 'success' | 'failure' | 'info';
    message:string;
}

// DEFINIMOS EL TIPO DE CONTEXTO
export type LineaTransporteStore = {
    lineasTransporte: tipoDataLineaTransporte[];
    loading: boolean;
    error:string | null;
    alert:Alert | null;
    getLineaTransporte:() => Promise<void>;
    addLineaTransporte: (nomLineaTransporte: string) => Promise<void>;
    updateLineaTransporte:(id:number,nomLineaTransporte: string) => Promise<void>;
    deleteLineaTransporte:(id:number) => Promise<void>;
    clearAlert: ()=>void
};


//CREAMOS EL STORE CON ZUSTAND
export const useLineaTransporteStore=create<LineaTransporteStore>((set)=>({
    lineasTransporte:[],
    loading:false,
    error:null,
    alert:null,
    getLineaTransporte:async()=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataLineaTransporte[]>(`${host.secret}/api/linea-transporte`,{withCredentials:true});
            set({
                lineasTransporte:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    addLineaTransporte: async(nomLineaTransporte)=>{
        set({loading:true,error:null});
        try {
            const addLineaTransporte={nomLineaTransporte:nomLineaTransporte?.trim()};
            const response = await axios.post<tipoDataLineaTransporte>(`${host.secret}/api/linea-transporte`,addLineaTransporte,{withCredentials:true});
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
    updateLineaTransporte: async(id,nomLineaTransporte)=>{
        set({loading:true,error:null});
        try {
            const updateLineaTransporte={nomLineaTransporte:nomLineaTransporte?.trim()};
            const response = await axios.patch<tipoDataLineaTransporte>(`${host.secret}/api/linea-transporte/${id}`,updateLineaTransporte,{withCredentials:true});
            set((state)=>({
                lineasTransporte:state.lineasTransporte.map((lineaTransporte)=>(lineaTransporte.idLineaTransporte===id ? response.data:lineaTransporte)),
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro actualizado con exito!'}
            }));
        } catch (error:any) {
            //console.log(error)
            set({error:'Error al actualizar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    deleteLineaTransporte: async(id)=>{
        set({loading:true,error:null});
        try {
            await axios.delete(`${host.secret}/api/linea-transporte/${id}`,{withCredentials:true});
            set((state)=>({
                lineasTransporte:state.lineasTransporte.filter((lineaTransporte)=>(lineaTransporte.idLineaTransporte!==id)),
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