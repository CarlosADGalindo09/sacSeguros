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
    reenviarAcceso:(id:number) => Promise<void>;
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
                idPerfilU:formUsuario.idPerfilU,
                idEmpresaU:formUsuario.idEmpresaU,
            };

            const response = await axios.post<{ correoEnviado?: boolean; message?: string }>(`${host.secret}/usuarios`,addUsuario,{withCredentials:true});

            //SEG-17: EL ALTA SE GUARDA AUNQUE FALLE EL CORREO; EN ESE CASO SE AVISA PARA REENVIARLO DESDE LA LISTA
            const correoEnviado = response.data?.correoEnviado !== false;
            useHomeStore.setState({
                loading:false,
                alert: correoEnviado
                    ? {icon:'solar:verified-check-bold',type:'success',message:response.data?.message || 'Registro agregado con exito!'}
                    : {icon:'solar:danger-triangle-outline',type:'info',message:response.data?.message || 'El usuario se creó, pero no se pudo enviar el correo'}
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
    reenviarAcceso: async(id)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const response = await axios.post<{ message: string }>(`${host.secret}/usuarios/${id}/reenviar-acceso`,{},{withCredentials:true});

            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:response.data.message}
            });

            await get().getUsuario();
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