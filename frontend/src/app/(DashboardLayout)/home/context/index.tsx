import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { tipoDataImagen, tipoDataPdf } from '../type/type-home'
import axios from 'axios';
import { host } from '@/app/(DashboardLayout)/host.constants';
import { tipoDataUsuario } from '../../configuracion/usuarios/type/type-usuario';
import { tipoDataPais } from '../../types/pais/type-pais';

import { useSessionStore } from '@/app/auth/context';
import { tipoDataRegimenFiscal } from '../../types/regimen-fiscal/type-regimen-fiscal';
import { tipoDataFormaPago } from '../../types/forma-pago/type-forma-pago';
import { tipoDataEmpresa } from '../../configuracion/empresa/type/type-empresa';
import { tipoDataCarretera } from '../../types/carretera/type-carretera';
import { tipoDataContenedor } from '../../types/contenedor/type-contenedor';
import { tipoDataMoneda } from '../../types/moneda/type-moneda';
import { tipoDataTransporte } from '../../types/transporte/type-transporte';
import { tipoDataEmbarque } from '../../types/embarque/type-embarque';
import { tipoDataClavesServicios } from '../../types/claves-servicios/type-claves-servicios';
import { tipoDataUsoCfdi } from '../../types/uso-cfdi/type-uso-cfdi';
import { tipoDataMotivoCancelacion } from '../../types/motivo-cancelacion/type-motivo-cancelacion';

interface Alert {
    icon: string;
    type: 'success' | 'failure' | 'info';
    message: string;
}

// DEFINIMOS EL TIPO DE CONTEXTO
export type HomeStore = {
    imagenes: tipoDataImagen[];
    pdfs: tipoDataPdf[];
    loading: boolean;
    alert: Alert | null;
    getImagen: () => Promise<void>;
    getPdf: () => Promise<void>;
    addImagen: (formMoneda: Omit<tipoDataImagen, 'acciones'>) => Promise<boolean>;
    addPdf: (formMoneda: Omit<tipoDataPdf, 'acciones'>) => Promise<boolean>;
    deleteImagen: (id: number) => Promise<boolean>;
    deletePdf: (id: number) => Promise<boolean>;
    confirmTermino: (id: number) => Promise<void>;
    clearAlert: () => void;

    // CATALOGOS
    getEmpresa: () => Promise<void>;
    empresa: tipoDataEmpresa | null;

    getPaises: () => Promise<void>;
    paises: tipoDataPais[];

    getRegimenesFiscal: () => Promise<void>;
    regimenesFiscal: tipoDataRegimenFiscal[];

    getFormasPago: () => Promise<void>;
    formasPago: tipoDataFormaPago[];

    getCarreteras: () => Promise<void>;
    carreteras: tipoDataCarretera[];

    getContenedores: () => Promise<void>;
    contenedoresSafe: tipoDataContenedor[];

    getMonedas: () => Promise<void>;
    monedas: tipoDataMoneda[];

    getTransportes: () => Promise<void>;
    transportes: tipoDataTransporte[];

    getEmbarques: () => Promise<void>;
    embarques: tipoDataEmbarque[];

    getUsoCfdi: () => Promise<void>;
    usoCfdi: tipoDataUsoCfdi[];

    getClavesServicios: () => Promise<void>;
    clavesServicios: tipoDataClavesServicios[];

    getMotivosCancelacion: () => Promise<void>;
    motivosCancelacion: tipoDataMotivoCancelacion[];
};


// CREAMOS EL STORE CON ZUSTAND
export const useHomeStore = create<HomeStore>()(
    persist(
        (set, get) => ({
            imagenes: [],
            pdfs: [],
            loading: false,
            alert: null,

            getImagen: async () => {
                set({ loading: true });

                try {
                    const response = await axios.get<tipoDataImagen[]>(
                        `${host.secret}/home/img`,
                        {
                            withCredentials: true
                        }
                    );

                    set({
                        imagenes: response.data,
                        loading: false
                    });

                } catch (error: any) {

                    set({
                        loading: false,
                        alert: {
                            icon: 'ic:baseline-cancel',
                            type: 'failure',
                            message: error.response.data.message
                        }
                    });

                }

            },


            getPdf: async () => {

                set({ loading: true });

                try {
                    const response = await axios.get<tipoDataPdf[]>(
                        `${host.secret}/home/pdf`,
                        {
                            withCredentials: true
                        }
                    );

                    set({
                        pdfs: response.data,
                        loading: false
                    });

                } catch (error: any) {
                    set({
                        loading: false,
                        alert: {
                            icon: 'ic:baseline-cancel',
                            type: 'failure',
                            message: error.response.data.message
                        }
                    });
                }
            },
            addImagen: async (formImagen) => {
                set({ loading: true });
                try {
                    const addImagen = {
                        fileImagen: formImagen.fileImagen,
                        nomImagen: formImagen.nomImagen?.trim()
                    };

                    const response = await axios.post<tipoDataImagen>(
                        `${host.secret}/home/img`,
                        addImagen,
                        {
                            headers: {
                                'Content-Type': 'multipart/form-data'
                            },
                            withCredentials: true
                        }
                    );

                    set(({
                        loading: false,
                        alert: {
                            icon: 'solar:verified-check-bold',
                            type: 'success',
                            message: 'Registro agregado con exito!'
                        }
                    }));

                    await get().getImagen();

                    return false;

                } catch (error: any) {
                    set({
                        loading: false,
                        alert: {
                            icon: 'ic:baseline-cancel',
                            type: 'failure',
                            message: error.response.data.message
                        }
                    });

                    return true;
                }
            },
            addPdf: async (formPdf) => {
                set({ loading: true });

                try {
                    const addPdf = {
                        filePdf: formPdf.filePdf,
                        nomPdf: formPdf.nomPdf?.trim()
                    };

                    const response = await axios.post<tipoDataPdf>(
                        `${host.secret}/home/pdf`,
                        addPdf,
                        {
                            headers: {
                                'Content-Type': 'multipart/form-data'
                            },
                            withCredentials: true
                        }
                    );

                    set(({
                        loading: false,
                        alert: {
                            icon: 'solar:verified-check-bold',
                            type: 'success',
                            message: 'Registro agregado con exito!'
                        }
                    }));

                    await get().getPdf();

                    return false;

                } catch (error: any) {
                    set({
                        loading: false,
                        alert: {
                            icon: 'ic:baseline-cancel',
                            type: 'failure',
                            message: error.response.data.message
                        }
                    });

                    return true;
                }
            },
            deleteImagen: async (id) => {
                set({ loading: true });

                try {
                    await axios.delete(
                        `${host.secret}/home/img/${id}`,
                        {
                            withCredentials: true
                        }
                    );

                    set(({
                        loading: false,
                        alert: {
                            icon: 'solar:verified-check-bold',
                            type: 'success',
                            message: 'Registro eliminado con exito!'
                        }
                    }));

                    await get().getImagen();

                    return false;

                } catch (error: any) {
                    set({
                        loading: false,
                        alert: {
                            icon: 'ic:baseline-cancel',
                            type: 'failure',
                            message: error.response.data.message
                        }
                    });

                    return true;
                }
            },
            deletePdf: async (id) => {
                set({ loading: true });

                try {
                    await axios.delete(
                        `${host.secret}/home/pdf/${id}`,
                        {
                            withCredentials: true
                        }
                    );

                    set(({
                        loading: false,
                        alert: {
                            icon: 'solar:verified-check-bold',
                            type: 'success',
                            message: 'Registro eliminado con exito!'
                        }
                    }));

                    await get().getPdf();

                    return false;

                } catch (error: any) {
                    set({
                        loading: false,
                        alert: {
                            icon: 'ic:baseline-cancel',
                            type: 'failure',
                            message: error.response.data.message
                        }
                    });

                    return true;
                }
            },
            confirmTermino: async (id) => {
                set({ loading: true });

                try {
                    const updateUser = {
                        primeraVezU: 0
                    };

                    const response = await axios.patch<tipoDataUsuario>(
                        `${host.secret}/usuarios/confirm/${id}`,
                        updateUser,
                        {
                            withCredentials: true
                        }
                    );

                    // Actualizar el sessionStore
                    const currentUser = useSessionStore.getState().user;

                    if (currentUser) {

                        useSessionStore.getState().setUser({
                            ...currentUser,
                            primeraVezU: 0,
                        });

                    }

                    set(() => ({
                        loading: false,
                        alert: {
                            icon: 'solar:verified-check-bold',
                            type: 'success',
                            message: 'Aceptaste los terminos con exito!'
                        }
                    }));

                } catch (error: any) {
                    set({
                        loading: false,
                        alert: {
                            icon: 'ic:baseline-cancel',
                            type: 'failure',
                            message: error.response.data.message
                        }
                    });
                }
            },

            clearAlert: () => set({
                alert: null
            }),

            // CATALOGOS
            getEmpresa: async () => {
                set({ loading: true });

                try {

                    const response = await axios.get<tipoDataEmpresa>(
                        `${host.secret}/empresa`,
                        {
                            withCredentials: true
                        }
                    );

                    set({
                        empresa: response.data,
                        loading: false
                    });

                } catch (error: any) {

                    set({
                        loading: false,
                        alert: {
                            icon: 'ic:baseline-cancel',
                            type: 'failure',
                            message: error.response.data.message
                        }
                    });

                }

            },
            empresa: null,

            getPaises: async () => {
                set({ loading: true });

                try {

                    const response = await axios.get<tipoDataPais[]>(
                        `${host.secret}/paises`,
                        {
                            withCredentials: true
                        }
                    );

                    set({
                        paises: response.data,
                        loading: false
                    });

                } catch (error: any) {

                    set({
                        loading: false,
                        alert: {
                            icon: 'ic:baseline-cancel',
                            type: 'failure',
                            message: error.response.data.message
                        }
                    });
                }
            },
            paises: [],

            getRegimenesFiscal: async () => {
                set({ loading: true });

                try {
                    const response = await axios.get<tipoDataRegimenFiscal[]>(
                        `${host.secret}/regimen-fiscal`,
                        {
                            withCredentials: true
                        }
                    );

                    set({
                        regimenesFiscal: response.data,
                        loading: false
                    });

                } catch (error: any) {

                    set({
                        loading: false,
                        alert: {
                            icon: 'ic:baseline-cancel',
                            type: 'failure',
                            message: error.response.data.message
                        }
                    });

                }

            },
            regimenesFiscal: [],

            getFormasPago: async () => {

                set({ loading: true });

                try {

                    const response = await axios.get<tipoDataFormaPago[]>(
                        `${host.secret}/forma-pago`,
                        {
                            withCredentials: true
                        }
                    );

                    set({
                        formasPago: response.data,
                        loading: false
                    });

                } catch (error: any) {

                    set({
                        loading: false,
                        alert: {
                            icon: 'ic:baseline-cancel',
                            type: 'failure',
                            message: error.response.data.message
                        }
                    });

                }

            },
            formasPago: [],

            getCarreteras: async () => {

                set({ loading: true });

                try {

                    const response = await axios.get<tipoDataCarretera[]>(
                        `${host.secret}/carreteras`,
                        {
                            withCredentials: true
                        }
                    );

                    set({
                        carreteras: response.data,
                        loading: false
                    });

                } catch (error: any) {

                    set({
                        loading: false,
                        alert: {
                            icon: 'ic:baseline-cancel',
                            type: 'failure',
                            message: error.response.data.message
                        }
                    });

                }

            },
            carreteras: [],

            getContenedores: async () => {

                set({ loading: true });

                try {

                    const response = await axios.get<tipoDataContenedor[]>(
                        `${host.secret}/contenedores`,
                        {
                            withCredentials: true
                        }
                    );

                    set({
                        contenedoresSafe: response.data,
                        loading: false
                    });

                } catch (error: any) {

                    set({
                        loading: false,
                        alert: {
                            icon: 'ic:baseline-cancel',
                            type: 'failure',
                            message: error.response.data.message
                        }
                    });

                }

            },
            contenedoresSafe: [],

            getMonedas: async () => {

                set({ loading: true });

                try {

                    const response = await axios.get<tipoDataMoneda[]>(
                        `${host.secret}/monedas`,
                        {
                            withCredentials: true
                        }
                    );

                    set({
                        monedas: response.data,
                        loading: false
                    });

                } catch (error: any) {

                    set({
                        loading: false,
                        alert: {
                            icon: 'ic:baseline-cancel',
                            type: 'failure',
                            message: error.response.data.message
                        }
                    });

                }

            },
            monedas: [],

            getTransportes: async () => {

                set({ loading: true });

                try {

                    const response = await axios.get<tipoDataTransporte[]>(
                        `${host.secret}/transportes`,
                        {
                            withCredentials: true
                        }
                    );

                    set({
                        transportes: response.data,
                        loading: false
                    });

                } catch (error: any) {

                    set({
                        loading: false,
                        alert: {
                            icon: 'ic:baseline-cancel',
                            type: 'failure',
                            message: error.response.data.message
                        }
                    });

                }

            },
            transportes: [],

            getEmbarques: async () => {

                set({ loading: true });

                try {

                    const response = await axios.get<tipoDataEmbarque[]>(
                        `${host.secret}/embarques`,
                        {
                            withCredentials: true
                        }
                    );

                    set({
                        embarques: response.data,
                        loading: false
                    });

                } catch (error: any) {

                    set({
                        loading: false,
                        alert: {
                            icon: 'ic:baseline-cancel',
                            type: 'failure',
                            message: error.response.data.message
                        }
                    });

                }

            },
            embarques: [],

            getUsoCfdi: async () => {

                set({ loading: true });

                try {

                    const response = await axios.get<tipoDataUsoCfdi[]>(
                        `${host.secret}/uso-cfdi`,
                        {
                            withCredentials: true
                        }
                    );

                    set({
                        usoCfdi: response.data,
                        loading: false
                    });

                } catch (error: any) {

                    set({
                        loading: false,
                        alert: {
                            icon: 'ic:baseline-cancel',
                            type: 'failure',
                            message: error.response.data.message
                        }
                    });

                }

            },
            usoCfdi: [],

            getClavesServicios: async () => {

                set({ loading: true });

                try {

                    const response = await axios.get<tipoDataClavesServicios[]>(
                        `${host.secret}/clave-producto-sat`,
                        {
                            withCredentials: true
                        }
                    );

                    set({
                        clavesServicios: response.data,
                        loading: false
                    });

                } catch (error: any) {

                    set({
                        loading: false,
                        alert: {
                            icon: 'ic:baseline-cancel',
                            type: 'failure',
                            message: error.response.data.message
                        }
                    });

                }

            },
            clavesServicios: [],

            getMotivosCancelacion: async () => {

                set({ loading: true });

                try {

                    const response = await axios.get<tipoDataMotivoCancelacion[]>(
                        `${host.secret}/motivo-cancelacion`,
                        {
                            withCredentials: true
                        }
                    );

                    set({
                        motivosCancelacion: response.data,
                        loading: false
                    });

                } catch (error: any) {

                    set({
                        loading: false,
                        alert: {
                            icon: 'ic:baseline-cancel',
                            type: 'failure',
                            message: error.response.data.message
                        }
                    });

                }

            },
            motivosCancelacion: [],

        }),

        {
            name: 'home-store',

            partialize: (state) => ({
                empresa: state.empresa,
                paises: state.paises,
                regimenesFiscal: state.regimenesFiscal,
                formasPago: state.formasPago,
                carreteras: state.carreteras,
                contenedoresSafe: state.contenedoresSafe,
                monedas: state.monedas,
                transportes: state.transportes,
                embarques: state.embarques,
                usoCfdi: state.usoCfdi,
                clavesServicios: state.clavesServicios,
                motivosCancelacion: state.motivosCancelacion,
            }),
        }
    )
);