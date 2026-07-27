import  { create } from 'zustand';
import { tipoDataEmpresa} from '../type/type-empresa';
import axios from 'axios';
import { host } from '@/app/(DashboardLayout)/host.constants';
import { tipoDataEstado } from '@/app/(DashboardLayout)/types/estado/type-estado';
import { tipoDataMunicipio } from '@/app/(DashboardLayout)/types/municipio/type-municipio';
import { tipoDataCodigoPostal } from '@/app/(DashboardLayout)/types/codigo-postal/type-codigo-postal';

interface Alert {
    icon:string;
    type: 'success' | 'failure' | 'info';
    message:string;
}

// DEFINIMOS EL TIPO DE CONTEXTO
export type EmpresaStore = {
    empresas: tipoDataEmpresa;
    loading: boolean;
    error:string | null;
    alert:Alert | null;
    getEmpresa:() => Promise<void>;
    updateEmpresa:(id:number,formEmpresa: Omit<tipoDataEmpresa,'acciones'>) => Promise<void>;
    clearAlert: ()=>void
    //EXTRAS    
    getCodigosPostal:()=> Promise<void>;
    codigosPostal:tipoDataCodigoPostal[];
};


//CREAMOS EL STORE CON ZUSTAND
export const useEmpresaStore=create<EmpresaStore>((set)=>({
    empresas:[],
    loading:false,
    error:null,
    alert:null,
    getEmpresa:async()=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataEmpresa>(`${host.secret}/empresa`,{withCredentials:true});
            set({
                empresas:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    updateEmpresa: async(id,formEmpresa)=>{
        set({loading:true,error:null});
        try {
            const updateEmpresa={
                razonSocialE:formEmpresa.razonSocialE?.trim(),
                rfcE:formEmpresa.rfcE?.trim(),
                codigoPostalE:formEmpresa.codigoPostalE?.trim(),
                estadoE:formEmpresa.estadoE?.trim(),
                municipioE:formEmpresa.municipioE?.trim(),
                coloniaE:formEmpresa.coloniaE?.trim(),
                calleE:formEmpresa.calleE?.trim(),
                numeroExtE:formEmpresa.numeroExtE?.trim(),
                numeroIntE:formEmpresa.numeroIntE?.trim(),
                cuotaMinimaBasicaSacE:formEmpresa.cuotaMinimaBasicaSacE,
                cuotaMinimaTodoRiesgoSacE:formEmpresa.cuotaMinimaTodoRiesgoSacE,
                cuotaContenedorSecoUnoSacE:formEmpresa.cuotaContenedorSecoUnoSacE,
                cuotaContenedorSecoDosSacE:formEmpresa.cuotaContenedorSecoDosSacE,
                cuotaContenedorRefrigeradoSacE:formEmpresa.cuotaContenedorRefrigeradoSacE,
                costoContenedorSecoSafeSacE:formEmpresa.costoContenedorSecoSafeSacE,
                costoContenedorRefrigeradoSafeSacE:formEmpresa.costoContenedorRefrigeradoSafeSacE,
                costoContenedorIsotanqueSafeSacE:formEmpresa.costoContenedorIsotanqueSafeSacE,
                costoMinimoCargaSafeSacE:formEmpresa.costoMinimoCargaSafeSacE,
                cuotaIvaE:formEmpresa.cuotaIvaE,
                serieE:formEmpresa.serieE,
                folioE:formEmpresa.folioE,
            };
            const response = await axios.patch<tipoDataEmpresa>(`${host.secret}/empresa/${id}`,updateEmpresa,{withCredentials:true});
            
            set((state)=>({
                //empresas:response.data,
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro actualizado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al actualizar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    clearAlert:()=>set({alert:null}),
    //EXTRAS
    getCodigosPostal:async()=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataCodigoPostal[]>(`${host.secret}/codigo-postal`,{withCredentials:true});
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