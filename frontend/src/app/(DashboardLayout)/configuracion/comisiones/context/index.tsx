import  { create } from 'zustand';
import {tipoDataComision,tipoDataRangoComision} from '../type/type-comision'
import axios from 'axios';
import { host } from '@/app/(DashboardLayout)/host.constants';

import { useHomeStore } from '@/app/(DashboardLayout)/home/context';

// DEFINIMOS EL TIPO DE CONTEXTO
export type ComisionStore = {
    comisiones: tipoDataComision[];
    getComisionEditar:(formSeguro: Omit<tipoDataComision,'acciones'> | null) => Promise<void>;
    comisionEditar: tipoDataComision | null;
    getComision:() => Promise<void>;
    addComision: (formComision: Omit<tipoDataComision,'acciones'>) => Promise<boolean>;
    updateComision:(id:number,formComision: Omit<tipoDataComision,'acciones'>) => Promise<boolean>;
    deleteComision:(id:number) => Promise<boolean>;

    //EXTRAS
    getRangoComision:(id:number | undefined)=> Promise<void>;
    getRangoComisionAdd:()=> Promise<void>;
    addRangoComision: (formRangoComision: Omit<tipoDataRangoComision,'acciones'>) => Promise<boolean>;
    addRangoComisionEdit: (formRangoComision: Omit<tipoDataRangoComision,'acciones'>,idComision:number) => Promise<boolean>;
    updateRangoComision:(id:number,formRangoComision: Omit<tipoDataRangoComision,'acciones'>) => Promise<boolean>;
    deleteRangoComision:(id:number) => Promise<boolean>;
    rangoComision:tipoDataRangoComision[];
};


//CREAMOS EL STORE CON ZUSTAND
export const useComisionStore=create<ComisionStore>((set,get)=>({
    comisiones:[],
    getComisionEditar:async(formComision)=>{
        set({
            comisionEditar:formComision
        });
    },
    comisionEditar:null,
    getComision:async()=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const response = await axios.get<tipoDataComision[]>(`${host.secret}/comisiones`,{withCredentials:true});

            set({
                comisiones:response.data,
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
                    message:error.response.data.message
                }
            });
        }
    },
    addComision: async(formComision)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const addComision={
                nomComisionC:formComision.nomComisionC?.trim(),
                idMonedaC:formComision.idMonedaC,
                comisionContenedorSecoC:formComision.comisionContenedorSecoC,
                isPorcentajeContenedorSecoC:Boolean(formComision.isPorcentajeContenedorSecoC),
                comisionContenedorRefrigeradoC:formComision.comisionContenedorRefrigeradoC,
                isPorcentajeContenedorRefrigeradoC:Boolean(formComision.isPorcentajeContenedorRefrigeradoC),
                comisionContenedorIsotanqueC:formComision.comisionContenedorIsotanqueC,
                isPorcentajeContenedorIsotanqueC:Boolean(formComision.isPorcentajeContenedorIsotanqueC),
            };

            const response = await axios.post<tipoDataComision>(`${host.secret}/comisiones`,addComision,{withCredentials:true});

            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro agregado con exito!'}
            });

            await get().getComision()

            return false;
        } catch (error:any) {
            useHomeStore.setState({
                loading:false,
                alert:{
                    icon:'ic:baseline-cancel',
                    type:'failure',
                    message:error.response.data.message
                }
            });

            return true;
        }
    },
    updateComision: async(id,formComision)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const updateComision={
                nomComisionC:formComision.nomComisionC?.trim(),
                idMonedaC:formComision.idMonedaC,
                comisionContenedorSecoC:formComision.comisionContenedorSecoC,
                isPorcentajeContenedorSecoC:Boolean(formComision.isPorcentajeContenedorSecoC),
                comisionContenedorRefrigeradoC:formComision.comisionContenedorRefrigeradoC,
                isPorcentajeContenedorRefrigeradoC:Boolean(formComision.isPorcentajeContenedorRefrigeradoC),
                comisionContenedorIsotanqueC:formComision.comisionContenedorIsotanqueC,
                isPorcentajeContenedorIsotanqueC:Boolean(formComision.isPorcentajeContenedorIsotanqueC),
            };

            const response = await axios.patch<tipoDataComision>(`${host.secret}/comisiones/${id}`,updateComision,{withCredentials:true});

            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro actualizado con exito!'}
            });

            await get().getComision()

            return false;
        } catch (error:any) {
            useHomeStore.setState({
                loading:false,
                alert:{
                    icon:'ic:baseline-cancel',
                    type:'failure',
                    message:error.response.data.message
                }
            });

            return true;
        }
    },
    deleteComision: async(id)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            await axios.delete(`${host.secret}/comisiones/${id}`,{withCredentials:true});

            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro eliminado con exito!'}
            });

            await get().getComision();

            return false;
        } catch (error:any) {
            useHomeStore.setState({
                loading:false,
                alert:{
                    icon:'ic:baseline-cancel',
                    type:'failure',
                    message:error.response.data.message
                }
            });

            return true;
        }
    },

    //EXTRAS
    getRangoComision:async(id)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const response = await axios.get<tipoDataRangoComision[]>(`${host.secret}/rango-comision/${id}`,{withCredentials:true});

            set({
                rangoComision:response.data,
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
                    message:error.response.data.message
                }
            });
        }
    },
    getRangoComisionAdd:async()=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const response = await axios.get<tipoDataRangoComision[]>(`${host.secret}/rango-comision`,{withCredentials:true});

            set({
                rangoComision:response.data,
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
                    message:error.response.data.message
                }
            });
        }
    },
    addRangoComision: async(formRangoComision)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const addRangoComision={
                idComisionRC:0,
                idTipoSeguroRC:formRangoComision.idTipoSeguroRC,
                vendidoUnoRC:formRangoComision.vendidoUnoRC,
                vendidoDosRC:formRangoComision.vendidoDosRC,
                comisionRangoRC:formRangoComision.comisionRangoRC,
                isPorcentajeRangoRC:Boolean(formRangoComision.isPorcentajeRangoRC),
                idUsuarioRC:0,
            };

            const response = await axios.post<tipoDataRangoComision>(`${host.secret}/rango-comision`,addRangoComision,{withCredentials:true});

            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro agregado con exito!'}
            });

            return false;
        } catch (error:any) {
            useHomeStore.setState({
                loading:false,
                alert:{
                    icon:'ic:baseline-cancel',
                    type:'failure',
                    message:error.response.data.message
                }
            });

            return true;
        }
    },
    addRangoComisionEdit: async(formRangoComision,idComision:number)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const addRangoComision={
                idComisionRC:idComision,
                idTipoSeguroRC:formRangoComision.idTipoSeguroRC,
                vendidoUnoRC:formRangoComision.vendidoUnoRC,
                vendidoDosRC:formRangoComision.vendidoDosRC,
                comisionRangoRC:formRangoComision.comisionRangoRC,
                isPorcentajeRangoRC:Boolean(formRangoComision.isPorcentajeRangoRC),
                idUsuarioRC:0,
            };

            const response = await axios.post<tipoDataRangoComision>(`${host.secret}/rango-comision/update`,addRangoComision,{withCredentials:true});

            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro agregado con exito!'}
            });

            return false;
        } catch (error:any) {
            useHomeStore.setState({
                loading:false,
                alert:{
                    icon:'ic:baseline-cancel',
                    type:'failure',
                    message:error.response.data.message
                }
            });

            return true;
        }
    },
    updateRangoComision: async(id,formRangoComision)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const updateRangoComision={
                idTipoSeguroRC:formRangoComision.idTipoSeguroRC,
                vendidoUnoRC:formRangoComision.vendidoUnoRC,
                vendidoDosRC:formRangoComision.vendidoDosRC,
                comisionRangoRC:formRangoComision.comisionRangoRC,
                isPorcentajeRangoRC:Boolean(formRangoComision.isPorcentajeRangoRC),
            };

            const response = await axios.patch<tipoDataRangoComision>(`${host.secret}/rango-comision/${id}`,updateRangoComision,{withCredentials:true});
            
            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro actualizado con exito!'}
            });

            return false;
        } catch (error:any) {
            useHomeStore.setState({
                loading:false,
                alert:{
                    icon:'ic:baseline-cancel',
                    type:'failure',
                    message:error.response.data.message
                }
            });

            return true;
        }
    },
    deleteRangoComision: async(id)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            await axios.delete(`${host.secret}/rango-comision/${id}`,{withCredentials:true});
            
            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro eliminado con exito!'}
            });

            return false;
        } catch (error:any) {
            useHomeStore.setState({
                loading:false,
                alert:{
                    icon:'ic:baseline-cancel',
                    type:'failure',
                    message:error.response.data.message
                }
            });

            return true;
        }
    },
    rangoComision:[],
}))