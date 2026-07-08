import  { create } from 'zustand';
import { tipoDataCalculoComision } from '../type/type-calculo-comisiones'; 
import axios from 'axios';
import { host } from '@/app/(DashboardLayout)/host.constants';

interface Alert {
    icon:string;
    type: 'success' | 'failure' | 'info';
    message:string;
}

// DEFINIMOS EL TIPO DE CONTEXTO
export type CalculoComisionStore = {
    comisiones: tipoDataCalculoComision[];
    loading: boolean;
    error:string | null;
    alert:Alert | null;
    comisionRangoFechas: (formCotizacion: tipoDataCalculoComision) => Promise<void>;
    clearAlert: ()=>void;
};


//CREAMOS EL STORE CON ZUSTAND
export const useCalculoComisionStore=create<CalculoComisionStore>((set)=>({
    comisiones:[],
    loading:false,
    error:null,
    alert:null,
    comisionRangoFechas: async(formCotizacion)=>{
        set({loading:true,error:null});
        try {

            const sendFilterRangoFechas={

            }
            
            const response = await axios.post<tipoDataCalculoComision[]>(`${host.secret}/seguros/search-rango-comisiones`,sendFilterRangoFechas,{withCredentials:true});
            set((state)=>({
                comisiones:response.data,
                loading:false,
                /* alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro agregado con exito!'} */
            }));
        } catch (error:any) {
            console.log(error)
            set({error:'Error al generar el reporte',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    clearAlert:()=>set({alert:null}),
}))
