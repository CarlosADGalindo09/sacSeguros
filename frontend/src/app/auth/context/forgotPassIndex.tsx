import  { create } from 'zustand';
import axios from 'axios';
import { host } from '@/app/(DashboardLayout)/host.constants';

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
            const response = await axios.post<string>(`${host.secret}/usuarios/forgotPassword`,correo,{withCredentials:true});
            set((state)=>({
                email:true,
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Se envio email con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al agregar el registro',loading:false,email:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    clearAlert:()=>set({alert:null})
}))