import  { create } from 'zustand';
import {tipoDataComisionista} from '../type/type-comisionista'
import axios from 'axios';
import { host } from '@/app/(DashboardLayout)/host.constants';

import { useHomeStore } from '@/app/(DashboardLayout)/home/context';
import { getErrorMessage } from '@/lib/http';

// DEFINIMOS EL TIPO DE CONTEXTO
export type ComisionistaStore = {
    comisionistas: tipoDataComisionista[];
    getComisionista:() => Promise<void>;
    addComisionista: (nomComisionista: string) => Promise<boolean>;
    updateComisionista:(id:number,nomComisionista: string) => Promise<boolean>;
    deleteComisionista:(id:number) => Promise<boolean>;
};


//CREAMOS EL STORE CON ZUSTAND
export const useComisionistaStore=create<ComisionistaStore>((set,get)=>({
    comisionistas:[],
    getComisionista:async()=>{
        useHomeStore.setState({
            loading:true,
        });
        
        try {
            const response = await axios.get<tipoDataComisionista[]>(`${host.secret}/comisionistas`,{withCredentials:true});

            set({
                comisionistas:response.data,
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
    addComisionista: async(nomComisionista)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const addComisionista={nomComisionista:nomComisionista?.trim()};

            const response = await axios.post<tipoDataComisionista>(`${host.secret}/comisionistas`,addComisionista,{withCredentials:true});
            
            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro agregado con exito!'}
            });

            await get().getComisionista()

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
    updateComisionista: async(id,nomComisionista)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const updateComisionista={nomComisionista:nomComisionista?.trim()};

            const response = await axios.patch<tipoDataComisionista>(`${host.secret}/comisionistas/${id}`,updateComisionista,{withCredentials:true});

            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro actualizado con exito!'}
            });

            await get().getComisionista();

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
    deleteComisionista: async(id)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            await axios.delete(`${host.secret}/comisionistas/${id}`,{withCredentials:true});
            
            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro eliminado con exito!'}
            });

            await get().getComisionista();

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
