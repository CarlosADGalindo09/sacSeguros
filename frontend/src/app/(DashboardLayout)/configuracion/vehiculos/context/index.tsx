import  { create } from 'zustand';
import {tipoDataTipoVehiculo} from '../type/type-vehiculo'
import axios from 'axios';
import { host } from '@/app/(DashboardLayout)/host.constants';

interface Alert {
    icon:string;
    type: 'success' | 'failure' | 'info';
    message:string;
}

// DEFINIMOS EL TIPO DE CONTEXTO
export type VehiculoStore = {
    vehiculos: tipoDataTipoVehiculo[];
    loading: boolean;
    error:string | null;
    alert:Alert | null;
    getVehiculo:() => Promise<void>;
    addVehiculo: (nomVehiculo: string) => Promise<void>;
    updateVehiculo:(id:number,nomVehiculo: string) => Promise<void>;
    deleteVehiculo:(id:number) => Promise<void>;
    clearAlert: ()=>void
};


//CREAMOS EL STORE CON ZUSTAND
export const useVehiculoStore=create<VehiculoStore>((set)=>({
    vehiculos:[],
    loading:false,
    error:null,
    alert:null,
    getVehiculo:async()=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataTipoVehiculo[]>(`${host.secret}/api/vehiculos`,{withCredentials:true});
            set({
                vehiculos:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    addVehiculo: async(nomVehiculo)=>{
        set({loading:true,error:null});
        try {
            const addVehiculo={nomVehiculo:nomVehiculo?.trim()};
            const response = await axios.post<tipoDataTipoVehiculo>(`${host.secret}/api/vehiculos`,addVehiculo,{withCredentials:true});
            set((state)=>({
                vehiculos:[...state.vehiculos,response.data],
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro agregado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al agregar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    updateVehiculo: async(id,nomVehiculo)=>{
        set({loading:true,error:null});
        try {
            const updateVehiculo={nomVehiculo:nomVehiculo?.trim()};
            const response = await axios.patch<tipoDataTipoVehiculo>(`${host.secret}/api/vehiculos/${id}`,updateVehiculo,{withCredentials:true});
            set((state)=>({
                vehiculos:state.vehiculos.map((vehiculo)=>(vehiculo.idVehiculo===id ? response.data:vehiculo)),
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro actualizado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al actualizar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    deleteVehiculo: async(id)=>{
        set({loading:true,error:null});
        try {
            await axios.delete(`${host.secret}/api/vehiculos/${id}`,{withCredentials:true});
            set((state)=>({
                vehiculos:state.vehiculos.filter((vehiculo)=>(vehiculo.idVehiculo!==id)),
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
