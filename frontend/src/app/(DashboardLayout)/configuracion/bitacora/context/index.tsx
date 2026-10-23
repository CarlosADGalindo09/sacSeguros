import  { create } from 'zustand';
import {tipoDataBitacora} from '../type/type-bitacora'
import axios from 'axios';
import { host } from '@/app/(DashboardLayout)/host.constants';
import { useHomeStore } from '@/app/(DashboardLayout)/home/context';
import { getErrorMessage } from '@/lib/http';

// DEFINIMOS EL TIPO DE CONTEXTO
export type BitacoraStore = {
    bitacoras: tipoDataBitacora[];
    //FECHAS EN AAAA-MM-DD. SIN RANGO EL BACKEND REGRESA LOS ULTIMOS 30 DIAS
    getBitacora:(fechaDesde?: string, fechaHasta?: string) => Promise<void>;
};

//CREAMOS EL STORE CON ZUSTAND
export const useBitacoraStore=create<BitacoraStore>((set)=>({
    bitacoras:[],
    getBitacora:async(fechaDesde,fechaHasta)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const response = await axios.get<tipoDataBitacora[]>(`${host.secret}/bitacora`,{
                params:{ fechaDesde, fechaHasta },
                withCredentials:true,
            });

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
                    message:getErrorMessage(error)
                }
            });
        }
    },
}))
