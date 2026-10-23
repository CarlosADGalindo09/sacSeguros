import  { create } from 'zustand';
import axios from 'axios';
import { host } from '@/app/(DashboardLayout)/host.constants';
import { useHomeStore } from '@/app/(DashboardLayout)/home/context';
import { getErrorMessage } from '@/lib/http';
import { tipoDataCuentaCobrar, tipoDataFacturaPendiente } from '../type/type-cuenta-cobrar';

const mostrarError = (error: unknown) => {
    useHomeStore.setState({
        loading:false,
        alert:{
            icon:'ic:baseline-cancel',
            type:'failure',
            message:getErrorMessage(error)
        }
    });
};

// DEFINIMOS EL TIPO DE CONTEXTO
export type CuentaCobrarStore = {
    cuentas: tipoDataCuentaCobrar[];
    facturasCliente: tipoDataFacturaPendiente[];
    getCuentas: () => Promise<void>;
    getFacturasCliente: (idCliente: number) => Promise<boolean>;
    enviarEstadoCuenta: (idCliente: number, correosAdicionales: string[]) => Promise<boolean>;
};

//CREAMOS EL STORE CON ZUSTAND
export const useCuentaCobrarStore=create<CuentaCobrarStore>((set)=>({
    cuentas:[],
    facturasCliente:[],
    getCuentas:async()=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const response = await axios.get<tipoDataCuentaCobrar[]>(`${host.secret}/reportes/cuentas-cobrar`,{withCredentials:true});

            set({
                cuentas:response.data,
            });

            useHomeStore.setState({
                loading:false,
            });

        } catch (error) {
            mostrarError(error);
        }
    },
    getFacturasCliente:async(idCliente)=>{
        useHomeStore.setState({
            loading:true,
        });

        //SE LIMPIA PARA NO MOSTRAR UN MOMENTO LAS FACTURAS DEL CLIENTE ANTERIOR
        set({ facturasCliente: [] });

        try {
            const response = await axios.get<tipoDataFacturaPendiente[]>(`${host.secret}/reportes/cuentas-cobrar/${idCliente}/facturas`,{withCredentials:true});

            set({
                facturasCliente:response.data,
            });

            useHomeStore.setState({
                loading:false,
            });

            return true;

        } catch (error) {
            mostrarError(error);
            return false;
        }
    },
    enviarEstadoCuenta:async(idCliente,correosAdicionales)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const response = await axios.post<{destinatarios:string[]}>(`${host.secret}/reportes/cuentas-cobrar/${idCliente}/enviar`,{correosAdicionales},{withCredentials:true});

            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:`Estado de cuenta enviado a: ${response.data.destinatarios.join(', ')}`}
            });

            return true;

        } catch (error) {
            mostrarError(error);
            return false;
        }
    },
}))
