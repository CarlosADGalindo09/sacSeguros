import  { create } from 'zustand';
import { tipoDataComisionistaCliente, tipoDataCliente, tipoDataDistribuidorCliente } from '../type/type-cliente';
import axios from 'axios';
import { host } from '@/app/(DashboardLayout)/host.constants';
import { tipoDataEstado } from '@/app/(DashboardLayout)/types/estado/type-estado';
import { tipoDataDomicilioCliente } from '@/app/(DashboardLayout)/types/domicilio-cliente/type-domicilio-cliente';

import { useHomeStore } from '@/app/(DashboardLayout)/home/context';
import { crearPeticionCancelable, esCancelacion, getErrorMessage } from '@/lib/http';
import { crearListadoPaginado } from '@/lib/listado-paginado';

//REN-02: LA TABLA DE CLIENTES PIDE AL SERVIDOR SOLO LA PAGINA QUE MUESTRA (GET /clientes/listado)
export const useListadoClientes = crearListadoPaginado<tipoDataCliente>('clientes');

//MEM-02: SOLO EL DETALLE QUE SE ESTA VIENDO; EL ANTERIOR SE CANCELA
const peticionDetalle = crearPeticionCancelable();

// DEFINIMOS EL TIPO DE CONTEXTO
export type ClienteStore = {
    clientes: tipoDataCliente[];
    getClienteDetalles:(id:number) => Promise<void>;
    //MEM-02: CANCELA LA CONSULTA DEL DETALLE AL SALIR DE LA PANTALLA
    cancelarClienteDetalles:() => void;
    clienteDetalles:tipoDataCliente;
    getCliente:() => Promise<void>;
    addCliente: (formCliente: Omit<tipoDataCliente,'acciones'>) => Promise<boolean>;
    updateCliente:(id:number,formCliente: Omit<tipoDataCliente,'acciones'>) => Promise<boolean>;
    deleteCliente:(id:number) => Promise<boolean>;
    bloquearCliente:(idCliente:number) => Promise<void>;

    //EXTRAS    
    getComisionistaC:(id:number)=> Promise<void>;
    addComisionistaC: (formComisionista: Omit<tipoDataComisionistaCliente,'acciones'>) => Promise<boolean>;
    deleteComisionistaC:(id:number,idCliente:number) => Promise<boolean>;
    comisionistasClientes:tipoDataComisionistaCliente[];

    getDistribuidorC:(id:number)=> Promise<void>;
    addDistribuidorC: (formDistribuidor: Omit<tipoDataDistribuidorCliente,'acciones'>) => Promise<boolean>;
    deleteDistribuidorC:(id:number,idCliente:number) => Promise<boolean>;
    distribuidoresClientes:tipoDataDistribuidorCliente[];

    getDomicilioClienteC:(id:number)=> Promise<void>;
    addDomicilioClienteC: (formDomicilioCliente: Omit<tipoDataDomicilioCliente,'acciones'>) => Promise<boolean>;
    updateDomicilioClienteC:(id:number,formDomicilioCliente: Omit<tipoDataDomicilioCliente,'acciones'>) => Promise<boolean>;
    deleteDomicilioClienteC:(id:number,idCliente:number) => Promise<boolean>;
    domiciliosClientes:tipoDataDomicilioCliente[];

    getEstados:(idPais:number)=> Promise<void>;
    estados:tipoDataEstado[];
};


//CREAMOS EL STORE CON ZUSTAND
export const useClienteStore=create<ClienteStore>((set,get)=>({
    clientes:[],
    cancelarClienteDetalles:()=>peticionDetalle.cancelar(),
    getClienteDetalles:async(id:number)=>{
        useHomeStore.setState({
            loading:true,
        });
        
        try {
            const response = await axios.get<tipoDataCliente>(`${host.secret}/clientes/detalles/${id}`,{withCredentials:true, signal: peticionDetalle.nueva()});

            set({
                clienteDetalles:response.data
            });

            useHomeStore.setState({
                loading:false,
            });

        } catch (error: any) {
            //MEM-02: SE CANCELO PORQUE SE PIDIO OTRO DETALLE O SE SALIO DE LA PANTALLA: NO ES UN ERROR
            if (esCancelacion(error)) {
                useHomeStore.setState({ loading:false });
                return;
            }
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
                    message:getErrorMessage(error)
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


            //REN-02: SE VUELVE A PEDIR LA PAGINA ACTUAL DEL LISTADO
            await useListadoClientes.getState().recargar();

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


            //REN-02: SE VUELVE A PEDIR LA PAGINA ACTUAL DEL LISTADO
            await useListadoClientes.getState().recargar();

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


            //REN-02: SE VUELVE A PEDIR LA PAGINA ACTUAL DEL LISTADO
            await useListadoClientes.getState().recargar();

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
    bloquearCliente: async(idCliente)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            
            const response = await axios.patch(`${host.secret}/clientes/bloqueo/${idCliente}`, null,{withCredentials:true});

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


            //REN-02: SE VUELVE A PEDIR LA PAGINA ACTUAL DEL LISTADO
            await useListadoClientes.getState().recargar();
            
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
                    message:getErrorMessage(error)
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
                    message:getErrorMessage(error)
                }
            });

            return true;
        }
    },
    deleteComisionistaC: async(id,idCliente)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            await axios.delete(`${host.secret}/comisionista-cliente/${id}`,{withCredentials:true});
            
            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro eliminado con exito!'}
            });

            await get().getComisionistaC(idCliente);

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
                    message:getErrorMessage(error)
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
                    message:getErrorMessage(error)
                }
            });

            return true;
        }
    },
    deleteDistribuidorC: async(id,idCliente)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            await axios.delete(`${host.secret}/distribuidor-cliente/${id}`,{withCredentials:true});
            
            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro eliminado con exito!'}
            });

            await get().getDistribuidorC(idCliente);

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
                        message:getErrorMessage(error)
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
                    message:getErrorMessage(error)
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
                    message:getErrorMessage(error)
                }
            });

            return true;
        }
    },
    deleteDomicilioClienteC: async(id,idCliente)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            await axios.delete(`${host.secret}/domicilio-cliente/${id}`,{withCredentials:true});
            
            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro eliminado con exito!'}
            });

            await get().getDomicilioClienteC(idCliente);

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
                    message:getErrorMessage(error)
                }
            });
        }
    },
    estados:[],
}))