import  { create } from 'zustand';
import axios from 'axios';
import { host } from '@/app/(DashboardLayout)/host.constants';
import { useHomeStore } from '@/app/(DashboardLayout)/home/context';
import { getErrorMessage } from '@/lib/http';
import { tipoDataBeneficiarioComision, tipoFiltrosComisiones } from '../../rep-comisiones-pagar/type/type-comisiones-pagar';
import { tipoDataReporteComisionesPagadas } from '../type/type-comisiones-pagadas';

// DEFINIMOS EL TIPO DE CONTEXTO
export type ComisionesPagadasStore = {
    beneficiarios: tipoDataBeneficiarioComision[];
    reporte: tipoDataReporteComisionesPagadas | null;
    getBeneficiarios: () => Promise<void>;
    consultarPagos: (filtros: tipoFiltrosComisiones) => Promise<void>;
    limpiarReporte: () => void;
};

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

//CREAMOS EL STORE CON ZUSTAND
export const useComisionesPagadasStore=create<ComisionesPagadasStore>((set)=>({
    beneficiarios:[],
    reporte:null,
    getBeneficiarios:async()=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const response = await axios.get<tipoDataBeneficiarioComision[]>(`${host.secret}/reportes/comisiones-pagadas/beneficiarios`,{
                withCredentials:true,
            });

            set({
                beneficiarios:response.data,
            });

            useHomeStore.setState({
                loading:false,
            });
        } catch (error) {
            mostrarError(error);
        }
    },
    consultarPagos:async(filtros)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const response = await axios.post<tipoDataReporteComisionesPagadas>(`${host.secret}/reportes/comisiones-pagadas`,filtros,{
                withCredentials:true,
            });

            set({
                reporte:response.data,
            });

            useHomeStore.setState({
                loading:false,
            });
        } catch (error) {
            mostrarError(error);
        }
    },
    limpiarReporte:()=>set({ reporte:null }),
}))
