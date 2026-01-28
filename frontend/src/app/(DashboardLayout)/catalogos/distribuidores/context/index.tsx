import  { create } from 'zustand';
import {tipoDataDistribuidor} from '../type/type-distribuidor'
import axios from 'axios';
import { host } from '@/app/(DashboardLayout)/host.constants';

interface Alert {
    icon:string;
    type: 'success' | 'failure' | 'info';
    message:string;
}

// DEFINIMOS EL TIPO DE CONTEXTO
export type DistribuidorStore = {
    distribuidores: tipoDataDistribuidor[];
    loading: boolean;
    error:string | null;
    alert:Alert | null;
    getDistribuidor:() => Promise<void>;
    addDistribuidor: (formDistribuidor: Omit<tipoDataDistribuidor,'acciones'>) => Promise<void>;
    updateDistribuidor:(id:number,formDistribuidor: Omit<tipoDataDistribuidor,'acciones'>) => Promise<void>;
    deleteDistribuidor:(id:number) => Promise<void>;
    clearAlert: ()=>void
};


//CREAMOS EL STORE CON ZUSTAND
export const useDistribuidorStore=create<DistribuidorStore>((set)=>({
    distribuidores:[],
    loading:false,
    error:null,
    alert:null,
    getDistribuidor:async()=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataDistribuidor[]>(`${host.secret}/api/distribuidores`,{withCredentials:true});
            set({
                distribuidores:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    addDistribuidor: async(formDistribuidor)=>{
        set({loading:true,error:null});
        try {
            const addDistribuidor={
                nomDistribuidor:formDistribuidor.nomDistribuidor?.trim(),
                cuotaBasicaNormalD:formDistribuidor.cuotaBasicaNormalD,
                cuotaBasicaVariosD:formDistribuidor.cuotaBasicaVariosD,
                cuotaBasicaMotoD:formDistribuidor.cuotaBasicaMotoD,
                cuotaBasicaVidrioD:formDistribuidor.cuotaBasicaVidrioD,
                cuotaBasicaMineralesD:formDistribuidor.cuotaBasicaMineralesD,
                cuotaTodoRiesgoNormalD:formDistribuidor.cuotaTodoRiesgoNormalD,
                cuotaTodoRiesgoVariosD:formDistribuidor.cuotaTodoRiesgoVariosD,
                cuotaTodoRiesgoMotoD:formDistribuidor.cuotaTodoRiesgoMotoD,
                cuotaTodoRiesgoVidrioD:formDistribuidor.cuotaTodoRiesgoVidrioD,
                cuotaTodoRiesgoMineralesD:formDistribuidor.cuotaTodoRiesgoMineralesD,
            };
            const response = await axios.post<tipoDataDistribuidor>(`${host.secret}/api/distribuidores`,addDistribuidor,{withCredentials:true});
            set((state)=>({
                distribuidores:[...state.distribuidores,response.data],
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro agregado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al agregar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    updateDistribuidor: async(id,formDistribuidor)=>{
        set({loading:true,error:null});
        try {
            const updateDistribuidor={
                nomDistribuidor:formDistribuidor.nomDistribuidor?.trim(),
                cuotaBasicaNormalD:formDistribuidor.cuotaBasicaNormalD,
                cuotaBasicaVariosD:formDistribuidor.cuotaBasicaVariosD,
                cuotaBasicaMotoD:formDistribuidor.cuotaBasicaMotoD,
                cuotaBasicaVidrioD:formDistribuidor.cuotaBasicaVidrioD,
                cuotaBasicaMineralesD:formDistribuidor.cuotaBasicaMineralesD,
                cuotaTodoRiesgoNormalD:formDistribuidor.cuotaTodoRiesgoNormalD,
                cuotaTodoRiesgoVariosD:formDistribuidor.cuotaTodoRiesgoVariosD,
                cuotaTodoRiesgoMotoD:formDistribuidor.cuotaTodoRiesgoMotoD,
                cuotaTodoRiesgoVidrioD:formDistribuidor.cuotaTodoRiesgoVidrioD,
                cuotaTodoRiesgoMineralesD:formDistribuidor.cuotaTodoRiesgoMineralesD,
            };
            const response = await axios.patch<tipoDataDistribuidor>(`${host.secret}/api/distribuidores/${id}`,updateDistribuidor,{withCredentials:true});
            set((state)=>({
                distribuidores:state.distribuidores.map((distribuidor)=>(distribuidor.idDistribuidor===id ? response.data:distribuidor)),
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro actualizado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al actualizar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    deleteDistribuidor: async(id)=>{
        set({loading:true,error:null});
        try {
            await axios.delete(`${host.secret}/api/distribuidores/${id}`,{withCredentials:true});
            set((state)=>({
                distribuidores:state.distribuidores.filter((distribuidor)=>(distribuidor.idDistribuidor!==id)),
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro eliminado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al eliminar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    clearAlert:()=>set({alert:null}),
}))