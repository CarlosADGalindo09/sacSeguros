import  { create } from 'zustand';
import {tipoDataBeneficiario} from '../type/type-beneficiario'
import axios from 'axios';
import { host } from '@/app/(DashboardLayout)/host.constants';
import { tipoDataEstado } from '@/app/(DashboardLayout)/types/estado/type-estado';
import { tipoDataCodigoPostal } from '@/app/(DashboardLayout)/types/codigo-postal/type-codigo-postal';

import { useSessionStore } from '@/app/auth/context';
import { useHomeStore } from '@/app/(DashboardLayout)/home/context';
import { descargarArchivo, getBlobErrorMessage, getErrorMessage } from '@/lib/http';

//DATOS QUE EL BACKEND OBTIENE DE LA CONSTANCIA DE SITUACION FISCAL
export interface tipoDatosConstanciaFiscal {
    nomBeneficiario: string;
    rfcB: string;
    codigoPostalB: string;
    pais: string;
    estado: string;
    municipioB: string;
    coloniaB: string;
    calleB: string;
    numExteriorB: string;
    numInteriorB: string;
}

//SUBE LA CONSTANCIA DESPUES DE GUARDAR EL BENEFICIARIO. REGRESA EL MENSAJE DE ERROR O null
const subirConstancia = async (idBeneficiario: number, constancia: File): Promise<string | null> => {
    try {
        const formData = new FormData();
        formData.append('constancia', constancia);
        await axios.post(`${host.secret}/beneficiarios/${idBeneficiario}/constancia`, formData, { withCredentials: true });
        return null;
    } catch (error) {
        return getErrorMessage(error);
    }
};

//MENSAJE DE EXITO, O AVISO SI EL BENEFICIARIO SE GUARDO PERO LA CONSTANCIA NO
const alertaGuardado = (mensajeExito: string, errorConstancia: string | null) =>
    errorConstancia
        ? { icon: 'solar:danger-triangle-bold', type: 'failure' as const, message: `${mensajeExito} Pero no se pudo guardar la constancia: ${errorConstancia}` }
        : { icon: 'solar:verified-check-bold', type: 'success' as const, message: mensajeExito };

// DEFINIMOS EL TIPO DE CONTEXTO
export type BeneficiarioStore = {
    beneficiarios: tipoDataBeneficiario[];
    getBeneficiario:() => Promise<void>;
    getMisBeneficiario:(id:number) => Promise<void>;
    addBeneficiario: (formBeneficiario: Omit<tipoDataBeneficiario,'acciones'>, constancia?: File | null) => Promise<boolean>;
    updateBeneficiario:(id:number,formBeneficiario: Omit<tipoDataBeneficiario,'acciones'>, constancia?: File | null) => Promise<boolean>;
    leerConstancia:(constancia: File) => Promise<tipoDatosConstanciaFiscal | null>;
    descargarConstancia:(id:number) => Promise<void>;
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
                    message:getErrorMessage(error)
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
                    message:getErrorMessage(error)
                }
            });
        }
    },
    addBeneficiario: async(formBeneficiario, constancia)=>{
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

            //EL BACKEND REGRESA EL REGISTRO DE LA BITACORA: idRegistroB ES EL ID DEL BENEFICIARIO NUEVO
            const response = await axios.post<{idRegistroB:number}>(`${host.secret}/beneficiarios`,addBeneficiario,{withCredentials:true});

            const errorConstancia = constancia ? await subirConstancia(response.data.idRegistroB, constancia) : null;

            useHomeStore.setState({
                loading:false,
                alert:alertaGuardado('Registro agregado con exito!', errorConstancia)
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
                    message:getErrorMessage(error)
                }
            });

            return true;
        }
    },
    updateBeneficiario: async(id,formBeneficiario,constancia)=>{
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

            const errorConstancia = constancia ? await subirConstancia(id, constancia) : null;

            useHomeStore.setState({
                loading:false,
                alert:alertaGuardado('Registro actualizado con exito!', errorConstancia)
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
                    message:getErrorMessage(error)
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
                    message:getErrorMessage(error)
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
                    message:getErrorMessage(error)
                }
            });

            return true;
        }
    },

    //LEE LA CONSTANCIA (SIN GUARDARLA) PARA LLENAR LA CAPTURA
    leerConstancia: async(constancia)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const formData = new FormData();
            formData.append('constancia', constancia);
            const response = await axios.post<tipoDatosConstanciaFiscal>(`${host.secret}/beneficiarios/constancia/leer`, formData, { withCredentials: true });

            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Datos de la constancia cargados, revisa que sean correctos'}
            });

            return response.data;

        } catch (error) {
            useHomeStore.setState({
                loading:false,
                alert:{
                    icon:'ic:baseline-cancel',
                    type:'failure',
                    message:getErrorMessage(error)
                }
            });

            return null;
        }
    },
    descargarConstancia: async(id)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const response = await axios.get<Blob>(`${host.secret}/beneficiarios/${id}/constancia`, { withCredentials: true, responseType: 'blob' });

            descargarArchivo(response, `constancia-${id}.pdf`);

            useHomeStore.setState({
                loading:false,
            });

        } catch (error) {
            useHomeStore.setState({
                loading:false,
                alert:{
                    icon:'ic:baseline-cancel',
                    type:'failure',
                    message:await getBlobErrorMessage(error)
                }
            });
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
                    message:getErrorMessage(error)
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
                    message:getErrorMessage(error)
                }
            });
        }
    },
    codigosPostal:[],
}))