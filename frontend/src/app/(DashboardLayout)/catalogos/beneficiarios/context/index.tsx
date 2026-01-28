import  { create } from 'zustand';
import {tipoDataBeneficiario} from '../type/type-beneficiario'
import axios from 'axios';
import { host } from '@/app/(DashboardLayout)/host.constants';
import { tipoDataPais } from '@/app/(DashboardLayout)/types/pais/type-pais';
import { tipoDataEstado } from '@/app/(DashboardLayout)/types/estado/type-estado';
import { tipoDataMunicipio } from '@/app/(DashboardLayout)/types/municipio/type-municipio';
import { tipoDataCodigoPostal } from '@/app/(DashboardLayout)/types/codigo-postal/type-codigo-postal';
import { tipoDataClienteBase } from '../../cliente-base/type/type-cliente-base';

interface Alert {
    icon:string;
    type: 'success' | 'failure' | 'info';
    message:string;
}

// DEFINIMOS EL TIPO DE CONTEXTO
export type BeneficiarioStore = {
    beneficiarios: tipoDataBeneficiario[];
    loading: boolean;
    error:string | null;
    alert:Alert | null;
    getBeneficiario:() => Promise<void>;
    getMisBeneficiario:(id:number) => Promise<void>;
    addBeneficiario: (formBeneficiario: Omit<tipoDataBeneficiario,'acciones'>) => Promise<void>;
    updateBeneficiario:(id:number,formBeneficiario: Omit<tipoDataBeneficiario,'acciones'>) => Promise<void>;
    deleteBeneficiario:(id:number) => Promise<void>;
    clearAlert: ()=>void
    //EXTRAS
    getClientesBase:()=> Promise<void>;    
    addClienteBaseB: (formClienteBase: Omit<tipoDataClienteBase,'acciones'>) => Promise<void>;
    clientesBase:tipoDataClienteBase[];
    getPaises:()=> Promise<void>;
    paises:tipoDataPais[];
    getEstados:()=> Promise<void>;
    estados:tipoDataEstado[];
    getMunicipios:()=> Promise<void>;
    municipios:tipoDataMunicipio[];
    getCodigosPostal:()=> Promise<void>;
    codigosPostal:tipoDataCodigoPostal[];
};


//CREAMOS EL STORE CON ZUSTAND
export const useBeneficiarioStore=create<BeneficiarioStore>((set)=>({
    beneficiarios:[],
    loading:false,
    error:null,
    alert:null,
    getBeneficiario:async()=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataBeneficiario[]>(`${host.secret}/api/beneficiarios`,{withCredentials:true});
            set({
                beneficiarios:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    getMisBeneficiario:async(id:number)=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataBeneficiario[]>(`${host.secret}/api/beneficiarios/${id}`,{withCredentials:true});
            set({
                beneficiarios:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    addBeneficiario: async(formBeneficiario)=>{
        set({loading:true,error:null});
        try {
            const addBeneficiario={
                idClienteBaseB:formBeneficiario.idClienteBaseB,
                nomBeneficiario:formBeneficiario.nomBeneficiario?.trim(),
                rfcB:formBeneficiario.rfcB?.trim(),
                codigoPostalB:formBeneficiario.codigoPostalB?.trim(),
                paisB:formBeneficiario.paisB?.trim(),
                estadoB:formBeneficiario.estadoB?.trim(),
                municipioB:formBeneficiario.municipioB?.trim(),
                coloniaB:formBeneficiario.coloniaB?.trim(),
                calleB:formBeneficiario.calleB?.trim(),
                numExteriorB:formBeneficiario.numExteriorB?.trim(),
                numInteriorB:formBeneficiario.numInteriorB?.trim(),
                idUsuarioB:0
            };
            const response = await axios.post<tipoDataBeneficiario>(`${host.secret}/api/beneficiarios`,addBeneficiario,{withCredentials:true});
            set((state)=>({
                beneficiarios:[...state.beneficiarios,response.data],
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro agregado con exito!'}
            }));
        } catch (error:any) {
            console.log(error)
            set({error:'Error al agregar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    updateBeneficiario: async(id,formBeneficiario)=>{
        set({loading:true,error:null});
        try {
            const updateBeneficiario={
                idClienteBaseB:formBeneficiario.idClienteBaseB,
                nomBeneficiario:formBeneficiario.nomBeneficiario?.trim(),
                rfcB:formBeneficiario.rfcB?.trim(),
                codigoPostalB:formBeneficiario.codigoPostalB?.trim(),
                paisB:formBeneficiario.paisB?.trim(),
                estadoB:formBeneficiario.estadoB?.trim(),
                municipioB:formBeneficiario.municipioB?.trim(),
                coloniaB:formBeneficiario.coloniaB?.trim(),
                calleB:formBeneficiario.calleB?.trim(),
                numExteriorB:formBeneficiario.numExteriorB?.trim(),
                numInteriorB:formBeneficiario.numInteriorB?.trim(),
            };
            const response = await axios.patch<tipoDataBeneficiario>(`${host.secret}/api/beneficiarios/${id}`,updateBeneficiario,{withCredentials:true});
            set((state)=>({
                beneficiarios:state.beneficiarios.map((beneficiario)=>(beneficiario.idBeneficiario===id ? response.data:beneficiario)),
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro actualizado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al actualizar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    deleteBeneficiario: async(id)=>{
        set({loading:true,error:null});
        try {
            await axios.delete(`${host.secret}/api/beneficiarios/${id}`,{withCredentials:true});
            set((state)=>({
                beneficiarios:state.beneficiarios.filter((beneficiario)=>(beneficiario.idBeneficiario!==id)),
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
    getClientesBase:async()=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataClienteBase[]>(`${host.secret}/api/cliente-base`,{withCredentials:true});
            set({
                clientesBase:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    addClienteBaseB: async(formClienteBase)=>{
        set({loading:true,error:null});
        try {
            const addClienteBase={
                nomClienteBase:formClienteBase.nomClienteBase?.trim(),
            };
            const response = await axios.post<tipoDataClienteBase>(`${host.secret}/api/cliente-base`,addClienteBase,{withCredentials:true});
            set((state)=>({
                /* clientesBase:[...state.clientesBase,response.data], */
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro agregado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al agregar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    clientesBase:[],
    getPaises:async()=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataPais[]>(`${host.secret}/api/paises`,{withCredentials:true});
            set({
                paises:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    paises:[],
    getEstados:async()=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataEstado[]>(`${host.secret}/api/estados`,{withCredentials:true});
            set({
                estados:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    estados:[],
    getMunicipios:async()=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataMunicipio[]>(`${host.secret}/api/municipios`,{withCredentials:true});
            set({
                municipios:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    municipios:[],
    getCodigosPostal:async()=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataCodigoPostal[]>(`${host.secret}/api/codigo-postal`,{withCredentials:true});
            set({
                codigosPostal:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    codigosPostal:[],
}))