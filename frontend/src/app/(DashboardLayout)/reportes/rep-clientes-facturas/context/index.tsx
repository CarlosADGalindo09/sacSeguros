import  { create } from 'zustand';
import axios from 'axios';
import { host } from '@/app/(DashboardLayout)/host.constants';
import { useHomeStore } from '@/app/(DashboardLayout)/home/context';
import { getErrorMessage } from '@/lib/http';
import { tipoDataReporteCliente, tipoFiltrosReporteCliente } from '../type/type-reporte-cliente';

// DEFINIMOS EL TIPO DE CONTEXTO
export type ReporteClienteStore = {
    clientes: tipoDataReporteCliente[];
    getReporteClientes: (filtros: tipoFiltrosReporteCliente) => Promise<void>;
};

//CREAMOS EL STORE CON ZUSTAND
export const useReporteClienteStore=create<ReporteClienteStore>((set)=>({
    clientes:[],
    getReporteClientes:async(filtros)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const response = await axios.get<tipoDataReporteCliente[]>(`${host.secret}/reportes/clientes-facturas`,{
                params: filtros,
                withCredentials:true,
            });

            set({
                clientes:response.data,
            });

            useHomeStore.setState({
                loading:false,
            });

        } catch (error) {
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
}))
