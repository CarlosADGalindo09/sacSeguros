import  { create } from 'zustand';
import {tipoDataClienteBase} from '../type/type-cliente-base'
import axios from 'axios';
import { host } from '@/app/(DashboardLayout)/host.constants';

interface Alert {
    icon:string;
    type: 'success' | 'failure' | 'info';
    message:string;
}

// DEFINIMOS EL TIPO DE CONTEXTO
export type ClienteBaseStore = {
    clientesBase: tipoDataClienteBase[];
    loading: boolean;
    error:string | null;
    alert:Alert | null;
    getClienteBase:() => Promise<void>;
    addClienteBase: (formClienteBase: Omit<tipoDataClienteBase,'acciones'>) => Promise<void>;
    updateClienteBase:(id:number,formClienteBase: Omit<tipoDataClienteBase,'acciones'>) => Promise<void>;
    deleteClienteBase:(id:number) => Promise<void>;
    clearAlert: ()=>void
};


//CREAMOS EL STORE CON ZUSTAND
export const useClienteBaseStore=create<ClienteBaseStore>((set)=>({
    clientesBase:[],
    loading:false,
    error:null,
    alert:null,
    getClienteBase:async()=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataClienteBase[]>(`${host.secret}/api/cliente-base`,{withCredentials:true});
            set({
                clientesBase:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    addClienteBase: async(formClienteBase)=>{
        set({loading:true,error:null});
        try {
            const addClienteBase={
                nomClienteBase:formClienteBase.nomClienteBase?.trim(),
            };
            const response = await axios.post<tipoDataClienteBase>(`${host.secret}/api/cliente-base`,addClienteBase,{withCredentials:true});
            set((state)=>({
                clientesBase:[...state.clientesBase,response.data],
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro agregado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al agregar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    updateClienteBase: async(id,formClienteBase)=>{
        set({loading:true,error:null});
        try {
            const updateClienteBase={
                nomClienteBase:formClienteBase.nomClienteBase?.trim(),
            };
            const response = await axios.patch<tipoDataClienteBase>(`${host.secret}/api/cliente-base/${id}`,updateClienteBase,{withCredentials:true});
            set((state)=>({
                clientesBase:state.clientesBase.map((clienteBase)=>(clienteBase.idClienteBase===id ? response.data:clienteBase)),
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro actualizado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al actualizar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    deleteClienteBase: async(id)=>{
        set({loading:true,error:null});
        try {
            await axios.delete(`${host.secret}/api/cliente-base/${id}`,{withCredentials:true});
            set((state)=>({
                clientesBase:state.clientesBase.filter((clienteBase)=>(clienteBase.idClienteBase!==id)),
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