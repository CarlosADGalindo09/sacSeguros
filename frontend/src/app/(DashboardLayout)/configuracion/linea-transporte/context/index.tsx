import  { create } from 'zustand';
import {tipoDataLineaTransporte} from '../type/type-linea-transporte'
import axios from 'axios';
import { host } from '@/app/(DashboardLayout)/host.constants';
import { useHomeStore } from '@/app/(DashboardLayout)/home/context';
import { getErrorMessage } from '@/lib/http';

// DEFINIMOS EL TIPO DE CONTEXTO
export type LineaTransporteStore = {
    lineasTransporte: tipoDataLineaTransporte[];
    getLineaTransporte:() => Promise<void>;
    addLineaTransporte: (nomLineaTransporte: string) => Promise<boolean>;
    updateLineaTransporte:(id:number,nomLineaTransporte: string) => Promise<boolean>;
    deleteLineaTransporte:(id:number) => Promise<boolean>;
};


//CREAMOS EL STORE CON ZUSTAND
export const useLineaTransporteStore=create<LineaTransporteStore>((set,get)=>({
    lineasTransporte:[],
    getLineaTransporte:async()=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const response = await axios.get<tipoDataLineaTransporte[]>(`${host.secret}/linea-transporte`,{withCredentials:true});

            set({
                lineasTransporte:response.data,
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
    addLineaTransporte: async(nomLineaTransporte)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const addLineaTransporte={nomLineaTransporte:nomLineaTransporte?.trim()};

            const response = await axios.post<tipoDataLineaTransporte>(`${host.secret}/linea-transporte`,addLineaTransporte,{withCredentials:true});
            
            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro agregado con exito!'}
            });

            await get().getLineaTransporte();

            return false;
        } catch (error:any) {
            useHomeStore.setState({
                loading:false,
                alert:{
                    icon:'ic:baseline-cancel',
                    type:'failure',
                    message:getErrorMessage(error)
                }
            });

            return true;
        }
    },
    updateLineaTransporte: async(id,nomLineaTransporte)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const updateLineaTransporte={nomLineaTransporte:nomLineaTransporte?.trim()};

            const response = await axios.patch<tipoDataLineaTransporte>(`${host.secret}/linea-transporte/${id}`,updateLineaTransporte,{withCredentials:true});

            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro actualizado con exito!'}
            });

            await get().getLineaTransporte();

            return false;
        } catch (error:any) {
            useHomeStore.setState({
                loading:false,
                alert:{
                    icon:'ic:baseline-cancel',
                    type:'failure',
                    message:getErrorMessage(error)
                }
            });

            return true;
        }
    },
    deleteLineaTransporte: async(id)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            await axios.delete(`${host.secret}/linea-transporte/${id}`,{withCredentials:true});
            
            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro eliminado con exito!'}
            });

            await get().getLineaTransporte();

            return false;
        } catch (error:any) {
            useHomeStore.setState({
                loading:false,
                alert:{
                    icon:'ic:baseline-cancel',
                    type:'failure',
                    message:getErrorMessage(error)
                }
            });

            return true;
        }
    },
}))