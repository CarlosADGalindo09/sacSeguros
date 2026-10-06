import  { create } from 'zustand';
import { tipoDataCotizacion } from '../type/type-cotizacion'; 
import axios from 'axios';
import { host } from '@/app/(DashboardLayout)/host.constants';
import { Omit } from 'lodash';

import { useSessionStore } from '@/app/auth/context';
import { useHomeStore } from '../../home/context';

// DEFINIMOS EL TIPO DE CONTEXTO
export type CotizacionStore = {
    cotizaciones: tipoDataCotizacion[];
    getCotizacion:() => Promise<void>;
    getMisCotizaciones:(idUsuario:number) => Promise<void>;
    addCotizacion: (formCotizacion: Omit<tipoDataCotizacion,'acciones'>) => Promise<boolean>;
    updateCotizacion:(id:number,formCotizacion: Omit<tipoDataCotizacion,'acciones'>) => Promise<boolean>;
    deleteCotizacion:(id:number) => Promise<boolean>;
    sendMailCotizacion:(idCotizacion:number) => Promise<void>;
    downloadPdf:(idCotizacion:number) => Promise<void>;
};


//CREAMOS EL STORE CON ZUSTAND
export const useCotizacionStore=create<CotizacionStore>((set,get)=>({
    cotizaciones:[],
    getCotizacion:async()=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const response = await axios.get<tipoDataCotizacion[]>(`${host.secret}/cotizaciones`,{withCredentials:true});

            set({
                cotizaciones:response.data,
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
    getMisCotizaciones:async(idUsuario)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const response = await axios.get<tipoDataCotizacion[]>(`${host.secret}/cotizaciones/${idUsuario}`,{withCredentials:true});

            set({
                cotizaciones:response.data,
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
                    isCuotaVisibleCot:Boolean(formCotizacion.isCuotaVisibleCot)
                };

            }

            
            const response = await axios.post<tipoDataCotizacion>(`${host.secret}/cotizaciones`,addCotizacion,{withCredentials:true});
            
            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro agregado con exito!'}
            });

            // obtenemos los datos del sessionStore
            const currentUser = useSessionStore.getState().user;

            currentUser?.idPerfilU!=3
                ? await get().getCotizacion()
                : await get().getMisCotizaciones(currentUser.idUsuario);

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

            // obtenemos los datos del sessionStore
            const currentUser = useSessionStore.getState().user;

            currentUser?.idPerfilU!=3
                ? await get().getCotizacion()
                : await get().getMisCotizaciones(currentUser.idUsuario);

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

            // obtenemos los datos del sessionStore
            const currentUser = useSessionStore.getState().user;

            currentUser?.idPerfilU!=3
                ? await get().getCotizacion()
                : await get().getMisCotizaciones(currentUser.idUsuario);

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
    sendMailCotizacion:async(idCotizacion)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const response = await axios.get<tipoDataCotizacion>(`${host.secret}/cotizaciones/send-mail/${idCotizacion}`,{withCredentials:true});

            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Correo enviado con exito!'}
            });

            // obtenemos los datos del sessionStore
            const currentUser = useSessionStore.getState().user;

            currentUser?.idPerfilU!=3
                ? await get().getCotizacion()
                : await get().getMisCotizaciones(currentUser.idUsuario);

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
    downloadPdf:async(idCotizacion)=>{
        useHomeStore.setState({
            loading:true,
        });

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
                    message:error.response.data.message
                }
            });
        }
    },
}))
