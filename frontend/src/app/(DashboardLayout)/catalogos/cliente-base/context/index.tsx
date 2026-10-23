import  { create } from 'zustand';
import {tipoDataClienteBase} from '../type/type-cliente-base'
import axios from 'axios';
import { host } from '@/app/(DashboardLayout)/host.constants';

import { useHomeStore } from '@/app/(DashboardLayout)/home/context';
import { getErrorMessage } from '@/lib/http';

// DEFINIMOS EL TIPO DE CONTEXTO
export type ClienteBaseStore = {
    clientesBase: tipoDataClienteBase[];
    getClienteBase:() => Promise<void>;
    addClienteBase: (formClienteBase: Omit<tipoDataClienteBase,'acciones'>) => Promise<boolean>;
    updateClienteBase:(id:number,formClienteBase: Omit<tipoDataClienteBase,'acciones'>) => Promise<boolean>;
    deleteClienteBase:(id:number) => Promise<boolean>;
};


//CREAMOS EL STORE CON ZUSTAND
export const useClienteBaseStore=create<ClienteBaseStore>((set,get)=>({
    clientesBase:[],
    getClienteBase:async()=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const response = await axios.get<tipoDataClienteBase[]>(`${host.secret}/cliente-base`,{withCredentials:true});

            set({
                clientesBase:response.data,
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
    addClienteBase: async(formClienteBase)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const addClienteBase={
                nomClienteBase:formClienteBase.nomClienteBase?.trim(),
            };

            const response = await axios.post<tipoDataClienteBase>(`${host.secret}/cliente-base`,addClienteBase,{withCredentials:true});

            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro agregado con exito!'}
            });

            await get().getClienteBase()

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
    updateClienteBase: async(id,formClienteBase)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const updateClienteBase={
                nomClienteBase:formClienteBase.nomClienteBase?.trim(),
            };

            const response = await axios.patch<tipoDataClienteBase>(`${host.secret}/cliente-base/${id}`,updateClienteBase,{withCredentials:true});

            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro actualizado con exito!'}
            });

            await get().getClienteBase()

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
    deleteClienteBase: async(id)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            await axios.delete(`${host.secret}/cliente-base/${id}`,{withCredentials:true});
            
            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro eliminado con exito!'}
            });

            await get().getClienteBase()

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