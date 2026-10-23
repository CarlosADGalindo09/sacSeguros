import  { create } from 'zustand';
import axios from 'axios';
import { host } from '@/app/(DashboardLayout)/host.constants';
import { useHomeStore } from '@/app/(DashboardLayout)/home/context';
import { getErrorMessage } from '@/lib/http';
import { tipoDataFacturacionAnual } from '../type/type-facturacion-anual';

// DEFINIMOS EL TIPO DE CONTEXTO
export type FacturacionAnualStore = {
    reporte: tipoDataFacturacionAnual | null;
    getFacturacionAnual: (anio: number) => Promise<void>;
};

//CREAMOS EL STORE CON ZUSTAND
export const useFacturacionAnualStore=create<FacturacionAnualStore>((set)=>({
    reporte:null,
    getFacturacionAnual:async(anio)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const response = await axios.get<tipoDataFacturacionAnual>(`${host.secret}/reportes/facturacion-anual`,{
                params: { anio },
                withCredentials:true,
            });

            set({
                reporte:response.data,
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
