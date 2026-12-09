import  { create } from 'zustand';
import {tipoDataTransportista} from '../type/type-transportista'
import axios from 'axios';
import { host } from '@/app/(DashboardLayout)/host.constants';
import { useHomeStore } from '@/app/(DashboardLayout)/home/context';
import { getErrorMessage } from '@/lib/http';

// DEFINIMOS EL TIPO DE CONTEXTO
export type TransportistaStore = {
    transportistas: tipoDataTransportista[];
    //ULTIMO TRANSPORTISTA AGREGADO (PARA SELECCIONARLO EN EL FORMULARIO DE SEGUROS)
    ultimoTransportistaAgregado: tipoDataTransportista | null;
    getTransportista:() => Promise<void>;
    addTransportista: (nomTransportista: string, isMonitoreoEspecializadoT: boolean) => Promise<boolean>;
    updateTransportista:(id:number,nomTransportista: string, isMonitoreoEspecializadoT: boolean) => Promise<boolean>;
    deleteTransportista:(id:number) => Promise<boolean>;
};

const mostrarError = (error:any) => {
    useHomeStore.setState({
        loading:false,
        alert:{
            icon:'ic:baseline-cancel',
            type:'failure',
            message:getErrorMessage(error)
        }
    });
};

//CREAMOS EL STORE CON ZUSTAND
export const useTransportistaStore=create<TransportistaStore>((set,get)=>({
    transportistas:[],
    ultimoTransportistaAgregado:null,
    getTransportista:async()=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const response = await axios.get<tipoDataTransportista[]>(`${host.secret}/transportistas`,{withCredentials:true});

            set({
                transportistas:response.data,
            });

            useHomeStore.setState({
                loading:false,
            });
        } catch (error:any) {
            mostrarError(error);
        }
    },
    addTransportista: async(nomTransportista,isMonitoreoEspecializadoT)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const addTransportista={nomTransportista:nomTransportista?.trim(),isMonitoreoEspecializadoT};

            const response = await axios.post<tipoDataTransportista>(`${host.secret}/transportistas`,addTransportista,{withCredentials:true});

            set({ ultimoTransportistaAgregado: response.data });

            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro agregado con exito!'}
            });

            await get().getTransportista();

            return false;
        } catch (error:any) {
            mostrarError(error);

            return true;
        }
    },
    updateTransportista: async(id,nomTransportista,isMonitoreoEspecializadoT)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const updateTransportista={nomTransportista:nomTransportista?.trim(),isMonitoreoEspecializadoT};

            await axios.patch(`${host.secret}/transportistas/${id}`,updateTransportista,{withCredentials:true});

            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro actualizado con exito!'}
            });

            await get().getTransportista();

            return false;
        } catch (error:any) {
            mostrarError(error);

            return true;
        }
    },
    deleteTransportista: async(id)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            await axios.delete(`${host.secret}/transportistas/${id}`,{withCredentials:true});

            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro eliminado con exito!'}
            });

            await get().getTransportista();

            return false;
        } catch (error:any) {
            mostrarError(error);

            return true;
        }
    },
}))
