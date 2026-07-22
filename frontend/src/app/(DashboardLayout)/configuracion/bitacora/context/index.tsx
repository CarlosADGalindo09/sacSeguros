import  { create } from 'zustand';
import {tipoDataBitacora} from '../type/type-bitacora'
import axios from 'axios';
import { host } from '@/app/(DashboardLayout)/host.constants';

interface Alert {
    icon:string;
    type: 'success' | 'failure' | 'info';
    message:string;
}

// DEFINIMOS EL TIPO DE CONTEXTO
export type BitacoraStore = {
    bitacoras: tipoDataBitacora[];
    loading: boolean;
    error:string | null;
    alert:Alert | null;
    getBitacora:() => Promise<void>;
    clearAlert: ()=>void
};


//CREAMOS EL STORE CON ZUSTAND
export const useBitacoraStore=create<BitacoraStore>((set)=>({
    bitacoras:[],
    loading:false,
    error:null,
    alert:null,
    getBitacora:async()=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataBitacora[]>(`${host.secret}/bitacora`,{withCredentials:true});
            
            set({
                bitacoras:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    clearAlert:()=>set({alert:null})
}))
