import  { create } from 'zustand';
import { tipoDataCotizacion } from '../type/type-cotizacion'; 
import axios from 'axios';
import { host } from '@/app/(DashboardLayout)/host.constants';
import { Omit } from 'lodash';
import { tipoDataEmpresa } from '../../configuracion/empresa/type/type-empresa';

interface Alert {
    icon:string;
    type: 'success' | 'failure' | 'info';
    message:string;
}

// DEFINIMOS EL TIPO DE CONTEXTO
export type CotizacionStore = {
    cotizaciones: tipoDataCotizacion[];
    loading: boolean;
    error:string | null;
    alert:Alert | null;
    getCotizacion:() => Promise<void>;
    getMisCotizaciones:(idUsuario:number) => Promise<void>;
    addCotizacion: (formCotizacion: Omit<tipoDataCotizacion,'acciones'>) => Promise<void>;
    updateCotizacion:(id:number,formCotizacion: Omit<tipoDataCotizacion,'acciones'>) => Promise<void>;
    deleteCotizacion:(id:number) => Promise<void>;
    sendMailCotizacion:(idCotizacion:number) => Promise<void>;
    downloadPdf:(idCotizacion:number) => Promise<void>;
    clearAlert: ()=>void;
    getEmpresa:() => Promise<void>;
    empresa: tipoDataEmpresa;
};


//CREAMOS EL STORE CON ZUSTAND
export const useCotizacionStore=create<CotizacionStore>((set)=>({
    cotizaciones:[],
    loading:false,
    error:null,
    alert:null,
    getCotizacion:async()=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataCotizacion[]>(`${host.secret}/cotizaciones`,{withCredentials:true});
            set({
                cotizaciones:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    getMisCotizaciones:async(idUsuario)=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataCotizacion[]>(`${host.secret}/cotizaciones/${idUsuario}`,{withCredentials:true});
            set({
                cotizaciones:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    addCotizacion: async(formCotizacion)=>{
        set({loading:true,error:null});
        try {

            let addCotizacion
            if(formCotizacion.idTipoCotizacionCot==1){

                addCotizacion={
                    idTipoCotizacionCot:formCotizacion.idTipoCotizacionCot,
                    idUsuarioCot:0,
                    nomClienteCot:formCotizacion.nomClienteCot?.trim(),
                    mercanciaCot:formCotizacion.mercanciaCot?.trim(),
                    transporteCot:formCotizacion.transporteCot,
                    monedaCot:formCotizacion.monedaCot, 
                    estadoMercanciaCot:formCotizacion.estadoMercanciaCot, 
                    sobredimensionadaCot:formCotizacion.sobredimensionadaCot, 
                    sumaAseguradaCot:formCotizacion.sumaAseguradaCot,
                    contactoCot:formCotizacion.contactoCot?.trim(),
                    telefonoContactoCot:formCotizacion.telefonoContactoCot?.trim(),
                    correoContactoCot:formCotizacion.correoContactoCot?.trim(),
                    cuotaSeguroCot:formCotizacion.cuotaSeguroCot,
                    costoSeguroCot:formCotizacion.costoSeguroCot,
                    ivaSeguroCot:formCotizacion.ivaSeguroCot,
                    costoTotalSeguroCot:formCotizacion.costoTotalSeguroCot,
                };

            }else if(formCotizacion.idTipoCotizacionCot==2){

                addCotizacion={
                    idTipoCotizacionCot:formCotizacion.idTipoCotizacionCot,
                    idUsuarioCot:0,
                    nomClienteCot:formCotizacion.nomClienteCot?.trim(),
                    contactoCot:formCotizacion.contactoCot?.trim(),
                    telefonoContactoCot:formCotizacion.telefonoContactoCot?.trim(),
                    correoContactoCot:formCotizacion.correoContactoCot?.trim(),
                    costoContenedorSecoCot:formCotizacion.costoContenedorSecoCot,
                    costoContenedorRefrigeradoCot:formCotizacion.costoContenedorRefrigeradoCot,
                    costoContenedorIsotanqueCot:formCotizacion.costoContenedorIsotanqueCot,
                    calcularContenedorSecoCot:formCotizacion.calcularContenedorSecoCot,
                    calcularContenedorRefrigeradoCot:formCotizacion.calcularContenedorRefrigeradoCot,
                    calcularContenedorIsotanqueCot:formCotizacion.calcularContenedorIsotanqueCot,
                };

            }else if(formCotizacion.idTipoCotizacionCot==3){

                addCotizacion={
                    idTipoCotizacionCot:formCotizacion.idTipoCotizacionCot,
                    idUsuarioCot:0,
                    nomClienteCot:formCotizacion.nomClienteCot?.trim(),
                    mercanciaCot:formCotizacion.mercanciaCot?.trim(),
                    transporteCot:formCotizacion.transporteCot,
                    monedaCot:formCotizacion.monedaCot, 
                    estadoMercanciaCot:formCotizacion.estadoMercanciaCot, 
                    sobredimensionadaCot:formCotizacion.sobredimensionadaCot, 
                    sumaAseguradaCot:formCotizacion.sumaAseguradaCot,
                    contactoCot:formCotizacion.contactoCot?.trim(),
                    telefonoContactoCot:formCotizacion.telefonoContactoCot?.trim(),
                    correoContactoCot:formCotizacion.correoContactoCot?.trim(),
                    cuotaSeguroCot:formCotizacion.cuotaSeguroCot,
                    costoSeguroCot:formCotizacion.costoSeguroCot,
                    ivaSeguroCot:formCotizacion.ivaSeguroCot,
                    costoTotalSeguroCot:formCotizacion.costoTotalSeguroCot,
                    costoContenedorSecoCot:formCotizacion.costoContenedorSecoCot,
                    costoContenedorRefrigeradoCot:formCotizacion.costoContenedorRefrigeradoCot,
                    costoContenedorIsotanqueCot:formCotizacion.costoContenedorIsotanqueCot,
                    calcularContenedorSecoCot:formCotizacion.calcularContenedorSecoCot,
                    calcularContenedorRefrigeradoCot:formCotizacion.calcularContenedorRefrigeradoCot,
                    calcularContenedorIsotanqueCot:formCotizacion.calcularContenedorIsotanqueCot,
                };

            }

            
            const response = await axios.post<tipoDataCotizacion>(`${host.secret}/cotizaciones`,addCotizacion,{withCredentials:true});
            set((state)=>({
                //cotizaciones:[...state.cotizaciones,response.data],
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro agregado con exito!'}
            }));
        } catch (error:any) {
            console.log(error)
            set({error:'Error al agregar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    updateCotizacion: async(idCotizacion,formCotizacion)=>{
        set({loading:true,error:null});
        try {
            let updateCotizacion
            if(formCotizacion.idTipoCotizacionCot==1){

                updateCotizacion={
                    idTipoCotizacionCot:formCotizacion.idTipoCotizacionCot,
                    nomClienteCot:formCotizacion.nomClienteCot?.trim(),
                    mercanciaCot:formCotizacion.mercanciaCot?.trim(),
                    transporteCot:formCotizacion.transporteCot,
                    monedaCot:formCotizacion.monedaCot, 
                    estadoMercanciaCot:formCotizacion.estadoMercanciaCot, 
                    sobredimensionadaCot:formCotizacion.sobredimensionadaCot, 
                    sumaAseguradaCot:formCotizacion.sumaAseguradaCot,
                    contactoCot:formCotizacion.contactoCot?.trim(),
                    telefonoContactoCot:formCotizacion.telefonoContactoCot?.trim(),
                    correoContactoCot:formCotizacion.correoContactoCot?.trim(),
                    cuotaSeguroCot:formCotizacion.cuotaSeguroCot,
                    costoSeguroCot:formCotizacion.costoSeguroCot,
                    ivaSeguroCot:formCotizacion.ivaSeguroCot,
                    costoTotalSeguroCot:formCotizacion.costoTotalSeguroCot,
                };

            }else if(formCotizacion.idTipoCotizacionCot==2){

                updateCotizacion={
                    idTipoCotizacionCot:formCotizacion.idTipoCotizacionCot,
                    nomClienteCot:formCotizacion.nomClienteCot?.trim(),
                    contactoCot:formCotizacion.contactoCot?.trim(),
                    telefonoContactoCot:formCotizacion.telefonoContactoCot?.trim(),
                    correoContactoCot:formCotizacion.correoContactoCot?.trim(),
                    costoContenedorSecoCot:formCotizacion.costoContenedorSecoCot,
                    costoContenedorRefrigeradoCot:formCotizacion.costoContenedorRefrigeradoCot,
                    costoContenedorIsotanqueCot:formCotizacion.costoContenedorIsotanqueCot,
                    calcularContenedorSecoCot:formCotizacion.calcularContenedorSecoCot,
                    calcularContenedorRefrigeradoCot:formCotizacion.calcularContenedorRefrigeradoCot,
                    calcularContenedorIsotanqueCot:formCotizacion.calcularContenedorIsotanqueCot,
                };

            }else if(formCotizacion.idTipoCotizacionCot==3){

                updateCotizacion={
                    idTipoCotizacionCot:formCotizacion.idTipoCotizacionCot,
                    nomClienteCot:formCotizacion.nomClienteCot?.trim(),
                    mercanciaCot:formCotizacion.mercanciaCot?.trim(),
                    transporteCot:formCotizacion.transporteCot,
                    monedaCot:formCotizacion.monedaCot, 
                    estadoMercanciaCot:formCotizacion.estadoMercanciaCot, 
                    sobredimensionadaCot:formCotizacion.sobredimensionadaCot, 
                    sumaAseguradaCot:formCotizacion.sumaAseguradaCot,
                    contactoCot:formCotizacion.contactoCot?.trim(),
                    telefonoContactoCot:formCotizacion.telefonoContactoCot?.trim(),
                    correoContactoCot:formCotizacion.correoContactoCot?.trim(),
                    cuotaSeguroCot:formCotizacion.cuotaSeguroCot,
                    costoSeguroCot:formCotizacion.costoSeguroCot,
                    ivaSeguroCot:formCotizacion.ivaSeguroCot,
                    costoTotalSeguroCot:formCotizacion.costoTotalSeguroCot,
                    costoContenedorSecoCot:formCotizacion.costoContenedorSecoCot,
                    costoContenedorRefrigeradoCot:formCotizacion.costoContenedorRefrigeradoCot,
                    costoContenedorIsotanqueCot:formCotizacion.costoContenedorIsotanqueCot,
                    calcularContenedorSecoCot:formCotizacion.calcularContenedorSecoCot,
                    calcularContenedorRefrigeradoCot:formCotizacion.calcularContenedorRefrigeradoCot,
                    calcularContenedorIsotanqueCot:formCotizacion.calcularContenedorIsotanqueCot,
                };

            }
            
            const response = await axios.patch<tipoDataCotizacion>(`${host.secret}/cotizaciones/${idCotizacion}`,updateCotizacion,{withCredentials:true});
            set((state)=>({
                //cotizaciones:state.cotizaciones.map((cotizacion)=>(cotizacion.idCotizacion===idCotizacion ? response.data:cotizacion)),
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro actualizado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al actualizar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    deleteCotizacion: async(id)=>{
        set({loading:true,error:null});
        try {
            await axios.delete(`${host.secret}/cotizaciones/${id}`,{withCredentials:true});
            set((state)=>({
                //cotizaciones:state.cotizaciones.filter((cotizacion)=>(cotizacion.idCotizacion!==id)),
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro eliminado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al eliminar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    sendMailCotizacion:async(idCotizacion)=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataCotizacion>(`${host.secret}/cotizaciones/send-mail/${idCotizacion}`,{withCredentials:true});
            set((state)=>({
                cotizaciones:state.cotizaciones.map((cotizacion)=>(cotizacion.idCotizacion===idCotizacion ? response.data:cotizacion)),
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Cotización enviada con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    downloadPdf:async(idCotizacion)=>{
        set({loading:true,error:null});
        try {
            const responseSac = await axios.get(`${host.secret}/cotizaciones/download-pdf/${idCotizacion}`,{withCredentials:true,responseType: 'blob'});

            const disposition = responseSac.headers['content-disposition'];

            let filename = 'cotizacion.pdf';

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


            /* // CREAR ARCHIVO
            const url = window.URL.createObjectURL(
                new Blob([response.data]),
            );

            
            console.log(new Blob([response.data]))

            // CREAR LINK
            const link = document.createElement('a');

            link.href = url;


            // NOMBRE DEL ARCHIVO
            link.setAttribute(
                'download',
                `cotizacion.xlsx`,
            );

            document.body.appendChild(link);

            // DESCARGAR
            link.click();

            // LIMPIAR
            link.remove();

            window.URL.revokeObjectURL(url); */

            set({
                loading:false,
            });
        } catch (error:any) {
            console.log(error)
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    clearAlert:()=>set({alert:null}),
    getEmpresa:async()=>{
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
    empresa:[],
}))
