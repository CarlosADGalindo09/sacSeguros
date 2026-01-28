import  { create } from 'zustand';
import { tipoDataCuotasProveedor } from '../type/type-cuotas-proveedor'; 
import axios from 'axios';
import { host } from '@/app/(DashboardLayout)/host.constants';

interface Alert {
    icon:string;
    type: 'success' | 'failure' | 'info';
    message:string;
}

// DEFINIMOS EL TIPO DE CONTEXTO
export type CuotasProveedorStore = {
    cuotasProveedor: tipoDataCuotasProveedor[];
    loading: boolean;
    error:string | null;
    alert:Alert | null;
    getCuotasProveedor:() => Promise<void>;
    addCuotasProveedor: (formCuotasProveedor: Omit<tipoDataCuotasProveedor,'acciones'>) => Promise<void>;
    updateCuotasProveedor:(id:number,formCuotasProveedor: Omit<tipoDataCuotasProveedor,'acciones'>) => Promise<void>;
    deleteCuotasProveedor:(id:number) => Promise<void>;
    clearAlert: ()=>void
};


//CREAMOS EL STORE CON ZUSTAND
export const useCuotasProveedorStore=create<CuotasProveedorStore>((set)=>({
    cuotasProveedor:[],
    loading:false,
    error:null,
    alert:null,
    getCuotasProveedor:async()=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataCuotasProveedor[]>(`${host.secret}/api/cuotas-proveedor`,{withCredentials:true});
            set({
                cuotasProveedor:response.data,
                loading:false
            });
        } catch (error:any) {
            console.log(error)
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    addCuotasProveedor: async(formCuotasProveedor)=>{
        set({loading:true,error:null});
        try {
            const addCuotasProveedor={
                nomCuotaProveedor:formCuotasProveedor.nomCuotaProveedor?.trim(),
                cuotaBasicaNormalProvCP:formCuotasProveedor.cuotaBasicaNormalProvCP,
                cuotaTodoRiesgoNormalProvCP:formCuotasProveedor.cuotaTodoRiesgoNormalProvCP,
                cuotaExpedicionNormalProvCP:formCuotasProveedor.cuotaExpedicionNormalProvCP,
                cuotaBasicaVariosProvCP:formCuotasProveedor.cuotaBasicaVariosProvCP,
                cuotaTodoRiesgoVariosProvCP:formCuotasProveedor.cuotaTodoRiesgoVariosProvCP,
                cuotaExpedicionVariosProvCP:formCuotasProveedor.cuotaExpedicionVariosProvCP,
                cuotaBasicaMotoProvCP:formCuotasProveedor.cuotaBasicaMotoProvCP,
                cuotaTodoRiesgoMotoProvCP:formCuotasProveedor.cuotaTodoRiesgoMotoProvCP,
                cuotaExpedicionMotoProvCP:formCuotasProveedor.cuotaExpedicionMotoProvCP,
                cuotaBasicaVidrioProvCP:formCuotasProveedor.cuotaBasicaVidrioProvCP,
                cuotaTodoRiesgoVidrioProvCP:formCuotasProveedor.cuotaTodoRiesgoVidrioProvCP,
                cuotaExpedicionVidrioProvCP:formCuotasProveedor.cuotaExpedicionVidrioProvCP,
                cuotaBasicaMineralesProvCP:formCuotasProveedor.cuotaBasicaMineralesProvCP,
                cuotaTodoRiesgoMineralesProvCP:formCuotasProveedor.cuotaTodoRiesgoMineralesProvCP,
                cuotaExpedicionMineralesProvCP:formCuotasProveedor.cuotaExpedicionMineralesProvCP,
                cuotaContenedoresProvCP:formCuotasProveedor.cuotaContenedoresProvCP,
                cuotaExpedicionContenedoresProvCP:formCuotasProveedor.cuotaExpedicionContenedoresProvCP,
                cuotaMinimaCargaProvCP:formCuotasProveedor.cuotaMinimaCargaProvCP,
            };
            const response = await axios.post<tipoDataCuotasProveedor>(`${host.secret}/api/cuotas-proveedor`,addCuotasProveedor,{withCredentials:true});
            set((state)=>({
                cuotasProveedor:[...state.cuotasProveedor,response.data],
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro agregado con exito!'}
            }));
        } catch (error:any) {
            console.log(error)
            set({error:'Error al agregar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    updateCuotasProveedor: async(id,formCuotasProveedor)=>{
        set({loading:true,error:null});
        try {
            const updateCuotasProveedor={
                nomCuotaProveedor:formCuotasProveedor.nomCuotaProveedor?.trim(),
                cuotaBasicaNormalProvCP:formCuotasProveedor.cuotaBasicaNormalProvCP,
                cuotaTodoRiesgoNormalProvCP:formCuotasProveedor.cuotaTodoRiesgoNormalProvCP,
                cuotaExpedicionNormalProvCP:formCuotasProveedor.cuotaExpedicionNormalProvCP,
                cuotaBasicaVariosProvCP:formCuotasProveedor.cuotaBasicaVariosProvCP,
                cuotaTodoRiesgoVariosProvCP:formCuotasProveedor.cuotaTodoRiesgoVariosProvCP,
                cuotaExpedicionVariosProvCP:formCuotasProveedor.cuotaExpedicionVariosProvCP,
                cuotaBasicaMotoProvCP:formCuotasProveedor.cuotaBasicaMotoProvCP,
                cuotaTodoRiesgoMotoProvCP:formCuotasProveedor.cuotaTodoRiesgoMotoProvCP,
                cuotaExpedicionMotoProvCP:formCuotasProveedor.cuotaExpedicionMotoProvCP,
                cuotaBasicaVidrioProvCP:formCuotasProveedor.cuotaBasicaVidrioProvCP,
                cuotaTodoRiesgoVidrioProvCP:formCuotasProveedor.cuotaTodoRiesgoVidrioProvCP,
                cuotaExpedicionVidrioProvCP:formCuotasProveedor.cuotaExpedicionVidrioProvCP,
                cuotaBasicaMineralesProvCP:formCuotasProveedor.cuotaBasicaMineralesProvCP,
                cuotaTodoRiesgoMineralesProvCP:formCuotasProveedor.cuotaTodoRiesgoMineralesProvCP,
                cuotaExpedicionMineralesProvCP:formCuotasProveedor.cuotaExpedicionMineralesProvCP,
                cuotaContenedoresProvCP:formCuotasProveedor.cuotaContenedoresProvCP,
                cuotaExpedicionContenedoresProvCP:formCuotasProveedor.cuotaExpedicionContenedoresProvCP,
                cuotaMinimaCargaProvCP:formCuotasProveedor.cuotaMinimaCargaProvCP,
            };
            const response = await axios.patch<tipoDataCuotasProveedor>(`${host.secret}/api/cuotas-proveedor/${id}`,updateCuotasProveedor,{withCredentials:true});
            set((state)=>({
                cuotasProveedor:state.cuotasProveedor.map((cuotasProveedor)=>(cuotasProveedor.idCuotaProveedor===id ? response.data:cuotasProveedor)),
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro actualizado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al actualizar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    deleteCuotasProveedor: async(id)=>{
        set({loading:true,error:null});
        try {
            await axios.delete(`${host.secret}/api/cuotas-proveedor/${id}`,{withCredentials:true});
            set((state)=>({
                cuotasProveedor:state.cuotasProveedor.filter((cuotasProveedor)=>(cuotasProveedor.idCuotaProveedor!==id)),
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