import  { create } from 'zustand';
import {tipoDataUsuario} from '../type/type-usuario'
import axios from 'axios';
import { host } from '@/app/(DashboardLayout)/host.constants';
import { useHomeStore } from '@/app/(DashboardLayout)/home/context';
import { getErrorMessage } from '@/lib/http';


// DEFINIMOS EL TIPO DE CONTEXTO
export type UsuarioStore = {
    usuarios: tipoDataUsuario[];
    getUsuario:() => Promise<void>;
    addUsuario: (formUsuario: Omit<tipoDataUsuario,'acciones'>) => Promise<boolean>;
    updateUsuario:(id:number,formUsuario: Omit<tipoDataUsuario,'acciones'>) => Promise<boolean>;
    deleteUsuario:(id:number) => Promise<boolean>;
};


//CREAMOS EL STORE CON ZUSTAND
export const useUsuarioStore=create<UsuarioStore>((set,get)=>({
    usuarios:[],
    getUsuario:async()=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const response = await axios.get<tipoDataUsuario[]>(`${host.secret}/usuarios`,{withCredentials:true});

            set({
                usuarios:response.data,
            });

            useHomeStore.setState({
                loading:false,
            });
        } catch (error:any) {
            useHomeStore.setState({
                loading:false,
                alert:{
                    icon:'ic:baseline-cancel',
                    type:'failure',
                    message:getErrorMessage(error)
                }
            });
        }
    },
    addUsuario: async(formUsuario)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const addUsuario={
                nomUsuario:formUsuario.nomUsuario?.trim(),
                correoU:formUsuario.correoU?.trim(),
                passwordU:formUsuario.passwordU,
                idPerfilU:formUsuario.idPerfilU,
                idEmpresaU:formUsuario.idEmpresaU,
            };

            const response = await axios.post<tipoDataUsuario>(`${host.secret}/usuarios`,addUsuario,{withCredentials:true});

            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro agregado con exito!'}
            });

            await get().getUsuario();

            return false;
        } catch (error:any) {
            useHomeStore.setState({
                loading:false,
                alert:{
                    icon:'ic:baseline-cancel',
                    type:'failure',
                    message:getErrorMessage(error)
                }
            });

            return true;
        }
    },
    updateUsuario: async(id,formUsuario)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const updateUsuario={
                nomUsuario:formUsuario.nomUsuario?.trim(),
                idPerfilU:formUsuario.idPerfilU,
                idEmpresaU:formUsuario.idEmpresaU,
            };

            const response = await axios.patch<tipoDataUsuario>(`${host.secret}/usuarios/${id}`,updateUsuario,{withCredentials:true});

            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro actualizado con exito!'}
            });

            await get().getUsuario();

            return false;
        } catch (error:any) {
            useHomeStore.setState({
                loading:false,
                alert:{
                    icon:'ic:baseline-cancel',
                    type:'failure',
                    message:getErrorMessage(error)
                }
            });

            return true;
        }
    },
    deleteUsuario: async(id)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            await axios.delete(`${host.secret}/usuarios/${id}`,{withCredentials:true});
            
            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro eliminado con exito!'}
            });

            await get().getUsuario();

            return false;
        } catch (error:any) {
            useHomeStore.setState({
                loading:false,
                alert:{
                    icon:'ic:baseline-cancel',
                    type:'failure',
                    message:getErrorMessage(error)
                }
            });

            return true;
        }
    },
}))