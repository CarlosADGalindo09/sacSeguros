import  { create } from 'zustand';
import {tipoDataMoneda} from '../type/type-moneda'
import axios from 'axios';
import { host } from '@/app/(DashboardLayout)/host.constants';
import { Omit } from 'lodash';

interface Alert {
    icon:string;
    type: 'success' | 'failure' | 'info';
    message:string;
}

// DEFINIMOS EL TIPO DE CONTEXTO
export type MonedaStore = {
    monedas: tipoDataMoneda[];
    loading: boolean;
    error:string | null;
    alert:Alert | null;
    getMoneda:() => Promise<void>;
    addMoneda: (formMoneda: Omit<tipoDataMoneda,'acciones'>) => Promise<void>;
    updateMoneda:(id:number,formMoneda: Omit<tipoDataMoneda,'acciones'>) => Promise<void>;
    deleteMoneda:(id:number) => Promise<void>;
    clearAlert: ()=>void
};


//CREAMOS EL STORE CON ZUSTAND
export const useMonedaStore=create<MonedaStore>((set)=>({
    monedas:[],
    loading:false,
    error:null,
    alert:null,
    getMoneda:async()=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataMoneda[]>(`${host.secret}/api/monedas`,{withCredentials:true});
            set({
                monedas:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    addMoneda: async(formMoneda)=>{
        set({loading:true,error:null});
        try {
            const addMoneda={
                nomMoneda:formMoneda.nomMoneda?.trim(),
                codigoM:formMoneda.codigoM?.trim()
            };
            const response = await axios.post<tipoDataMoneda>(`${host.secret}/api/monedas`,addMoneda,{withCredentials:true});
            set((state)=>({
                monedas:[...state.monedas,response.data],
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro agregado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al agregar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    updateMoneda: async(id,formMoneda)=>{
        set({loading:true,error:null});
        try {
            const updateMoneda={
                nomMoneda:formMoneda.nomMoneda?.trim(),
                codigoM:formMoneda.codigoM?.trim()
            };
            const response = await axios.patch<tipoDataMoneda>(`${host.secret}/api/monedas/${id}`,updateMoneda,{withCredentials:true});
            set((state)=>({
                monedas:state.monedas.map((moneda)=>(moneda.idMoneda===id ? response.data:moneda)),
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro actualizado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al actualizar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    deleteMoneda: async(id)=>{
        set({loading:true,error:null});
        try {
            await axios.delete(`${host.secret}/api/monedas/${id}`,{withCredentials:true});
            set((state)=>({
                monedas:state.monedas.filter((moneda)=>(moneda.idMoneda!==id)),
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
