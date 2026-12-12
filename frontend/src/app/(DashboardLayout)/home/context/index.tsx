import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { tipoDataImagen, tipoDataPdf } from '../type/type-home'
import axios from 'axios';
import { host, urlArchivoApi } from '@/app/(DashboardLayout)/host.constants';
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
import { getErrorMessage } from '@/lib/http';

interface Alert {
    icon: string;
    type: 'success' | 'failure' | 'info';
    message: string;
}

//TIEMPO QUE SE CONSIDERAN VIGENTES LOS CATALOGOS ANTES DE VOLVER A PEDIRLOS AL SERVIDOR
const VIGENCIA_CATALOGOS_MS = 30 * 60 * 1000;

//EVITA QUE DOS COMPONENTES QUE LLAMAN A cargarCatalogos AL MISMO TIEMPO DUPLIQUEN LAS PETICIONES
let cargaCatalogosEnCurso: Promise<void> | null = null;
let cargaEmpresaEnCurso: Promise<void> | null = null;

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
    //CARGA LOS CATALOGOS GENERALES SOLO SI NO ESTAN VIGENTES (O SI forzar=true)
    cargarCatalogos: (forzar?: boolean) => Promise<void>;
    catalogosCargadosEn: number | null;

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

            catalogosCargadosEn: null,

            cargarCatalogos: async (forzar = false) => {
                const { catalogosCargadosEn, empresa } = get();
                const vigentes = !!catalogosCargadosEn && Date.now() - catalogosCargadosEn < VIGENCIA_CATALOGOS_MS;

                if (vigentes && !forzar) {
                    //ARQ-06: LA EMPRESA (COSTOS Y DATOS FISCALES) NO SE GUARDA EN EL NAVEGADOR: SE PIDE EN CADA CARGA COMPLETA DE LA PAGINA
                    if (!empresa && !cargaCatalogosEnCurso) {
                        cargaEmpresaEnCurso ??= get().getEmpresa().finally(() => {
                            cargaEmpresaEnCurso = null;
                        });
                        return cargaEmpresaEnCurso;
                    }
                    return;
                }

                if (!cargaCatalogosEnCurso) {
                    cargaCatalogosEnCurso = (async () => {
                        const alertaAntes = get().alert;
                        const st = get();

                        await Promise.all([
                            st.getEmpresa(),
                            st.getPaises(),
                            st.getRegimenesFiscal(),
                            st.getFormasPago(),
                            st.getCarreteras(),
                            st.getContenedores(),
                            st.getMonedas(),
                            st.getTransportes(),
                            st.getEmbarques(),
                            st.getUsoCfdi(),
                            st.getClavesServicios(),
                            st.getMotivosCancelacion(),
                        ]);

                        //LOS get* NO LANZAN ERROR, LO REPORTAN COMO ALERTA; SI ALGUNO FALLO NO SE MARCA COMO VIGENTE
                        //PARA QUE SE VUELVA A INTENTAR EN LA SIGUIENTE NAVEGACION
                        const alertaDespues = get().alert;
                        const huboError = alertaDespues !== alertaAntes && alertaDespues?.type === 'failure';

                        set({ catalogosCargadosEn: huboError ? null : Date.now() });
                    })().finally(() => {
                        cargaCatalogosEnCurso = null;
                    });
                }

                return cargaCatalogosEnCurso;
            },

            getImagen: async () => {
                set({ loading: true });

                try {
                    const response = await axios.get<tipoDataImagen[]>(
                        `${host.secret}/home/img`,
                        {
                            withCredentials: true
                        }
                    );

                    //EL BACKEND MANDA LA RUTA RELATIVA (/uploads/...) Y SE SIRVE BAJO LA URL DEL API
                    set({
                        imagenes: response.data.map((img) => ({ ...img, urlImagen: urlArchivoApi(img.urlImagen) })),
                        loading: false
                    });

                } catch (error: any) {

                    set({
                        loading: false,
                        alert: {
                            icon: 'ic:baseline-cancel',
                            type: 'failure',
                            message: getErrorMessage(error)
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

                    //EL BACKEND MANDA LA RUTA RELATIVA (/uploads/...) Y SE SIRVE BAJO LA URL DEL API
                    set({
                        pdfs: response.data.map((pdf) => ({ ...pdf, urlPdf: urlArchivoApi(pdf.urlPdf) })),
                        loading: false
                    });

                } catch (error: any) {
                    set({
                        loading: false,
                        alert: {
                            icon: 'ic:baseline-cancel',
                            type: 'failure',
                            message: getErrorMessage(error)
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
                            message: getErrorMessage(error)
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
                            message: getErrorMessage(error)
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
                            message: getErrorMessage(error)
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
                            message: getErrorMessage(error)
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
                            message: getErrorMessage(error)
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
                            message: getErrorMessage(error)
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
                            message: getErrorMessage(error)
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
                            message: getErrorMessage(error)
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
                            message: getErrorMessage(error)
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
                            message: getErrorMessage(error)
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
                            message: getErrorMessage(error)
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
                            message: getErrorMessage(error)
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
                            message: getErrorMessage(error)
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
                            message: getErrorMessage(error)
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
                            message: getErrorMessage(error)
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
                            message: getErrorMessage(error)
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
                            message: getErrorMessage(error)
                        }
                    });

                }

            },
            motivosCancelacion: [],

        }),

        {
            name: 'home-store',
            //UNA COPIA GUARDADA POR VERSIONES ANTERIORES PUEDE TRAER LA EMPRESA: SE IGNORA
            merge: (guardado, actual) => ({ ...actual, ...(guardado as Partial<HomeStore>), empresa: actual.empresa }),

            //ARQ-06: SOLO CATALOGOS GENERALES; LA EMPRESA SE QUEDA EN MEMORIA Y SE PIDE AL ENTRAR
            partialize: (state) => ({
                catalogosCargadosEn: state.catalogosCargadosEn,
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