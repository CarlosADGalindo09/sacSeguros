import  { create } from 'zustand';
import axios from 'axios';
import { host } from '@/app/(DashboardLayout)/host.constants';

interface Alert {
    icon:string;
    type: 'success' | 'failure' | 'info';
    message:string;
}

// DEFINIMOS EL TIPO DE CONTEXTO
export type ContrasenasStore = {
    loading: boolean;
    error:string | null;
    alert:Alert | null;
    updateContrasenaSac:(id:number,password: string) => Promise<void>;
    updateContrasenaSafe:(id:number,password: string) => Promise<void>;
    logoutUser:() => Promise<void>;
    clearAlert: ()=>void
};


//CREAMOS EL STORE CON ZUSTAND
export const useContrasenasStore=create<ContrasenasStore>((set)=>({
    loading:false,
    error:null,
    alert:null,
    updateContrasenaSac: async(id,passwordU)=>{
        set({loading:true,error:null});
        try {
            const updateContrasena={passwordU:passwordU?.trim()};
            const response = await axios.patch(`${host.secret}/usuarios/${id}`,updateContrasena,{withCredentials:true});
            set((state)=>({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Contraseña actualizada con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al actualizar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    updateContrasenaSafe: async(id,contrasenaSafeLinkU)=>{
        set({loading:true,error:null});
        try {
            const updateContrasena={contrasenaSafeLinkU:contrasenaSafeLinkU?.trim()};
            const response = await axios.patch(`${host.secret}/usuarios/${id}`,updateContrasena,{withCredentials:true});
            set((state)=>({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Contraseña actualizada con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al actualizar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    logoutUser:async()=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get(`${host.secret}/auth/logout`,{withCredentials:true});
            if(response.data.message==='sesion_cerrada'){
                set({
                    loading:false
                });
            }
            
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    clearAlert:()=>set({alert:null})
}))