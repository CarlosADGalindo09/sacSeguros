import  { create } from 'zustand';
import {tipoDataBeneficiario} from '../type/type-beneficiario'
import axios from 'axios';
import { host } from '@/app/(DashboardLayout)/host.constants';
import { tipoDataPais } from '@/app/(DashboardLayout)/types/pais/type-pais';
import { tipoDataEstado } from '@/app/(DashboardLayout)/types/estado/type-estado';
import { tipoDataCodigoPostal } from '@/app/(DashboardLayout)/types/codigo-postal/type-codigo-postal';
import { tipoDataClienteBase } from '../../cliente-base/type/type-cliente-base';
import { tipoDataUsuario } from '@/app/(DashboardLayout)/configuracion/usuarios/type/type-usuario';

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
    addBeneficiario: (formBeneficiario: Omit<tipoDataBeneficiario,'acciones'>,idUsuario:number) => Promise<void>;
    updateBeneficiario:(id:number,idBeneficiarioSafeLink:number | undefined,formBeneficiario: Omit<tipoDataBeneficiario,'acciones'>,idUsuario:number) => Promise<void>;
    deleteBeneficiario:(id:number,idBeneficiarioSafeLink:number | null,idUsuario:number) => Promise<void>;
    clearAlert: ()=>void
    //EXTRAS
    getClientesBase:()=> Promise<void>;    
    addClienteBaseB: (formClienteBase: Omit<tipoDataClienteBase,'acciones'>) => Promise<void>;
    clientesBase:tipoDataClienteBase[];
    getPaises:()=> Promise<void>;
    paises:tipoDataPais[];
    getEstados:(idPais:number)=> Promise<void>;
    estados:tipoDataEstado[];
    getCodigosPostal:()=> Promise<void>;
    codigosPostal:tipoDataCodigoPostal[];
    //SAFELINK
    loginSafeLinkPersonalSac: (idUsuario:number) => Promise<void>;
    loginSafeLinkPersonalCliente: () => Promise<void>;
    tokenSafeLink:string | null;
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
            const response = await axios.get<tipoDataBeneficiario[]>(`${host.secret}/beneficiarios`,{withCredentials:true});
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
            const response = await axios.get<tipoDataBeneficiario[]>(`${host.secret}/beneficiarios/${id}`,{withCredentials:true});
            set({
                beneficiarios:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    addBeneficiario: async(formBeneficiario,idUsuario)=>{
        set({loading:true,error:null});

        try {
            //OBTENEMOS CORREO Y CONTRASEÑA DEL USUARIO DE SAFELINK
            const usuarioFound = await axios.get<tipoDataUsuario>(`${host.secret}/usuarios/verifyConfirm/${idUsuario}`,{withCredentials:true});

            let formLogin
            if(usuarioFound.data.idPerfilU!=3){
                formLogin={
                    email:usuarioFound.data.correoU,
                    password:usuarioFound.data.contrasenaSafeLinkU,
                };
            }else{
                formLogin={
                    email:host.emailSafeLink,
                    password:host.passwordSafeLink,
                };
            }

            //INICIAMOS SESION EN SAFELINK
            const responseLoginSafeLink = await axios.post(`${host.urlLoginApiSafeLink}/login`,formLogin,{headers:{'Content-Type':'application/json','x-api-key':host.apiKey}});

            const addBeneficiarioSafeLink={
                idNacionalidad:formBeneficiario.idPaisB,
                idPaisSat:formBeneficiario.idPaisB,
                nombre:formBeneficiario.nomBeneficiario?.trim(),
                rfc:formBeneficiario.rfcB?.trim(),
                clavePaisSat:formBeneficiario.clavePaisB,
                paisSat:formBeneficiario.nomPaisB,
                email:formBeneficiario.correoB?.trim(),
                mySafeLink:host.idMySafeLink,
                idCliente:host.idClienteSafeLink,
                domicilio:{
                    idEstado:formBeneficiario.idEstadoB,
                    municipio:formBeneficiario.municipioB?.trim(),
                    codigoPostal:formBeneficiario.codigoPostalB?.trim(),
                    calle:formBeneficiario.calleB?.trim(),
                    numExt:formBeneficiario.numExteriorB?.trim(),
                    colonia:formBeneficiario.coloniaB?.trim(),
                    numInt:formBeneficiario.numInteriorB?.trim()
                }
            }

            //MANDAMOS DATOS PARA AGREGAR EL BENEFICIARIO
            const responseSafeLink = await axios.post(`${host.urlApiSafeLink}/genBeneficiario`,addBeneficiarioSafeLink,{headers:{'Content-Type':'application/json','x-api-key':`${host.apiKey}`,'Authorization':`Bearer ${responseLoginSafeLink.data.token}`}});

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
                idBeneficiarioSafeLink:responseSafeLink.data.data.id,
            };

            const response = await axios.post<tipoDataBeneficiario>(`${host.secret}/beneficiarios`,addBeneficiario,{withCredentials:true});

            set((state)=>({
                //tokenSafeLink:responseSafeLink.headers['x-token'],
                //beneficiarios:[...state.beneficiarios,response.data],
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro agregado con exito!'}
            }));
        } catch (error:any) {
            console.log(error)
            set({error:'Error al agregar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    updateBeneficiario: async(id,idBeneficiarioSafeLink,formBeneficiario,idUsuario)=>{
        set({loading:true,error:null});
        try {

            //OBTENEMOS CORREO Y CONTRASEÑA DEL USUARIO DE SAFELINK
            const usuarioFound = await axios.get<tipoDataUsuario>(`${host.secret}/usuarios/verifyConfirm/${idUsuario}`,{withCredentials:true});

            let formLogin
            if(usuarioFound.data.idPerfilU!=3){
                formLogin={
                    email:usuarioFound.data.correoU,
                    password:usuarioFound.data.contrasenaSafeLinkU,
                };
            }else{
                formLogin={
                    email:host.emailSafeLink,
                    password:host.passwordSafeLink,
                };
            }

            //INICIAMOS SESION EN SAFELINK
            const responseLoginSafeLink = await axios.post(`${host.urlLoginApiSafeLink}/login`,formLogin,{headers:{'Content-Type':'application/json','x-api-key':host.apiKey}});

            const updateBeneficiarioSafeLink={
                email:formBeneficiario.correoB?.trim(),
                mySafeLink:host.idMySafeLink,
                domicilio:{
                    idEstado:formBeneficiario.idEstadoB,
                    municipio:formBeneficiario.municipioB?.trim(),
                    codigoPostal:formBeneficiario.codigoPostalB?.trim(),
                    calle:formBeneficiario.calleB?.trim(),
                    numExt:formBeneficiario.numExteriorB?.trim(),
                    colonia:formBeneficiario.coloniaB?.trim(),
                    numInt:formBeneficiario.numInteriorB?.trim()
                }
            }
            
            //MANDAMOS DATOS PARA EDITAR EL BENEFICIARIO
            const responseSafeLink = await axios.put(`${host.urlApiSafeLink}/updateBeneficiario/${idBeneficiarioSafeLink}`,updateBeneficiarioSafeLink,{headers:{'Content-Type':'application/json','x-api-key':`${host.apiKey}`,'Authorization':`Bearer ${responseLoginSafeLink.data.token}`}});
            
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

            const response = await axios.patch<tipoDataBeneficiario>(`${host.secret}/beneficiarios/${id}`,updateBeneficiario,{withCredentials:true});

            set((state)=>({
                //tokenSafeLink:responseSafeLink.headers['x-token'],
                //beneficiarios:state.beneficiarios.map((beneficiario)=>(beneficiario.idBeneficiario===id ? response.data:beneficiario)),
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro actualizado con exito!'}
            }));
        } catch (error:any) {
            console.log(error)
            set({error:'Error al actualizar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    deleteBeneficiario: async(id,idBeneficiarioSafeLink,idUsuario)=>{
        set({loading:true,error:null});
        try {

            //OBTENEMOS CORREO Y CONTRASEÑA DEL USUARIO DE SAFELINK
            const usuarioFound = await axios.get<tipoDataUsuario>(`${host.secret}/usuarios/verifyConfirm/${idUsuario}`,{withCredentials:true});

            let formLogin
            if(usuarioFound.data.idPerfilU!=3){
                formLogin={
                    email:usuarioFound.data.correoU,
                    password:usuarioFound.data.contrasenaSafeLinkU,
                };
            }else{
                formLogin={
                    email:host.emailSafeLink,
                    password:host.passwordSafeLink,
                };
            }

            //INICIAMOS SESION EN SAFELINK
            const responseLoginSafeLink = await axios.post(`${host.urlLoginApiSafeLink}/login`,formLogin,{headers:{'Content-Type':'application/json','x-api-key':host.apiKey}});

            //MANDAMOS DATOS PARA EDITAR EL BENEFICIARIO
            const responseSafeLink = await axios.delete(`${host.urlApiSafeLink}/deleteBeneficiario/${idBeneficiarioSafeLink}`,{headers:{'Content-Type':'application/json','x-api-key':`${host.apiKey}`,'Authorization':`Bearer ${responseLoginSafeLink.data.token}`}});

            await axios.delete(`${host.secret}/beneficiarios/${id}`,{withCredentials:true});

            set((state)=>({
                //tokenSafeLink:responseSafeLink.headers['x-token'],
                //beneficiarios:state.beneficiarios.filter((beneficiario)=>(beneficiario.idBeneficiario!==id)),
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
            const response = await axios.get<tipoDataClienteBase[]>(`${host.secret}/cliente-base`,{withCredentials:true});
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
            const response = await axios.post<tipoDataClienteBase>(`${host.secret}/cliente-base`,addClienteBase,{withCredentials:true});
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
            const response = await axios.get<tipoDataPais[]>(`${host.secret}/paises`,{withCredentials:true});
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
    getEstados:async(idPais)=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataEstado[]>(`${host.secret}/estados/${idPais}`,{withCredentials:true});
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
    //SAFELINK
    loginSafeLinkPersonalSac: async(idUsuario)=>{
        set({loading:true,error:null});
        try {
            //OBTENEMOS CORREO Y CONTRASEÑA DEL USUARIO DE SAFELINK
            const usuarioFound = await axios.get<tipoDataUsuario>(`${host.secret}/usuarios/verifyConfirm/${idUsuario}`,{withCredentials:true});

            const formLogin={
                email:usuarioFound.data.correoU,
                password:usuarioFound.data.contrasenaSafeLinkU,
            };

            //INICIAMOS SESION EN SAFELINK
            const response = await axios.post(`${host.urlLoginApiSafeLink}/login`,formLogin,{headers:{'Content-Type':'application/json','x-api-key':host.apiKey}});

            set((state)=>({
                tokenSafeLink:'Bearer '+response.data.token,
            }));
        } catch (error:any) {
            set({error:'Error al iniciar sesion en SafeLink',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    loginSafeLinkPersonalCliente: async()=>{
        set({loading:true,error:null});
        try {
            const formLogin={
                email:host.emailSafeLink,
                password:host.passwordSafeLink,
            };

            //INICIAMOS SESION EN SAFELINK
            const responseSafeLink = await axios.post(`${host.urlLoginApiSafeLink}/login`,formLogin,{headers:{'Content-Type':'application/json','x-api-key':host.apiKey}});

            set((state)=>({
                tokenSafeLink:'Bearer '+responseSafeLink.data.token,
            }));
        } catch (error:any) {
            set({error:'Error al iniciar sesion en SafeLink',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.responseSafeLink.data.message}});
        }
    },
    tokenSafeLink:null,
}))