import  { create } from 'zustand';
import {tipoDataEmpaque} from '../type/type-empaque'
import axios from 'axios';
import { host } from '@/app/(DashboardLayout)/host.constants';
import { useHomeStore } from '@/app/(DashboardLayout)/home/context';
import { getErrorMessage } from '@/lib/http';

// DEFINIMOS EL TIPO DE CONTEXTO
export type EmpaqueStore = {
    empaques: tipoDataEmpaque[];
    getEmpaque:() => Promise<void>;
    addEmpaque: (nomEmpaque: string) => Promise<boolean>;
    updateEmpaque:(id:number,nomEmpaque: string) => Promise<boolean>;
    deleteEmpaque:(id:number) => Promise<boolean>;
};


//CREAMOS EL STORE CON ZUSTAND
export const useEmpaqueStore=create<EmpaqueStore>((set,get)=>({
    empaques:[],
    getEmpaque:async()=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const response = await axios.get<tipoDataEmpaque[]>(`${host.secret}/empaques`,{withCredentials:true});

            set({
                empaques:response.data,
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
    addEmpaque: async(nomEmpaque)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const addEmpaque={nomEmpaque:nomEmpaque?.trim()};

            const response = await axios.post<tipoDataEmpaque>(`${host.secret}/empaques`,addEmpaque,{withCredentials:true});
            
            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro agregado con exito!'}
            });

            await get().getEmpaque();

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
    updateEmpaque: async(id,nomEmpaque)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const updateEmpaque={nomEmpaque:nomEmpaque?.trim()};

            const response = await axios.patch<tipoDataEmpaque>(`${host.secret}/empaques/${id}`,updateEmpaque,{withCredentials:true});
            
            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro actualizado con exito!'}
            });

            await get().getEmpaque();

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
    deleteEmpaque: async(id)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            await axios.delete(`${host.secret}/empaques/${id}`,{withCredentials:true});

            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro eliminado con exito!'}
            });

            await get().getEmpaque();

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