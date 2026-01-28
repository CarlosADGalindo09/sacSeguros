import  { create } from 'zustand';
import {tipoDataTipoCambio} from '../type/type-tipo-cambio'
import axios from 'axios';
import { host } from '@/app/(DashboardLayout)/host.constants';
import { tipoDataMoneda } from '../../monedas/type/type-moneda';

interface Alert {
    icon:string;
    type: 'success' | 'failure' | 'info';
    message:string;
}

// DEFINIMOS EL TIPO DE CONTEXTO
export type TipoCambioStore = {
    tiposCambio: tipoDataTipoCambio[];
    loading: boolean;
    error:string | null;
    alert:Alert | null;
    getTipoCambio:() => Promise<void>;
    addTipoCambio: (formTipoCambio: Omit<tipoDataTipoCambio,'acciones'>) => Promise<void>;
    deleteTipoCambio:(id:number) => Promise<void>;
    clearAlert: ()=>void
    getMonedas:()=> Promise<void>;
    addMonedaTC: (formMoneda: Omit<tipoDataMoneda,'acciones'>) => Promise<void>;
    monedas:tipoDataMoneda[];
};


//CREAMOS EL STORE CON ZUSTAND
export const useTipoCambioStore=create<TipoCambioStore>((set)=>({
    tiposCambio:[],
    loading:false,
    error:null,
    alert:null,
    getTipoCambio:async()=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataTipoCambio[]>(`${host.secret}/api/tipo-cambio`,{withCredentials:true});
            set({
                tiposCambio:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    addTipoCambio: async(formTipoCambio)=>{
        set({loading:true,error:null});
        try {
            const addTipoCambio={
                idMonedaTC:formTipoCambio.idMonedaTC,
                importeTC:formTipoCambio.importeTC,
            };
            const response = await axios.post<tipoDataTipoCambio>(`${host.secret}/api/tipo-cambio`,addTipoCambio,{withCredentials:true});
            set((state)=>({
                tiposCambio:[...state.tiposCambio,response.data],
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro agregado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al agregar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    deleteTipoCambio: async(id)=>{
        set({loading:true,error:null});
        try {
            await axios.delete(`${host.secret}/api/tipo-cambio/${id}`,{withCredentials:true});
            set((state)=>({
                tiposCambio:state.tiposCambio.filter((tipoCambio)=>(tipoCambio.idTipoCambio!==id)),
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro eliminado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al eliminar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    clearAlert:()=>set({alert:null}),
    //EXTRAS
    getMonedas:async()=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataMoneda[]>(`${host.secret}/api/monedas`,{withCredentials:true});
            set({
                monedas:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    addMonedaTC: async(formMoneda)=>{
        set({loading:true,error:null});
        try {
            const addMoneda={
                nomMoneda:formMoneda.nomMoneda?.trim(),
                codigoM:formMoneda.codigoM?.trim()
            };
            const response = await axios.post<tipoDataMoneda>(`${host.secret}/api/monedas`,addMoneda,{withCredentials:true});
            set((state)=>({
                /* monedas:[...state.monedas,response.data], */
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro agregado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al agregar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    monedas:[],
}))