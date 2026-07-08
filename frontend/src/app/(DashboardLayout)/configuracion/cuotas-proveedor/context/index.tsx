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
export type ProveedorStore = {
    proveedor: tipoDataCuotasProveedor;
    loading: boolean;
    error:string | null;
    alert:Alert | null;
    getProveedor:() => Promise<void>;
    updateProveedor:(id:number,formProveedor: Omit<tipoDataCuotasProveedor,'acciones'>) => Promise<void>;
    clearAlert: ()=>void
};


//CREAMOS EL STORE CON ZUSTAND
export const useProveedorStore=create<ProveedorStore>((set)=>({
    proveedor:[],
    loading:false,
    error:null,
    alert:null,
    getProveedor:async()=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataCuotasProveedor>(`${host.secret}/cuotas-proveedor`,{withCredentials:true});
            set({
                proveedor:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    updateProveedor: async(id,formProveedor)=>{
        set({loading:true,error:null});
        try {
            const updateProveedor={
                nomCuotaProveedor:formProveedor.nomCuotaProveedor?.trim(),
                cuotaBasicaNormalProvCP:formProveedor.cuotaBasicaNormalProvCP,
                cuotaTodoRiesgoNormalProvCP:formProveedor.cuotaTodoRiesgoNormalProvCP,
                cuotaExpedicionNormalProvCP:formProveedor.cuotaExpedicionNormalProvCP,
                cuotaBasicaVariosProvCP:formProveedor.cuotaBasicaVariosProvCP,
                cuotaTodoRiesgoVariosProvCP:formProveedor.cuotaTodoRiesgoVariosProvCP,
                cuotaExpedicionVariosProvCP:formProveedor.cuotaExpedicionVariosProvCP,
                cuotaBasicaMotoProvCP:formProveedor.cuotaBasicaMotoProvCP,
                cuotaTodoRiesgoMotoProvCP:formProveedor.cuotaTodoRiesgoMotoProvCP,
                cuotaExpedicionMotoProvCP:formProveedor.cuotaExpedicionMotoProvCP,
                cuotaBasicaVidrioProvCP:formProveedor.cuotaBasicaVidrioProvCP,
                cuotaTodoRiesgoVidrioProvCP:formProveedor.cuotaTodoRiesgoVidrioProvCP,
                cuotaExpedicionVidrioProvCP:formProveedor.cuotaExpedicionVidrioProvCP,
                cuotaBasicaMineralesProvCP:formProveedor.cuotaBasicaMineralesProvCP,
                cuotaTodoRiesgoMineralesProvCP:formProveedor.cuotaTodoRiesgoMineralesProvCP,
                cuotaExpedicionMineralesProvCP:formProveedor.cuotaExpedicionMineralesProvCP,
                cuotaContenedoresProvCP:formProveedor.cuotaContenedoresProvCP,
                cuotaExpedicionContenedoresProvCP:formProveedor.cuotaExpedicionContenedoresProvCP,
                costoContenedorSecoUnoProvCP:formProveedor.costoContenedorSecoUnoProvCP,
                costoContenedorSecoDosProvCP:formProveedor.costoContenedorSecoDosProvCP,
                costoContenedorRefrigeradoProvCP:formProveedor.costoContenedorRefrigeradoProvCP,
                cuotaMinimaCargaProvCP:formProveedor.cuotaMinimaCargaProvCP,
            };

            const response = await axios.patch<tipoDataCuotasProveedor>(`${host.secret}/cuotas-proveedor/${id}`,updateProveedor,{withCredentials:true});
            set((state)=>({
                //proveedor:response.data,
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro actualizado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al actualizar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    clearAlert:()=>set({alert:null}),
}))