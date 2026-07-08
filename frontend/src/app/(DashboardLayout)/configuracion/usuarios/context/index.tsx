import  { create } from 'zustand';
import {tipoDataUsuario} from '../type/type-usuario'
import axios from 'axios';
import { host } from '@/app/(DashboardLayout)/host.constants';
import { tipoDataClienteBase } from '@/app/(DashboardLayout)/catalogos/cliente-base/type/type-cliente-base';

interface Alert {
    icon:string;
    type: 'success' | 'failure' | 'info';
    message:string;
}

// DEFINIMOS EL TIPO DE CONTEXTO
export type UsuarioStore = {
    usuarios: tipoDataUsuario[];
    loading: boolean;
    error:string | null;
    alert:Alert | null;
    getUsuario:() => Promise<void>;
    addUsuario: (formUsuario: Omit<tipoDataUsuario,'acciones'>) => Promise<void>;
    updateUsuario:(id:number,formUsuario: Omit<tipoDataUsuario,'acciones'>) => Promise<void>;
    deleteUsuario:(id:number) => Promise<void>;
    clearAlert: ()=>void
    getEmpresas:()=> Promise<void>;
    empresas:tipoDataClienteBase[];
};


//CREAMOS EL STORE CON ZUSTAND
export const useUsuarioStore=create<UsuarioStore>((set)=>({
    usuarios:[],
    loading:false,
    error:null,
    alert:null,
    getUsuario:async()=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataUsuario[]>(`${host.secret}/usuarios`,{withCredentials:true});
            set({
                usuarios:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    addUsuario: async(formUsuario)=>{
        set({loading:true,error:null});
        try {
            const addUsuario={
                nomUsuario:formUsuario.nomUsuario?.trim(),
                correoU:formUsuario.correoU?.trim(),
                passwordU:formUsuario.passwordU,
                idPerfilU:formUsuario.idPerfilU,
                idEmpresaU:formUsuario.idEmpresaU,
                btnCargaSafeLinkU:formUsuario.btnCargaSafeLinkU,
                btnCargaDeducibleSafeLinkU:formUsuario.btnCargaDeducibleSafeLinkU,
                btnContenedorSafeLinkU:formUsuario.btnContenedorSafeLinkU,
            };
            const response = await axios.post<tipoDataUsuario>(`${host.secret}/usuarios`,addUsuario,{withCredentials:true});
            set((state)=>({
                //usuarios:[...state.usuarios,response.data],
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro agregado con exito!'}
            }));
        } catch (error:any) {
            console.log(error)
            set({error:'Error al agregar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    updateUsuario: async(id,formUsuario)=>{
        set({loading:true,error:null});
        try {
            const updateUsuario={
                nomUsuario:formUsuario.nomUsuario?.trim(),
                idPerfilU:formUsuario.idPerfilU,
                idEmpresaU:formUsuario.idEmpresaU,
                btnCargaSafeLinkU:formUsuario.btnCargaSafeLinkU,
                btnCargaDeducibleSafeLinkU:formUsuario.btnCargaDeducibleSafeLinkU,
                btnContenedorSafeLinkU:formUsuario.btnContenedorSafeLinkU,
            };
            const response = await axios.patch<tipoDataUsuario>(`${host.secret}/usuarios/${id}`,updateUsuario,{withCredentials:true});
            set((state)=>({
                //usuarios:state.usuarios.map((usuario)=>(usuario.idUsuario===id ? response.data:usuario)),
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro actualizado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al actualizar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    deleteUsuario: async(id)=>{
        set({loading:true,error:null});
        try {
            await axios.delete(`${host.secret}/usuarios/${id}`,{withCredentials:true});
            set((state)=>({
                //usuarios:state.usuarios.filter((usuario)=>(usuario.idUsuario!==id)),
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
    getEmpresas:async()=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataClienteBase[]>(`${host.secret}/cliente-base`,{withCredentials:true});
            set({
                empresas:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    empresas:[],
}))