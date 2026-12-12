import  { create } from 'zustand';
import { tipoDataAgenteCotizacion, tipoDataCotizacion } from '../type/type-cotizacion';
import axios from 'axios';
import { host } from '@/app/(DashboardLayout)/host.constants';
import { Omit } from 'lodash';

import { useHomeStore } from '../../home/context';
import { descargarArchivo, getBlobErrorMessage, getErrorMessage } from '@/lib/http';
import { crearListadoPaginado } from '@/lib/listado-paginado';

//REN-02: LA TABLA DE COTIZACIONES PIDE AL SERVIDOR SOLO LA PAGINA QUE MUESTRA (GET /cotizaciones/listado)
export const useListadoCotizaciones = crearListadoPaginado<tipoDataCotizacion>('cotizaciones');

//TOTALES DE LAS TARJETAS DE LA PANTALLA (TODAS LAS COTIZACIONES DEL ALCANCE DEL USUARIO, NO SOLO LA PAGINA)
export type ResumenEstatusCotizaciones = { total:number; pendientes:number; enviadas:number; procesadas:number };

// DEFINIMOS EL TIPO DE CONTEXTO
export type CotizacionStore = {
    resumenEstatus: ResumenEstatusCotizaciones;
    getResumenEstatus:() => Promise<void>;
    agentes: tipoDataAgenteCotizacion[];
    getAgentes:() => Promise<void>;
    //DEVUELVE EL PDF PARA LA VISTA PREVIA (null SI FALLO; EL ERROR SE MUESTRA COMO ALERTA)
    previewPdf:(idCotizacion:number) => Promise<Blob | null>;
    addCotizacion: (formCotizacion: Omit<tipoDataCotizacion,'acciones'>) => Promise<boolean>;
    updateCotizacion:(id:number,formCotizacion: Omit<tipoDataCotizacion,'acciones'>) => Promise<boolean>;
    deleteCotizacion:(id:number) => Promise<boolean>;
    sendMailCotizacion:(idCotizacion:number) => Promise<void>;
    downloadPdf:(idCotizacion:number) => Promise<void>;
};


//CREAMOS EL STORE CON ZUSTAND
export const useCotizacionStore=create<CotizacionStore>((set,get)=>({
    resumenEstatus:{ total:0, pendientes:0, enviadas:0, procesadas:0 },
    getResumenEstatus:async()=>{
        try {
            const response = await axios.get<ResumenEstatusCotizaciones>(`${host.secret}/cotizaciones/resumen-estatus`,{withCredentials:true});
            set({ resumenEstatus:response.data });
        } catch (error:any) {
            //LAS TARJETAS SON INFORMATIVAS: SOLO SE AVISA
            useHomeStore.setState({
                alert:{
                    icon:'ic:baseline-cancel',
                    type:'failure',
                    message:getErrorMessage(error)
                }
            });
        }
    },
    agentes:[],
    getAgentes:async()=>{
        try {
            const response = await axios.get<tipoDataAgenteCotizacion[]>(`${host.secret}/cotizaciones/agentes`,{withCredentials:true});
            set({ agentes:response.data });
        } catch (error:any) {
            //SIN CATALOGO EL NOMBRE SE PUEDE SEGUIR CAPTURANDO A MANO; SOLO SE AVISA
            useHomeStore.setState({
                alert:{
                    icon:'ic:baseline-cancel',
                    type:'failure',
                    message:getErrorMessage(error)
                }
            });
        }
    },
    previewPdf:async(idCotizacion)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const response = await axios.get<Blob>(`${host.secret}/cotizaciones/download-pdf/${idCotizacion}`,{withCredentials:true,responseType: 'blob'});

            useHomeStore.setState({
                loading:false,
            });

            return new Blob([response.data], { type: 'application/pdf' });

        } catch (error:any) {
            useHomeStore.setState({
                loading:false,
                alert:{
                    icon:'ic:baseline-cancel',
                    type:'failure',
                    message: await getBlobErrorMessage(error)
                }
            });

            return null;
        }
    },
    addCotizacion: async(formCotizacion)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {

            let addCotizacion
            if(formCotizacion.idTipoCotizacionCot==1){

                addCotizacion={
                    idTipoCotizacionCot:formCotizacion.idTipoCotizacionCot,
                    idUsuarioCot:0,
                    nomClienteCot:formCotizacion.nomClienteCot?.trim(),
                    idClienteCot:formCotizacion.idClienteCot ?? null,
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
                    isCuotaVisibleCot:Boolean(formCotizacion.isCuotaVisibleCot)
                };

            }else if(formCotizacion.idTipoCotizacionCot==2){

                addCotizacion={
                    idTipoCotizacionCot:formCotizacion.idTipoCotizacionCot,
                    idUsuarioCot:0,
                    nomClienteCot:formCotizacion.nomClienteCot?.trim(),
                    idClienteCot:formCotizacion.idClienteCot ?? null,
                    contactoCot:formCotizacion.contactoCot?.trim(),
                    telefonoContactoCot:formCotizacion.telefonoContactoCot?.trim(),
                    correoContactoCot:formCotizacion.correoContactoCot?.trim(),
                    costoContenedorSecoCot:formCotizacion.costoContenedorSecoCot,
                    costoContenedorRefrigeradoCot:formCotizacion.costoContenedorRefrigeradoCot,
                    costoContenedorIsotanqueCot:formCotizacion.costoContenedorIsotanqueCot,
                    calcularContenedorSecoCot:formCotizacion.calcularContenedorSecoCot,
                    calcularContenedorRefrigeradoCot:formCotizacion.calcularContenedorRefrigeradoCot,
                    calcularContenedorIsotanqueCot:formCotizacion.calcularContenedorIsotanqueCot,
                    //LAS DE CONTENEDOR NO LLEVAN CUOTA
                    isCuotaVisibleCot:false,
                };

            }else if(formCotizacion.idTipoCotizacionCot==3){

                addCotizacion={
                    idTipoCotizacionCot:formCotizacion.idTipoCotizacionCot,
                    idUsuarioCot:0,
                    nomClienteCot:formCotizacion.nomClienteCot?.trim(),
                    idClienteCot:formCotizacion.idClienteCot ?? null,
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
                    isCuotaVisibleCot:Boolean(formCotizacion.isCuotaVisibleCot)
                };

            }

            
            const response = await axios.post<tipoDataCotizacion>(`${host.secret}/cotizaciones`,addCotizacion,{withCredentials:true});
            
            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro agregado con exito!'}
            });

            //EL BACKEND GUARDO EL AGENTE CON SU CONTACTO; SE RECARGA EL CATALOGO PARA LA SIGUIENTE CAPTURA
            get().getAgentes();


            //REN-02: SE VUELVE A PEDIR LA PAGINA ACTUAL DEL LISTADO
            await useListadoCotizaciones.getState().recargar();
            await get().getResumenEstatus();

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
    updateCotizacion: async(idCotizacion,formCotizacion)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            let updateCotizacion
            if(formCotizacion.idTipoCotizacionCot==1){

                updateCotizacion={
                    idTipoCotizacionCot:formCotizacion.idTipoCotizacionCot,
                    nomClienteCot:formCotizacion.nomClienteCot?.trim(),
                    idClienteCot:formCotizacion.idClienteCot ?? null,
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
                    isCuotaVisibleCot:Boolean(formCotizacion.isCuotaVisibleCot)
                };

            }else if(formCotizacion.idTipoCotizacionCot==2){

                updateCotizacion={
                    idTipoCotizacionCot:formCotizacion.idTipoCotizacionCot,
                    nomClienteCot:formCotizacion.nomClienteCot?.trim(),
                    idClienteCot:formCotizacion.idClienteCot ?? null,
                    contactoCot:formCotizacion.contactoCot?.trim(),
                    telefonoContactoCot:formCotizacion.telefonoContactoCot?.trim(),
                    correoContactoCot:formCotizacion.correoContactoCot?.trim(),
                    costoContenedorSecoCot:formCotizacion.costoContenedorSecoCot,
                    costoContenedorRefrigeradoCot:formCotizacion.costoContenedorRefrigeradoCot,
                    costoContenedorIsotanqueCot:formCotizacion.costoContenedorIsotanqueCot,
                    calcularContenedorSecoCot:formCotizacion.calcularContenedorSecoCot,
                    calcularContenedorRefrigeradoCot:formCotizacion.calcularContenedorRefrigeradoCot,
                    calcularContenedorIsotanqueCot:formCotizacion.calcularContenedorIsotanqueCot,
                    //LAS DE CONTENEDOR NO LLEVAN CUOTA
                    isCuotaVisibleCot:false,
                };

            }else if(formCotizacion.idTipoCotizacionCot==3){

                updateCotizacion={
                    idTipoCotizacionCot:formCotizacion.idTipoCotizacionCot,
                    nomClienteCot:formCotizacion.nomClienteCot?.trim(),
                    idClienteCot:formCotizacion.idClienteCot ?? null,
                    mercanciaCot:formCotizacion.mercanciaCot?.trim(),
                    transporteCot:formCotizacion.transporteCot,
                    monedaCot:formCotizacion.monedaCot, 
                    estadoMercanciaCot:formCotizacion.estadoMercanciaCot, 
                    sobredimensionadaCot:formCotizacion.sobredimensionadaCot, 
                    contactoCot:formCotizacion.contactoCot?.trim(),
                    telefonoContactoCot:formCotizacion.telefonoContactoCot?.trim(),
                    correoContactoCot:formCotizacion.correoContactoCot?.trim(),
                    cuotaSeguroCot:formCotizacion.cuotaSeguroCot,
                    costoContenedorSecoCot:formCotizacion.costoContenedorSecoCot,
                    costoContenedorRefrigeradoCot:formCotizacion.costoContenedorRefrigeradoCot,
                    costoContenedorIsotanqueCot:formCotizacion.costoContenedorIsotanqueCot,
                    calcularContenedorSecoCot:formCotizacion.calcularContenedorSecoCot,
                    calcularContenedorRefrigeradoCot:formCotizacion.calcularContenedorRefrigeradoCot,
                    calcularContenedorIsotanqueCot:formCotizacion.calcularContenedorIsotanqueCot,
                    isCuotaVisibleCot:Boolean(formCotizacion.isCuotaVisibleCot)
                };

            }
            
            const response = await axios.patch<tipoDataCotizacion>(`${host.secret}/cotizaciones/${idCotizacion}`,updateCotizacion,{withCredentials:true});
            
            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro actualizado con exito!'}
            });

            get().getAgentes();


            //REN-02: SE VUELVE A PEDIR LA PAGINA ACTUAL DEL LISTADO
            await useListadoCotizaciones.getState().recargar();
            await get().getResumenEstatus();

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
    deleteCotizacion: async(id)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            await axios.delete(`${host.secret}/cotizaciones/${id}`,{withCredentials:true});
            
            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro eliminado con exito!'}
            });


            //REN-02: SE VUELVE A PEDIR LA PAGINA ACTUAL DEL LISTADO
            await useListadoCotizaciones.getState().recargar();
            await get().getResumenEstatus();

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
    sendMailCotizacion:async(idCotizacion)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const response = await axios.post<tipoDataCotizacion>(`${host.secret}/cotizaciones/send-mail/${idCotizacion}`, null,{withCredentials:true});

            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Correo enviado con exito!'}
            });


            //REN-02: SE VUELVE A PEDIR LA PAGINA ACTUAL DEL LISTADO
            await useListadoCotizaciones.getState().recargar();
            await get().getResumenEstatus();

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
    downloadPdf:async(idCotizacion)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const responseSac = await axios.get(`${host.secret}/cotizaciones/download-pdf/${idCotizacion}`,{withCredentials:true,responseType: 'blob'});

            descargarArchivo(responseSac, 'cotizacion.pdf', 'application/pdf');

            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Archivo descargado con exito!'}
            });

        } catch (error:any) {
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
}))
