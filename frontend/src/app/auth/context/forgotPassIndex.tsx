import  { create } from 'zustand';
import axios from 'axios';
import { host } from '@/app/(DashboardLayout)/host.constants';
import { getErrorMessage } from '@/lib/http';

interface Alert {
    icon:string;
    type: 'success' | 'failure' | 'info';
    message:string;
}

// DEFINIMOS EL TIPO DE CONTEXTO
export type ForgotPassStore = {
    email: boolean;
    loading: boolean;
    error:string | null;
    alert:Alert | null;
    forgotPassword: (email: string) => Promise<void>;
    validarEnlace: (token: string) => Promise<string | null>;
    restablecerPassword: (token: string, passwordU: string) => Promise<boolean>;
    clearAlert: ()=>void
};


//CREAMOS EL STORE CON ZUSTAND
export const useForgotPassStore=create<ForgotPassStore>((set)=>({
    email:false,
    loading:false,
    error:null,
    alert:null,
    forgotPassword: async(email)=>{
        set({loading:true,error:null});
        try {
            const correo={correoU:email}
            const response = await axios.post<{message:string}>(`${host.secret}/usuarios/forgotPassword`,correo,{withCredentials:true});
            set({
                email:true,
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:response.data.message}
            });
        } catch (error:any) {
            set({error:'Error al agregar el registro',loading:false,email:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:getErrorMessage(error)}});
        }
    },
    //REGRESA null SI EL ENLACE SIGUE VIGENTE, O EL MENSAJE DE ERROR
    validarEnlace: async(token)=>{
        try {
            await axios.post(`${host.secret}/usuarios/reset-password/validar`,{token});
            return null;
        } catch (error) {
            return getErrorMessage(error);
        }
    },
    restablecerPassword: async(token,passwordU)=>{
        set({loading:true,error:null});
        try {
            const response = await axios.post<{message:string}>(`${host.secret}/usuarios/reset-password`,{token,passwordU});
            set({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:response.data.message}
            });
            return true;
        } catch (error) {
            set({loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:getErrorMessage(error)}});
            return false;
        }
    },
    clearAlert:()=>set({alert:null})
}))