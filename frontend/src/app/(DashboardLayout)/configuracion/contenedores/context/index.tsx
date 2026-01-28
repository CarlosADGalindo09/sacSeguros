import  { create } from 'zustand';
import {tipoDataContenedor} from '../type/type-contenedor'
import axios from 'axios';
import { host } from '@/app/(DashboardLayout)/host.constants';

interface Alert {
    icon:string;
    type: 'success' | 'failure' | 'info';
    message:string;
}

// DEFINIMOS EL TIPO DE CONTEXTO
export type ContenedorStore = {
    contenedores: tipoDataContenedor[];
    loading: boolean;
    error:string | null;
    alert:Alert | null;
    getContenedor:() => Promise<void>;
    addContenedor: (formContenedor: Omit<tipoDataContenedor,'acciones'>) => Promise<void>;
    updateContenedor:(id:number,formContenedor: Omit<tipoDataContenedor,'acciones'>) => Promise<void>;
    deleteContenedor:(id:number) => Promise<void>;
    clearAlert: ()=>void
};


//CREAMOS EL STORE CON ZUSTAND
export const useContenedorStore=create<ContenedorStore>((set)=>({
    contenedores:[],
    loading:false,
    error:null,
    alert:null,
    getContenedor:async()=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataContenedor[]>(`${host.secret}/api/contenedores`,{withCredentials:true});
            set({
                contenedores:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    addContenedor: async(formContenedor)=>{
        set({loading:true,error:null});
        try {
            const addContenedor={
                nomContenedor:formContenedor.nomContenedor?.trim(),
                idTipoContenedorC:formContenedor.idTipoContenedorC
            };
            const response = await axios.post<tipoDataContenedor>(`${host.secret}/api/contenedores`,addContenedor,{withCredentials:true});
            set((state)=>({
                contenedores:[...state.contenedores,response.data],
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro agregado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al agregar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    updateContenedor: async(id,formContenedor)=>{
        set({loading:true,error:null});
        try {
            const updateContenedor={
                nomContenedor:formContenedor.nomContenedor?.trim(),
                idTipoContenedorC:formContenedor.idTipoContenedorC
            };
            const response = await axios.patch<tipoDataContenedor>(`${host.secret}/api/contenedores/${id}`,updateContenedor,{withCredentials:true});
            set((state)=>({
                contenedores:state.contenedores.map((contenedor)=>(contenedor.idContenedor===id ? response.data:contenedor)),
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro actualizado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al actualizar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    deleteContenedor: async(id)=>{
        set({loading:true,error:null});
        try {
            await axios.delete(`${host.secret}/api/contenedores/${id}`,{withCredentials:true});
            set((state)=>({
                contenedores:state.contenedores.filter((contenedor)=>(contenedor.idContenedor!==id)),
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