import  { create } from 'zustand';
import { tipoDataFactura } from '../type/type-factura'; 
import axios from 'axios';
import qs from 'qs';
import { host } from '@/app/(DashboardLayout)/host.constants';
import { Omit } from 'lodash';
import { tipoDataFormaPago } from '../../types/forma-pago/type-forma-pago';
import { tipoDataUsoCfdi } from '../../types/uso-cfdi/type-uso-cfdi';
import { tipoDataClavesServicios } from '../../types/claves-servicios/type-claves-servicios';
//import { tipoDataEmpresa } from '../../configuracion/empresa/type/type-empresa';

interface Alert {
    icon:string;
    type: 'success' | 'failure' | 'info';
    message:string;
}

// DEFINIMOS EL TIPO DE CONTEXTO
export type FacturaStore = {
    facturas: tipoDataFactura[];
    loading: boolean;
    error:string | null;
    alert:Alert | null;
    getFactura:() => Promise<void>;
    deleteSolicitudFactura:(idFactura:number) => Promise<void>; 
    cancelFactura:(idFactura:number) => Promise<void>; 
    descargarFacturaPdf:(idFactura:number)=> Promise<void>;
    descargarFacturaXml:(idFactura:number)=> Promise<void>;
    //FACTURA
    facturarSeguro:(formFactura:any) => Promise<void>;
    sendFacturasProcesar:(selectedIds:number[]) => Promise<void>;
    procesarComplementosPago:(selectedIds:number[]) => Promise<void>;
    listaFacturasSolicitudes:(idFactura:number) => Promise<void>;
    facturasSolicitudes:any[];

    //FORMAS DE PAGO
    getFormasPago:()=> Promise<void>;
    formasPago:tipoDataFormaPago[];

    //USO DE CFDI
    getUsoCfdi:()=> Promise<void>;
    usoCfdi:tipoDataUsoCfdi[];

    //CLAVES DE SERVICIOS
    getClavesServicios:()=> Promise<void>;
    clavesServicios:tipoDataClavesServicios[];

    clearAlert: ()=>void;
    fijarFactura:(idFactura:number) => Promise<void>;
    /* getEmpresa:() => Promise<void>;
    empresa: tipoDataEmpresa; */
};


//CREAMOS EL STORE CON ZUSTAND
export const useFacturaStore=create<FacturaStore>((set)=>({
    facturas:[],
    loading:false,
    error:null,
    alert:null,
    getFactura:async()=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataFactura[]>(`${host.secret}/facturas`,{withCredentials:true});
            set({
                facturas:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    deleteSolicitudFactura: async(idFactura)=>{
        set({loading:true,error:null});
        try {
            await axios.delete(`${host.secret}/facturas/eliminar/${idFactura}`,{withCredentials:true});
            set((state)=>({
                //facturas:state.facturas.filter((Factura)=>(Factura.idFactura!==id)),
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro eliminado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al eliminar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    cancelFactura: async(idFactura)=>{
        set({loading:true,error:null});
        try {
            await axios.delete(`${host.secret}/facturas/cancelar/${idFactura}`,{withCredentials:true});
            set((state)=>({
                //facturas:state.facturas.filter((Factura)=>(Factura.idFactura!==id)),
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Factura cancelada con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al eliminar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    descargarFacturaPdf: async(idFactura)=>{
        set({loading:true,error:null});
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

            set(({
                loading:false
            }));
        } catch (error:any) {
            set({error:'Error al actualizar obtener la factura',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    descargarFacturaXml: async(idFactura)=>{
        set({loading:true,error:null});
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

            set(({
                loading:false
            }));
        } catch (error:any) {
            set({error:'Error al actualizar obtener la factura',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    //FACTURA
    facturarSeguro: async(formFactura)=>{
        set({loading:true,error:null});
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

            set(({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Factura generada con exito!'}
            })); 
        } catch (error:any) {
            console.log(error)
            set({error:'Error al actualizar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },  
    sendFacturasProcesar:async(selectedIds)=>{
        set({loading:true,error:null});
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

            set(({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Solicitud enviada con exito!'}
            }));
        } catch (error:any) {
            console.log(error)
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    procesarComplementosPago:async(selectedIds)=>{
        set({loading:true,error:null});
        try {

            const response = await axios.get(
                `${host.secret}/facturas/complemento-pago`,
                {
                    params: {
                        ids:selectedIds
                    },
                    paramsSerializer: params =>
                    qs.stringify(params, { arrayFormat: 'repeat' }),
                    withCredentials:true
                }
            );

            set(({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Solicitud enviada con exito!'}
            }));
        } catch (error:any) {
            console.log(error)
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    listaFacturasSolicitudes:async(idFactura)=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<any[]>(`${host.secret}/facturas/listar-facturas-solicitudes/${idFactura}`,{withCredentials:true});
            set({
                facturasSolicitudes:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    facturasSolicitudes:[],

    //FORMAS DE PAGO
    getFormasPago:async()=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataFormaPago[]>(`${host.secret}/forma-pago`,{withCredentials:true});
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

    //USO CFDI
    getUsoCfdi:async()=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataUsoCfdi[]>(`${host.secret}/uso-cfdi`,{withCredentials:true});
            set({
                usoCfdi:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    usoCfdi:[],

    //CLAVES DE SERVICIO
    getClavesServicios:async()=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataClavesServicios[]>(`${host.secret}/clave-producto-sat`,{withCredentials:true});
            set({
                clavesServicios:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    clavesServicios:[],

    clearAlert:()=>set({alert:null}),
    //FIJAR FACTURA
    fijarFactura: async(idFactura)=>{
        set({loading:true,error:null});
        try {
            
            const response = await axios.get(`${host.secret}/facturas/fijar/${idFactura}`,{withCredentials:true});

            if(response.data==0){
                set(({
                    loading:false,
                    alert:{icon:'solar:verified-check-bold',type:'success',message:'Factura desbloqueada!'}
                }));
            }else{
                set(({
                    loading:false,
                    alert:{icon:'solar:verified-check-bold',type:'success',message:'Factura fijada!'}
                }));
            }
            
        } catch (error:any) {
            set({error:'Error al actualizar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    /* getEmpresa:async()=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataEmpresa>(`${host.secret}/empresa`,{withCredentials:true});
            set({
                empresa:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    empresa:[], */
}))
