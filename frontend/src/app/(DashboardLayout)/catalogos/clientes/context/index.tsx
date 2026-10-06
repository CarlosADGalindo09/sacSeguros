import  { create } from 'zustand';
import { tipoDataComisionistaCliente, tipoDataCliente, tipoDataDistribuidorCliente } from '../type/type-cliente';
import axios from 'axios';
import { host } from '@/app/(DashboardLayout)/host.constants';
import { tipoDataEstado } from '@/app/(DashboardLayout)/types/estado/type-estado';
import { tipoDataCodigoPostal } from '@/app/(DashboardLayout)/types/codigo-postal/type-codigo-postal';
import { tipoDataDomicilioCliente } from '@/app/(DashboardLayout)/types/domicilio-cliente/type-domicilio-cliente';

import { useSessionStore } from '@/app/auth/context';
import { useHomeStore } from '@/app/(DashboardLayout)/home/context';

// DEFINIMOS EL TIPO DE CONTEXTO
export type ClienteStore = {
    clientes: tipoDataCliente[];
    getClienteDetalles:(id:number) => Promise<void>;
    clienteDetalles:tipoDataCliente;
    getCliente:() => Promise<void>;
    getMisCliente:(id:number) => Promise<void>;
    addCliente: (formCliente: Omit<tipoDataCliente,'acciones'>) => Promise<boolean>;
    updateCliente:(id:number,formCliente: Omit<tipoDataCliente,'acciones'>) => Promise<boolean>;
    deleteCliente:(id:number) => Promise<boolean>;
    bloquearCliente:(idCliente:number) => Promise<void>;

    //EXTRAS    
    getComisionistaC:(id:number)=> Promise<void>;
    addComisionistaC: (formComisionista: Omit<tipoDataComisionistaCliente,'acciones'>) => Promise<boolean>;
    deleteComisionistaC:(id:number) => Promise<boolean>;
    comisionistasClientes:tipoDataComisionistaCliente[];

    getDistribuidorC:(id:number)=> Promise<void>;
    addDistribuidorC: (formDistribuidor: Omit<tipoDataDistribuidorCliente,'acciones'>) => Promise<boolean>;
    deleteDistribuidorC:(id:number) => Promise<boolean>;
    distribuidoresClientes:tipoDataDistribuidorCliente[];

    getDomicilioClienteC:(id:number)=> Promise<void>;
    addDomicilioClienteC: (formDomicilioCliente: Omit<tipoDataDomicilioCliente,'acciones'>) => Promise<boolean>;
    updateDomicilioClienteC:(id:number,formDomicilioCliente: Omit<tipoDataDomicilioCliente,'acciones'>) => Promise<boolean>;
    deleteDomicilioClienteC:(id:number) => Promise<boolean>;
    domiciliosClientes:tipoDataDomicilioCliente[];

    getEstados:(idPais:number)=> Promise<void>;
    estados:tipoDataEstado[];
    getCodigosPostal:()=> Promise<void>;
    codigosPostal:tipoDataCodigoPostal[];
};


//CREAMOS EL STORE CON ZUSTAND
export const useClienteStore=create<ClienteStore>((set,get)=>({
    clientes:[],
    getClienteDetalles:async(id:number)=>{
        useHomeStore.setState({
            loading:true,
        });
        
        try {
            const response = await axios.get<tipoDataCliente>(`${host.secret}/clientes/detalles/${id}`,{withCredentials:true});

            set({
                clienteDetalles:response.data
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
    clienteDetalles:[],
    getCliente:async()=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const response = await axios.get<tipoDataCliente[]>(`${host.secret}/clientes`,{withCredentials:true});

            set({
                clientes:response.data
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
    getMisCliente:async(id:number)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const response = await axios.get<tipoDataCliente[]>(`${host.secret}/clientes/${id}`,{withCredentials:true});

            set({
                clientes:response.data,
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
    addCliente: async(formCliente)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const addCliente={
                idClienteBaseC:formCliente.idClienteBaseC,
                nomCliente:formCliente.nomCliente?.trim(),
                rfcC:formCliente.rfcC?.trim(),
                idRegimenFiscalC:formCliente.idRegimenFiscalC,
                idFormaPagoC:formCliente.idFormaPagoC,
                correoC:formCliente.correoC?.trim(),
                codigoPostalC:formCliente.codigoPostalC?.trim(),
                idPaisC:formCliente.idPaisC,
                idEstadoC:formCliente.idEstadoC,
                municipioC:formCliente.municipioC?.trim(),
                coloniaC:formCliente.coloniaC?.trim(),
                calleC:formCliente.calleC?.trim(),
                numExteriorC:formCliente.numExteriorC?.trim(),
                numInteriorC:formCliente.numInteriorC?.trim(),
                diasVencimientoC:formCliente.diasVencimientoC,
                cuotaAsignadaC:formCliente.cuotaAsignadaC,
                cuotaContenedorUnoC:formCliente.cuotaContenedorUnoC,
                cuotaContenedorDosC:formCliente.cuotaContenedorDosC,
                costoContenedorSecoSafeC:formCliente.costoContenedorSecoSafeC || 0,
                costoContenedorRefrigeradoSafeC:formCliente.costoContenedorRefrigeradoSafeC || 0,
                costoContenedorIsotanqueSafeC:formCliente.costoContenedorIsotanqueSafeC || 0,
                costoMinimoSafelinkC:formCliente.costoMinimoSafelinkC || 0,
                idUsuarioC:0,
                isDefaultC:true
            };

            const response = await axios.post<tipoDataCliente>(`${host.secret}/clientes`,addCliente,{withCredentials:true});

            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro agregado con exito!'}
            });

            // obtenemos los datos del sessionStore
            const currentUser = useSessionStore.getState().user;

            currentUser?.idPerfilU!==3
                ? await get().getCliente()
                : await get().getMisCliente(currentUser.idUsuario)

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
    updateCliente: async(id,formCliente)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const updateCliente={
                idClienteBaseC:formCliente.idClienteBaseC,
                nomCliente:formCliente.nomCliente?.trim(),
                rfcC:formCliente.rfcC?.trim(),
                idRegimenFiscalC:formCliente.idRegimenFiscalC,
                idFormaPagoC:formCliente.idFormaPagoC,
                correoC:formCliente.correoC?.trim(),
                codigoPostalC:formCliente.codigoPostalC?.trim(),
                idPaisC:formCliente.idPaisC,
                idEstadoC:formCliente.idEstadoC,
                municipioC:formCliente.municipioC?.trim(),
                coloniaC:formCliente.coloniaC?.trim(),
                calleC:formCliente.calleC?.trim(),
                numExteriorC:formCliente.numExteriorC?.trim(),
                numInteriorC:formCliente.numInteriorC?.trim(),
                diasVencimientoC:formCliente.diasVencimientoC,
                cuotaAsignadaC:formCliente.cuotaAsignadaC,
                cuotaContenedorUnoC:formCliente.cuotaContenedorUnoC,
                cuotaContenedorDosC:formCliente.cuotaContenedorDosC,
                costoContenedorSecoSafeC:formCliente.costoContenedorSecoSafeC || 0,
                costoContenedorRefrigeradoSafeC:formCliente.costoContenedorRefrigeradoSafeC || 0,
                costoContenedorIsotanqueSafeC:formCliente.costoContenedorIsotanqueSafeC || 0,
                costoMinimoSafelinkC:formCliente.costoMinimoSafelinkC || 0,
            };

            const response = await axios.patch<tipoDataCliente>(`${host.secret}/clientes/${id}`,updateCliente,{withCredentials:true});

            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro actualizado con exito!'}
            });

            // obtenemos los datos del sessionStore
            const currentUser = useSessionStore.getState().user;

            currentUser?.idPerfilU!==3
                ? await get().getCliente()
                : await get().getMisCliente(currentUser.idUsuario)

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
    deleteCliente: async(id)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            await axios.delete(`${host.secret}/clientes/${id}`,{withCredentials:true});
            
            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro elimnado con exito!'}
            }); 

            // obtenemos los datos del sessionStore
            const currentUser = useSessionStore.getState().user;

            currentUser?.idPerfilU!==3
                ? await get().getCliente()
                : await get().getMisCliente(currentUser.idUsuario);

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
    bloquearCliente: async(idCliente)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            
            const response = await axios.get(`${host.secret}/clientes/bloqueo/${idCliente}`,{withCredentials:true});

            if(response.data==1){
                
                useHomeStore.setState({
                    loading:false,
                    alert:{icon:'solar:verified-check-bold',type:'success',message:'Cliente desbloqueado!'}
                });

            }else{
                useHomeStore.setState({
                    loading:false,
                    alert:{icon:'solar:verified-check-bold',type:'success',message:'Cliente bloqueado!'}
                });
            }

            // obtenemos los datos del sessionStore
            const currentUser = useSessionStore.getState().user;

            currentUser?.idPerfilU!==3
                ? await get().getCliente()
                : await get().getMisCliente(currentUser.idUsuario)
            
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

    //EXTRAS   
    getComisionistaC:async(id)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const response = await axios.get<tipoDataComisionistaCliente[]>(`${host.secret}/comisionista-cliente/${id}`,{withCredentials:true});

            set({
                comisionistasClientes:response.data,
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
    addComisionistaC: async(formComisionista)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const addComisionista={
                idClienteCC:formComisionista.idClienteCC,
                idComisionistaCC:formComisionista.idComisionistaCC,
                idEsquemaComisionCC:formComisionista.idEsquemaComisionCC
            };
            const response = await axios.post<tipoDataComisionistaCliente>(`${host.secret}/comisionista-cliente`,addComisionista,{withCredentials:true});

            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro agregado con exito!'}
            });

            await get().getComisionistaC(Number(formComisionista.idClienteCC));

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
    deleteComisionistaC: async(id)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            await axios.delete(`${host.secret}/comisionista-cliente/${id}`,{withCredentials:true});
            
            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro eliminado con exito!'}
            });

            await get().getComisionistaC(id);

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
    comisionistasClientes:[],

    getDistribuidorC:async(id)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const response = await axios.get<tipoDataDistribuidorCliente[]>(`${host.secret}/distribuidor-cliente/${id}`,{withCredentials:true});

            set({
                distribuidoresClientes:response.data,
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
    addDistribuidorC: async(formDistribuidor)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const addDistribuidor={
                idClienteDC:formDistribuidor.idClienteDC,
                idDistribuidorDC:formDistribuidor.idDistribuidorDC,
            };
            const response = await axios.post<tipoDataDistribuidorCliente>(`${host.secret}/distribuidor-cliente`,addDistribuidor,{withCredentials:true});
            
            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro agregado con exito!'}
            });

            await get().getDistribuidorC(Number(formDistribuidor.idClienteDC));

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
    deleteDistribuidorC: async(id)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            await axios.delete(`${host.secret}/distribuidor-cliente/${id}`,{withCredentials:true});
            
            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro eliminado con exito!'}
            });

            await get().getDistribuidorC(id);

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
    distribuidoresClientes:[],

    getDomicilioClienteC:async(idCliente)=>{
        useHomeStore.setState({
            loading:true,
        });

        if(idCliente==0){

            set({
                domiciliosClientes:[],
            });

            useHomeStore.setState({
                loading:false,
            });

        }else{

            try {
                const response = await axios.get<tipoDataDomicilioCliente[]>(`${host.secret}/domicilio-cliente/${idCliente}`,{withCredentials:true});
                
                set({
                    domiciliosClientes:response.data,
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

        }
    },
    addDomicilioClienteC: async(formDomicilioCliente)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const addDomicilioCliente={
                idClienteDC:formDomicilioCliente.idClienteDC,
                codigoPostalDC:formDomicilioCliente.codigoPostalDC?.trim(),
                idPaisDC:formDomicilioCliente.idPaisDC,
                idEstadoDC:formDomicilioCliente.idEstadoDC,
                municipioDC:formDomicilioCliente.municipioDC?.trim(),
                coloniaDC:formDomicilioCliente.coloniaDC?.trim(),
                calleDC:formDomicilioCliente.calleDC?.trim(),
                numExteriorDC:formDomicilioCliente.numExteriorDC?.trim(),
                numInteriorDC:formDomicilioCliente.numInteriorDC?.trim(),
                diasVencimientoDC:formDomicilioCliente.diasVencimientoDC,
                isDefaultDC:Boolean(formDomicilioCliente.isDefaultDC)
            };

            const response = await axios.post<tipoDataDomicilioCliente>(`${host.secret}/domicilio-cliente`,addDomicilioCliente,{withCredentials:true});
            
            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro agregado con exito!'}
            });

            await get().getDomicilioClienteC(Number(formDomicilioCliente.idClienteDC));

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
    updateDomicilioClienteC: async(id,formDomicilioCliente)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const updateCliente={
                idClienteDC:formDomicilioCliente.idClienteDC,
                codigoPostalDC:formDomicilioCliente.codigoPostalDC?.trim(),
                idPaisDC:formDomicilioCliente.idPaisDC,
                idEstadoDC:formDomicilioCliente.idEstadoDC,
                municipioDC:formDomicilioCliente.municipioDC?.trim(),
                coloniaDC:formDomicilioCliente.coloniaDC?.trim(),
                calleDC:formDomicilioCliente.calleDC?.trim(),
                numExteriorDC:formDomicilioCliente.numExteriorDC?.trim(),
                numInteriorDC:formDomicilioCliente.numInteriorDC?.trim(),
                diasVencimientoDC:formDomicilioCliente.diasVencimientoDC,
                isDefaultDC:Boolean(formDomicilioCliente.isDefaultDC)
            };

            const response = await axios.patch<tipoDataDomicilioCliente>(`${host.secret}/domicilio-cliente/${id}`,updateCliente,{withCredentials:true});
            
            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro actualizado con exito!'}
            });

            await get().getDomicilioClienteC(Number(formDomicilioCliente.idClienteDC));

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
    deleteDomicilioClienteC: async(id)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            await axios.delete(`${host.secret}/domicilio-cliente/${id}`,{withCredentials:true});
            
            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro eliminado con exito!'}
            });

            await get().getDomicilioClienteC(id);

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
    domiciliosClientes:[],
    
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