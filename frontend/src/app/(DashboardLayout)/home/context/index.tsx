import  { create } from 'zustand';
import {tipoDataImagen,tipoDataPdf} from '../type/type-home'
import axios from 'axios';
import { host } from '@/app/(DashboardLayout)/host.constants';
import { tipoDataUsuario } from '../../configuracion/usuarios/type/type-usuario';

interface Alert {
    icon:string;
    type: 'success' | 'failure' | 'info';
    message:string;
}

// DEFINIMOS EL TIPO DE CONTEXTO
export type HomeStore = {
    imagenes: tipoDataImagen[];
    pdfs: tipoDataPdf[];
    loading: boolean;
    error:string | null;
    alert:Alert | null;
    getImagen:() => Promise<void>;
    getPdf:() => Promise<void>;
    addImagen: (formMoneda: Omit<tipoDataImagen,'acciones'>) => Promise<void>;
    addPdf: (formMoneda: Omit<tipoDataPdf,'acciones'>) => Promise<void>;
    deleteImagen:(id:number) => Promise<void>;
    deletePdf:(id:number) => Promise<void>;
    clearAlert: ()=>void;
    verifyConfirmTermino:(id:number) => Promise<void>;
    confirmado:tipoDataUsuario;
    confirmTermino:(id:number) => Promise<void>;
};


//CREAMOS EL STORE CON ZUSTAND
export const useHomeStore=create<HomeStore>((set)=>({
    imagenes:[],
    pdfs:[],
    loading:false,
    error:null,
    alert:null,
    getImagen:async()=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataImagen[]>(`${host.secret}/api/home/img`,{withCredentials:true});
            set({
                imagenes:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    getPdf:async()=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataPdf[]>(`${host.secret}/api/home/pdf`,{withCredentials:true});
            set({
                pdfs:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    addImagen: async(formImagen)=>{
        set({loading:true,error:null});
        try {
            const addImagen={fileImagen:formImagen.fileImagen,nomImagen:formImagen.nomImagen?.trim()};
            const response = await axios.post<tipoDataImagen>(`${host.secret}/api/home/img`,addImagen,{headers:{'Content-Type':'multipart/form-data'},withCredentials:true});

            set((state)=>({
                imagenes:[...state.imagenes,response.data],
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro agregado con exito!'}
            }));
        } catch (error:any) {
            console.log(error)
            set({error:'Error al agregar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    addPdf: async(formPdf)=>{
        set({loading:true,error:null});
        try {
            const addPdf={filePdf:formPdf.filePdf,nomPdf:formPdf.nomPdf?.trim()};
            const response = await axios.post<tipoDataPdf>(`${host.secret}/api/home/pdf`,addPdf,{headers:{'Content-Type':'multipart/form-data'},withCredentials:true});
            set((state)=>({
                pdfs:[...state.pdfs,response.data],
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro agregado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al agregar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    deleteImagen: async(id)=>{
        set({loading:true,error:null});
        try {
            await axios.delete(`${host.secret}/api/home/img/${id}`,{withCredentials:true});
            set((state)=>({
                imagenes:state.imagenes.filter((imagen)=>(imagen.idImagen!==id)),
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro eliminado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al eliminar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    deletePdf: async(id)=>{
        set({loading:true,error:null});
        try {
            await axios.delete(`${host.secret}/api/home/pdf/${id}`,{withCredentials:true});
            set((state)=>({
                pdfs:state.pdfs.filter((pdf)=>(pdf.idPdf!==id)),
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro eliminado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al eliminar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    clearAlert:()=>set({alert:null}),
    verifyConfirmTermino: async(id)=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataUsuario>(`${host.secret}/api/usuarios/verifyConfirm/${id}`,{withCredentials:true});
            set(()=>({
                confirmado:response.data,
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Aceptaste los terminos con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al eliminar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    confirmado:[],
    confirmTermino: async(id)=>{
        set({loading:true,error:null});
        try {
            const updateUser={primeraVezU:0};
            await axios.patch<tipoDataUsuario>(`${host.secret}/api/usuarios/confirm/${id}`,updateUser,{withCredentials:true});
            set(()=>({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Aceptaste los terminos con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al eliminar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
}))
