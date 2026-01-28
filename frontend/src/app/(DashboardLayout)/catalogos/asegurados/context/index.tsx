import  { create } from 'zustand';
import { tipoDataAsegurado } from '../type/type-asegurado'; 
import axios from 'axios';
import { host } from '@/app/(DashboardLayout)/host.constants';

interface Alert {
    icon:string;
    type: 'success' | 'failure' | 'info';
    message:string;
}

// DEFINIMOS EL TIPO DE CONTEXTO
export type AseguradoStore = {
    asegurados: tipoDataAsegurado[];
    loading: boolean;
    error:string | null;
    alert:Alert | null;
    getAsegurado:() => Promise<void>;
    addAsegurado: (formAsegurado: Omit<tipoDataAsegurado,'acciones'>) => Promise<void>;
    updateAsegurado: (idAsegurado:number,formAsegurado: Omit<tipoDataAsegurado,'acciones'>) => Promise<void>;
    deleteAsegurado:(id:number) => Promise<void>;
    clearAlert: ()=>void;
};


//CREAMOS EL STORE CON ZUSTAND
export const useAseguradoStore=create<AseguradoStore>((set)=>({
    asegurados:[],
    loading:false,
    error:null,
    alert:null,
    getAsegurado:async()=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataAsegurado[]>(`${host.secret}/api/asegurados`,{withCredentials:true});
            set({
                asegurados:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    addAsegurado: async(formAsegurado)=>{
        set({loading:true,error:null});
        try {
            const addAsegurado={
                nomAsegurado:formAsegurado.nomAsegurado?.trim(),
                defaultA:formAsegurado.defaultA,
            };
            const response = await axios.post<tipoDataAsegurado>(`${host.secret}/api/asegurados`,addAsegurado,{withCredentials:true});
            set((state)=>({
                asegurados:[...state.asegurados,response.data],
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro agregado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al agregar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    updateAsegurado: async(id,formAsegurado)=>{
        set({loading:true,error:null});
        try {
            const updateAsegurado={
                nomAsegurado:formAsegurado.nomAsegurado?.trim(),
                defaultA:formAsegurado.defaultA,
            };
            const response = await axios.patch<tipoDataAsegurado>(`${host.secret}/api/asegurados/${id}`,updateAsegurado,{withCredentials:true});
            set((state)=>({
                asegurados:state.asegurados.map((asegurado)=>(asegurado.idAsegurado===id ? response.data:asegurado)),
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro actualizado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al actualizar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    deleteAsegurado: async(id)=>{
        set({loading:true,error:null});
        try {
            await axios.delete(`${host.secret}/api/asegurados/${id}`,{withCredentials:true});
            set((state)=>({
                asegurados:state.asegurados.filter((asegurado)=>(asegurado.idAsegurado!==id)),
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro eliminado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al eliminar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    clearAlert:()=>set({alert:null}),
}))