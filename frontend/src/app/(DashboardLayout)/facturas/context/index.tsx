import  { create } from 'zustand';
import { tipoDataConceptoFactura, tipoDataFactura, tipoSolicitudLibre } from '../type/type-factura'; 
import axios from 'axios';
import qs from 'qs';
import { host } from '@/app/(DashboardLayout)/host.constants';

import { useSessionStore } from '@/app/auth/context';
import { useHomeStore } from '../../home/context';
import { tipoDataCliente } from '../../catalogos/clientes/type/type-cliente';
import { tipoDataFacturaPagos } from '../../types/factura-pagos/type-factura-pagos';
import { descargarArchivo, getBlobErrorMessage, getErrorMessage } from '@/lib/http';

interface Factura {
    idFactura:number;
    folioLocalF: string;
    fechaAltaF: number;
    totalF: number;
    abonadoF: number;
    restaF: number;
    nomClienteBase: number;
    nomCliente: number;
    rfcC: number;
    numOperacionSafeLinkSeg: number;
    numSeguridadSafeLinkSeg: number;
    abonoNew?: number;
}

// DEFINIMOS EL TIPO DE CONTEXTO
export type FacturaStore = {
    facturas: tipoDataFactura[];
    facturaDetalles: tipoDataFactura | null;
    getFactura:() => Promise<void>;//ya
    getMisFactura:(idUsuario:number) => Promise<void>;//ya
    getFacturaDetalles:(idFactura: number) => Promise<void>;//ya
    deleteSolicitudFactura:(idFactura:number) => Promise<boolean>;//ya
    cancelFactura:(formFactura:any) => Promise<boolean>;//ya
    descargarFacturaZip:(idFactura:number)=> Promise<void>;
    facturarSeguro:(formFactura:any) => Promise<boolean>;
    sendFacturasProcesar:(selectedIds:number[]) => Promise<void>;//ya
    procesarComplementoPago:(facturas:Factura[]) => Promise<boolean>;
    listaFacturasSolicitudes:(idFactura:number) => Promise<void>;//ya
    facturasSolicitudes:any[];
    getFacturasParaComplementosPago:(selectedIds:number[]) => Promise<void>;
    facturasParaComplementosPago:Factura[];
    listarFacturaPagos:(idFactura:number) => Promise<void>;//ya
    facturaPagos:tipoDataFacturaPagos[];

    fijarFactura:(idFactura:number) => Promise<void>;//ya
    
    getClienteParaFacturar:(idCliente:number) => Promise<void>;
    dataCliente:tipoDataCliente | null;

    //SOLICITUDES DE CONCEPTOS LIBRES. REGRESA true SI SE GUARDO
    guardarSolicitudLibre:(solicitud:tipoSolicitudLibre, idFactura?:number) => Promise<boolean>;
    getConceptosFactura:(idFactura:number) => Promise<void>;
    conceptosFactura:tipoDataConceptoFactura[];
};


//CREAMOS EL STORE CON ZUSTAND
export const useFacturaStore=create<FacturaStore>((set,get)=>({
    facturas:[],
    facturaDetalles:null,
    conceptosFactura:[],
    guardarSolicitudLibre:async(solicitud,idFactura)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            if (idFactura) {
                await axios.patch(`${host.secret}/facturas/solicitud-libre/${idFactura}`,solicitud,{withCredentials:true});
            } else {
                await axios.post(`${host.secret}/facturas/solicitud-libre`,solicitud,{withCredentials:true});
            }

            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:idFactura ? 'Solicitud actualizada con exito!' : 'Solicitud de factura creada con exito!'}
            });

            const currentUser = useSessionStore.getState().user;

            currentUser?.idPerfilU!=3
                ? await get().getFactura()
                : await get().getMisFactura(currentUser.idUsuario);

            return true;
        } catch (error) {
            useHomeStore.setState({
                loading:false,
                alert:{
                    icon:'ic:baseline-cancel',
                    type:'failure',
                    message:getErrorMessage(error)
                }
            });

            return false;
        }
    },
    getConceptosFactura:async(idFactura)=>{
        set({ conceptosFactura: [] });

        try {
            const response = await axios.get<tipoDataConceptoFactura[]>(`${host.secret}/facturas/conceptos/${idFactura}`,{withCredentials:true});
            set({ conceptosFactura: response.data });
        } catch (error) {
            useHomeStore.setState({
                alert:{
                    icon:'ic:baseline-cancel',
                    type:'failure',
                    message:getErrorMessage(error)
                }
            });
        }
    },
    getFactura:async()=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const response = await axios.get<tipoDataFactura[]>(`${host.secret}/facturas`,{withCredentials:true});

            set({
                facturas:response.data,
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
    getMisFactura:async(idUsuario)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const response = await axios.get<tipoDataFactura[]>(`${host.secret}/facturas/${idUsuario}`,{withCredentials:true});

            set({
                facturas:response.data,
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
    getFacturaDetalles:async(idFactura)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const response = await axios.get<tipoDataFactura>(`${host.secret}/facturas/detalles/${idFactura}`,{withCredentials:true});

            set({
                facturaDetalles:response.data,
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
    deleteSolicitudFactura: async(idFactura)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            await axios.delete(`${host.secret}/facturas/eliminar/${idFactura}`,{withCredentials:true});
                        
            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Solicitud eliminada con exito!'}
            });

            // obtenemos los datos del sessionStore
            const currentUser = useSessionStore.getState().user;

            currentUser?.idPerfilU!=3
                ? await get().getFactura()
                : await get().getMisFactura(currentUser.idUsuario);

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
    cancelFactura: async(formFactura)=>{
        useHomeStore.setState({
            loading:true,
        });

        const cancelFactura = {
            idMotivoCancelacion:formFactura.idMotivoCancelacionF,
            idFactura:formFactura.idFactura,
        }

        try {
            await axios.post(`${host.secret}/facturas/cancelar`,cancelFactura,{withCredentials:true});

            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Factura cancelada con exito!'}
            });

            // obtenemos los datos del sessionStore
            const currentUser = useSessionStore.getState().user;

            currentUser?.idPerfilU!=3
                ? await get().getFactura()
                : await get().getMisFactura(currentUser.idUsuario);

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
    descargarFacturaZip: async (idFactura) => {
        useHomeStore.setState({
            loading:true,
        });

        try {
            //UN SOLO ARCHIVO COMPRIMIDO CON EL XML Y EL PDF DE LA FACTURA
            const responseSac = await axios.get(`${host.secret}/facturas/download-zip/${idFactura}`, { withCredentials: true, responseType: 'blob' });

            descargarArchivo(responseSac, `factura-${idFactura}.zip`, 'application/zip');

            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Factura descargada con exito!'}
            });

        } catch (error: unknown) {
            useHomeStore.setState({
                loading:false,
                alert:{
                    icon:'ic:baseline-cancel',
                    type:'failure',
                    message: await getBlobErrorMessage(error)
                }
            });
        }
    },
    //FACTURA
    facturarSeguro: async(formFactura)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {            

            const iniciarFactura={
                metodoPagoF:formFactura.metodoPagoF,
                idFormaPagoF:formFactura.idFormaPagoF,
                //LAS SOLICITUDES LIBRES NO LLEVAN CLAVE: CADA CONCEPTO YA TRAE LA SUYA
                idClaveProductoF:formFactura.idClaveConceptoF > 0 ? formFactura.idClaveConceptoF : undefined,
                idUsoCfdiF:formFactura.idUsoCfdiF,
                idFactura:formFactura.idFactura,
            }

            const response = await axios.post(
                `${host.secret}/facturas`,
                iniciarFactura,
                { withCredentials: true }
            );
            
            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Factura generada con exito!'}
            });

            // obtenemos los datos del sessionStore
            const currentUser = useSessionStore.getState().user;

            currentUser?.idPerfilU!=3
                ? await get().getFactura()
                : await get().getMisFactura(currentUser.idUsuario);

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
    sendFacturasProcesar:async(selectedIds)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const response = await axios.get(`${host.secret}/facturas/procesar-facturas-pue`,
                {
                    params: {
                        ids:selectedIds
                    },
                    paramsSerializer: params =>
                    qs.stringify(params, { arrayFormat: 'repeat' }),
                    withCredentials:true
                }
            );
            
            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Solicitud enviada con exito!'}
            });

            // obtenemos los datos del sessionStore
            const currentUser = useSessionStore.getState().user;

            currentUser?.idPerfilU!=3
                ? await get().getFactura()
                : await get().getMisFactura(currentUser.idUsuario);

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
    procesarComplementoPago:async(facturas)=>{
        useHomeStore.setState({
            loading:true,
        });

        const facturasAbonos = facturas.map(({ idFactura, abonoNew }) => ({
            idFactura,
            abonoNew
        }));

        try {

            await axios.post(`${host.secret}/facturas/complemento-pago`,facturasAbonos,{withCredentials:true});

            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Solicitud enviada con exito!'}
            });

            // obtenemos los datos del sessionStore
            const currentUser = useSessionStore.getState().user;

            currentUser?.idPerfilU!=3
                ? await get().getFactura()
                : await get().getMisFactura(currentUser.idUsuario);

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
    listaFacturasSolicitudes:async(idFactura)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const response = await axios.get<any[]>(`${host.secret}/facturas/listar-facturas-solicitudes/${idFactura}`,{withCredentials:true});

            set({
                facturasSolicitudes:response.data,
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
    facturasSolicitudes:[],
    getFacturasParaComplementosPago:async(selectedIds)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {

            const response = await axios.get(
                `${host.secret}/facturas/facturas-complementos-pago`,
                {
                    params: {
                        ids:selectedIds
                    },
                    paramsSerializer: params =>
                    qs.stringify(params, { arrayFormat: 'repeat' }),
                    withCredentials:true
                }
            );

            set({
                facturasParaComplementosPago:response.data,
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
    facturasParaComplementosPago:[],
    listarFacturaPagos:async(idFactura)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const response = await axios.get<any[]>(`${host.secret}/facturas/listar-pagos-facturas/${idFactura}`,{withCredentials:true});

            set({
                facturaPagos:response.data,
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
    facturaPagos:[],

    //FIJAR FACTURA
    fijarFactura: async(idFactura)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            
            const response = await axios.get(`${host.secret}/facturas/fijar/${idFactura}`,{withCredentials:true});

            if(response.data==0){
                
                useHomeStore.setState({
                    loading:false,
                    alert:{icon:'solar:verified-check-bold',type:'success',message:'Factura desbloqueada con exito!'}
                });

            }else{
                useHomeStore.setState({
                    loading:false,
                    alert:{icon:'solar:verified-check-bold',type:'success',message:'Factura fijada con exito!'}
                });
            }

            // obtenemos los datos del sessionStore
            const currentUser = useSessionStore.getState().user;

            currentUser?.idPerfilU!=3
                ? await get().getFactura()
                : await get().getMisFactura(currentUser.idUsuario);
            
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

    getClienteParaFacturar:async(idCliente)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const response = await axios.get<tipoDataCliente>(`${host.secret}/clientes/detalles/${idCliente}`,{withCredentials:true});

            set({
                dataCliente:response.data,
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
    dataCliente:null
}))
