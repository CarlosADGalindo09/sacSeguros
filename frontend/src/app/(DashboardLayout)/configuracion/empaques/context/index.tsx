import  { create } from 'zustand';
import {tipoDataEmpaque} from '../type/type-empaque'
import axios from 'axios';
import { host } from '@/app/(DashboardLayout)/host.constants';

interface Alert {
    icon:string;
    type: 'success' | 'failure' | 'info';
    message:string;
}

// DEFINIMOS EL TIPO DE CONTEXTO
export type EmpaqueStore = {
    empaques: tipoDataEmpaque[];
    loading: boolean;
    error:string | null;
    alert:Alert | null;
    getEmpaque:() => Promise<void>;
    addEmpaque: (nomEmpaque: string) => Promise<void>;
    updateEmpaque:(id:number,nomEmpaque: string) => Promise<void>;
    deleteEmpaque:(id:number) => Promise<void>;
    clearAlert: ()=>void
};


//CREAMOS EL STORE CON ZUSTAND
export const useEmpaqueStore=create<EmpaqueStore>((set)=>({
    empaques:[],
    loading:false,
    error:null,
    alert:null,
    getEmpaque:async()=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataEmpaque[]>(`${host.secret}/api/empaques`,{withCredentials:true});
            set({
                empaques:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    addEmpaque: async(nomEmpaque)=>{
        set({loading:true,error:null});
        try {
            const addEmpaque={nomEmpaque:nomEmpaque?.trim()};
            const response = await axios.post<tipoDataEmpaque>(`${host.secret}/api/empaques`,addEmpaque,{withCredentials:true});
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
    updateEmpaque: async(id,nomEmpaque)=>{
        set({loading:true,error:null});
        try {
            const updateEmpaque={nomEmpaque:nomEmpaque?.trim()};
            const response = await axios.patch<tipoDataEmpaque>(`${host.secret}/api/empaques/${id}`,updateEmpaque,{withCredentials:true});
            set((state)=>({
                empaques:state.empaques.map((empaque)=>(empaque.idEmpaque===id ? response.data:empaque)),
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro actualizado con exito!'}
            }));
        } catch (error:any) {
            //console.log(error)
            set({error:'Error al actualizar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    deleteEmpaque: async(id)=>{
        set({loading:true,error:null});
        try {
            await axios.delete(`${host.secret}/api/empaques/${id}`,{withCredentials:true});
            set((state)=>({
                empaques:state.empaques.filter((empaque)=>(empaque.idEmpaque!==id)),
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