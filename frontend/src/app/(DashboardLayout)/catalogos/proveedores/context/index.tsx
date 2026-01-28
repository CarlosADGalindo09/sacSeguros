import  { create } from 'zustand';
import {tipoDataProveedor} from '../type/type-proveedor'
import axios from 'axios';
import { host } from '@/app/(DashboardLayout)/host.constants';
import { tipoDataRegimenFiscal } from '@/app/(DashboardLayout)/types/regimen-fiscal/type-regimen-fiscal';
import { tipoDataFormaPago } from '@/app/(DashboardLayout)/types/forma-pago/type-forma-pago';
import { tipoDataPais } from '@/app/(DashboardLayout)/types/pais/type-pais';
import { tipoDataEstado } from '@/app/(DashboardLayout)/types/estado/type-estado';
import { tipoDataMunicipio } from '@/app/(DashboardLayout)/types/municipio/type-municipio';
import { tipoDataCodigoPostal } from '@/app/(DashboardLayout)/types/codigo-postal/type-codigo-postal';

interface Alert {
    icon:string;
    type: 'success' | 'failure' | 'info';
    message:string;
}

// DEFINIMOS EL TIPO DE CONTEXTO
export type ProveedorStore = {
    proveedores: tipoDataProveedor[];
    loading: boolean;
    error:string | null;
    alert:Alert | null;
    getProveedor:() => Promise<void>;
    addProveedor: (formProveedor: Omit<tipoDataProveedor,'acciones'>) => Promise<void>;
    updateProveedor:(id:number,formProveedor: Omit<tipoDataProveedor,'acciones'>) => Promise<void>;
    deleteProveedor:(id:number) => Promise<void>;
    clearAlert: ()=>void
    //EXTRAS
    getRegimenesFiscal:()=> Promise<void>;
    regimenesFiscal:tipoDataRegimenFiscal[];
    getFormasPago:()=> Promise<void>;
    formasPago:tipoDataFormaPago[];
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
export const useProveedorStore=create<ProveedorStore>((set)=>({
    proveedores:[],
    loading:false,
    error:null,
    alert:null,
    getProveedor:async()=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataProveedor[]>(`${host.secret}/api/proveedores`,{withCredentials:true});
            set({
                proveedores:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    addProveedor: async(formProveedor)=>{
        set({loading:true,error:null});
        try {
            const addProveedor={
                nomProveedor:formProveedor.nomProveedor?.trim(),
                rfcP:formProveedor.rfcP?.trim(),
                idRegimenFiscalP:formProveedor.idRegimenFiscalP,
                idFormaPagoP:formProveedor.idFormaPagoP,
                correoP:formProveedor.correoP?.trim(),
                codigoPostalP:formProveedor.codigoPostalP?.trim(),
                paisP:formProveedor.paisP?.trim(),
                estadoP:formProveedor.estadoP?.trim(),
                municipioP:formProveedor.municipioP?.trim(),
                coloniaP:formProveedor.coloniaP?.trim(),
                calleP:formProveedor.calleP?.trim(),
                numExteriorP:formProveedor.numExteriorP?.trim(),
                numInteriorP:formProveedor.numInteriorP?.trim(),
            };
            const response = await axios.post<tipoDataProveedor>(`${host.secret}/api/proveedores`,addProveedor,{withCredentials:true});
            set((state)=>({
                proveedores:[...state.proveedores,response.data],
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro agregado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al agregar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    updateProveedor: async(id,formProveedor)=>{
        set({loading:true,error:null});
        try {
            const updateProveedor={
                nomProveedor:formProveedor.nomProveedor?.trim(),
                rfcP:formProveedor.rfcP?.trim(),
                idRegimenFiscalP:formProveedor.idRegimenFiscalP,
                idFormaPagoP:formProveedor.idFormaPagoP,
                correoP:formProveedor.correoP?.trim(),
                codigoPostalP:formProveedor.codigoPostalP?.trim(),
                paisP:formProveedor.paisP?.trim(),
                estadoP:formProveedor.estadoP?.trim(),
                municipioP:formProveedor.municipioP?.trim(),
                coloniaP:formProveedor.coloniaP?.trim(),
                calleP:formProveedor.calleP?.trim(),
                numExteriorP:formProveedor.numExteriorP?.trim(),
                numInteriorP:formProveedor.numInteriorP?.trim(),
            };
            const response = await axios.patch<tipoDataProveedor>(`${host.secret}/api/proveedores/${id}`,updateProveedor,{withCredentials:true});
            set((state)=>({
                proveedores:state.proveedores.map((proveedor)=>(proveedor.idProveedor===id ? response.data:proveedor)),
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro actualizado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al actualizar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    deleteProveedor: async(id)=>{
        set({loading:true,error:null});
        try {
            await axios.delete(`${host.secret}/api/proveedores/${id}`,{withCredentials:true});
            set((state)=>({
                proveedores:state.proveedores.filter((proveedor)=>(proveedor.idProveedor!==id)),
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
    getRegimenesFiscal:async()=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataRegimenFiscal[]>(`${host.secret}/api/regimen-fiscal`,{withCredentials:true});
            set({
                regimenesFiscal:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    regimenesFiscal:[],
    getFormasPago:async()=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataFormaPago[]>(`${host.secret}/api/forma-pago`,{withCredentials:true});
            set({
                formasPago:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    formasPago:[],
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