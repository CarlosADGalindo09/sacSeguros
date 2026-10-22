import  { create } from 'zustand';
import { tipoDataFactura } from '../type/type-factura'; 
import axios from 'axios';
import qs from 'qs';
import { host } from '@/app/(DashboardLayout)/host.constants';

import { useSessionStore } from '@/app/auth/context';
import { useHomeStore } from '../../home/context';
import { tipoDataCliente } from '../../catalogos/clientes/type/type-cliente';
import { tipoDataFacturaPagos } from '../../types/factura-pagos/type-factura-pagos';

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
    descargarFacturaPdf:(idFactura:number)=> Promise<void>;//ya
    descargarFacturaXml:(idFactura:number)=> Promise<void>;//ya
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
};


//CREAMOS EL STORE CON ZUSTAND
export const useFacturaStore=create<FacturaStore>((set,get)=>({
    facturas:[],
    facturaDetalles:null,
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
                    message:error.response.data.message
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
                    message:error.response.data.message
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
                    message:error.response.data.message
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
                    message:error.response.data.message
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
                    message:error.response.data.message
                }
            });

            return true;
        }
    },
    descargarFacturaPdf: async(idFactura)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {

            const responseSac = await axios.get(`${host.secret}/facturas/download-pdf/${idFactura}`,{withCredentials:true,responseType: 'blob'});

            const disposition = responseSac.headers['content-disposition'];

            let filename = 'facturaPdf.pdf';

            if (disposition) {
                const match = disposition.match(/filename="?([^"]+)"?/);

                if (match?.[1]) {
                    filename = match[1];
                }
            }

            const url = window.URL.createObjectURL(
            new Blob([responseSac.data], {
                type: 'application/pdf',
            })
            );

            const link = document.createElement('a');
            link.href = url;
            link.download = filename;
            link.click();

            window.URL.revokeObjectURL(url);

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
    descargarFacturaXml: async(idFactura)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {

            const responseSac = await axios.get(`${host.secret}/facturas/download-xml/${idFactura}`,{withCredentials:true,responseType: "blob"});

            const disposition = responseSac.headers['content-disposition'];

            let filename = 'facturaXml.xml';

            if (disposition) {
                const match = disposition.match(/filename="?([^"]+)"?/);

                if (match?.[1]) {
                    filename = match[1];
                }
            }

            const url = window.URL.createObjectURL(
            new Blob([responseSac.data], {
                type: 'application/xml',
            })
            );

            const link = document.createElement('a');
            link.href = url;
            link.download = filename;
            link.click();

            window.URL.revokeObjectURL(url);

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
    //FACTURA
    facturarSeguro: async(formFactura)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {            

            const iniciarFactura={
                metodoPagoF:formFactura.metodoPagoF,
                idFormaPagoF:formFactura.idFormaPagoF,
                idClaveProductoF:formFactura.idClaveConceptoF,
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
                    message:error.response.data.message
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
                    message:error.response.data.message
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
                    message:error.response.data.message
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
                    message:error.response.data.message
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
                    message:error.response.data.message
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
                    message:error.response.data.message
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
                    message:error.response.data.message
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
                    message:error.response.data.message
                }
            });
        }
    },
    dataCliente:null
}))
