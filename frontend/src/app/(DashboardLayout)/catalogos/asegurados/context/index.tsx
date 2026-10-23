import  { create } from 'zustand';
import { tipoDataAsegurado } from '../type/type-asegurado'; 
import axios from 'axios';
import { host } from '@/app/(DashboardLayout)/host.constants';

import { useHomeStore } from '@/app/(DashboardLayout)/home/context';
import { getErrorMessage } from '@/lib/http';

// DEFINIMOS EL TIPO DE CONTEXTO
export type AseguradoStore = {
    asegurados: tipoDataAsegurado[];
    getAsegurado:() => Promise<void>;
    addAsegurado: (formAsegurado: Omit<tipoDataAsegurado,'acciones'>) => Promise<boolean>;
    updateAsegurado: (idAsegurado:number,formAsegurado: Omit<tipoDataAsegurado,'acciones'>) => Promise<boolean>;
    deleteAsegurado:(id:number) => Promise<boolean>;
};

//CREAMOS EL STORE CON ZUSTAND
export const useAseguradoStore=create<AseguradoStore>((set,get)=>({
    asegurados:[],
    getAsegurado:async()=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const response = await axios.get<tipoDataAsegurado[]>(`${host.secret}/asegurados`,{withCredentials:true});
            set({
                asegurados:response.data,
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
    addAsegurado: async(formAsegurado)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const addAsegurado={
                nomAsegurado:formAsegurado.nomAsegurado?.trim(),
                isDefaultA:Boolean(formAsegurado.isDefaultA),
            };
            const response = await axios.post<tipoDataAsegurado>(`${host.secret}/asegurados`,addAsegurado,{withCredentials:true});
            
            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro agregado con exito!'}
            });

            await get().getAsegurado();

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
    updateAsegurado: async(id,formAsegurado)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const updateAsegurado={
                nomAsegurado:formAsegurado.nomAsegurado?.trim(),
                isDefaultA:Boolean(formAsegurado.isDefaultA),
            };
            const response = await axios.patch<tipoDataAsegurado>(`${host.secret}/asegurados/${id}`,updateAsegurado,{withCredentials:true});
            
            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro actualizado con exito!'}
            });

            await get().getAsegurado();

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
    deleteAsegurado: async(id)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            await axios.delete(`${host.secret}/asegurados/${id}`,{withCredentials:true});
            
            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro eliminado con exito!'}
            });
            
            await get().getAsegurado();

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