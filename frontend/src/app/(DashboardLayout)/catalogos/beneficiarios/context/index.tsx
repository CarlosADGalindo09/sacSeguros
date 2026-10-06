import  { create } from 'zustand';
import {tipoDataBeneficiario} from '../type/type-beneficiario'
import axios from 'axios';
import { host } from '@/app/(DashboardLayout)/host.constants';
import { tipoDataEstado } from '@/app/(DashboardLayout)/types/estado/type-estado';
import { tipoDataCodigoPostal } from '@/app/(DashboardLayout)/types/codigo-postal/type-codigo-postal';

import { useSessionStore } from '@/app/auth/context';
import { useHomeStore } from '@/app/(DashboardLayout)/home/context';

// DEFINIMOS EL TIPO DE CONTEXTO
export type BeneficiarioStore = {
    beneficiarios: tipoDataBeneficiario[];
    getBeneficiario:() => Promise<void>;
    getMisBeneficiario:(id:number) => Promise<void>;
    addBeneficiario: (formBeneficiario: Omit<tipoDataBeneficiario,'acciones'>) => Promise<boolean>;
    updateBeneficiario:(id:number,formBeneficiario: Omit<tipoDataBeneficiario,'acciones'>) => Promise<boolean>;
    deleteBeneficiario:(id:number) => Promise<boolean>;
    deducibleBeneficiarioSafelink:(id:number) => Promise<boolean>;
    //EXTRAS
    getEstados:(idPais:number)=> Promise<void>;
    estados:tipoDataEstado[];
    getCodigosPostal:()=> Promise<void>;
    codigosPostal:tipoDataCodigoPostal[];
};


//CREAMOS EL STORE CON ZUSTAND
export const useBeneficiarioStore=create<BeneficiarioStore>((set,get)=>({
    beneficiarios:[],
    getBeneficiario:async()=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const response = await axios.get<tipoDataBeneficiario[]>(`${host.secret}/beneficiarios`,{withCredentials:true});

            set({
                beneficiarios:response.data,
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
    getMisBeneficiario:async(id:number)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const response = await axios.get<tipoDataBeneficiario[]>(`${host.secret}/beneficiarios/${id}`,{withCredentials:true});

            set({
                beneficiarios:response.data,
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
    addBeneficiario: async(formBeneficiario)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            
            const addBeneficiario={
                idClienteBaseB:formBeneficiario.idClienteBaseB,
                nomBeneficiario:formBeneficiario.nomBeneficiario?.trim(),
                rfcB:formBeneficiario.rfcB?.trim(),
                correoB:formBeneficiario.correoB?.trim(),
                codigoPostalB:formBeneficiario.codigoPostalB?.trim(),
                idPaisB:formBeneficiario.idPaisB,
                idEstadoB:formBeneficiario.idEstadoB,
                municipioB:formBeneficiario.municipioB?.trim(),
                coloniaB:formBeneficiario.coloniaB?.trim(),
                calleB:formBeneficiario.calleB?.trim(),
                numExteriorB:formBeneficiario.numExteriorB?.trim(),
                numInteriorB:formBeneficiario.numInteriorB?.trim(),
                idUsuarioB:0,
                idBeneficiarioSafeLink:0,
                isCopyClienteBase:Boolean(formBeneficiario.isCopyClienteBase),
                isCopyCliente:Boolean(formBeneficiario.isCopyCliente),
                
                correoC:formBeneficiario.correoC?.trim(),
                idFormaPagoC:formBeneficiario.idFormaPagoC,
                idRegimenFiscalC:formBeneficiario.idRegimenFiscalC,
                diasVencimientoC:formBeneficiario.diasVencimientoC,
                cuotaAsignadaC:formBeneficiario.cuotaAsignadaC,
                cuotaContenedorUnoC:formBeneficiario.cuotaContenedorUnoC,
                cuotaContenedorDosC:formBeneficiario.cuotaContenedorDosC,
                costoContenedorSecoSafeC:formBeneficiario.costoContenedorSecoSafeC,
                costoContenedorRefrigeradoSafeC:formBeneficiario.costoContenedorRefrigeradoSafeC,
                costoContenedorIsotanqueSafeC:formBeneficiario.costoContenedorIsotanqueSafeC,
                costoMinimoSafelinkC:formBeneficiario.costoMinimoSafelinkC
            };

            const response = await axios.post<tipoDataBeneficiario>(`${host.secret}/beneficiarios`,addBeneficiario,{withCredentials:true});

            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro agregado con exito!'}
            });

            // obtenemos los datos del sessionStore
            const currentUser = useSessionStore.getState().user;

            currentUser?.idPerfilU!==3
                ? get().getBeneficiario()
                : get().getMisBeneficiario(currentUser.idUsuario)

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
    updateBeneficiario: async(id,formBeneficiario)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            
            const updateBeneficiario={
                idClienteBaseB:formBeneficiario.idClienteBaseB,
                correoB:formBeneficiario.correoB?.trim(),
                codigoPostalB:formBeneficiario.codigoPostalB?.trim(),
                idPaisB:formBeneficiario.idPaisB,
                idEstadoB:formBeneficiario.idEstadoB,
                municipioB:formBeneficiario.municipioB?.trim(),
                coloniaB:formBeneficiario.coloniaB?.trim(),
                calleB:formBeneficiario.calleB?.trim(),
                numExteriorB:formBeneficiario.numExteriorB?.trim(),
                numInteriorB:formBeneficiario.numInteriorB?.trim(),
            };

            await axios.patch<tipoDataBeneficiario>(`${host.secret}/beneficiarios/${id}`,updateBeneficiario,{withCredentials:true});

            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro actualizado con exito!'}
            });

            // obtenemos los datos del sessionStore
            const currentUser = useSessionStore.getState().user;

            currentUser?.idPerfilU!==3
                ? get().getBeneficiario()
                : get().getMisBeneficiario(currentUser.idUsuario)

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
    deleteBeneficiario: async(id)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {

            await axios.delete(`${host.secret}/beneficiarios/${id}`,{withCredentials:true});

            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro eliminado con exito!'}
            });

            // obtenemos los datos del sessionStore
            const currentUser = useSessionStore.getState().user;

            currentUser?.idPerfilU!==3
                ? get().getBeneficiario()
                : get().getMisBeneficiario(currentUser.idUsuario)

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
    deducibleBeneficiarioSafelink: async(id)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {

            const response = await axios.get(`${host.secret}/beneficiarios/deducible-safelink/${id}`,{withCredentials:true});

            if(response.data){
                useHomeStore.setState({
                    loading:false,
                    alert:{icon:'solar:verified-check-bold',type:'success',message:'Deducible habilitado con exito!'}
                });
            }else{
                useHomeStore.setState({
                    loading:false,
                    alert:{icon:'solar:verified-check-bold',type:'success',message:'Deducible deshabilitado con exito!'}
                });
            }
            
            // obtenemos los datos del sessionStore
            const currentUser = useSessionStore.getState().user;

            currentUser?.idPerfilU!==3
                ? get().getBeneficiario()
                : get().getMisBeneficiario(currentUser.idUsuario)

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
    getEstados:async(idPais)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const response = await axios.get<tipoDataEstado[]>(`${host.secret}/estados/${idPais}`,{withCredentials:true});

            set({
                estados:response.data,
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
    estados:[],
    getCodigosPostal:async()=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const response = await axios.get<tipoDataCodigoPostal[]>(`${host.secret}/codigo-postal`,{withCredentials:true});

            set({
                codigosPostal:response.data,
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
    codigosPostal:[],
}))