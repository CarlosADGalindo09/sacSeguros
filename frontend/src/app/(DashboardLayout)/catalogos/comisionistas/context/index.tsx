import  { create } from 'zustand';
import {tipoDataComisionista} from '../type/type-comisionista'
import axios from 'axios';
import { host } from '@/app/(DashboardLayout)/host.constants';

interface Alert {
    icon:string;
    type: 'success' | 'failure' | 'info';
    message:string;
}

// DEFINIMOS EL TIPO DE CONTEXTO
export type ComisionistaStore = {
    comisionistas: tipoDataComisionista[];
    loading: boolean;
    error:string | null;
    alert:Alert | null;
    getComisionista:() => Promise<void>;
    addComisionista: (nomComisionista: string) => Promise<void>;
    updateComisionista:(id:number,nomComisionista: string) => Promise<void>;
    deleteComisionista:(id:number) => Promise<void>;
    clearAlert: ()=>void
};


//CREAMOS EL STORE CON ZUSTAND
export const useComisionistaStore=create<ComisionistaStore>((set)=>({
    comisionistas:[],
    loading:false,
    error:null,
    alert:null,
    getComisionista:async()=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataComisionista[]>(`${host.secret}/api/comisionistas`,{withCredentials:true});
            set({
                comisionistas:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    addComisionista: async(nomComisionista)=>{
        set({loading:true,error:null});
        try {
            const addComisionista={nomComisionista:nomComisionista?.trim()};
            const response = await axios.post<tipoDataComisionista>(`${host.secret}/api/comisionistas`,addComisionista,{withCredentials:true});
            set((state)=>({
                comisionistas:[...state.comisionistas,response.data],
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro agregado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al agregar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    updateComisionista: async(id,nomComisionista)=>{
        set({loading:true,error:null});
        try {
            const updateComisionista={nomComisionista:nomComisionista?.trim()};
            const response = await axios.patch<tipoDataComisionista>(`${host.secret}/api/comisionistas/${id}`,updateComisionista,{withCredentials:true});
            set((state)=>({
                comisionistas:state.comisionistas.map((comisionista)=>(comisionista.idComisionista===id ? response.data:comisionista)),
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro actualizado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al actualizar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    deleteComisionista: async(id)=>{
        set({loading:true,error:null});
        try {
            await axios.delete(`${host.secret}/api/comisionistas/${id}`,{withCredentials:true});
            set((state)=>({
                comisionistas:state.comisionistas.filter((comisionista)=>(comisionista.idComisionista!==id)),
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
