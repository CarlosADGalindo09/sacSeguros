import  { create } from 'zustand';
import {tipoDataBitacora} from '../type/type-bitacora'
import axios from 'axios';
import { host } from '@/app/(DashboardLayout)/host.constants';
import { useHomeStore } from '@/app/(DashboardLayout)/home/context';

// DEFINIMOS EL TIPO DE CONTEXTO
export type BitacoraStore = {
    bitacoras: tipoDataBitacora[];
    getBitacora:() => Promise<void>;
};

//CREAMOS EL STORE CON ZUSTAND
export const useBitacoraStore=create<BitacoraStore>((set)=>({
    bitacoras:[],
    getBitacora:async()=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const response = await axios.get<tipoDataBitacora[]>(`${host.secret}/bitacora`,{withCredentials:true});
            
            set({
                bitacoras:response.data,
            });

            useHomeStore.setState({
                loading:false,
            });

        } catch (error:any) {
            useHomeStore.setState({
                loading:false,
                alert:{
                    icon:'ic:baseline-cancel',
                    type:'failure',
                    message:error.response.data.message
                }
            });
        }
    },
}))
