import  { create } from 'zustand';
import axios from 'axios';
import qs from 'qs';
import { host } from '@/app/(DashboardLayout)/host.constants';

import { useHomeStore } from '../../home/context';
import { tipoDataRegistroDashboard } from '../type/type-registro';
import { tipoDataIndicadorDashboard } from '../type/type-indicador';
import { tipoDataMensualDashboard } from '../type/type-mensual';
import { tipoDataClienteNoAseguraDashboard } from '../type/type-cliente-no-asegura';
import { tipoDataFacturaVencidaDashboard } from '../type/type-factura-vencida';
import { tipoDataSolicitudesPendientesDashboard } from '../type/type-solicitudes-pendientes';
import { tipoDataClienteBloqueadoDashboard } from '../type/type-cliente-bloqueado';
import { getErrorMessage } from '@/lib/http';

// DEFINIMOS EL TIPO DE CONTEXTO
export type DashboardStore = {
    datosMensualesPagosReales: tipoDataMensualDashboard[];
    datosMensualesFacturado: tipoDataMensualDashboard[];
    clientesMayor: tipoDataRegistroDashboard[];
    clientesNoAsegura: tipoDataClienteNoAseguraDashboard[];
    mercanciasMayor: tipoDataRegistroDashboard[];
    mercanciasMenor: tipoDataRegistroDashboard[];
    facturasVencidas: tipoDataFacturaVencidaDashboard[];
    solicitudesPendientes: tipoDataSolicitudesPendientesDashboard[];
    clientesBloqueados: tipoDataClienteBloqueadoDashboard[];
    categorias: tipoDataIndicadorDashboard[];
    getCategorias:(fechaIni:string,fechaFin:string) => Promise<void>;
    getDatosMensualesPagosReales:() => Promise<void>;
    getDatosMensualesFacturado:() => Promise<void>;
    getClienteMayor:(fechaIni:string,fechaFin:string) => Promise<void>;
    getClienteNoAsegura:() => Promise<void>;
    getMercanciaMayor:(fechaIni:string,fechaFin:string) => Promise<void>;
    getMercanciaMenor:(fechaIni:string,fechaFin:string) => Promise<void>;
    getFacturasVencidas:() => Promise<void>;
    getSolicitudesPendientes:() => Promise<void>;
    getClientesBloqueados:() => Promise<void>;
};


//CREAMOS EL STORE CON ZUSTAND
export const useDashboardStore=create<DashboardStore>((set,get)=>({
    datosMensualesPagosReales: [],
    datosMensualesFacturado: [],
    clientesMayor: [],
    clientesNoAsegura: [],
    mercanciasMayor: [],
    mercanciasMenor: [],
    facturasVencidas: [],
    solicitudesPendientes: [],
    clientesBloqueados: [],
    categorias: [],
    getCategorias:async(fechaIni,fechaFin)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const response = await axios.get<tipoDataIndicadorDashboard[]>(`${host.secret}/dashboard/categorias`,{
                params: {
                    fechaIni: fechaIni,
                    fechaFin: fechaFin
                },
                paramsSerializer: params =>
                    qs.stringify(params, { arrayFormat: 'repeat' }),
                withCredentials: true
            });

            set({
                categorias:response.data,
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
    getDatosMensualesPagosReales:async()=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const response = await axios.get<tipoDataMensualDashboard[]>(`${host.secret}/dashboard/datos-mensuales-pagos-reales`,{withCredentials:true});

            set({
                datosMensualesPagosReales:response.data,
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
    getDatosMensualesFacturado:async()=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const response = await axios.get<tipoDataMensualDashboard[]>(`${host.secret}/dashboard/datos-mensuales-facturado`,{withCredentials:true});

            set({
                datosMensualesFacturado:response.data,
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
    getClienteMayor:async(fechaIni,fechaFin)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const response = await axios.get<tipoDataRegistroDashboard[]>(`${host.secret}/dashboard/cliente-mayor`,{
                params: {
                    fechaIni: fechaIni,
                    fechaFin: fechaFin
                },
                paramsSerializer: params =>
                    qs.stringify(params, { arrayFormat: 'repeat' }),
                withCredentials: true
            });

            console.log(response.data)

            set({
                clientesMayor:response.data,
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
    getClienteNoAsegura:async()=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const response = await axios.get<tipoDataClienteNoAseguraDashboard[]>(`${host.secret}/dashboard/cliente-no-asegura`,{
                withCredentials: true
            });

            set({
                clientesNoAsegura:response.data,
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
    getMercanciaMayor:async(fechaIni,fechaFin)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const response = await axios.get<tipoDataRegistroDashboard[]>(`${host.secret}/dashboard/mercancia-mayor`,{
                params: {
                    fechaIni: fechaIni,
                    fechaFin: fechaFin
                },
                paramsSerializer: params =>
                    qs.stringify(params, { arrayFormat: 'repeat' }),
                withCredentials: true
            });

            set({
                mercanciasMayor:response.data,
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
    getMercanciaMenor:async(fechaIni,fechaFin)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const response = await axios.get<tipoDataRegistroDashboard[]>(`${host.secret}/dashboard/mercancia-menor`,{
                params: {
                    fechaIni: fechaIni,
                    fechaFin: fechaFin
                },
                paramsSerializer: params =>
                    qs.stringify(params, { arrayFormat: 'repeat' }),
                withCredentials: true
            });

            set({
                mercanciasMenor:response.data,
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
    getClientesBloqueados:async()=>{
        try {
            const response = await axios.get<tipoDataClienteBloqueadoDashboard[]>(`${host.secret}/dashboard/clientes-bloqueados`,{
                withCredentials: true
            });

            set({
                clientesBloqueados:response.data,
            });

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
    getFacturasVencidas:async()=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const response = await axios.get<tipoDataFacturaVencidaDashboard[]>(`${host.secret}/dashboard/facturas-vencidas`,{
                withCredentials: true
            });

            set({
                facturasVencidas:response.data,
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
    getSolicitudesPendientes:async()=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const response = await axios.get<tipoDataSolicitudesPendientesDashboard[]>(`${host.secret}/dashboard/solicitudes-pendientes`,{
                withCredentials: true
            });

            set({
                solicitudesPendientes:response.data,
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
}))
