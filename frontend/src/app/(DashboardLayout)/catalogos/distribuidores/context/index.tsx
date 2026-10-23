import  { create } from 'zustand';
import {tipoDataDistribuidor} from '../type/type-distribuidor'
import axios from 'axios';
import { host } from '@/app/(DashboardLayout)/host.constants';

import { useHomeStore } from '@/app/(DashboardLayout)/home/context';
import { getErrorMessage } from '@/lib/http';

// DEFINIMOS EL TIPO DE CONTEXTO
export type DistribuidorStore = {
    distribuidores: tipoDataDistribuidor[];
    getDistribuidor:() => Promise<void>;
    addDistribuidor: (formDistribuidor: Omit<tipoDataDistribuidor,'acciones'>) => Promise<boolean>;
    updateDistribuidor:(id:number,formDistribuidor: Omit<tipoDataDistribuidor,'acciones'>) => Promise<boolean>;
    deleteDistribuidor:(id:number) => Promise<boolean>;
};


//CREAMOS EL STORE CON ZUSTAND
export const useDistribuidorStore=create<DistribuidorStore>((set,get)=>({
    distribuidores:[],
    getDistribuidor:async()=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const response = await axios.get<tipoDataDistribuidor[]>(`${host.secret}/distribuidores`,{withCredentials:true});

            set({
                distribuidores:response.data,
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
    addDistribuidor: async(formDistribuidor)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const addDistribuidor={
                nomDistribuidor:formDistribuidor.nomDistribuidor?.trim(),
                cuotaAsignadaD:formDistribuidor.cuotaAsignadaD,
                costoMinimoSafelinkD:formDistribuidor.costoMinimoSafelinkD,
            };

            const response = await axios.post<tipoDataDistribuidor>(`${host.secret}/distribuidores`,addDistribuidor,{withCredentials:true});
            
            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro agregado con exito!'}
            });

            await get().getDistribuidor()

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
    updateDistribuidor: async(id,formDistribuidor)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const updateDistribuidor={
                nomDistribuidor:formDistribuidor.nomDistribuidor?.trim(),
                cuotaAsignadaD:formDistribuidor.cuotaAsignadaD,
                costoMinimoSafelinkD:formDistribuidor.costoMinimoSafelinkD,
            };

            const response = await axios.patch<tipoDataDistribuidor>(`${host.secret}/distribuidores/${id}`,updateDistribuidor,{withCredentials:true});
            
            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro actualizado con exito!'}
            });

            await get().getDistribuidor();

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
    deleteDistribuidor: async(id)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            await axios.delete(`${host.secret}/distribuidores/${id}`,{withCredentials:true});
            
            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro eliminado con exito!'}
            });

            await get().getDistribuidor();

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