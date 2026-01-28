import  { create } from 'zustand';
import {tipoDataFormaViaja} from '../type/type-forma-viaje'
import axios from 'axios';
import { host } from '@/app/(DashboardLayout)/host.constants';

interface Alert {
    icon:string;
    type: 'success' | 'failure' | 'info';
    message:string;
}

// DEFINIMOS EL TIPO DE CONTEXTO
export type FormaViajaStore = {
    formasViaja: tipoDataFormaViaja[];
    loading: boolean;
    error:string | null;
    alert:Alert | null;
    getFormaViaja:() => Promise<void>;
    addFormaViaja: (nomFormaViaja: string) => Promise<void>;
    updateFormaViaja:(id:number,nomFormaViaja: string) => Promise<void>;
    deleteFormaViaja:(id:number) => Promise<void>;
    clearAlert: ()=>void
};


//CREAMOS EL STORE CON ZUSTAND
export const useFormaViajaStore=create<FormaViajaStore>((set)=>({
    formasViaja:[],
    loading:false,
    error:null,
    alert:null,
    getFormaViaja:async()=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataFormaViaja[]>(`${host.secret}/api/forma-viaja`,{withCredentials:true});
            set({
                formasViaja:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    addFormaViaja: async(nomFormaViaja)=>{
        set({loading:true,error:null});
        try {
            const addFormaViaja={nomFormaViaja:nomFormaViaja?.trim()};
            const response = await axios.post<tipoDataFormaViaja>(`${host.secret}/api/forma-viaja`,addFormaViaja,{withCredentials:true});
            set((state)=>({
                formasViaja:[...state.formasViaja,response.data],
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro agregado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al agregar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    updateFormaViaja: async(id,nomFormaViaja)=>{
        set({loading:true,error:null});
        try {
            const updateFormaViaja={nomFormaViaja:nomFormaViaja?.trim()};
            const response = await axios.patch<tipoDataFormaViaja>(`${host.secret}/api/forma-viaja/${id}`,updateFormaViaja,{withCredentials:true});
            set((state)=>({
                formasViaja:state.formasViaja.map((formaViaja)=>(formaViaja.idFormaViaja===id ? response.data:formaViaja)),
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro actualizado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al actualizar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    deleteFormaViaja: async(id)=>{
        set({loading:true,error:null});
        try {
            await axios.delete(`${host.secret}/api/forma-viaja/${id}`,{withCredentials:true});
            set((state)=>({
                formasViaja:state.formasViaja.filter((formaViaja)=>(formaViaja.idFormaViaja!==id)),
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