import  { create } from 'zustand';
import axios from 'axios';
import { host } from '@/app/(DashboardLayout)/host.constants';
import { useHomeStore } from '@/app/(DashboardLayout)/home/context';
import { getErrorMessage } from '@/lib/http';
import { tipoDataBeneficiarioComision, tipoDataReporteComisiones, tipoFiltrosComisiones } from '../type/type-comisiones-pagar';

// DEFINIMOS EL TIPO DE CONTEXTO
export type ComisionesPagarStore = {
    beneficiarios: tipoDataBeneficiarioComision[];
    reporte: tipoDataReporteComisiones | null;
    //FILTROS CON LOS QUE SE CALCULO EL REPORTE (EL USUARIO PUEDE CAMBIAR LOS DE LA PANTALLA SIN VOLVER A CALCULAR)
    filtrosReporte: tipoFiltrosComisiones | null;
    getBeneficiarios: () => Promise<void>;
    calcularComisiones: (filtros: tipoFiltrosComisiones) => Promise<void>;
    procesarComisiones: () => Promise<void>;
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
export const useComisionesPagarStore=create<ComisionesPagarStore>((set,get)=>({
    beneficiarios:[],
    reporte:null,
    filtrosReporte:null,
    getBeneficiarios:async()=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const response = await axios.get<tipoDataBeneficiarioComision[]>(`${host.secret}/reportes/comisiones-pagar/beneficiarios`,{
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
    calcularComisiones:async(filtros)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const response = await axios.post<tipoDataReporteComisiones>(`${host.secret}/reportes/comisiones-pagar`,filtros,{
                withCredentials:true,
            });

            set({
                reporte:response.data,
                filtrosReporte:filtros,
            });

            useHomeStore.setState({
                loading:false,
            });
        } catch (error) {
            mostrarError(error);
        }
    },
    procesarComisiones:async()=>{
        const { reporte, filtrosReporte } = get();

        if(!reporte || !filtrosReporte) return;

        useHomeStore.setState({
            loading:true,
        });

        try {
            await axios.post(`${host.secret}/reportes/comisiones-pagar/procesar`,{
                ...filtrosReporte,
                totalRegistros:reporte.solicitudes.reduce((total,solicitud)=>total+solicitud.comisiones.length,0),
                totalComisiones:reporte.resumen.totalComisiones,
            },{
                withCredentials:true,
            });

            //SE RECALCULA PARA QUE EL REPORTE SOLO MUESTRE LO QUE FALTA DE PAGAR
            const response = await axios.post<tipoDataReporteComisiones>(`${host.secret}/reportes/comisiones-pagar`,filtrosReporte,{
                withCredentials:true,
            });

            set({
                reporte:response.data,
            });

            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Comisiones marcadas como pagadas con exito!'}
            });
        } catch (error) {
            mostrarError(error);
        }
    },
    limpiarReporte:()=>set({ reporte:null, filtrosReporte:null }),
}))
