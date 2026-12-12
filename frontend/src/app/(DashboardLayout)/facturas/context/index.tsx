import  { create } from 'zustand';
import { tipoDataConceptoFactura, tipoDataFactura, tipoSolicitudLibre } from '../type/type-factura'; 
import axios from 'axios';
import qs from 'qs';
import { host } from '@/app/(DashboardLayout)/host.constants';

import { useHomeStore } from '../../home/context';
import { tipoDataCliente } from '../../catalogos/clientes/type/type-cliente';
import { tipoDataFacturaPagos } from '../../types/factura-pagos/type-factura-pagos';
import { crearPeticionCancelable, descargarArchivo, esCancelacion, getBlobErrorMessage, getErrorMessage } from '@/lib/http';
import { crearListadoPaginado } from '@/lib/listado-paginado';

//REN-02: LA TABLA DE FACTURAS PIDE AL SERVIDOR SOLO LA PAGINA QUE MUESTRA (GET /facturas/listado)
export const useListadoFacturas = crearListadoPaginado<tipoDataFactura>('facturas');

//MEM-02: SOLO EL DETALLE QUE SE ESTA VIENDO; EL ANTERIOR SE CANCELA
const peticionDetalle = crearPeticionCancelable();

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
    facturaDetalles: tipoDataFactura | null;
    //MEM-02: CANCELA LA CONSULTA DEL DETALLE AL SALIR DE LA PANTALLA
    cancelarFacturaDetalles: () => void;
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

            //REN-02: SE VUELVE A PEDIR LA PAGINA ACTUAL DEL LISTADO
            await useListadoFacturas.getState().recargar();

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
    cancelarFacturaDetalles: () => peticionDetalle.cancelar(),
    getFacturaDetalles:async(idFactura)=>{
        useHomeStore.setState({
            loading:true,
        });

        //AL ENTRAR A OTRA FACTURA NO SE MUESTRA LA ANTERIOR MIENTRAS LLEGA (AL RECARGAR LA MISMA SE CONSERVA)
        if (Number(get().facturaDetalles?.idFactura) !== Number(idFactura)) set({ facturaDetalles: null });

        try {
            const response = await axios.get<tipoDataFactura>(`${host.secret}/facturas/detalles/${idFactura}`,{withCredentials:true, signal: peticionDetalle.nueva()});

            set({
                facturaDetalles:response.data,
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


            //REN-02: SE VUELVE A PEDIR LA PAGINA ACTUAL DEL LISTADO
            await useListadoFacturas.getState().recargar();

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


            //REN-02: SE VUELVE A PEDIR LA PAGINA ACTUAL DEL LISTADO
            await useListadoFacturas.getState().recargar();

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


            //REN-02: SE VUELVE A PEDIR LA PAGINA ACTUAL DEL LISTADO
            await useListadoFacturas.getState().recargar();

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
            const response = await axios.post(`${host.secret}/facturas/procesar-facturas-pue`, null,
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


            //REN-02: SE VUELVE A PEDIR LA PAGINA ACTUAL DEL LISTADO
            await useListadoFacturas.getState().recargar();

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


            //REN-02: SE VUELVE A PEDIR LA PAGINA ACTUAL DEL LISTADO
            await useListadoFacturas.getState().recargar();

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
            
            const response = await axios.patch(`${host.secret}/facturas/fijar/${idFactura}`, null,{withCredentials:true});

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


            //REN-02: SE VUELVE A PEDIR LA PAGINA ACTUAL DEL LISTADO
            await useListadoFacturas.getState().recargar();
            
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
