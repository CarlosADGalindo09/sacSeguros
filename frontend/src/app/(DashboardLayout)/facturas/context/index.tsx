import  { create } from 'zustand';
import { tipoDataFactura } from '../type/type-factura'; 
import axios from 'axios';
import { host } from '@/app/(DashboardLayout)/host.constants';
import { Omit } from 'lodash';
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
    /* deleteFactura:(id:number) => Promise<void>; */
    descargarFacturaPdf:(idFactura:number)=> Promise<void>;
    descargarFacturaXml:(idFactura:number)=> Promise<void>;
    /* addFactura: (formFactura: Omit<tipoDataFactura,'acciones'>) => Promise<void>;
    updateFactura:(id:number,formFactura: Omit<tipoDataFactura,'acciones'>) => Promise<void>; */
    //sendMailFactura:(idFactura:number) => Promise<void>;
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
    /* deleteFactura: async(id)=>{
        set({loading:true,error:null});
        try {
            await axios.delete(`${host.secret}/facturas/${id}`,{withCredentials:true});
            set((state)=>({
                //facturas:state.facturas.filter((Factura)=>(Factura.idFactura!==id)),
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro eliminado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al eliminar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    }, */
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
    /* addFactura: async(formFactura)=>{
        set({loading:true,error:null});
        try {

            const addFactura={
                idTipoFacturaCot:formFactura.idTipoFacturaCot,
                idUsuarioCot:0,
                nomClienteCot:formFactura.nomClienteCot?.trim(),
                mercanciaCot:formFactura.mercanciaCot?.trim(),
                transporteCot:formFactura.transporteCot,
                monedaCot:formFactura.monedaCot, 
                estadoMercanciaCot:formFactura.estadoMercanciaCot, 
                sobredimensionadaCot:formFactura.sobredimensionadaCot, 
                sumaAseguradaCot:formFactura.sumaAseguradaCot,
                contactoCot:formFactura.contactoCot?.trim(),
                telefonoContactoCot:formFactura.telefonoContactoCot?.trim(),
                correoContactoCot:formFactura.correoContactoCot?.trim(),
                cuotaSeguroCot:formFactura.cuotaSeguroCot,
                costoSeguroCot:formFactura.costoSeguroCot,
                ivaSeguroCot:formFactura.ivaSeguroCot,
                costoTotalSeguroCot:formFactura.costoTotalSeguroCot,
                costoContenedorSecoCot:formFactura.costoContenedorSecoCot,
                costoContenedorRefrigeradoCot:formFactura.costoContenedorRefrigeradoCot,
                costoContenedorIsotanqueCot:formFactura.costoContenedorIsotanqueCot,
                calcularContenedorSecoCot:formFactura.calcularContenedorSecoCot,
                calcularContenedorRefrigeradoCot:formFactura.calcularContenedorRefrigeradoCot,
                calcularContenedorIsotanqueCot:formFactura.calcularContenedorIsotanqueCot,
            };

            
            const response = await axios.post<tipoDataFactura>(`${host.secret}/facturas`,addFactura,{withCredentials:true});
            set((state)=>({
                //facturas:[...state.facturas,response.data],
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro agregado con exito!'}
            }));
        } catch (error:any) {
            console.log(error)
            set({error:'Error al agregar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    updateFactura: async(idFactura,formFactura)=>{
        set({loading:true,error:null});
        try {

            const updateFactura={
                idTipoFacturaCot:formFactura.idTipoFacturaCot,
                nomClienteCot:formFactura.nomClienteCot?.trim(),
                mercanciaCot:formFactura.mercanciaCot?.trim(),
                transporteCot:formFactura.transporteCot,
                monedaCot:formFactura.monedaCot, 
                estadoMercanciaCot:formFactura.estadoMercanciaCot, 
                sobredimensionadaCot:formFactura.sobredimensionadaCot, 
                sumaAseguradaCot:formFactura.sumaAseguradaCot,
                contactoCot:formFactura.contactoCot?.trim(),
                telefonoContactoCot:formFactura.telefonoContactoCot?.trim(),
                correoContactoCot:formFactura.correoContactoCot?.trim(),
                cuotaSeguroCot:formFactura.cuotaSeguroCot,
                costoSeguroCot:formFactura.costoSeguroCot,
                ivaSeguroCot:formFactura.ivaSeguroCot,
                costoTotalSeguroCot:formFactura.costoTotalSeguroCot,
                costoContenedorSecoCot:formFactura.costoContenedorSecoCot,
                costoContenedorRefrigeradoCot:formFactura.costoContenedorRefrigeradoCot,
                costoContenedorIsotanqueCot:formFactura.costoContenedorIsotanqueCot,
                calcularContenedorSecoCot:formFactura.calcularContenedorSecoCot,
                calcularContenedorRefrigeradoCot:formFactura.calcularContenedorRefrigeradoCot,
                calcularContenedorIsotanqueCot:formFactura.calcularContenedorIsotanqueCot,
            };
            
            const response = await axios.patch<tipoDataFactura>(`${host.secret}/facturas/${idFactura}`,updateFactura,{withCredentials:true});
            set((state)=>({
                //facturas:state.facturas.map((Factura)=>(Factura.idFactura===idFactura ? response.data:Factura)),
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro actualizado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al actualizar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    }, */
    /* sendMailFactura:async(idFactura)=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataFactura>(`${host.secret}/facturas/send-mail/${idFactura}`,{withCredentials:true});
            set((state)=>({
                facturas:state.facturas.map((Factura)=>(Factura.idFactura===idFactura ? response.data:Factura)),
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Cotización enviada con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    }, */
    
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
