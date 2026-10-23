import  { create } from 'zustand';
import {tipoDataTraslado} from '../type/type-traslado'
import axios from 'axios';
import { host } from '@/app/(DashboardLayout)/host.constants';
import { useHomeStore } from '@/app/(DashboardLayout)/home/context';
import { getErrorMessage } from '@/lib/http';

// DEFINIMOS EL TIPO DE CONTEXTO
export type TrasladoStore = {
    traslados: tipoDataTraslado[];
    getTraslado:() => Promise<void>;
    addTraslado: (nomTraslado: string) => Promise<boolean>;
    updateTraslado:(id:number,nomTraslado: string) => Promise<boolean>;
    deleteTraslado:(id:number) => Promise<boolean>;
};


//CREAMOS EL STORE CON ZUSTAND
export const useTrasladoStore=create<TrasladoStore>((set,get)=>({
    traslados:[],
    getTraslado:async()=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const response = await axios.get<tipoDataTraslado[]>(`${host.secret}/traslados`,{withCredentials:true});

            set({
                traslados:response.data,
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
    addTraslado: async(nomTraslado)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const addTraslado={nomTraslado:nomTraslado?.trim()};

            const response = await axios.post<tipoDataTraslado>(`${host.secret}/traslados`,addTraslado,{withCredentials:true});
            
            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro agregado con exito!'}
            });

            await get().getTraslado();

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
    updateTraslado: async(id,nomTraslado)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const updateTraslado={nomTraslado:nomTraslado?.trim()};

            const response = await axios.patch<tipoDataTraslado>(`${host.secret}/traslados/${id}`,updateTraslado,{withCredentials:true});
            
            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro actualizado con exito!'}
            });
            
            await get().getTraslado();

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
    deleteTraslado: async(id)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            await axios.delete(`${host.secret}/traslados/${id}`,{withCredentials:true});
            
            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro eliminado con exito!'}
            });
            
            await get().getTraslado();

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