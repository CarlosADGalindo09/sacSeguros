import  { create } from 'zustand';
import {tipoDataTipoVehiculo} from '../type/type-vehiculo'
import axios from 'axios';
import { host } from '@/app/(DashboardLayout)/host.constants';
import { useHomeStore } from '@/app/(DashboardLayout)/home/context';
import { getErrorMessage } from '@/lib/http';

// DEFINIMOS EL TIPO DE CONTEXTO
export type VehiculoStore = {
    vehiculos: tipoDataTipoVehiculo[];
    getVehiculo:() => Promise<void>;
    addVehiculo: (nomVehiculo: string) => Promise<boolean>;
    updateVehiculo:(id:number,nomVehiculo: string) => Promise<boolean>;
    deleteVehiculo:(id:number) => Promise<boolean>;
};


//CREAMOS EL STORE CON ZUSTAND
export const useVehiculoStore=create<VehiculoStore>((set,get)=>({
    vehiculos:[],
    getVehiculo:async()=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const response = await axios.get<tipoDataTipoVehiculo[]>(`${host.secret}/vehiculos`,{withCredentials:true});

            set({
                vehiculos:response.data,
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
    addVehiculo: async(nomVehiculo)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const addVehiculo={nomVehiculo:nomVehiculo?.trim()};

            const response = await axios.post<tipoDataTipoVehiculo>(`${host.secret}/vehiculos`,addVehiculo,{withCredentials:true});
            
            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro agregado con exito!'}
            });

            await get().getVehiculo();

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
    updateVehiculo: async(id,nomVehiculo)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const updateVehiculo={nomVehiculo:nomVehiculo?.trim()};

            const response = await axios.patch<tipoDataTipoVehiculo>(`${host.secret}/vehiculos/${id}`,updateVehiculo,{withCredentials:true});
            

            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro actualizado con exito!'}
            });

            await get().getVehiculo();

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
    deleteVehiculo: async(id)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            await axios.delete(`${host.secret}/vehiculos/${id}`,{withCredentials:true});
            
            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro eliminado con exito!'}
            });

            await get().getVehiculo();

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
