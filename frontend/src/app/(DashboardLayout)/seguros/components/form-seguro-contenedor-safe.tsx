"use client";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
    Modal,
    TextInput,
    Select,
    Textarea,
    Checkbox,
} from "flowbite-react";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/app/components/shadcn-ui/Default-Ui/card";
import {
    Combobox,
    ComboboxButton,
    ComboboxInput,
    ComboboxOption,
    ComboboxOptions
} from "@headlessui/react";
import { useSeguroStore } from "../context";
import { tipoDataSeguro } from "../type/type-seguro";
import { Icon } from "@iconify/react/dist/iconify.js";
import FormBeneficiario from "../../catalogos/beneficiarios/components/form-beneficiario";
import FormCliente from "../../catalogos/clientes/components/form-cliente";
import FormDomicilioCliente from "../../catalogos/clientes/components/form-domicilio-cliente-c";
import FormClienteBase from "../../catalogos/cliente-base/components/form-cliente-base";
import { useSessionStore } from "@/app/auth/context";
import clsx from "clsx";
import { formatearComoPesos, formatToTime } from "@/app/api/globalFetcher";
import { tipoDataEstado } from "../../types/estado/type-estado";
import { tipoDataPuerto } from "../../types/puertos/type-puertos";
import { tipoDataBuque } from "../../types/buques/type-buques";
import { tipoDataPais } from "../../types/pais/type-pais";
import { tipoDataContenedor } from "../../types/contenedor/type-contenedor";
import { tipoDataSumasAseguradasContenedor } from "../../types/sumas-aseguradas-contenedor/sumas-aseguradas-contenedor";
import { tipoDataBeneficiario } from "../../catalogos/beneficiarios/type/type-beneficiario";
import { useHomeStore } from "../../home/context";
import { useBeneficiarioStore } from "../../catalogos/beneficiarios/context";
import { useClienteStore } from "../../catalogos/clientes/context";
import GlobalAlert from "@/hooks/globalAlert";
import LoadingModal from "@/app/components/modal-loading/modal-loading";
import ModalHeader from "@/app/components/modal-header/modal-header";
import ModalFooterActions from "@/app/components/modal-footer-button/modal-footer-button";
import TimePicker24h from "@/app/components/time-picker-24h/time-picker";

interface SeguroConSafeFormProp {
    seguroConToEdit?: Omit<tipoDataSeguro, 'acciones'> | null;
    onClose: () => void;
    idTipoSolicitud?: number | null;
}

interface ErrorMessage {
    idClienteBaseSegErr: string;
    idBeneficiarioSegErr: string;
    nomBeneficiarioDosSegErr: string;
    idMonedaSegErr: string;
    numGuiaSegErr: string;
    numContenedorUnoSegErr: string;
    idTamanoContenedorUnoSegErr: string;
    idSumaAseguradaContenedorUnoSegErr: string;
    fechaCoberturaSegErr: string;
    horaCoberturaSegErr: string;
    fechaLlegadaSegErr: string;
    idCarreteraSegErr: string;
    idEstadoOrigenCoberturaSegErr: string;
    idMunicipioOrigenCoberturaSegErr: string;
    idEstadoDestinoCoberturaSegErr: string;
    idMunicipioDestinoCoberturaSegErr: string;
    idClienteSegErr: string;
    idDomicilioClienteSegErr: string;
    idTransporteSegErr: string;
    idBuqueSegErr: string;
    numViajeBuqueSegErr: string;
    idUbicacionBienesSegErr: string;
    idPuertoCargaSegErr: string;
    idPuertoDescargaSegErr: string;
    idPaisOrigenCoberturaSegErr: string;
    idPaisDestinoCoberturaSegErr: string;
    idPaisDestinoRedondoSegErr: string;
    idEstadoDestinoRedondoSegErr: string;
    municipioDestinoRedondoSegErr: string;
    rutaViajeSegErr: String;
    preguntaContenedorUnoErr: string;
    idTipoContenedorUnoSegErr: string;
    preguntaGuiaErr: string;
}

const errorMessage: ErrorMessage = {
    idClienteBaseSegErr: "",
    idBeneficiarioSegErr: "",
    nomBeneficiarioDosSegErr: "",
    idMonedaSegErr: "",
    numGuiaSegErr: "",
    numContenedorUnoSegErr: "",
    idTamanoContenedorUnoSegErr: "",
    idSumaAseguradaContenedorUnoSegErr: "",
    fechaCoberturaSegErr: "",
    horaCoberturaSegErr: "",
    fechaLlegadaSegErr: "",
    idCarreteraSegErr: "",
    idEstadoOrigenCoberturaSegErr: "",
    idMunicipioOrigenCoberturaSegErr: "",
    idEstadoDestinoCoberturaSegErr: "",
    idMunicipioDestinoCoberturaSegErr: "",
    idClienteSegErr: "",
    idDomicilioClienteSegErr: "",
    idTransporteSegErr: "",
    idBuqueSegErr: "",
    numViajeBuqueSegErr: "",
    idUbicacionBienesSegErr: "",
    idPuertoCargaSegErr: "",
    idPuertoDescargaSegErr: "",
    idPaisOrigenCoberturaSegErr: "",
    idPaisDestinoCoberturaSegErr: "",
    idPaisDestinoRedondoSegErr: "",
    idEstadoDestinoRedondoSegErr: "",
    municipioDestinoRedondoSegErr: "",
    rutaViajeSegErr: "",
    preguntaContenedorUnoErr: "",
    idTipoContenedorUnoSegErr: "",
    preguntaGuiaErr: ""
};

const sinPais: tipoDataPais[] = [{
    idPais: -1,
    clavePais: 'SP',
    nomPais: 'No hay datos'
}];

const sinEstado: tipoDataEstado[] = [{
    idEstado: -1,
    idPaisE: -1,
    claveEstado: 'SE',
    nomEstado: 'No hay datos'
}];

const sinBuque: tipoDataBuque[] = [{
    idBuque: -1,
    nomBuque: 'No hay datos'
}];

const sinPuerto: tipoDataPuerto[] = [{
    idPuertoAeropuerto: -1,
    nomPuertoAeropuerto: 'No hay datos'
}];

interface InputNumContenedor {
    id: number;
    numContenedorUnoSeg: string;
    numGuiaSeg: string;
    isVisiblePreguntaGuia: boolean;
    preguntaGuia: boolean;
    idTipoContenedor: number;
    isVisiblePreguntaContenedor: boolean;
    preguntaContenedor: boolean;
    idTamanoContenedor: number;
    idSumaAseguradaContenedor: number;
    sumaAseguradaContenedor: number;
    arraySumas: tipoDataSumasAseguradasContenedor[];
    arrayTamano: tipoDataContenedor[];
}

const FormSeguroSafeCon: React.FC<SeguroConSafeFormProp> = ({ onClose, seguroConToEdit, idTipoSolicitud }) => {
    const { addSeguroContenedor, updateSeguro, clientes, getClientesClienteBase, getEstados, estadosOrigen, estadosDestino, estadosRedondo, arrayContenedores, getContenedores, arraySumasAseguradasContenedor, getSumasAseguradasContenedores, verifyNumContenedor, verifyGuiaExiste, getUbicacionesBienes, ubicacionesBienes, getBuques, buques, getPuertos, puertos, mensajeClienteBloqueado } = useSeguroStore();
    
    const { user } = useSessionStore();

    const { beneficiarios, getBeneficiario, getMisBeneficiario } = useBeneficiarioStore();

    const { domiciliosClientes, getDomicilioClienteC } = useClienteStore();

    const { loading, paises, transportes, carreteras } = useHomeStore();

    //VARIABLES DE SOLICITUD DE CONTENEDOR    
    const idTipoSolicitudSeg = Number(seguroConToEdit?.idTipoSolicitudSeg || idTipoSolicitud);
    const [idClienteBaseSeg, setIdClienteBaseSeg] = useState(seguroConToEdit?.idClienteBaseSeg || null);
    const [idBeneficiarioSeg, setIdBeneficiarioSeg] = useState(seguroConToEdit?.idBeneficiarioSeg || null);
    const [nomBeneficiarioDosSeg, setNomBeneficiarioDosSeg] = useState(seguroConToEdit?.nomBeneficiarioDosSeg || '');
    const [fechaLlegadaSeg, setFechaLlegadaSeg] = useState(seguroConToEdit?.fechaLlegadaSeg || '');
    const [fechaCoberturaSeg, setFechaCoberturaSeg] = useState(seguroConToEdit?.fechaCoberturaSeg || '');
    const [horaCoberturaSeg, setHoraCoberturaSeg] = useState(seguroConToEdit?.horaCoberturaSeg || '');
    const [idTransporteSeg, setIdTransporteSeg] = useState(seguroConToEdit?.idTransporteSeg || -1);
    const [idBuqueSeg, setIdBuqueSeg] = useState(seguroConToEdit?.idBuqueSeg || null);
    const [numViajeBuqueSeg, setNumViajeBuqueSeg] = useState(seguroConToEdit?.numViajeBuqueSeg || '');
    const [idCarreteraSeg, setIdCarreteraSeg] = useState(seguroConToEdit?.idCarreteraSeg || -1);
    const [idPaisOrigenCoberturaSeg, setIdPaisOrigenCoberturaSeg] = useState(seguroConToEdit?.idPaisOrigenCoberturaSeg || null);
    const [idEstadoOrigenCoberturaSeg, setIdEstadoOrigenCoberturaSeg] = useState(seguroConToEdit?.idEstadoOrigenCoberturaSeg || null);
    const [municipioOrigenCoberturaSeg, setMunicipioOrigenCoberturaSeg] = useState(seguroConToEdit?.municipioOrigenCoberturaSeg || '');
    const [idPaisDestinoCoberturaSeg, setIdPaisDestinoCoberturaSeg] = useState(seguroConToEdit?.idPaisDestinoCoberturaSeg || null);
    const [idEstadoDestinoCoberturaSeg, setIdEstadoDestinoCoberturaSeg] = useState(seguroConToEdit?.idEstadoDestinoCoberturaSeg || null);
    const [municipioDestinoCoberturaSeg, setMunicipioDestinoCoberturaSeg] = useState(seguroConToEdit?.municipioDestinoCoberturaSeg || '');
    const [isRedondoSeg, setIsRedondoSeg] = useState(seguroConToEdit?.isRedondoSeg || Boolean(1));
    const [idPaisDestinoRedondoSeg, setIdPaisDestinoRedondoSeg] = useState(seguroConToEdit?.idPaisDestinoRedondoSeg || null);
    const [idEstadoDestinoRedondoSeg, setIdEstadoDestinoRedondoSeg] = useState(seguroConToEdit?.idEstadoDestinoRedondoSeg || null);
    const [municipioDestinoRedondoSeg, setMunicipioDestinoRedondoSeg] = useState(seguroConToEdit?.municipioDestinoRedondoSeg || '');
    const [rutaViajeSeg, setRutaViajeSeg] = useState(seguroConToEdit?.rutaViajeSeg || '');
    const [idUbicacionBienesSeg, setIdUbicacionBienesSeg] = useState(seguroConToEdit?.idUbicacionBienesSeg || -1);
    const [idPuertoCargaSeg, setIdPuertoCargaSeg] = useState(seguroConToEdit?.idPuertoCargaSeg || null);
    const [idPuertoDescargaSeg, setIdPuertoDescargaSeg] = useState(seguroConToEdit?.idPuertoDescargaSeg || null);
    const [observacionSeg, setObservacionSeg] = useState(seguroConToEdit?.observacionSeg || '');
    const [idClienteSeg, setIdClienteSeg] = useState(seguroConToEdit?.idClienteSeg || -1);
    const [idDomicilioClienteSeg, setIdDomicilioClienteSeg] = useState(seguroConToEdit?.idDomicilioClienteSeg || -1);


    //VARIABLE PARA SABER CUANTOS CONTENEDORES SE AGREGARAN
    const [inputsNumContenedor, setInputsNumContenedor] = useState<InputNumContenedor[]>([{ 
        id:1, 
        numContenedorUnoSeg: '', 
        numGuiaSeg: '', 
        isVisiblePreguntaGuia: false, 
        preguntaGuia: false, 
        idTipoContenedor: -1, 
        isVisiblePreguntaContenedor: false, 
        preguntaContenedor: false, 
        idTamanoContenedor: -1, 
        idSumaAseguradaContenedor: -1, 
        sumaAseguradaContenedor: 0, 
        arraySumas: [], 
        arrayTamano: []
    }]);
    const [nextId, setNextId] = useState(2);


    //VARIABLES DE EDITAR
    const [numGuiaSeg, setNumGuiaSeg] = useState(seguroConToEdit?.numGuiaSeg);
    const [idTipoContenedorUnoSeg, setIdTipoContenedorUnoSeg] = useState(seguroConToEdit?.idTipoContenedorUnoSeg || -1);
    const [numContenedorUnoSeg, setNumContenedorUnoSeg] = useState(seguroConToEdit?.numContenedorUnoSeg || '');
    const [idTamanoContenedorUnoSeg, setIdTamanoContenedorUnoSeg] = useState(seguroConToEdit?.idTamanoContenedorUnoSeg || -1);
    const [idSumaAseguradaContenedorUnoSeg, setIdSumaAseguradaContenedorUnoSeg] = useState(seguroConToEdit?.idSumaAseguradaContenedorUnoSeg || -1);
    const [sumaAseguradaContenedorUnoSeg, setSumaAseguradaContenedorUnoSeg] = useState(seguroConToEdit?.sumaAseguradaContenedorUnoSeg);


    //MOSTRAR SELECCION EN COMBOBOX
    const [beneficiarioSeg, setBeneficiarioSeg] = useState<tipoDataBeneficiario | null>(null);
    const [buqueSeg, setBuqueSeg] = useState<tipoDataBuque | null>(null);
    const [paisOrigenCoberturaSeg, setPaisOrigenCoberturaSeg] = useState<tipoDataPais | null>(null);
    const [estadoOrigenCoberturaSeg, setEstadoOrigenCoberturaSeg] = useState<tipoDataEstado | null>(null);
    const [paisDestinoCoberturaSeg, setPaisDestinoCoberturaSeg] = useState<tipoDataPais | null>(null);
    const [estadoDestinoCoberturaSeg, setEstadoDestinoCoberturaSeg] = useState<tipoDataEstado | null>(null);
    const [paisRedondoSeg, setPaisRedondoSeg] = useState<tipoDataPais | null>(null);
    const [estadoRedondoSeg, setEstadoRedondoSeg] = useState<tipoDataEstado | null>(null);
    const [puertoCargaSeg, setPuertoCargaSeg] = useState<tipoDataPuerto | null>(null);
    const [puertoDescargaSeg, setPuertoDescargaSeg] = useState<tipoDataPuerto | null>(null);


    //EXTRAS PARA EL FUNCIONAMIENTO DE LOS COMPONENTES
    const [ultimaDescripcionGenerada, setUltimaDescripcionGenerada] = useState("");
    const [tiposContenedorUno, setTiposContenedorUno] = useState<tipoDataContenedor[] | null>(null);
    const [sumasAseguradasContenedorUno, setSumasAseguradasContenedorUno] = useState<tipoDataSumasAseguradasContenedor[] | null>(null);
    const [preguntaGuia, setPreguntaGuia] = useState(false);
    const [preguntaContenedorUno, setPreguntaContenedorUno] = useState(false);    

    //ABRIR VENTANAS MODALES DE CAPTURA
    const [isModalOpenClientesBase, setIsModalOpenClientesBase] = useState(false);
    const [isModalOpenBeneficiarios, setIsModalOpenBeneficiarios] = useState(false);
    const [isModalOpenClientes, setIsModalOpenClientes] = useState(false);
    const [isModalOpenDomiciliosClientes, setIsModalOpenDomiciliosClientes] = useState(false);

    //BUSQUEDA PARA LOS COMBOBOX
    const [queryIdBeneficiario, setQueryIdBeneficiario] = useState<string>("");
    const [queryIdPaisOrigenCobertura, setQueryIdPaisOrigenCobertura] = useState<string>("");
    const [queryIdEstadoOrigenCobertura, setQueryIdEstadoOrigenCobertura] = useState<string>("");
    const [queryIdPaisDestinoCobertura, setQueryIdPaisDestinoCobertura] = useState<string>("");
    const [queryIdEstadoDestinoCobertura, setQueryIdEstadoDestinoCobertura] = useState<string>("");
    const [queryIdPaisRedondo, setQueryIdPaisRedondo] = useState<string>("");
    const [queryIdEstadoRedondo, setQueryIdEstadoRedondo] = useState<string>("");
    const [queryBuqueSeg, setQueryBuqueSeg] = useState<string>("");
    const [queryPuertoCargaSeg, setQueryPuertoCargaSeg] = useState<string>("");
    const [queryPuertoDescargaSeg, setQueryPuertoDescargaSeg] = useState<string>("");

    //DATO SELECCIONADO DEL COMBOBOX
    const [estadoOrigenSeleccionado, setEstadoOrigenSeleccionado] = useState<tipoDataEstado[]>(sinEstado);
    const [estadoDestinoSeleccionado, setEstadoDestinoSeleccionado] = useState<tipoDataEstado[]>(sinEstado);
    const [estadoRedondoSeleccionado, setEstadoRedondoSeleccionado] = useState<tipoDataEstado[]>(sinEstado);

    //CAMPOS VISIBLES DE CAPTURA
    const [isVisibleDatosBuque, setIsVisibleDatosBuque] = useState(false);
    const [isVisiblePuertos, setIsVisiblePuertos] = useState(false);
    const [isVisiblePreguntaGuia, setIsVisiblePreguntaGuia] = useState(false);
    const [isVisiblePreguntaContenedorUno, setIsVisiblePreguntaContenedorUno] = useState(false);

    //ESTADO DE ERRORES
    const [errorMessages, setErrorMessages] = useState(errorMessage);

    //DATOS EXTRA
    const today = new Date().toLocaleDateString('en-CA');

    //AQUI INICIA FUNCIONES PARA AGREGAR
    /* CERRAMOS LA VENTANA MODAL DE UPDATE */
    const varifyGuiaExiste = async (guia: string, id: number) => {

        const isGuiaExiste = await verifyGuiaExiste(guia,0)

        setInputsNumContenedor(prev =>
            prev.map(item =>
                item.id === id
                    ? {
                        ...item,
                        ['isVisiblePreguntaGuia']: isGuiaExiste,
                    }
                    : item
            )
        );
    };

    // Función para duplicar el último input
    const duplicarInput = () => {
        const ultimoInput = inputsNumContenedor[inputsNumContenedor.length - 1];
        setInputsNumContenedor([
            ...inputsNumContenedor, 
            { 
                id: nextId, 
                numContenedorUnoSeg: '', 
                numGuiaSeg: '', 
                isVisiblePreguntaGuia: false, 
                preguntaGuia: false, 
                idTipoContenedor: -1, 
                isVisiblePreguntaContenedor: false, 
                preguntaContenedor: false, 
                idTamanoContenedor: -1, 
                idSumaAseguradaContenedor: -1, 
                sumaAseguradaContenedor: -1, 
                arraySumas: [], 
                arrayTamano: []
            }
        ]);
        setNextId(nextId + 1);
    };

    // Opcional: eliminar un input (excepto el primero)
    const eliminarInput = (id: number) => {
        if (inputsNumContenedor.length === 1) return; // siempre dejar al menos uno
        setInputsNumContenedor(inputsNumContenedor.filter(item => item.id !== id));
    };

    const handleChangeForm = (id: number, e: any) => {

        const { name, value } = e.target;

        setInputsNumContenedor(prev =>
            prev.map(item => {

                if (item.id !== id) return item;

                const updatedItem: any = {
                    ...item,
                    [name]: value.toUpperCase(),
                };

                if (name === 'idSumaAseguradaContenedor') {
                    const sumaAseguradaContenedorFound = arraySumasAseguradasContenedor.find(
                        cont => cont.idSumaAseguradaContenedor == value
                    );

                    updatedItem.sumaAseguradaContenedor = Number(sumaAseguradaContenedorFound?.sumaAseguradaSAC)
                }

                if (name === 'idTipoContenedor') {

                    updatedItem.arrayTamano = arrayContenedores.filter(
                        item => item.idTipoContenedorC == value
                    );

                    updatedItem.arraySumas = arraySumasAseguradasContenedor.filter(
                        cont =>
                            cont.idTipoContenedorSAC == Number(value)
                    );

                }
                return updatedItem;
            })
        );

    };

    //SOLO PARA SAFELINK ELIGE EL TIPO DE CONTENEDOR PARA VER LOS TAMAÑOS
    const handlePreguntas = (id: number, e: any) => {

        const { name, checked } = e.target;

        setInputsNumContenedor(prev =>
            prev.map(item =>
                item.id === id
                    ? {
                        ...item,
                        [name]: checked,
                    }
                    : item
            )
        );

    };

    //VERIFICA EL ARRAY DE NUM DE GUIA AL DAR GUARDAR
    const verifyNumGuiaArray = (inputsNumGuia: any) => {

        for (const input of inputsNumGuia) {

            if (!input.numGuiaSeg) {
                document.getElementById(`spamNumGuia-${input.id}`)?.classList.remove('hidden');
                return true
            } else {
                document.getElementById(`spamNumGuia-${input.id}`)?.classList.add('hidden');
            }
        }

        return false;
    };
    //VERIFICA EL ARRAY DE LA PREGUTNA CONTENEDOR
    const verifyPreguntaGuiaArray = (inputsPreguntaGuia: any) => {

        for (const input of inputsPreguntaGuia) {

            if (!input.preguntaGuia && input.isVisiblePreguntaGuia) {
                document.getElementById(`spamPreguntaGuia-${input.id}`)?.classList.remove('hidden');
                return true
            } else {
                document.getElementById(`spamPreguntaGuia-${input.id}`)?.classList.add('hidden');
            }
        }

        return false;
    };

    //VERIFICA EL ARRAY DE NUM DE CONTENEDORES AL DAR GUARDAR
    const verifyNumContenedorArray = (inputsNumContenedor: any) => {

        for (const input of inputsNumContenedor) {
            const validateNumContenedor = validarNumeroContenedor(input.numContenedorUnoSeg);

            if (validateNumContenedor == false) {
                document.getElementById(`spamNumContenedor-${input.id}`)?.classList.remove('hidden');
                return true
            } else {
                document.getElementById(`spamNumContenedor-${input.id}`)?.classList.add('hidden');
            }
        }

        return false;
    };

    //VERIFICA EL ARRAY DE LA PREGUTNA CONTENEDOR
    const verifyPreguntaContenedorArray = (inputsPreguntaContenedor: any) => {

        for (const input of inputsPreguntaContenedor) {

            if (!input.preguntaContenedor && input.isVisiblePreguntaContenedor) {
                document.getElementById(`spamPreguntaContenedor-${input.id}`)?.classList.remove('hidden');
                return true
            } else {
                document.getElementById(`spamPreguntaContenedor-${input.id}`)?.classList.add('hidden');
            }
        }

        return false;
    };

    //VERIFICA EL ARRAY DE TIPO CONTENEDOR AL DAR GUARDAR
    const verifyIdTipoContenedorUnoSegArray = (inputsIdTipoContenedorUnoSeg: any) => {

        for (const input of inputsIdTipoContenedorUnoSeg) {

            if (!input.idTipoContenedor || input.idTipoContenedor == -1 || input.idTipoContenedor == 0) {
                document.getElementById(`spamTipoContenedor-${input.id}`)?.classList.remove('hidden');
                return true
            } else {
                document.getElementById(`spamTipoContenedor-${input.id}`)?.classList.add('hidden');
            }
        }

        return false;
    };

    //VERIFICA EL ARRAY DE TIPO CONTENEDOR AL DAR GUARDAR
    const verifyIdTamanoContenedorUnoSegArray = (inputsIdTipoContenedorUnoSeg: any) => {

        for (const input of inputsIdTipoContenedorUnoSeg) {

            if (!input.idTamanoContenedor || input.idTamanoContenedor == -1 || input.idTamanoContenedor == 0) {
                document.getElementById(`spamIdTamanoContenedor-${input.id}`)?.classList.remove('hidden');
                return true
            } else {
                document.getElementById(`spamIdTamanoContenedor-${input.id}`)?.classList.add('hidden');
            }
        }

        return false;
    };

    //VERIFICA EL ARRAY DE SUMA ASEGURADA
    const verifySumaAsegurada = (inputsIdTipoContenedorUnoSeg: any) => {

        for (const input of inputsIdTipoContenedorUnoSeg) {

            if (!input.idSumaAseguradaContenedor || input.idSumaAseguradaContenedor == -1 || input.idSumaAseguradaContenedor == 0) {
                document.getElementById(`spamSumaAsegurada-${input.id}`)?.classList.remove('hidden');
                return true
            } else {
                document.getElementById(`spamSumaAsegurada-${input.id}`)?.classList.add('hidden');
            }
        }

        return false;
    };

    const filterIdBeneficiario = useMemo(() => {
        if (!queryIdBeneficiario) return beneficiarios.slice(0, 10);
        return beneficiarios.filter(p =>
            p.nomBeneficiario?.toUpperCase().includes(queryIdBeneficiario.toUpperCase())
        );
    }, [queryIdBeneficiario, beneficiarios]);

    const selectIdBeneficiario = (valor: any) => {

        if (valor) {
            setBeneficiarioSeg(valor);
            setIdBeneficiarioSeg(valor.idBeneficiario);

            const beneficiarioFound = beneficiarios.find((beneficiario) => (beneficiario.idBeneficiario === valor.idBeneficiario));

            setIdClienteBaseSeg(Number(beneficiarioFound?.idClienteBaseB));
            getClientesClienteBase(Number(beneficiarioFound?.idClienteBaseB));
            getDomicilioClienteC(0);
        }
    };

    //VERIFICA POR INPUT INDIVIDUAL AL SALIR DEL MISMO EN AGREGAR
    const verifyNumContenedorIndividual = async (id: number, numContenedor: string) => {
        const validateNumContenedor = validarNumeroContenedor(numContenedor);

        if (validateNumContenedor == false) {
            document.getElementById(`spamNumContenedor-${id}`)?.classList.remove('hidden');
        } else {
            document.getElementById(`spamNumContenedor-${id}`)?.classList.add('hidden');

            const isNumContenedorExiste = await verifyNumContenedor(numContenedor,0);

            setInputsNumContenedor(prev =>
                prev.map(item =>
                    item.id === id
                        ? {
                            ...item,
                            ['isVisiblePreguntaContenedor']: isNumContenedorExiste,
                        }
                        : item
                )
            );
        }
    };

    //AQUI TERMINA FUNCIONES DE AGREGAR

    //AQUI INICIA FUNCIONES PARA AMBOS
    const verificarTiempoTranscurrido = (horaSelect: any) => {
        const horaActual = new Date(); // Obtiene la hora actual
        
        const horaIni = formatToTime(horaActual);
        const [hoursIni, minutesIni] = horaIni.split(':').map(Number);
        const totalMillisecondsIni = (hoursIni * 3600000) + (minutesIni * 60000) + (1 * 1000);

        const [hours, minutes] = horaSelect.split(':').map(Number);
        const totalMilliseconds = (hours * 3600000) + (minutes * 60000) + (1 * 1000);

        const diferenciaEnMilisegundos = totalMilliseconds - totalMillisecondsIni;
        setHoraCoberturaSeg(horaSelect);

        const error: ErrorMessage = {
            idClienteBaseSegErr: "",
            idBeneficiarioSegErr: "",
            nomBeneficiarioDosSegErr: "",
            idMonedaSegErr: "",
            numGuiaSegErr: "",
            numContenedorUnoSegErr: "",
            idTamanoContenedorUnoSegErr: "",
            idSumaAseguradaContenedorUnoSegErr: "",
            fechaCoberturaSegErr: "",
            horaCoberturaSegErr: "",
            fechaLlegadaSegErr: "",
            idCarreteraSegErr: "",
            idEstadoOrigenCoberturaSegErr: "",
            idMunicipioOrigenCoberturaSegErr: "",
            idEstadoDestinoCoberturaSegErr: "",
            idMunicipioDestinoCoberturaSegErr: "",
            idClienteSegErr: "",
            idDomicilioClienteSegErr: "",
            idTransporteSegErr: "",
            idBuqueSegErr: "",
            numViajeBuqueSegErr: "",
            idUbicacionBienesSegErr: "",
            idPuertoCargaSegErr: "",
            idPuertoDescargaSegErr: "",
            idPaisOrigenCoberturaSegErr: "",
            idPaisDestinoCoberturaSegErr: "",
            idPaisDestinoRedondoSegErr: "",
            idEstadoDestinoRedondoSegErr: "",
            municipioDestinoRedondoSegErr: "",
            rutaViajeSegErr: "",
            preguntaContenedorUnoErr: "",
            idTipoContenedorUnoSegErr: "",
            preguntaGuiaErr: ""
        };

        // Una hora equivale a 60 minutos * 60 segundos * 1000 milisegundos = 3,600,000 ms
        const UNA_HORA_EN_MILISEGUNDOS = 60 * 60 * 1000;

        if (today === fechaCoberturaSeg) {

            if (totalMilliseconds < totalMillisecondsIni) {
                error.horaCoberturaSegErr = "La solicitud debe ser de una hora antes de que empieza el viaje";
                setErrorMessages(error);
                return false;
            } else if (diferenciaEnMilisegundos < UNA_HORA_EN_MILISEGUNDOS) {
                error.horaCoberturaSegErr = "La solicitud debe ser de una hora antes de que empieza el viaje";
                setErrorMessages(error);
                return false;
            } else {
                const sinError: ErrorMessage = {
                    idClienteBaseSegErr: "",
                    idBeneficiarioSegErr: "",
                    nomBeneficiarioDosSegErr: "",
                    idMonedaSegErr: "",
                    numGuiaSegErr: "",
                    numContenedorUnoSegErr: "",
                    idTamanoContenedorUnoSegErr: "",
                    idSumaAseguradaContenedorUnoSegErr: "",
                    fechaCoberturaSegErr: "",
                    horaCoberturaSegErr: "",
                    fechaLlegadaSegErr: "",
                    idCarreteraSegErr: "",
                    idEstadoOrigenCoberturaSegErr: "",
                    idMunicipioOrigenCoberturaSegErr: "",
                    idEstadoDestinoCoberturaSegErr: "",
                    idMunicipioDestinoCoberturaSegErr: "",
                    idClienteSegErr: "",
                    idDomicilioClienteSegErr: "",
                    idTransporteSegErr: "",
                    idBuqueSegErr: "",
                    numViajeBuqueSegErr: "",
                    idUbicacionBienesSegErr: "",
                    idPuertoCargaSegErr: "",
                    idPuertoDescargaSegErr: "",
                    idPaisOrigenCoberturaSegErr: "",
                    idPaisDestinoCoberturaSegErr: "",
                    idPaisDestinoRedondoSegErr: "",
                    idEstadoDestinoRedondoSegErr: "",
                    municipioDestinoRedondoSegErr: "",
                    rutaViajeSegErr: "",
                    preguntaContenedorUnoErr: "",
                    idTipoContenedorUnoSegErr: "",
                    preguntaGuiaErr: ""
                };
                setErrorMessages(sinError);
                return true;
            }

        } else {

            const sinError: ErrorMessage = {
                idClienteBaseSegErr: "",
                idBeneficiarioSegErr: "",
                nomBeneficiarioDosSegErr: "",
                idMonedaSegErr: "",
                numGuiaSegErr: "",
                numContenedorUnoSegErr: "",
                idTamanoContenedorUnoSegErr: "",
                idSumaAseguradaContenedorUnoSegErr: "",
                fechaCoberturaSegErr: "",
                horaCoberturaSegErr: "",
                fechaLlegadaSegErr: "",
                idCarreteraSegErr: "",
                idEstadoOrigenCoberturaSegErr: "",
                idMunicipioOrigenCoberturaSegErr: "",
                idEstadoDestinoCoberturaSegErr: "",
                idMunicipioDestinoCoberturaSegErr: "",
                idClienteSegErr: "",
                idDomicilioClienteSegErr: "",
                idTransporteSegErr: "",
                idBuqueSegErr: "",
                numViajeBuqueSegErr: "",
                idUbicacionBienesSegErr: "",
                idPuertoCargaSegErr: "",
                idPuertoDescargaSegErr: "",
                idPaisOrigenCoberturaSegErr: "",
                idPaisDestinoCoberturaSegErr: "",
                idPaisDestinoRedondoSegErr: "",
                idEstadoDestinoRedondoSegErr: "",
                municipioDestinoRedondoSegErr: "",
                rutaViajeSegErr: "",
                preguntaContenedorUnoErr: "",
                idTipoContenedorUnoSegErr: "",
                preguntaGuiaErr: ""
            };
            setErrorMessages(sinError);
            return true;

        }
    };

    const filterIdPaisOrigenCobertura = useMemo(() => {
        if (!queryIdPaisOrigenCobertura) return paises.slice(0, 10);
        if (queryIdPaisOrigenCobertura.length > 2) {
            return paises.filter(p =>
                p.nomPais?.toUpperCase().includes(queryIdPaisOrigenCobertura.toUpperCase())
            );
        } else {
            return sinPais;
        }

    }, [queryIdPaisOrigenCobertura, paises]);

    const selectIdPaisOrigenCobertura = async (valor: any) => {
        if (valor) {
            setPaisOrigenCoberturaSeg(valor);
            setIdPaisOrigenCoberturaSeg(valor.idPais);

            setEstadoOrigenCoberturaSeg(null);
            setIdEstadoOrigenCoberturaSeg(null);
            await getEstados(Number(valor.idPais), 1);

            if (isRedondoSeg) {

                //ASIGNAMOS EL MISMO VALOR AL PAIS REDONDO
                setPaisRedondoSeg(valor);
                setIdPaisDestinoRedondoSeg(valor.idPais)

                //OBTENEMOS LOS ESTADOS PARA EL VIAJE REDONDO
                setEstadoRedondoSeg(null);
                setIdEstadoDestinoRedondoSeg(null);
                await getEstados(Number(valor.idPais), 6);

            }
        }
    };

    useEffect(() => {
        setEstadoOrigenSeleccionado(estadosOrigen);
    }, [estadosOrigen]);

    useEffect(() => {
        setEstadoRedondoSeleccionado(estadosRedondo);
    }, [estadosRedondo]);

    const filterIdEstadoOrigenCobertura = useMemo(() => {
        if (!queryIdEstadoOrigenCobertura) return estadoOrigenSeleccionado.slice(0, 10);
        if (queryIdEstadoOrigenCobertura.length > 2) {
            return estadoOrigenSeleccionado.filter(p =>
                p.nomEstado?.toUpperCase().includes(queryIdEstadoOrigenCobertura.toUpperCase())
            );
        } else {
            return sinEstado;
        }

    }, [queryIdEstadoOrigenCobertura, estadoOrigenSeleccionado]);

    const filterIdEstadoRedondo = useMemo(() => {
        if (!queryIdEstadoRedondo) return estadoRedondoSeleccionado.slice(0, 10);
        if (queryIdEstadoRedondo.length > 2) {
            return estadoRedondoSeleccionado.filter(p =>
                p.nomEstado?.toUpperCase().includes(queryIdEstadoRedondo.toUpperCase())
            );
        } else {
            return sinEstado;
        }

    }, [queryIdEstadoRedondo, estadoRedondoSeleccionado]);

    const selectIdEstadoOrigenCobertura = (valor: any) => {
        if (valor) {
            setEstadoOrigenCoberturaSeg(valor);
            setIdEstadoOrigenCoberturaSeg(valor.idEstado);

            if (isRedondoSeg) {
                //ASIGNAMOS EL MISMO VALOR AL ESTADO REDONDO
                setEstadoRedondoSeg(valor);
                setIdEstadoDestinoRedondoSeg(valor.idEstado)
            }
        }
    };

    const filterIdPaisDestinoCobertura = useMemo(() => {
        if (!queryIdPaisDestinoCobertura) return paises.slice(0, 10);
        if (queryIdPaisDestinoCobertura.length > 2) {
            return paises.filter(p =>
                p.nomPais?.toUpperCase().includes(queryIdPaisDestinoCobertura.toUpperCase())
            );
        } else {
            return sinPais;
        }
    }, [queryIdPaisDestinoCobertura, paises]);

    const selectIdPaisDestinoCobertura = async (valor: any) => {
        if (valor) {
            setPaisDestinoCoberturaSeg(valor);
            setIdPaisDestinoCoberturaSeg(valor.idPais);
            setEstadoDestinoCoberturaSeg(null);
            setIdEstadoDestinoCoberturaSeg(null);
            await getEstados(Number(valor.idPais), 2);
        }
    };

    useEffect(() => {
        setEstadoDestinoSeleccionado(estadosDestino);
    }, [estadosDestino]);

    const filterIdEstadoDestinoCobertura = useMemo(() => {
        if (!queryIdEstadoDestinoCobertura) return estadoDestinoSeleccionado.slice(0, 10);
        if (queryIdEstadoDestinoCobertura.length > 2) {
            return estadoDestinoSeleccionado.filter(p =>
                p.nomEstado?.toUpperCase().includes(queryIdEstadoDestinoCobertura.toUpperCase())
            );
        } else {
            return sinEstado;
        }
    }, [queryIdEstadoDestinoCobertura, estadoDestinoSeleccionado]);

    const selectIdEstadoDestinoCobertura = (valor: any) => {
        if (valor) {
            setEstadoDestinoCoberturaSeg(valor);
            setIdEstadoDestinoCoberturaSeg(valor.idEstado);
        }
    };

    const filterIdPaisRedondo = useMemo(() => {
        if (!queryIdPaisRedondo) return paises.slice(0, 10);
        if (queryIdPaisRedondo.length > 2) {
            return paises.filter(p =>
                p.nomPais?.toUpperCase().includes(queryIdPaisRedondo.toUpperCase())
            );
        } else {
            return sinPais;
        }

    }, [queryIdPaisRedondo, paises]);

    const selectIdPaisRedondo = async (valor: any) => {
        if (valor) {
            setPaisRedondoSeg(valor);
            setIdPaisDestinoRedondoSeg(valor.idPais);

            setEstadoRedondoSeg(null);
            setIdEstadoDestinoRedondoSeg(null);
            await getEstados(Number(valor.idPais), 3);
        }
    };

    const selectIdEstadoRedondo = (valor: any) => {
        if (valor) {
            setEstadoRedondoSeg(valor);
            setIdEstadoDestinoRedondoSeg(valor.idEstado);
        }
    };

    const handleMunicipioOrigen = (nomMunicipio: string) => {
        setMunicipioOrigenCoberturaSeg(nomMunicipio)

        if (isRedondoSeg) {
            setMunicipioDestinoRedondoSeg(nomMunicipio)
        }
    }

    const handleRedondo = (valor: boolean) => {
        setIsRedondoSeg(valor)

        if (!valor) {
            setIdPaisDestinoRedondoSeg(null)
            setPaisRedondoSeg(null)
            setIdEstadoDestinoRedondoSeg(null)
            setEstadoRedondoSeg(null)
            setMunicipioDestinoRedondoSeg('')
        } else {
            setIdPaisDestinoRedondoSeg(idPaisOrigenCoberturaSeg)
            setPaisRedondoSeg(paisOrigenCoberturaSeg)

            setIdEstadoDestinoRedondoSeg(idEstadoOrigenCoberturaSeg)
            setEstadoRedondoSeg(estadoOrigenCoberturaSeg)

            setMunicipioDestinoRedondoSeg(municipioOrigenCoberturaSeg)
        }

    }

    //FUNCIONES PARA GENERAR LA RUTA INICIA
    const formatearUbicacion = (
        municipio: string,
        pais: any,
        estado: any
    ) => {
        const municipioTexto = municipio?.trim().toUpperCase();

        if (!municipioTexto) {
            return "";
        }

        const nombrePais = pais?.nomPais?.trim().toUpperCase() || "";
        const nombreEstado = estado?.nomEstado?.trim().toUpperCase() || "";

        const datosUbicacion: string[] = [];

        if (nombrePais) {
            datosUbicacion.push(nombrePais);
        }

        if (nombreEstado) {
            datosUbicacion.push(nombreEstado);
        }

        if (datosUbicacion.length === 0) {
            return municipioTexto;
        }

        return `${municipioTexto} (${datosUbicacion.join(", ")})`;
    };

    const construirDescripcionRuta = () => {

        const ubicaciones: string[] = [];

        // ORIGEN
        const origen = formatearUbicacion(
            municipioOrigenCoberturaSeg,
            paisOrigenCoberturaSeg,
            estadoOrigenCoberturaSeg
        );

        if (origen) {
            ubicaciones.push(origen);
        }

        // DESTINO
        const destino = formatearUbicacion(
            municipioDestinoCoberturaSeg,
            paisDestinoCoberturaSeg,
            estadoDestinoCoberturaSeg
        );

        if (destino) {
            ubicaciones.push(destino);
        }

        // VIAJE REDONDO
        if (isRedondoSeg) {

            const regreso = formatearUbicacion(
                municipioDestinoRedondoSeg,
                paisRedondoSeg,
                estadoRedondoSeg
            );

            if (regreso) {
                ubicaciones.push(regreso);
            }
        }

        return ubicaciones.join(" - ");
    };

    //FUNCIONES PARA GENERAR LA RUTA TERMINA

    const filterBuqueSeg = useMemo(() => {
        if (!queryBuqueSeg) return buques?.slice(0, 10);
        if (queryBuqueSeg.length > 2) {
            return buques?.filter(p =>
                p.nomBuque?.toUpperCase().includes(queryBuqueSeg.toUpperCase())
            );
        } else {
            return sinBuque;
        }
    }, [queryBuqueSeg, buques]);

    const selectBuqueSeg = (valor: any) => {
        if (valor) {
            setBuqueSeg(valor);
            setIdBuqueSeg(valor.idBuque);
        }
    };

    const filterPuertoCargaSeg = useMemo(() => {
        if (!queryPuertoCargaSeg) return puertos?.slice(0, 10);
        if (queryPuertoCargaSeg.length > 2) {
            return puertos?.filter(p =>
                p.nomPuertoAeropuerto?.toUpperCase().includes(queryPuertoCargaSeg.toUpperCase())
            );
        } else {
            return sinPuerto;
        }
    }, [queryPuertoCargaSeg, puertos]);

    const selectPuertoCargaSeg = (valor: any) => {
        if (valor) {
            setPuertoCargaSeg(valor);
            setIdPuertoCargaSeg(valor.idPuertoAeropuerto);
        }
    };

    const filterPuertoDescargaSeg = useMemo(() => {
        if (!queryPuertoDescargaSeg) return puertos?.slice(0, 10);
        if (queryPuertoDescargaSeg.length > 2) {
            return puertos?.filter(p =>
                p.nomPuertoAeropuerto?.toUpperCase().includes(queryPuertoDescargaSeg.toUpperCase())
            );
        } else {
            return sinPuerto;
        }
    }, [queryPuertoDescargaSeg, puertos]);

    const selectPuertoDescargaSeg = (valor: any) => {
        if (valor) {
            setPuertoDescargaSeg(valor);
            setIdPuertoDescargaSeg(valor.idPuertoAeropuerto);
        }
    };

    /* CERRAMOS LA VENTANA MODAL DE CLIENTE BASE */
    const closeModalClientesBase = () => {
        setIsModalOpenClientesBase(false);
    }

    /* CERRAMOS LA VENTANA MODAL DE BENEFICIARIO */
    const closeModalBeneficiarios = () => {
        setIsModalOpenBeneficiarios(false);
    }

    /* ABRIMOS LA VENTANA MODAL DE BENEFICIARIO*/
    const openAddModalBeneficiarios = (e: React.FormEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsModalOpenBeneficiarios(true);
    };

    /* CERRAMOS LA VENTANA MODAL DE CLIENTES */
    const closeModalClientes = () => {
        if (!user) return;

        setIsModalOpenClientes(false);
        if (user.idPerfilU !== 3) {
            getClientesClienteBase(Number(idClienteBaseSeg));
        }
    }

    /* ABRIMOS LA VENTANA MODAL DE CLIENTES*/
    const openAddModalClientes = (e: React.FormEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsModalOpenClientes(true);
    };

    /* CERRAMOS LA VENTANA MODAL DE DOMICILIO CLIENTES */
    const closeModalDomiciliosClientes = () => {
        setIsModalOpenDomiciliosClientes(false);
    }

    /* ABRIMOS LA VENTANA MODAL DE DOMICILIO CLIENTES*/
    const openAddModalDomiciliosClientes = (e: React.FormEvent) => {
        e.preventDefault();
        e.stopPropagation();

        const error: ErrorMessage = {
            idClienteBaseSegErr: "",
            idBeneficiarioSegErr: "",
            nomBeneficiarioDosSegErr: "",
            idMonedaSegErr: "",
            numGuiaSegErr: "",
            numContenedorUnoSegErr: "",
            idTamanoContenedorUnoSegErr: "",
            idSumaAseguradaContenedorUnoSegErr: "",
            fechaCoberturaSegErr: "",
            horaCoberturaSegErr: "",
            fechaLlegadaSegErr: "",
            idCarreteraSegErr: "",
            idEstadoOrigenCoberturaSegErr: "",
            idMunicipioOrigenCoberturaSegErr: "",
            idEstadoDestinoCoberturaSegErr: "",
            idMunicipioDestinoCoberturaSegErr: "",
            idClienteSegErr: "",
            idDomicilioClienteSegErr: "",
            idTransporteSegErr: "",
            idBuqueSegErr: "",
            numViajeBuqueSegErr: "",
            idUbicacionBienesSegErr: "",
            idPuertoCargaSegErr: "",
            idPuertoDescargaSegErr: "",
            idPaisOrigenCoberturaSegErr: "",
            idPaisDestinoCoberturaSegErr: "",
            idPaisDestinoRedondoSegErr: "",
            idEstadoDestinoRedondoSegErr: "",
            municipioDestinoRedondoSegErr: "",
            rutaViajeSegErr: "",
            preguntaContenedorUnoErr: "",
            idTipoContenedorUnoSegErr: "",
            preguntaGuiaErr: ""
        };

        if (idClienteSeg == -1) {
            error.idClienteSegErr = "Campo obligatorio";
            setErrorMessages(error);
        } else {
            const sinError: ErrorMessage = {
                idClienteBaseSegErr: "",
                idBeneficiarioSegErr: "",
                nomBeneficiarioDosSegErr: "",
                idMonedaSegErr: "",
                numGuiaSegErr: "",
                numContenedorUnoSegErr: "",
                idTamanoContenedorUnoSegErr: "",
                idSumaAseguradaContenedorUnoSegErr: "",
                fechaCoberturaSegErr: "",
                horaCoberturaSegErr: "",
                fechaLlegadaSegErr: "",
                idCarreteraSegErr: "",
                idEstadoOrigenCoberturaSegErr: "",
                idMunicipioOrigenCoberturaSegErr: "",
                idEstadoDestinoCoberturaSegErr: "",
                idMunicipioDestinoCoberturaSegErr: "",
                idClienteSegErr: "",
                idDomicilioClienteSegErr: "",
                idTransporteSegErr: "",
                idBuqueSegErr: "",
                numViajeBuqueSegErr: "",
                idUbicacionBienesSegErr: "",
                idPuertoCargaSegErr: "",
                idPuertoDescargaSegErr: "",
                idPaisOrigenCoberturaSegErr: "",
                idPaisDestinoCoberturaSegErr: "",
                idPaisDestinoRedondoSegErr: "",
                idEstadoDestinoRedondoSegErr: "",
                municipioDestinoRedondoSegErr: "",
                rutaViajeSegErr: "",
                preguntaContenedorUnoErr: "",
                idTipoContenedorUnoSegErr: "",
                preguntaGuiaErr: ""
            };

            setErrorMessages(sinError);

            setIsModalOpenDomiciliosClientes(true);
        }
    };

    function validarNumeroContenedor(containerNumber: string): boolean {
        // 1. Limpiar y validar formato básico (4 letras, 6 dígitos, 1 dígito de control = 11 caracteres)
        const formatoNormalizado = containerNumber.trim().toUpperCase();
        if (!/^[A-Z]{4}\d{7}$/.test(formatoNormalizado)) {
            return false;
        }

        const letras = formatoNormalizado.substring(0, 4);
        const numerosSerie = formatoNormalizado.substring(4, 10);
        const digitoVerificadorUsuario = parseInt(formatoNormalizado.substring(10, 11), 10);

        // 2. Asignación de valores numéricos a las letras (A=10, B=11, ..., Z=38, saltando el 11)
        const valoresLetras: { [key: string]: number } = {
            'A': 10, 'B': 12, 'C': 13, 'D': 14, 'E': 15, 'F': 16, 'G': 17, 'H': 18, 'I': 19, 'J': 20,
            'K': 21, 'L': 23, 'M': 24, 'N': 25, 'O': 26, 'P': 27, 'Q': 28, 'R': 29, 'S': 30, 'T': 31,
            'U': 32, 'V': 34, 'W': 35, 'X': 36, 'Y': 37, 'Z': 38
        };

        // 3. Concatenar y asignar pesos posicionales (1, 2, 4, 8, 16, ...)
        const caracteres = (letras + numerosSerie).split('');
        let suma = 0;
        for (let i = 0; i < caracteres.length; i++) {
            let valor: number;
            if (i < 4) {
                valor = valoresLetras[caracteres[i]];
            } else {
                valor = parseInt(caracteres[i], 10);
            }

            // Multiplicar por el peso posicional (potencias de 2)
            const peso = Math.pow(2, i);
            suma += valor * peso;
        }

        // 4. Calcular el dígito de control esperado
        // Dividir la suma entre 11 para obtener el resto (módulo)
        const resto = suma % 11;
        let digitoVerificadorEsperado: number;

        if (resto === 10) {
            // Si el resto es 10, el dígito verificador es 0
            digitoVerificadorEsperado = 0;
        } else {
            // En caso contrario, el dígito verificador es el resto
            digitoVerificadorEsperado = resto;
        }

        // 5. Comparar con el dígito de control proporcionado por el usuario
        return digitoVerificadorUsuario === digitoVerificadorEsperado;
    }

    const handleCliente = (idCliente: number) => {
        if(idCliente>-1){
            const clienteFound:any= clientes?.find(p => p.idCliente === idCliente);
            if(clienteFound.idEstatusC==2){
                mensajeClienteBloqueado();
                getDomicilioClienteC(0);
            }else{
                getDomicilioClienteC(Number(clienteFound.idCliente))
            }
            setIdClienteSeg(idCliente);
        }
    };

    //SI EL TRANSPORTE ES MARITIMO SE VERAN LOS DATOS DEL BUQUE
    const handleVerDatosBuque = (valor: number) => {
        //AEREO
        if (valor == 3) {
            setIsVisibleDatosBuque(false);
            setIsVisiblePuertos(true);
            getPuertos(valor);
            getBuques(0);
            //MARITIMO
        } else if (valor == 1) {
            setIsVisibleDatosBuque(true);
            setIsVisiblePuertos(true);
            getPuertos(valor);
            getBuques(1);
            //OTROS
        } else {
            setIsVisibleDatosBuque(false);
            setIsVisiblePuertos(false);
            getPuertos(0);
            getBuques(0);
        }

        getUbicacionesBienes(valor);

        setIdTransporteSeg(valor);

        setIdUbicacionBienesSeg(-1);
        setBuqueSeg(null);
        setIdBuqueSeg(null);
        setNumViajeBuqueSeg('');
        setPuertoCargaSeg(null);
        setIdPuertoCargaSeg(null);
        setPuertoDescargaSeg(null);
        setIdPuertoDescargaSeg(null);

    };

    //AQUI TERMINA FUNCIONES PARA AMBOS

    //AQUI INICIA FUNCIONES PARA EDITAR
    //VERIFICAMOS SI EXISTE EL NUMERO DE GUIA EN OTRA SOLICITUD
    const varifyGuiaExisteEdit = async (guia: string) => {
        const isNumGuiaExiste = await verifyGuiaExiste(guia,Number(seguroConToEdit?.idSeguro))

        setIsVisiblePreguntaGuia(isNumGuiaExiste);
    };

    const validarNumContenedorEdit = async (numContenedor: string) => {
        const validateNumContenedor = validarNumeroContenedor(numContenedor);

        const error: ErrorMessage = {
            idClienteBaseSegErr: "",
            idBeneficiarioSegErr: "",
            nomBeneficiarioDosSegErr: "",
            idMonedaSegErr: "",
            numGuiaSegErr: "",
            numContenedorUnoSegErr: "",
            idTamanoContenedorUnoSegErr: "",
            idSumaAseguradaContenedorUnoSegErr: "",
            fechaCoberturaSegErr: "",
            horaCoberturaSegErr: "",
            fechaLlegadaSegErr: "",
            idCarreteraSegErr: "",
            idEstadoOrigenCoberturaSegErr: "",
            idMunicipioOrigenCoberturaSegErr: "",
            idEstadoDestinoCoberturaSegErr: "",
            idMunicipioDestinoCoberturaSegErr: "",
            idClienteSegErr: "",
            idDomicilioClienteSegErr: "",
            idTransporteSegErr: "",
            idBuqueSegErr: "",
            numViajeBuqueSegErr: "",
            idUbicacionBienesSegErr: "",
            idPuertoCargaSegErr: "",
            idPuertoDescargaSegErr: "",
            idPaisOrigenCoberturaSegErr: "",
            idPaisDestinoCoberturaSegErr: "",
            idPaisDestinoRedondoSegErr: "",
            idEstadoDestinoRedondoSegErr: "",
            municipioDestinoRedondoSegErr: "",
            rutaViajeSegErr: "",
            preguntaContenedorUnoErr: "",
            idTipoContenedorUnoSegErr: "",
            preguntaGuiaErr: ""
        };

        if (validateNumContenedor == false) {
            error.numContenedorUnoSegErr = "Contenedor incorrecto";
            setErrorMessages(error);
        } else {
            const sinError: ErrorMessage = {
                idClienteBaseSegErr: "",
                idBeneficiarioSegErr: "",
                nomBeneficiarioDosSegErr: "",
                idMonedaSegErr: "",
                numGuiaSegErr: "",
                numContenedorUnoSegErr: "",
                idTamanoContenedorUnoSegErr: "",
                idSumaAseguradaContenedorUnoSegErr: "",
                fechaCoberturaSegErr: "",
                horaCoberturaSegErr: "",
                fechaLlegadaSegErr: "",
                idCarreteraSegErr: "",
                idEstadoOrigenCoberturaSegErr: "",
                idMunicipioOrigenCoberturaSegErr: "",
                idEstadoDestinoCoberturaSegErr: "",
                idMunicipioDestinoCoberturaSegErr: "",
                idClienteSegErr: "",
                idDomicilioClienteSegErr: "",
                idTransporteSegErr: "",
                idBuqueSegErr: "",
                numViajeBuqueSegErr: "",
                idUbicacionBienesSegErr: "",
                idPuertoCargaSegErr: "",
                idPuertoDescargaSegErr: "",
                idPaisOrigenCoberturaSegErr: "",
                idPaisDestinoCoberturaSegErr: "",
                idPaisDestinoRedondoSegErr: "",
                idEstadoDestinoRedondoSegErr: "",
                municipioDestinoRedondoSegErr: "",
                rutaViajeSegErr: "",
                preguntaContenedorUnoErr: "",
                idTipoContenedorUnoSegErr: "",
                preguntaGuiaErr: ""
            };

            setErrorMessages(sinError);

            const isNumContenedorExiste = await verifyNumContenedor(numContenedor,Number(seguroConToEdit?.idSeguro));

            setIsVisiblePreguntaContenedorUno(isNumContenedorExiste);
            setPreguntaContenedorUno(isNumContenedorExiste);
        }
    };

    //SI PONE CONTENEDOR SECO, REFRIGERADO O ISOTANQUE SE MUESTRA
    const handleAseguraContenedorUno = (valor: number) => {

        //SI SI SELECCIONO UN TIPO DE CONTENEDOR
        if (valor > 0) {

            setIdTamanoContenedorUnoSeg(-1)
            setIdSumaAseguradaContenedorUnoSeg(-1)
            setSumaAseguradaContenedorUnoSeg(-1)

            const tipoContenedor = arrayContenedores.filter(
                (item) => item.idTipoContenedorC === valor
            )

            setTiposContenedorUno(tipoContenedor)

            const sumasAseguradas = arraySumasAseguradasContenedor.filter(
                (item) => item.idTipoContenedorSAC === valor 
            )
            setSumasAseguradasContenedorUno(sumasAseguradas)

        //SI NO SELECCIONO UN TIPO DE CONTENEDOR
        } else {
            setTiposContenedorUno(null)
            setSumasAseguradasContenedorUno(null)
            setIdTamanoContenedorUnoSeg(-1)
            setIdSumaAseguradaContenedorUnoSeg(-1)
            setSumaAseguradaContenedorUnoSeg(-1)
            setIsVisiblePreguntaContenedorUno(false)
            setPreguntaContenedorUno(false)
        }


        setIdTipoContenedorUnoSeg(valor);
    };

    //CALCULAMOS EL COSTO DE LOS CONTENEDORES
    const handleCalcularContenedor = (valor: number,) => {

        const sumaAsegurada = arraySumasAseguradasContenedor.find(
            (item) => item.idSumaAseguradaContenedor === valor
        )

        if(!sumaAsegurada) return;

        setSumaAseguradaContenedorUnoSeg(Number(sumaAsegurada.sumaAseguradaSAC))
        setIdSumaAseguradaContenedorUnoSeg(valor)

    }

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!user) return;

        const clienteFound: any = clientes?.find(p => p.idCliente === idClienteSeg);

        const error: ErrorMessage = {
            idClienteBaseSegErr: "",
            idBeneficiarioSegErr: "",
            nomBeneficiarioDosSegErr: "",
            idMonedaSegErr: "",
            numGuiaSegErr: "",
            numContenedorUnoSegErr: "",
            idTamanoContenedorUnoSegErr: "",
            idSumaAseguradaContenedorUnoSegErr: "",
            fechaCoberturaSegErr: "",
            horaCoberturaSegErr: "",
            fechaLlegadaSegErr: "",
            idCarreteraSegErr: "",
            idEstadoOrigenCoberturaSegErr: "",
            idMunicipioOrigenCoberturaSegErr: "",
            idEstadoDestinoCoberturaSegErr: "",
            idMunicipioDestinoCoberturaSegErr: "",
            idClienteSegErr: "",
            idDomicilioClienteSegErr: "",
            idTransporteSegErr: "",
            idBuqueSegErr: "",
            numViajeBuqueSegErr: "",
            idUbicacionBienesSegErr: "",
            idPuertoCargaSegErr: "",
            idPuertoDescargaSegErr: "",
            idPaisOrigenCoberturaSegErr: "",
            idPaisDestinoCoberturaSegErr: "",
            idPaisDestinoRedondoSegErr: "",
            idEstadoDestinoRedondoSegErr: "",
            municipioDestinoRedondoSegErr: "",
            rutaViajeSegErr: "",
            preguntaContenedorUnoErr: "",
            idTipoContenedorUnoSegErr: "",
            preguntaGuiaErr: ""
        };

        if (!idBeneficiarioSeg)
            error.idBeneficiarioSegErr = "Campo obligatorio";

        else if (!numGuiaSeg && seguroConToEdit?.idSeguro)
            error.numGuiaSegErr = "Campo obligatorio";

        else if (idTipoContenedorUnoSeg == -1 && seguroConToEdit?.idSeguro)
            error.idTipoContenedorUnoSegErr = "Campo obligatorio";

        else if (!numContenedorUnoSeg?.trim() && seguroConToEdit?.idSeguro)
            error.numContenedorUnoSegErr = "Campo obligatorio";

        else if (idTamanoContenedorUnoSeg == -1 && seguroConToEdit?.idSeguro)
            error.idTamanoContenedorUnoSegErr = "Campo obligatorio";

        else if (idSumaAseguradaContenedorUnoSeg == -1 && seguroConToEdit?.idSeguro)
            error.idSumaAseguradaContenedorUnoSegErr = "Campo obligatorio";

        else if (verifyNumGuiaArray(inputsNumContenedor) && !seguroConToEdit?.idSeguro)
            return

        else if (verifyPreguntaGuiaArray(inputsNumContenedor) && !seguroConToEdit?.idSeguro)
            return

        else if (verifyNumContenedorArray(inputsNumContenedor) && !seguroConToEdit?.idSeguro)
            return

        else if (verifyPreguntaContenedorArray(inputsNumContenedor) && !seguroConToEdit?.idSeguro)
            return 

        else if (verifyIdTipoContenedorUnoSegArray(inputsNumContenedor) && !seguroConToEdit?.idSeguro)
            return

        else if (verifyIdTamanoContenedorUnoSegArray(inputsNumContenedor) && !seguroConToEdit?.idSeguro)
            return

        else if (verifySumaAsegurada(inputsNumContenedor) && !seguroConToEdit?.idSeguro)
            return

        else if (!fechaCoberturaSeg)
            error.fechaCoberturaSegErr = "Campo obligatorio";

        else if (!fechaLlegadaSeg)
            error.fechaLlegadaSegErr = "Campo obligatorio";

        else if (idCarreteraSeg == -1)
            error.idCarreteraSegErr = "Campo obligatorio";

        else if (!idPaisOrigenCoberturaSeg || idPaisOrigenCoberturaSeg === -1)
            error.idPaisOrigenCoberturaSegErr = "Campo obligatorio";

        else if (!idPaisDestinoCoberturaSeg || idPaisDestinoCoberturaSeg === -1)
            error.idPaisDestinoCoberturaSegErr = "Campo obligatorio";

        else if (!idEstadoOrigenCoberturaSeg || idEstadoOrigenCoberturaSeg === -1)
            error.idEstadoOrigenCoberturaSegErr = "Campo obligatorio";

        else if (!idEstadoDestinoCoberturaSeg || idEstadoDestinoCoberturaSeg === -1)
            error.idEstadoDestinoCoberturaSegErr = "Campo obligatorio";

        else if (!municipioOrigenCoberturaSeg.trim())
            error.idMunicipioOrigenCoberturaSegErr = "Campo obligatorio";

        else if (!municipioDestinoCoberturaSeg.trim())
            error.idMunicipioDestinoCoberturaSegErr = "Campo obligatorio";

        else if ((!idPaisDestinoRedondoSeg || idPaisDestinoRedondoSeg === -1) && isRedondoSeg)
            error.idPaisDestinoRedondoSegErr = "Campo obligatorio";

        else if ((!idEstadoDestinoRedondoSeg || idEstadoDestinoRedondoSeg === -1) && isRedondoSeg)
            error.idEstadoDestinoRedondoSegErr = "Campo obligatorio";

        else if (!municipioDestinoRedondoSeg.trim() && isRedondoSeg)
            error.municipioDestinoRedondoSegErr = "Campo obligatorio";

        else if (!rutaViajeSeg.trim())
            error.rutaViajeSegErr = "Campo obligatorio";

        else if (idTransporteSeg == -1)
            error.idTransporteSegErr = "Campo obligatorio";

        else if ((!idBuqueSeg || idBuqueSeg === -1) && idTransporteSeg === 1)
            error.idBuqueSegErr = "Campo obligatorio";

        else if (!numViajeBuqueSeg && idTransporteSeg === 1)
            error.numViajeBuqueSegErr = "Campo obligatorio";

        else if (idUbicacionBienesSeg === -1)
            error.idUbicacionBienesSegErr = "Campo obligatorio";

        else if ((!idPuertoCargaSeg || idPuertoCargaSeg === -1) && (idTransporteSeg === 1 || idTransporteSeg === 3))
            error.idPuertoCargaSegErr = "Campo obligatorio";

        else if ((!idPuertoDescargaSeg || idPuertoDescargaSeg === -1) && (idTransporteSeg === 1 || idTransporteSeg === 3))
            error.idPuertoDescargaSegErr = "Campo obligatorio";

        else if (idClienteSeg == -1)
            error.idClienteSegErr = "Campo obligatorio";

        else if (clienteFound.idEstatusC == 2)
            error.idClienteSegErr = "Cliente bloqueado";

        else if (idDomicilioClienteSeg == -1)
            error.idDomicilioClienteSegErr = "Campo obligatorio";

        // SET SOLO UNA VEZ
        setErrorMessages(error);

        // SI HAY ERROR TERMINA
        const hasError = Object.values(error).some(v => v !== "")

        if (hasError) return;

        const sinError: ErrorMessage = {
            idClienteBaseSegErr: "",
            idBeneficiarioSegErr: "",
            nomBeneficiarioDosSegErr: "",
            idMonedaSegErr: "",
            numGuiaSegErr: "",
            numContenedorUnoSegErr: "",
            idTamanoContenedorUnoSegErr: "",
            idSumaAseguradaContenedorUnoSegErr: "",
            fechaCoberturaSegErr: "",
            horaCoberturaSegErr: "",
            fechaLlegadaSegErr: "",
            idCarreteraSegErr: "",
            idEstadoOrigenCoberturaSegErr: "",
            idMunicipioOrigenCoberturaSegErr: "",
            idEstadoDestinoCoberturaSegErr: "",
            idMunicipioDestinoCoberturaSegErr: "",
            idClienteSegErr: "",
            idDomicilioClienteSegErr: "",
            idTransporteSegErr: "",
            idBuqueSegErr: "",
            numViajeBuqueSegErr: "",
            idUbicacionBienesSegErr: "",
            idPuertoCargaSegErr: "",
            idPuertoDescargaSegErr: "",
            idPaisOrigenCoberturaSegErr: "",
            idPaisDestinoCoberturaSegErr: "",
            idPaisDestinoRedondoSegErr: "",
            idEstadoDestinoRedondoSegErr: "",
            municipioDestinoRedondoSegErr: "",
            rutaViajeSegErr: "",
            preguntaContenedorUnoErr: "",
            idTipoContenedorUnoSegErr: "",
            preguntaGuiaErr: ""
        };

        setErrorMessages(sinError);

        try {

            let result = false;

            if (seguroConToEdit?.idSeguro) {

                const formSeguroCon = { idClienteBaseSeg, idBeneficiarioSeg, nomBeneficiarioDosSeg, numGuiaSeg, idTipoContenedorUnoSeg, numContenedorUnoSeg, idTamanoContenedorUnoSeg,idSumaAseguradaContenedorUnoSeg, sumaAseguradaContenedorUnoSeg, fechaCoberturaSeg, horaCoberturaSeg, fechaLlegadaSeg, idCarreteraSeg, idPaisOrigenCoberturaSeg, idPaisDestinoCoberturaSeg, idEstadoOrigenCoberturaSeg, idEstadoDestinoCoberturaSeg, municipioOrigenCoberturaSeg, municipioDestinoCoberturaSeg, idTransporteSeg, idBuqueSeg, numViajeBuqueSeg, idUbicacionBienesSeg, idPuertoCargaSeg, idPuertoDescargaSeg, idClienteSeg, idDomicilioClienteSeg, idTipoSolicitudSeg, isRedondoSeg, idPaisDestinoRedondoSeg, idEstadoDestinoRedondoSeg, municipioDestinoRedondoSeg,observacionSeg,rutaViajeSeg }

                result = await updateSeguro(seguroConToEdit?.idSeguro, formSeguroCon)

            } else {

                const formSeguroCon = { idClienteBaseSeg, idBeneficiarioSeg, nomBeneficiarioDosSeg, fechaCoberturaSeg, horaCoberturaSeg, fechaLlegadaSeg, idCarreteraSeg, idPaisOrigenCoberturaSeg, idPaisDestinoCoberturaSeg, idEstadoOrigenCoberturaSeg, idEstadoDestinoCoberturaSeg, municipioOrigenCoberturaSeg, municipioDestinoCoberturaSeg, idTransporteSeg, idBuqueSeg, numViajeBuqueSeg, idUbicacionBienesSeg, idPuertoCargaSeg, idPuertoDescargaSeg, idClienteSeg, idDomicilioClienteSeg, idTipoSolicitudSeg, isRedondoSeg, idPaisDestinoRedondoSeg, idEstadoDestinoRedondoSeg, municipioDestinoRedondoSeg,observacionSeg,rutaViajeSeg }


                result = await addSeguroContenedor(inputsNumContenedor, formSeguroCon);

            }

            if (result === false) onClose();

        } catch (error) {
            console.log(error);
        }
    };

    useEffect(() => {
        if (!user) return;

        if(user.idPerfilU===3){
            getMisBeneficiario(Number(user.idUsuario));
        }else{    
            getBeneficiario()
        }  

    }, []);

    //CONTENEDORES Y CARRETERAS
    useEffect(() => {
        getContenedores();
        getSumasAseguradasContenedores();
        getClientesClienteBase(0);
        getDomicilioClienteC(0);
    }, []);

    //DATOS A BUSCAR SI ES EN EDITAR
    useEffect(() => {
        //BENEFICIARIO
        if (seguroConToEdit?.idBeneficiarioSeg) {
            const beneficiarioNew = beneficiarios?.find((beneficiario) => (beneficiario.idBeneficiario === seguroConToEdit?.idBeneficiarioSeg));

            setBeneficiarioSeg(beneficiarioNew || null);
            
            getClientesClienteBase(Number(seguroConToEdit?.idClienteBaseSeg));
        }

    }, [beneficiarios]);

    //DATOS A BUSCAR SI ES EN EDITAR
    useEffect(() => {
    
        //CONTENEDOR UNO
        if(Number(seguroConToEdit?.idTipoContenedorUnoSeg)>0){

            const tipoContenedor = arrayContenedores.filter(
                (item) => item.idTipoContenedorC === Number(seguroConToEdit?.idTipoContenedorUnoSeg)
            )

            setTiposContenedorUno(tipoContenedor)
            
            const sumasAseguradas = arraySumasAseguradasContenedor.filter(
                (item) => item.idTipoContenedorSAC === Number(seguroConToEdit?.idTipoContenedorUnoSeg)
            )
            setSumasAseguradasContenedorUno(sumasAseguradas);
        }
    }, [arrayContenedores,arraySumasAseguradasContenedor]);

    //DATOS A BUSCAR SI ES EN EDITAR
    useEffect(() => {

        //TRANSPORTE
        if (Number(seguroConToEdit?.idTransporteSeg) > 0) {

            getPuertos(Number(seguroConToEdit?.idTransporteSeg));

            //MARITIMO
            if (Number(seguroConToEdit?.idTransporteSeg) == 1) {
                getBuques(1);
                //AEREO
            } else if (Number(seguroConToEdit?.idTransporteSeg) == 3) {
                getBuques(0);
            }

        }

    }, []);

    //DATOS A BUSCAR SI ES EN EDITAR
    /* useEffect(() => {

        //TRANSPORTE
        if (Number(seguroConToEdit?.idTransporteSeg) > 0) {

            //MARITIMO
            if (Number(seguroConToEdit?.idTransporteSeg) == 1) {

                setIsVisibleDatosBuque(true)
                setIsVisiblePuertos(true)

                //CLIENTE BASE
                if (seguroConToEdit?.idBuqueSeg) {
                    const buqueNew = buques?.find((buque) => (buque.idBuque == seguroConToEdit?.idBuqueSeg));

                    setBuqueSeg(buqueNew || null);
                }

                //PUERTOS AEROPUERTOS CARGA
                if (seguroConToEdit?.idPuertoCargaSeg) {
                    const puertoCargaNew = puertos?.find((puerto) => (puerto.idPuertoAeropuerto == seguroConToEdit?.idPuertoCargaSeg));

                    setPuertoCargaSeg(puertoCargaNew || null);
                }

                //PUERTOS AEROPUERTOS DESCARGA
                if (seguroConToEdit?.idPuertoDescargaSeg) {
                    const puertoDescargaNew = puertos?.find((puerto) => (puerto.idPuertoAeropuerto == seguroConToEdit?.idPuertoDescargaSeg));

                    setPuertoDescargaSeg(puertoDescargaNew || null);
                }


                //AEREO
            } else if (Number(seguroConToEdit?.idTransporteSeg) == 3) {

                setIsVisibleDatosBuque(false)
                setIsVisiblePuertos(true)

                //PUERTOS AEROPUERTOS CARGA
                if (seguroConToEdit?.idPuertoCargaSeg) {
                    const puertoCargaNew = puertos?.find((puerto) => (puerto.idPuertoAeropuerto == seguroConToEdit?.idPuertoCargaSeg));

                    setPuertoCargaSeg(puertoCargaNew || null);
                }

                //PUERTOS AEROPUERTOS DESCARGA
                if (seguroConToEdit?.idPuertoDescargaSeg) {
                    const puertoDescargaNew = puertos?.find((puerto) => (puerto.idPuertoAeropuerto == seguroConToEdit?.idPuertoDescargaSeg));

                    setPuertoDescargaSeg(puertoDescargaNew || null);
                }

            }

            getUbicacionesBienes(Number(seguroConToEdit?.idTransporteSeg))

        }

    }, [buques, puertos]); */

    const datosEditInicializados = useRef(false);
    
    useEffect(() => {

        // Ya inicializamos los datos, no volver a hacerlo
        if (datosEditInicializados.current) {
            return;
        }

        const idTransporte = Number(seguroConToEdit?.idTransporteSeg);

        if (idTransporte <= 0) {
            return;
        }

        // Todavía no tenemos los datos necesarios
        if (!puertos?.length) {
            return;
        }

        // Si es marítimo, necesitamos también buques
        if (idTransporte === 1 && !buques?.length) {
            return;
        }

        // MARÍTIMO
        if (idTransporte === 1) {

            setIsVisibleDatosBuque(true);
            setIsVisiblePuertos(true);

            if (seguroConToEdit?.idBuqueSeg) {
                const buqueNew = buques?.find(
                    buque => buque.idBuque == seguroConToEdit.idBuqueSeg
                );

                setBuqueSeg(buqueNew || null);
            }

            if (seguroConToEdit?.idPuertoCargaSeg) {
                const puertoCargaNew = puertos.find(
                    puerto => puerto.idPuertoAeropuerto == seguroConToEdit.idPuertoCargaSeg
                );

                setPuertoCargaSeg(puertoCargaNew || null);
            }

            if (seguroConToEdit?.idPuertoDescargaSeg) {
                const puertoDescargaNew = puertos.find(
                    puerto => puerto.idPuertoAeropuerto == seguroConToEdit.idPuertoDescargaSeg
                );

                setPuertoDescargaSeg(puertoDescargaNew || null);
            }

        // AÉREO
        } else if (idTransporte === 3) {

            setIsVisibleDatosBuque(false);
            setIsVisiblePuertos(true);

            if (seguroConToEdit?.idPuertoCargaSeg) {
                const puertoCargaNew = puertos.find(
                    puerto => puerto.idPuertoAeropuerto == seguroConToEdit.idPuertoCargaSeg
                );

                setPuertoCargaSeg(puertoCargaNew || null);
            }

            if (seguroConToEdit?.idPuertoDescargaSeg) {
                const puertoDescargaNew = puertos.find(
                    puerto => puerto.idPuertoAeropuerto == seguroConToEdit.idPuertoDescargaSeg
                );

                setPuertoDescargaSeg(puertoDescargaNew || null);
            }
        }

        getUbicacionesBienes(idTransporte);

        // IMPORTANTE:
        // Marcamos como inicializado DESPUÉS de cargar los datos
        datosEditInicializados.current = true;

    }, [buques, puertos, seguroConToEdit]);

    //DATOS A BUSCAR SI ES EN EDITAR
    useEffect(() => {

        //PAIS ORIGEN COBERTURA
        if (seguroConToEdit?.idPaisOrigenCoberturaSeg) {
            const paisesNew = paises?.find((pais) => (pais.idPais === seguroConToEdit?.idPaisOrigenCoberturaSeg));

            setPaisOrigenCoberturaSeg(paisesNew || null);
            getEstados(Number(seguroConToEdit?.idPaisOrigenCoberturaSeg), 1);
        }

        //PAIS DESTINO COBERTURA
        if (seguroConToEdit?.idPaisDestinoCoberturaSeg) {
            const paisesNew = paises?.find((pais) => (pais.idPais === seguroConToEdit?.idPaisDestinoCoberturaSeg));

            setPaisDestinoCoberturaSeg(paisesNew || null);
            getEstados(Number(seguroConToEdit?.idPaisDestinoCoberturaSeg), 2);
        }

        //VIAJE REDONDO
        if (seguroConToEdit?.isRedondoSeg) {

            //PAIS REDONDO
            if (seguroConToEdit?.idPaisDestinoRedondoSeg) {
                const paisesNew = paises?.find((pais) => (pais.idPais === seguroConToEdit?.idPaisDestinoRedondoSeg));

                setPaisRedondoSeg(paisesNew || null);
                getEstados(Number(seguroConToEdit?.idPaisDestinoRedondoSeg), 3);
            }

        }

        //DOMICILIOS CLIENTES
        if (seguroConToEdit?.idClienteSeg) {

            getDomicilioClienteC(Number(seguroConToEdit?.idClienteSeg))

        }

    }, []);

    //DATOS A BUSCAR SI ES EN EDITAR
    useEffect(() => {

        //ESTADO ORIGEN COBERTURA
        if (seguroConToEdit?.idEstadoOrigenCoberturaSeg) {
            //getEstadoEdit(seguroConToEdit?.idEstadoOrigenCoberturaSeg);
            const estadoNew = estadosOrigen?.find((estado) => (estado.idEstado === seguroConToEdit?.idEstadoOrigenCoberturaSeg));
            setEstadoOrigenCoberturaSeg(estadoNew || null);
        }

    }, [estadosOrigen]);

    //DATOS A BUSCAR SI ES EN EDITAR
    useEffect(() => {

        //ESTADO DESTINO COBERTURA
        if (seguroConToEdit?.idEstadoDestinoCoberturaSeg) {
            //getEstadoEdit(seguroConToEdit?.idEstadoDestinoCoberturaSeg);
            const estadoNew = estadosDestino?.find((estado) => (estado.idEstado === seguroConToEdit?.idEstadoDestinoCoberturaSeg));
            setEstadoDestinoCoberturaSeg(estadoNew || null);
        }

    }, [estadosDestino]);

    //DATOS A BUSCAR SI ES EN EDITAR
    useEffect(() => {

        //VIAJE REDONDO
        if (seguroConToEdit?.isRedondoSeg) {

            //ESTADO REDONDO
            if (seguroConToEdit?.idEstadoDestinoRedondoSeg) {
                //getEstadoEdit(seguroConToEdit?.idEstadoDestinoRedondoSeg);
                const estadoNew = estadosRedondo?.find((estado) => (estado.idEstado === seguroConToEdit?.idEstadoDestinoRedondoSeg));
                setEstadoRedondoSeg(estadoNew || null);
            }

        }

    }, [estadosRedondo]);

    //RUTA DE VIAJE
    useEffect(() => {

        const nuevaDescripcion = construirDescripcionRuta();

        if (!nuevaDescripcion) {
            return;
        }

        setRutaViajeSeg((descripcionActual) => {

            /*
            * Si está vacío significa que todavía
            * no hay modificación manual.
            */
            if (descripcionActual.trim() === "") {
                setUltimaDescripcionGenerada(nuevaDescripcion);
                return nuevaDescripcion;
            }

            /*
            * Si el contenido actual es exactamente
            * lo que nosotros generamos anteriormente,
            * podemos actualizarlo.
            */
            if (descripcionActual === ultimaDescripcionGenerada) {
                setUltimaDescripcionGenerada(nuevaDescripcion);
                return nuevaDescripcion;
            }

            /*
            * El usuario agregó/modificó texto manualmente.
            * No lo sobrescribimos.
            */
            return descripcionActual;
        });

    }, [
        paisOrigenCoberturaSeg,
        estadoOrigenCoberturaSeg,
        municipioOrigenCoberturaSeg,

        paisDestinoCoberturaSeg,
        estadoDestinoCoberturaSeg,
        municipioDestinoCoberturaSeg,

        paisRedondoSeg,
        estadoRedondoSeg,
        municipioDestinoRedondoSeg,

        isRedondoSeg
    ]);

    useEffect(() => {
        const primerError = Object.entries(errorMessages).find(
            ([, mensaje]) => mensaje && String(mensaje).trim() !== ""
        );

        if (!primerError) return;

        const [nombreError] = primerError;

        // Quitamos "Err" del nombre del error
        const idCampo = nombreError.replace(/Err$/, "");

        const buscarCampo = () => {
            let elemento = document.getElementById(idCampo);

            // Para TextInput que utiliza name en lugar de id
            if (!elemento) {
                elemento = document.querySelector(
                    `[name="${idCampo}"]`
                ) as HTMLElement | null;
            }

            if (!elemento) return false;

            // Si el campo está oculto por una condición, no intentamos enfocarlo
            if (
                elemento instanceof HTMLElement &&
                elemento.offsetParent === null
            ) {
                return false;
            }

            if (elemento) {

            elemento.scrollIntoView({
                behavior: 'smooth',
                block: 'center',
            });

            setTimeout(() => {
                elemento.focus();
            }, 400);
        
            elemento.classList.add('ring-2', 'ring-red-400');

            setTimeout(() => {
                elemento.classList.remove('ring-2', 'ring-red-400');
            }, 3000);
            
        }

            return true;
        };

        // Primer intento después de actualizar el DOM
        requestAnimationFrame(() => {
            buscarCampo();
        });
    }, [errorMessages]);

    if (!user) return null;

    return (
        <>
            <div>
                <form onSubmit={handleSubmit}>

                    <div className="space-y-6">

                        <div className="w-full overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                            <div className="flex items-center gap-3 border-b border-gray-200 bg-gray-50 px-6 py-4">
                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                                    <Icon
                                        icon="solar:user-id-outline"
                                        className="text-primary"
                                        width={24}
                                    />
                                </div>

                                <div>
                                    <h5 className="text-lg font-semibold text-gray-800">
                                        Datos del asegurado y beneficiario
                                    </h5>
                                    <p className="text-sm text-gray-500">
                                        Información principal de la solicitud
                                    </p>
                                </div>
                            </div>

                            <div className="grid grid-cols-12 gap-5 p-6">
                                <div className="md:col-span-7 col-span-12">
                                    <div className="flex items-end gap-3">

                                        <div className="flex-1">
                                            <label htmlFor="" className="mb-2 block capitalize text-black">
                                                <span className="text-red-500">*</span> {' '} Beneficiario:
                                            </label>

                                            <Combobox
                                                value={beneficiarioSeg}
                                                onChange={(value) => selectIdBeneficiario(value)}
                                                onClose={() => setQueryIdBeneficiario("")}
                                            >
                                                <div className="relative">
                                                    <ComboboxInput
                                                        className={clsx(
                                                            "w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm text-gray-900",
                                                            "focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                                                        )}
                                                        id="idBeneficiarioSeg"
                                                        displayValue={(beneficiario: any) => beneficiario?.nomBeneficiario}
                                                        onChange={(event) => setQueryIdBeneficiario(event.target.value)}
                                                    />
                                                    <ComboboxButton className="group absolute z-50 inset-y-0 right-0 px-2.5">
                                                        <Icon icon="solar:alt-arrow-down-outline" height={20} />
                                                    </ComboboxButton>
                                                </div>

                                                <ComboboxOptions
                                                    anchor="bottom"
                                                    transition
                                                    className={clsx(
                                                        "absolute z-50 mt-1 max-h-60 w-[var(--input-width)] overflow-auto rounded-lg bg-white py-1 shadow-lg ring-1 ring-gray-200 focus:outline-none",
                                                        "transition duration-100 ease-in data-[leave]:data-[closed]:opacity-0"
                                                    )}
                                                >
                                                    {filterIdBeneficiario.map((beneficiario) => (
                                                        <ComboboxOption
                                                            key={beneficiario.idBeneficiario}
                                                            value={beneficiario}
                                                            className="group flex cursor-pointer gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 data-[focus]:bg-gray-50 data-[focus]:text-primary"
                                                        >
                                                            <span>
                                                                {beneficiario.nomBeneficiario}
                                                            </span>
                                                        </ComboboxOption>
                                                    ))}
                                                </ComboboxOptions>
                                            </Combobox>
                                        </div>

                                        <button
                                            type="button"
                                            title="Agregar beneficiario"
                                            className="flex h-10 w-10 items-center justify-center rounded-lg border border-gray-200 bg-gray-50 text-gray-500 transition hover:border-primary hover:bg-primary/10 hover:text-primary"
                                            onClick={openAddModalBeneficiarios}
                                        >
                                            <Icon
                                                icon="ic:baseline-add-circle"
                                                width={24}
                                            />
                                        </button>

                                    </div>
                                    <span className="text-red-500">{errorMessages.idBeneficiarioSegErr}</span>
                                </div>

                                <div className="md:col-span-5 col-span-12">
                                    <label htmlFor="" className="mb-2 block capitalize text-black">
                                        Beneficiario adicional:
                                    </label>
                                    <TextInput
                                        name="nomBeneficiarioDosSeg"
                                        className="form-control"
                                        type="text"
                                        onChange={(e) => setNomBeneficiarioDosSeg(e.target.value.toUpperCase())}
                                        value={nomBeneficiarioDosSeg}
                                        maxLength={60}
                                    />
                                </div>

                            </div>
                        </div>

                        <div className="w-full overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                            <div className="flex items-center gap-3 border-b border-gray-200 bg-gray-50 px-6 py-4">
                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                                    <Icon
                                        icon="solar:box-outline"
                                        className="text-primary"
                                        width={24}
                                    />
                                </div>

                                <div>
                                    <h5 className="text-lg font-semibold text-gray-800">
                                        Datos del contenedor
                                    </h5>
                                    <p className="text-sm text-gray-500">
                                        Información de carga, tipo de contenedor y suma asegurada
                                    </p>
                                </div>
                            </div>

                            <div className="p-6">
                                {
                                    !seguroConToEdit?.idSeguro
                                        ? <div >

                                            {inputsNumContenedor.map((item, index) => (
                                                <div key={`${item.id}-Uno`}>
                                                    <div key={`${item.id}`} className="grid grid-cols-12 gap-5 pt-2">

                                                        <div key={`guia-${item.id}`} className="md:col-span-6 col-span-12">
                                                            <label htmlFor="" className="mb-2 block capitalize text-black">
                                                                <span className="text-red-500">*</span>
                                                                {' '} No. de Guia / BL / Pedimento / Factura {index + 1}:
                                                            </label>
                                                            <TextInput
                                                                name="numGuiaSeg"
                                                                id={`numGuia-${item.id}`}
                                                                className="form-control"
                                                                type="text"
                                                                onChange={(e) => handleChangeForm(item.id, e)}
                                                                onBlur={(e) => varifyGuiaExiste(e.target.value.toUpperCase(), item.id)}
                                                                value={item.numGuiaSeg}
                                                                maxLength={100}
                                                                required
                                                            />
                                                            <span id={`spamNumGuia-${item.id}`} className="text-red-500 hidden">Campo obligatorio</span>
                                                        </div>

                                                        <div key={`preguntaGuia-${item.id}`} className={item.isVisiblePreguntaGuia ? 'md:col-span-6 col-span-12' : 'hidden md:col-span-6 col-span-12'}>

                                                            <div className="flex h-full items-center">
                                                                <div className="flex items-center gap-3 rounded-lg border border-gray-200 bg-gray-50 px-4 py-3">
                                                                    <Checkbox
                                                                        name="preguntaGuia"
                                                                        onChange={(e) => handlePreguntas(item.id, e)}
                                                                        checked={item.preguntaGuia}
                                                                    />

                                                                    <label
                                                                        htmlFor="preguntaUno"
                                                                        className="cursor-pointer text-sm font-medium text-gray-700"
                                                                    >
                                                                        ¿Está seguro de que desea procesar la solicitud con el No. de Guia / BL / Pedimento / Factura que ya fue registrado anteriormente?
                                                                    </label>
                                                                </div>
                                                                <span id={`spamPreguntaGuia-${item.id}`} className="text-red-500 hidden">Campo obligatorio</span>
                                                            </div>

                                                        </div>

                                                        <div key={`cont-${item.id}`} className={'md:col-span-3 col-span-12'}>
                                                            <label className="block mb-2 text-sm font-medium text-gray-900">
                                                                <span className="text-red-500">*</span> 
                                                                {' '} Núm de contenedor {index + 1}:
                                                            </label>
                                                            <TextInput
                                                                name="numContenedorUnoSeg"
                                                                type="text"
                                                                id={`numContenedor-${item.id}`}
                                                                className="form-control"
                                                                value={item.numContenedorUnoSeg}
                                                                onChange={(e) => handleChangeForm(item.id, e)}
                                                                onBlur={(e) => verifyNumContenedorIndividual(item.id, e.target.value.toUpperCase())}
                                                                maxLength={15}
                                                                required
                                                            />
                                                            <span id={`spamNumContenedor-${item.id}`} className="text-red-500 hidden">Número de contenedor incorrecto</span>
                                                        </div>

                                                        <div key={`preguntaCont-${item.id}`} className={item.isVisiblePreguntaContenedor ? 'md:col-span-4 col-span-12' : 'hidden md:col-span-4 col-span-12'}>
                                                            <div className="flex h-full items-center">
                                                                <div className="flex items-center gap-3 rounded-lg border border-gray-200 bg-gray-50 px-4 py-3">
                                                                    <Checkbox
                                                                        name="preguntaContenedor"
                                                                        onChange={(e) => handlePreguntas(item.id, e)}
                                                                        checked={item.preguntaContenedor}
                                                                    />

                                                                    <label
                                                                        htmlFor="preguntaDos"
                                                                        className="cursor-pointer text-sm font-medium text-gray-700"
                                                                    >
                                                                        ¿Está seguro de que desea procesar la solicitud con el número de contenedor 1 que ya fue registrado anteriormente?
                                                                    </label>
                                                                </div>
                                                                <span id={`spamPreguntaContenedor-${item.id}`} className="text-red-500 hidden">Campo obligatorio</span>
                                                            </div>
                                                        </div>

                                                        <div key={`${item.id}-tipoCon`} className="md:col-span-3 col-span-12">

                                                            <label htmlFor="" className="mb-2 block capitalize text-black">
                                                                <span className="text-red-500">*</span>
                                                                {' '} Tipo: {index + 1}:
                                                            </label>
                                                            <Select
                                                                id={`contenedorSafe-${item.id}`}
                                                                className="select-md"
                                                                name="idTipoContenedor"
                                                                onChange={(e) => handleChangeForm(item.id, e)}
                                                                value={item.idTipoContenedor}
                                                            >
                                                                <option value="-1">-Selecciona el tipo-</option>
                                                                <option value="1">SECO</option>
                                                                <option value="4">REFRIGERADO</option>
                                                                <option value="5">ISOTANQUE</option>

                                                            </Select>
                                                            <span id={`spamTipoContenedor-${item.id}`} className="text-red-500 hidden">Campo obligatorio</span>

                                                        </div>

                                                        <div key={`${item.id}-idCon`} className="md:col-span-3 col-span-12">

                                                            <label htmlFor="" className="mb-2 block capitalize text-black">
                                                                <span className="text-red-500">*</span>
                                                                {' '} Tamaño: {index + 1}:
                                                            </label>
                                                            <Select
                                                                id={`idTamanoContenedorUno-${item.id}`}
                                                                className="select-md"
                                                                name="idTamanoContenedor"
                                                                onChange={(e) => handleChangeForm(item.id, e)}
                                                                value={item.idTamanoContenedor}
                                                            >
                                                                <option value="-1">-Selecciona el tamaño-</option>
                                                                {item.arrayTamano.map((array:any) => [
                                                                    <option key={`${array.idContenedor}-tipo`} value={array.idContenedor}>{array.idTipoContenedorC===1 ? 'Seco' : array.idTipoContenedorC===4 ? 'Refrigerado' : 'Isotanque'} - {array.nomContenedor}</option>
                                                                ])}
                                                            </Select>
                                                            <span id={`spamIdTamanoContenedor-${item.id}`} className="text-red-500 hidden">Campo obligatorio</span>

                                                        </div>

                                                        {/* SUMA ASEGURADA */}
                                                        <div key={`${item.id}-sumaAse`} className={'md:col-span-4 col-span-12'}>

                                                            <label htmlFor="" className="mb-2 block capitalize text-black">
                                                                <span className="text-red-500">*</span>
                                                                {' '} Suma asegurada: {index + 1}:
                                                            </label>
                                                            <Select
                                                                id={`sumaAseguradaContenedor-${item.id}`}
                                                                className="select-md"
                                                                name="idSumaAseguradaContenedor"
                                                                onChange={(e) => handleChangeForm(item.id, e)}
                                                                value={item.idSumaAseguradaContenedor}
                                                            >
                                                                <option value="-1">-Selecciona la suma-</option>
                                                                {item.arraySumas.map((array: any) => [
                                                                    <option key={`${array.idSumaAseguradaContenedor}-suma`} value={array.idSumaAseguradaContenedor}>{formatearComoPesos(array.sumaAseguradaSAC)}</option>
                                                                ])}
                                                            </Select>
                                                            <span id={`spamSumaAsegurada-${item.id}`} className="text-red-500 hidden">Campo obligatorio</span>

                                                        </div>

                                                        {/* DUPLICAR */}
                                                        <div key={`${item.id}-add`} className="md:col-span-1 col-span-12 pt-8">

                                                            <button
                                                                type="button"
                                                                onClick={duplicarInput}
                                                                className="text-white bg-primary focus:ring-4 focus:ring-blue-300 font-medium rounded-lg text-sm px-3 py-1.5"
                                                            >
                                                                <Icon icon="ic:baseline-plus" className="h-6 w-6" />
                                                            </button>

                                                        </div>

                                                        {/* Botón eliminar (solo si hay más de uno) */}
                                                        {inputsNumContenedor.length > 1 && (
                                                            <div key={`${item.id}-elim`} className="md:col-span-1 col-span-12 pt-8">
                                                                <button
                                                                    type="button"
                                                                    onClick={() => eliminarInput(item.id)}
                                                                    className="text-white bg-error focus:ring-4 font-medium rounded-lg text-sm px-3 py-1.5"
                                                                >
                                                                    <Icon icon="ic:baseline-clear" className="h-6 w-6" />
                                                                </button>
                                                            </div>
                                                        )}

                                                    </div>

                                                    <div key={`${item.id}-linea`} className="pt-1"></div>
                                                </div>
                                            ))}

                                        </div>
                                        : <div className="grid grid-cols-12 gap-5 pt-2">

                                            <div className="md:col-span-6 col-span-12">
                                                <label htmlFor="" className="mb-2 block capitalize text-black">
                                                    <span className="text-red-500">*</span>
                                                    {' '} No. de Guia / BL / Pedimento / Factura:
                                                </label>
                                                <TextInput
                                                    name="numGuiaSeg"
                                                    className="form-control"
                                                    type="text"
                                                    onChange={(e) => setNumGuiaSeg(e.target.value.toUpperCase())}
                                                    onBlur={(e) => varifyGuiaExisteEdit(e.target.value.toUpperCase())}
                                                    value={numGuiaSeg}
                                                    maxLength={100}
                                                    required
                                                />
                                                <span className="text-red-500">{errorMessages.numGuiaSegErr}</span>
                                            </div>

                                            <div className={isVisiblePreguntaGuia ? 'md:col-span-4 col-span-12' : 'hidden md:col-span-4 col-span-12'}>

                                                <div className="flex h-full items-center">
                                                    <div className="flex items-center gap-3 rounded-lg border border-gray-200 bg-gray-50 px-4 py-3">
                                                        <Checkbox
                                                            name="preguntaGuia"
                                                            onChange={(e) => setPreguntaGuia(e.target.checked)}
                                                            checked={preguntaGuia}
                                                        />

                                                        <label htmlFor="preguntaUno" className="text-ld">
                                                            ¿Está seguro de que desea procesar la solicitud con el No. de Guia / BL / Pedimento / Factura que ya fue registrado anteriormente?
                                                        </label>
                                                    </div>
                                                    <span className="text-red-500">{errorMessages.preguntaGuiaErr}</span>
                                                </div>

                                            </div>

                                            <div className={'md:col-span-3 col-span-12'}>
                                                <label className="block mb-2 text-sm font-medium text-gray-900">
                                                    <span className="text-red-500">*</span>
                                                    {' '} Núm de contenedor:
                                                </label>
                                                <TextInput
                                                    name="numContenedorUnoSeg"
                                                    type="text"
                                                    className="form-control"
                                                    onChange={(e) => setNumContenedorUnoSeg(e.target.value.toUpperCase())}
                                                    onBlur={(e) => validarNumContenedorEdit(String(e.target.value))}
                                                    value={numContenedorUnoSeg}
                                                    maxLength={15}
                                                    required
                                                />
                                                <span className="text-red-500 hidden">{errorMessages.numContenedorUnoSegErr}</span>
                                            </div>

                                            <div className={isVisiblePreguntaContenedorUno ? 'md:col-span-4 col-span-12' : 'hidden md:col-span-4 col-span-12'}>
                                                <div className="flex h-full items-center">
                                                    <div className="flex items-center gap-3 rounded-lg border border-gray-200 bg-gray-50 px-4 py-3">
                                                        <Checkbox
                                                            name="preguntaContenedor"
                                                            onChange={(e) => setPreguntaContenedorUno(e.target.checked)}
                                                            checked={preguntaContenedorUno}
                                                        />

                                                        <label htmlFor="preguntaUno" className="text-ld">
                                                            ¿Está seguro de que desea procesar la solicitud con el número de contenedor que ya fue registrado anteriormente?
                                                        </label>
                                                    </div>
                                                    <span className="text-red-500">{errorMessages.preguntaContenedorUnoErr}</span>
                                                </div>
                                            </div>

                                            <div className="md:col-span-3 col-span-12">

                                                <label htmlFor="" className="mb-2 block capitalize text-black">
                                                    <span className="text-red-500">*</span>
                                                    {' '} Tipo:
                                                </label>
                                                <Select
                                                    className="select-md"
                                                    name="idTipoContenedorUnoSeg"
                                                    onChange={(e) => handleAseguraContenedorUno(Number(e.target.value))}
                                                    value={idTipoContenedorUnoSeg}
                                                >
                                                    <option value="-1">-Selecciona el tipo-</option>
                                                    <option value="1">SECO</option>
                                                    <option value="4">REFRIGERADO</option>
                                                    <option value="5">ISOTANQUE</option>

                                                </Select>
                                                <span className="text-red-500">{errorMessages.idTipoContenedorUnoSegErr}</span>

                                            </div>

                                            <div className="md:col-span-3 col-span-12">

                                                <label htmlFor="" className="mb-2 block capitalize text-black">
                                                    <span className="text-red-500">*</span>
                                                    {' '} Tamaño:
                                                </label>
                                                <Select
                                                    id="idTamanoContenedorUnoSeg"
                                                    className="select-md"
                                                    name="idTamanoContenedorUnoSeg"
                                                    onChange={(e) => setIdTamanoContenedorUnoSeg(Number(e.target.value))}
                                                    value={idTamanoContenedorUnoSeg}
                                                >
                                                    <option value="-1">-Selecciona el tamaño-</option>
                                                    {tiposContenedorUno?.map((item) => [
                                                        <option key={item.idContenedor} value={item.idContenedor}>{item.idTipoContenedorC === 1 ? 'Seco' : item.idTipoContenedorC === 4 ? 'Refrigerado' : 'Isotanque'} - {item.nomContenedor}</option>
                                                    ])}
                                                </Select>
                                                <span className="text-red-500">{errorMessages.idTamanoContenedorUnoSegErr}</span>

                                            </div>

                                            {/* SUMA ASEGURADA */}
                                            <div className={'md:col-span-4 col-span-12'}>

                                                <label htmlFor="" className="mb-2 block capitalize text-black">
                                                    <span className="text-red-500">*</span>
                                                    {' '} Suma asegurada:
                                                </label>
                                                <Select
                                                    className="select-md"
                                                    name="idSumaAseguradaContenedorUnoSeg"
                                                    onChange={(e) => handleCalcularContenedor(Number(e.target.value))}
                                                    value={idSumaAseguradaContenedorUnoSeg}
                                                >
                                                    <option value="-1">-Selecciona la suma-</option>
                                                    {sumasAseguradasContenedorUno?.map((item: any) => [
                                                        <option key={item.idSumaAseguradaContenedor} value={item.idSumaAseguradaContenedor}>{formatearComoPesos(item.sumaAseguradaSAC)}</option>
                                                    ])}
                                                </Select>
                                                <span className="text-red-500">{errorMessages.idSumaAseguradaContenedorUnoSegErr}</span>

                                            </div>

                                        </div>
                                }
                            </div>
                        </div>

                        <div className="w-full rounded-xl border border-gray-200 bg-white shadow-sm">
                            <div className="flex items-center gap-3 border-b border-gray-200 bg-gray-50 px-6 py-4">
                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                                    <Icon
                                        icon="solar:calendar-mark-outline"
                                        className="text-primary"
                                        width={24}
                                    />
                                </div>

                                <div>
                                    <h5 className="text-lg font-semibold text-gray-800">
                                        Datos del viaje
                                    </h5>
                                    <p className="text-sm text-gray-500">
                                        Fechas, transporte, ubicación de los bienes y puntos de operación
                                    </p>
                                </div>
                            </div>

                            <div className="p-6">
                                <div className="grid grid-cols-12 gap-5">

                                    <div className="md:col-span-12 col-span-12">
                                        <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3">
                                            <div className="flex items-start gap-3">
                                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-red-100">
                                                    <Icon icon="solar:danger-triangle-outline" width={20} className="text-red-500" />
                                                </div>
                                                <div>
                                                    <p className="text-xs font-semibold uppercase tracking-wide text-red-600">Importante</p>
                                                    <p className="mt-1 text-sm leading-6 text-red-700">NOTA: Es importante resaltar que, si este embarque ya comenzó su recorrido previo a esta solicitud, se anulará el presente documento.</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="md:col-span-3 col-span-12">
                                        <label htmlFor="" className="mb-2 block capitalize text-black">
                                            <span className="text-red-500">*</span>
                                            {' '} Cobertura apartir de:
                                        </label>
                                        <TextInput
                                            name="fechaCoberturaSeg"
                                            className="form-control"
                                            type="date"
                                            onChange={(e) => setFechaCoberturaSeg(e.target.value)}
                                            value={fechaCoberturaSeg}
                                            min={seguroConToEdit?.fechaCoberturaSeg || today}
                                            required
                                        />
                                        <span className="text-red-500">{errorMessages.fechaCoberturaSegErr}</span>
                                    </div>

                                    <div className="md:col-span-3 col-span-12">
                                        <TimePicker24h 
                                            id="horaCoberturaSeg" 
                                            name="horaCoberturaSeg" 
                                            label="Hora de cobertura:" 
                                            value={horaCoberturaSeg} 
                                            onChange={(value) => { verificarTiempoTranscurrido(value); }} 
                                            error={errorMessages.horaCoberturaSegErr} 
                                        />
                                    </div>

                                    <div className="md:col-span-3 col-span-12">
                                        <label htmlFor="" className="mb-2 block capitalize text-black">
                                            <span className="text-red-500">*</span>
                                            {' '} Fecha tentativa de llegada:
                                        </label>
                                        <TextInput
                                            name="fechaLlegadaSeg"
                                            className="form-control"
                                            type="date"
                                            onChange={(e) => setFechaLlegadaSeg(e.target.value)}
                                            value={fechaLlegadaSeg}
                                            min={seguroConToEdit?.fechaCoberturaSeg || today}
                                            required
                                        />
                                        <span className="text-red-500">{errorMessages.fechaLlegadaSegErr}</span>
                                    </div>

                                    <div className="md:col-span-3 col-span-12">
                                        <label htmlFor="" className="mb-2 block capitalize text-black">
                                            <span className="text-red-500">*</span>
                                            {' '} Medidas de seguridad:
                                        </label>
                                        <Select
                                            id="idCarreteraSeg"
                                            className="select-md"
                                            name="idCarreteraSeg"
                                            onChange={(e) => setIdCarreteraSeg(Number(e.target.value))}
                                            value={idCarreteraSeg}
                                        >
                                            <option value="-1">-Selecciona medida de seguridad-</option>
                                            {carreteras.map((item) => [
                                                <option key={item.idCarretera} value={item.idCarretera}>{item.nomCarretera}</option>
                                            ])}
                                        </Select>
                                        <span className="text-red-500">{errorMessages.idCarreteraSegErr}</span>
                                    </div>

                                    <div className="md:col-span-4 col-span-12">
                                        <label htmlFor="" className="mb-2 block capitalize text-black">
                                            <span className="text-red-500">*</span>
                                            {' '} Medio de transporte:
                                        </label>
                                        <Select
                                            id="idTransporteSeg"
                                            className="select-md"
                                            name="idTransporteSeg"
                                            onChange={(e) => handleVerDatosBuque(Number(e.target.value))}
                                            value={idTransporteSeg}
                                        >
                                            <option value="-1">-Selecciona linea de transporte-</option>
                                            {transportes.map((item) => [
                                                <option key={item.idTransporte} value={item.idTransporte}>{item.nomTransporte}</option>
                                            ])}
                                        </Select>
                                        <span className="text-red-500">{errorMessages.idTransporteSegErr}</span>
                                    </div>

                                    <div className="md:col-span-5 col-span-12">
                                        <label htmlFor="" className="mb-2 block capitalize text-black">
                                            <span className="text-red-500">*</span>
                                            {' '} Ubicación de los bienes al momento de la solicitud:
                                        </label>
                                        <Select
                                            id="idUbicacionBienesSeg"
                                            className="select-md"
                                            name="idUbicacionBienesSeg"
                                            onChange={(e) => setIdUbicacionBienesSeg(Number(e.target.value))}
                                            value={idUbicacionBienesSeg}
                                        >
                                            <option value="-1">-Selecciona la ubicacion-</option>
                                            {ubicacionesBienes.map((item) => [
                                                <option key={item.idUbicacionBien} value={item.idUbicacionBien}>{item.nomUbicacionBien}</option>
                                            ])}
                                        </Select>
                                        <span className="text-red-500">{errorMessages.idUbicacionBienesSegErr}</span>
                                    </div>

                                    <div className={isVisibleDatosBuque ? 'md:col-span-3 col-span-12' : 'hidden md:col-span-3 col-span-12'}>
                                        <label htmlFor="" className="mb-2 block capitalize text-black">
                                            <span className="text-red-500">*</span>
                                            {' '} Nombre del buque:
                                        </label>
                                        <Combobox
                                            value={buqueSeg}
                                            onChange={(value) => selectBuqueSeg(value)}
                                            onClose={() => setQueryBuqueSeg("")}
                                        >
                                            <div className="relative">
                                                <ComboboxInput
                                                    className={clsx(
                                                        "w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm text-gray-900",
                                                        "focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                                                    )}
                                                    id="idBuqueSeg"
                                                    displayValue={(buque: any) => buque?.nomBuque}
                                                    onChange={(event) => setQueryBuqueSeg(event.target.value)}
                                                />
                                                <ComboboxButton className="group absolute z-50 inset-y-0 right-0 px-2.5">
                                                    <Icon icon="solar:alt-arrow-down-outline" height={20} />
                                                </ComboboxButton>
                                            </div>

                                            <ComboboxOptions
                                                anchor="bottom"
                                                transition
                                                className={clsx(
                                                    "absolute z-50 mt-1 max-h-60 w-[var(--input-width)] overflow-auto rounded-lg bg-white py-1 shadow-lg ring-1 ring-gray-200 focus:outline-none",
                                                    "transition duration-100 ease-in data-[leave]:data-[closed]:opacity-0"
                                                )}
                                            >
                                                {filterBuqueSeg?.map((buque) => (
                                                    <ComboboxOption
                                                        key={buque.idBuque}
                                                        value={buque}
                                                        className="group flex cursor-pointer gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 data-[focus]:bg-gray-50 data-[focus]:text-primary"
                                                    >
                                                        <span>
                                                            {buque.nomBuque}
                                                        </span>
                                                    </ComboboxOption>
                                                ))}
                                            </ComboboxOptions>
                                        </Combobox>
                                        <span className="text-red-500">{errorMessages.idBuqueSegErr}</span>
                                    </div>

                                    <div className={isVisibleDatosBuque ? 'md:col-span-3 col-span-12' : 'hidden md:col-span-3 col-span-12'}>
                                        <label htmlFor="" className="mb-2 block capitalize text-black">
                                            <span className="text-red-500">*</span>
                                            {' '} Número de viaje:
                                        </label>
                                        <TextInput
                                            name="numViajeBuqueSeg"
                                            className="form-control"
                                            type="text"
                                            onChange={(e) => setNumViajeBuqueSeg(e.target.value)}
                                            value={numViajeBuqueSeg}
                                            maxLength={30}
                                        />
                                        <span className="text-red-500">{errorMessages.numViajeBuqueSegErr}</span>
                                    </div>

                                    <div className={isVisiblePuertos ? 'md:col-span-4 col-span-12' : 'hidden'}>
                                        <label htmlFor="" className="mb-2 block capitalize text-black">
                                            <span className="text-red-500">*</span>
                                            {' '} Puerto y/o aeropuerto de carga:
                                        </label>
                                        <Combobox
                                            value={puertoCargaSeg}
                                            onChange={(value) => selectPuertoCargaSeg(value)}
                                            onClose={() => setQueryPuertoCargaSeg("")}
                                        >
                                            <div className="relative">
                                                <ComboboxInput
                                                    className={clsx(
                                                        "w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm text-gray-900",
                                                        "focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                                                    )}
                                                    id="idPuertoCargaSeg"
                                                    displayValue={(puertoCarga: any) => puertoCarga?.nomPuertoAeropuerto}
                                                    onChange={(event) => setQueryPuertoCargaSeg(event.target.value)}
                                                />
                                                <ComboboxButton className="group absolute z-50 inset-y-0 right-0 px-2.5">
                                                    <Icon icon="solar:alt-arrow-down-outline" height={20} />
                                                </ComboboxButton>
                                            </div>

                                            <ComboboxOptions
                                                anchor="bottom"
                                                transition
                                                className={clsx(
                                                    "absolute z-50 mt-1 max-h-60 w-[var(--input-width)] overflow-auto rounded-lg bg-white py-1 shadow-lg ring-1 ring-gray-200 focus:outline-none",
                                                    "transition duration-100 ease-in data-[leave]:data-[closed]:opacity-0"
                                                )}
                                            >
                                                {filterPuertoCargaSeg?.map((puertoCarga) => (
                                                    <ComboboxOption
                                                        key={puertoCarga.idPuertoAeropuerto}
                                                        value={puertoCarga}
                                                        className="group flex cursor-pointer gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 data-[focus]:bg-gray-50 data-[focus]:text-primary"
                                                    >
                                                        <span>
                                                            {puertoCarga.nomPuertoAeropuerto}
                                                        </span>
                                                    </ComboboxOption>
                                                ))}
                                            </ComboboxOptions>
                                        </Combobox>
                                        <span className="text-red-500">{errorMessages.idPuertoCargaSegErr}</span>
                                    </div>

                                    <div className={isVisiblePuertos ? 'md:col-span-4 col-span-12' : 'hidden'}>
                                        <label htmlFor="" className="mb-2 block capitalize text-black">
                                            <span className="text-red-500">*</span>
                                            {' '} Puerto y/o aeropuerto de descarga:
                                        </label>
                                        <Combobox
                                            value={puertoDescargaSeg}
                                            onChange={(value) => selectPuertoDescargaSeg(value)}
                                            onClose={() => setQueryPuertoDescargaSeg("")}
                                        >
                                            <div className="relative">
                                                <ComboboxInput
                                                    className={clsx(
                                                        "w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm text-gray-900",
                                                        "focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                                                    )}
                                                    id="idPuertoDescargaSeg"
                                                    displayValue={(puertoDescarga: any) => puertoDescarga?.nomPuertoAeropuerto}
                                                    onChange={(event) => setQueryPuertoDescargaSeg(event.target.value)}
                                                />
                                                <ComboboxButton className="group absolute z-50 inset-y-0 right-0 px-2.5">
                                                    <Icon icon="solar:alt-arrow-down-outline" height={20} />
                                                </ComboboxButton>
                                            </div>

                                            <ComboboxOptions
                                                anchor="bottom"
                                                transition
                                                className={clsx(
                                                    "absolute z-50 mt-1 max-h-60 w-[var(--input-width)] overflow-auto rounded-lg bg-white py-1 shadow-lg ring-1 ring-gray-200 focus:outline-none",
                                                    "transition duration-100 ease-in data-[leave]:data-[closed]:opacity-0"
                                                )}
                                            >
                                                {filterPuertoDescargaSeg?.map((puertoDescarga) => (
                                                    <ComboboxOption
                                                        key={puertoDescarga.idPuertoAeropuerto}
                                                        value={puertoDescarga}
                                                        className="group flex cursor-pointer gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 data-[focus]:bg-gray-50 data-[focus]:text-primary"
                                                    >
                                                        <span>
                                                            {puertoDescarga.nomPuertoAeropuerto}
                                                        </span>
                                                    </ComboboxOption>
                                                ))}
                                            </ComboboxOptions>
                                        </Combobox>
                                        <span className="text-red-500">{errorMessages.idPuertoDescargaSegErr}</span>
                                    </div>

                                </div>
                            </div>
                        </div>

                        <div className="w-full overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                            <div className="flex items-center gap-3 border-b border-gray-200 bg-gray-50 px-6 py-4">
                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                                    <Icon
                                        icon="solar:map-point-outline"
                                        className="text-primary"
                                        width={24}
                                    />
                                </div>

                                <div>
                                    <h5 className="text-lg font-semibold text-gray-800">
                                        Ubicaciones del viaje
                                    </h5>
                                    <p className="text-sm text-gray-500">
                                        Origen, destino final y configuración del viaje redondo
                                    </p>
                                </div>
                            </div>

                                <div className="grid grid-cols-12 gap-5 p-6">

                                    <div className="md:col-span-4 col-span-12">
                                        <Card className="w-full overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                                            <CardHeader className="flex w-full flex-row items-center justify-between border-b border-gray-100 bg-gray-50/70 px-5 py-4">
                                                <div>
                                                    <CardTitle>Origen de cobertura</CardTitle>
                                                </div>
                                            </CardHeader>
                                            <CardContent>
                                                <div className="md:col-span-15 col-span-12">
                                                    <label htmlFor="" className="mb-2 block capitalize text-black">
                                                        <span className="text-red-500">*</span>
                                                        {' '} Pais:
                                                    </label>
                                                    <Combobox
                                                        value={paisOrigenCoberturaSeg}
                                                        onChange={(value) => selectIdPaisOrigenCobertura(value)}
                                                        onClose={() => setQueryIdPaisOrigenCobertura("")}
                                                    >
                                                        <div className="relative">
                                                            <ComboboxInput
                                                                className={clsx(
                                                                    "w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm text-gray-900",
                                                                    "focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                                                                )}
                                                                id="idPaisOrigenCoberturaSeg"
                                                                displayValue={(paisOrigenCobertura: any) => paisOrigenCobertura?.nomPais}
                                                                onChange={(event) => setQueryIdPaisOrigenCobertura(event.target.value)}
                                                            />
                                                            <ComboboxButton className="group absolute z-50 inset-y-0 right-0 px-2.5">
                                                                <Icon icon="solar:alt-arrow-down-outline" height={20} />
                                                            </ComboboxButton>
                                                        </div>

                                                        <ComboboxOptions
                                                            anchor="bottom"
                                                            transition
                                                            className={clsx(
                                                                "absolute z-50 mt-1 max-h-60 w-[var(--input-width)] overflow-auto rounded-lg bg-white py-1 shadow-lg ring-1 ring-gray-200 focus:outline-none",
                                                                "transition duration-100 ease-in data-[leave]:data-[closed]:opacity-0"
                                                            )}
                                                        >
                                                            {filterIdPaisOrigenCobertura.map((paisOrigenCobertura) => (
                                                                <ComboboxOption
                                                                    key={paisOrigenCobertura.idPais}
                                                                    value={paisOrigenCobertura}
                                                                    className="group flex cursor-pointer gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 data-[focus]:bg-gray-50 data-[focus]:text-primary"
                                                                >
                                                                    <b>
                                                                        {paisOrigenCobertura.clavePais}
                                                                    </b>
                                                                    <span>
                                                                        {paisOrigenCobertura.nomPais}
                                                                    </span>
                                                                </ComboboxOption>
                                                            ))}
                                                        </ComboboxOptions>
                                                    </Combobox>
                                                    <span className="text-red-500">{errorMessages.idPaisOrigenCoberturaSegErr}</span>

                                                </div>

                                                <div className="md:col-span-6 col-span-12 pt-3">
                                                    <label htmlFor="" className="mb-2 block capitalize text-black">
                                                        <span className="text-red-500">*</span>
                                                        {' '} Estado:
                                                    </label>
                                                    <Combobox
                                                        value={estadoOrigenCoberturaSeg}
                                                        onChange={(value) => selectIdEstadoOrigenCobertura(value)}
                                                        onClose={() => setQueryIdEstadoOrigenCobertura("")}
                                                    >
                                                        <div className="relative">
                                                            <ComboboxInput
                                                                className={clsx(
                                                                    "w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm text-gray-900",
                                                                    "focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                                                                )}
                                                                id="idEstadoOrigenCoberturaSeg"
                                                                displayValue={(estadoOrigenCobertura: any) => estadoOrigenCobertura?.nomEstado}
                                                                onChange={(event) => setQueryIdEstadoOrigenCobertura(event.target.value)}
                                                            />
                                                            <ComboboxButton className="group absolute z-50 inset-y-0 right-0 px-2.5">
                                                                <Icon icon="solar:alt-arrow-down-outline" height={20} />
                                                            </ComboboxButton>
                                                        </div>

                                                        <ComboboxOptions
                                                            anchor="bottom"
                                                            transition
                                                            className={clsx(
                                                                "absolute z-50 mt-1 max-h-60 w-[var(--input-width)] overflow-auto rounded-lg bg-white py-1 shadow-lg ring-1 ring-gray-200 focus:outline-none",
                                                                "transition duration-100 ease-in data-[leave]:data-[closed]:opacity-0"
                                                            )}
                                                        >
                                                            {filterIdEstadoOrigenCobertura.map((estadoOrigenCobertura: any) => (
                                                                <ComboboxOption
                                                                    key={estadoOrigenCobertura.idEstado}
                                                                    value={estadoOrigenCobertura}
                                                                    className="group flex cursor-pointer gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 data-[focus]:bg-gray-50 data-[focus]:text-primary"
                                                                >
                                                                    <b>
                                                                        {estadoOrigenCobertura.claveEstado}
                                                                    </b>
                                                                    <span>
                                                                        {estadoOrigenCobertura.nomEstado}
                                                                    </span>
                                                                </ComboboxOption>
                                                            ))}
                                                        </ComboboxOptions>
                                                    </Combobox>
                                                    <span className="text-red-500">{errorMessages.idEstadoOrigenCoberturaSegErr}</span>
                                                </div>

                                                <div className="md:col-span-6 col-span-12 pt-3">
                                                    <label htmlFor="" className="mb-2 block capitalize text-black">
                                                        <span className="text-red-500">*</span>
                                                        {' '} Población, municipio o delegación:
                                                    </label>

                                                    <TextInput
                                                        name="municipioOrigenCoberturaSeg"
                                                        className="form-control"
                                                        type="text"
                                                        onChange={(e) => handleMunicipioOrigen(e.target.value.toUpperCase())}
                                                        value={municipioOrigenCoberturaSeg}
                                                        maxLength={200}
                                                    />
                                                    <span className="text-red-500">{errorMessages.idMunicipioOrigenCoberturaSegErr}</span>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    </div>

                                    <div className="md:col-span-4 col-span-12">
                                        <Card className="w-full overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                                            <CardHeader className="flex w-full flex-row items-center justify-between border-b border-gray-100 bg-gray-50/70 px-5 py-4">
                                                <div>
                                                    <CardTitle>Destino final</CardTitle>
                                                </div>
                                            </CardHeader>
                                            <CardContent>
                                                <div className="md:col-span-12 col-span-12">
                                                    <label htmlFor="" className="mb-2 block capitalize text-black">
                                                        <span className="text-red-500">*</span>
                                                        {' '} Pais:
                                                    </label>

                                                    <Combobox
                                                        value={paisDestinoCoberturaSeg}
                                                        onChange={(value) => selectIdPaisDestinoCobertura(value)}
                                                        onClose={() => setQueryIdPaisDestinoCobertura("")}
                                                    >
                                                        <div className="relative">
                                                            <ComboboxInput
                                                                className={clsx(
                                                                    "w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm text-gray-900",
                                                                    "focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                                                                )}
                                                                id="idPaisDestinoCoberturaSeg"
                                                                displayValue={(paisDestinoCobertura: any) => paisDestinoCobertura?.nomPais}
                                                                onChange={(event) => setQueryIdPaisDestinoCobertura(event.target.value)}
                                                            />
                                                            <ComboboxButton className="group absolute z-50 inset-y-0 right-0 px-2.5">
                                                                <Icon icon="solar:alt-arrow-down-outline" height={20} />
                                                            </ComboboxButton>
                                                        </div>

                                                        <ComboboxOptions
                                                            anchor="bottom"
                                                            transition
                                                            className={clsx(
                                                                "absolute z-50 mt-1 max-h-60 w-[var(--input-width)] overflow-auto rounded-lg bg-white py-1 shadow-lg ring-1 ring-gray-200 focus:outline-none",
                                                                "transition duration-100 ease-in data-[leave]:data-[closed]:opacity-0"
                                                            )}
                                                        >
                                                            {filterIdPaisDestinoCobertura.map((paisDestinoCobertura) => (
                                                                <ComboboxOption
                                                                    key={paisDestinoCobertura.idPais}
                                                                    value={paisDestinoCobertura}
                                                                    className="group flex cursor-pointer gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 data-[focus]:bg-gray-50 data-[focus]:text-primary"
                                                                >
                                                                    <b>
                                                                        {paisDestinoCobertura.clavePais}
                                                                    </b>
                                                                    <span>
                                                                        {paisDestinoCobertura.nomPais}
                                                                    </span>
                                                                </ComboboxOption>
                                                            ))}
                                                        </ComboboxOptions>
                                                    </Combobox>
                                                    <span className="text-red-500">{errorMessages.idPaisDestinoCoberturaSegErr}</span>
                                                </div>

                                                <div className="md:col-span-6 col-span-12 pt-3">
                                                    <label htmlFor="" className="mb-2 block capitalize text-black">
                                                        <span className="text-red-500">*</span>
                                                        {' '} Estado:
                                                    </label>

                                                    <Combobox
                                                        value={estadoDestinoCoberturaSeg}
                                                        onChange={(value) => selectIdEstadoDestinoCobertura(value)}
                                                        onClose={() => setQueryIdEstadoDestinoCobertura("")}
                                                    >
                                                        <div className="relative">
                                                            <ComboboxInput
                                                                className={clsx(
                                                                    "w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm text-gray-900",
                                                                    "focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                                                                )}
                                                                id="idEstadoDestinoCoberturaSeg"
                                                                displayValue={(estadoDestinoCobertura: any) => estadoDestinoCobertura?.nomEstado}
                                                                onChange={(event) => setQueryIdEstadoDestinoCobertura(event.target.value)}
                                                            />
                                                            <ComboboxButton className="group absolute z-50 inset-y-0 right-0 px-2.5">
                                                                <Icon icon="solar:alt-arrow-down-outline" height={20} />
                                                            </ComboboxButton>
                                                        </div>

                                                        <ComboboxOptions
                                                            anchor="bottom"
                                                            transition
                                                            className={clsx(
                                                                "absolute z-50 mt-1 max-h-60 w-[var(--input-width)] overflow-auto rounded-lg bg-white py-1 shadow-lg ring-1 ring-gray-200 focus:outline-none",
                                                                "transition duration-100 ease-in data-[leave]:data-[closed]:opacity-0"
                                                            )}
                                                        >
                                                            {filterIdEstadoDestinoCobertura.map((estadoDestinoCobertura) => (
                                                                <ComboboxOption
                                                                    key={estadoDestinoCobertura.idEstado}
                                                                    value={estadoDestinoCobertura}
                                                                    className="group flex cursor-pointer gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 data-[focus]:bg-gray-50 data-[focus]:text-primary"
                                                                >
                                                                    <b>
                                                                        {estadoDestinoCobertura.claveEstado}
                                                                    </b>
                                                                    <span>
                                                                        {estadoDestinoCobertura.nomEstado}
                                                                    </span>
                                                                </ComboboxOption>
                                                            ))}
                                                        </ComboboxOptions>
                                                    </Combobox>
                                                    <span className="text-red-500">{errorMessages.idEstadoDestinoCoberturaSegErr}</span>
                                                </div>

                                                <div className="md:col-span-6 col-span-12 pt-3">
                                                    <label htmlFor="" className="mb-2 block capitalize text-black">
                                                        <span className="text-red-500">*</span>
                                                        {' '} Población, municipio o delegación:
                                                    </label>

                                                    <TextInput
                                                        name="municipioDestinoCoberturaSeg"
                                                        className="form-control"
                                                        type="text"
                                                        onChange={(e) => setMunicipioDestinoCoberturaSeg(e.target.value.toUpperCase())}
                                                        value={municipioDestinoCoberturaSeg}
                                                        maxLength={200}
                                                    />
                                                    <span className="text-red-500">{errorMessages.idMunicipioDestinoCoberturaSegErr}</span>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    </div>

                                    <div className="md:col-span-4 col-span-12">
                                        <Card className="w-full overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                                            <CardHeader className="flex w-full flex-row items-center justify-between border-b border-gray-100 bg-gray-50/70 px-5 py-4">
                                                <div>
                                                    <CardTitle>
                                                        <div className="flex items-center space-x-2">
                                                            <Checkbox
                                                                id="isRedondoSeg"
                                                                onChange={(e: any) => handleRedondo(e.target.checked)}
                                                                checked={isRedondoSeg}
                                                            />
                                                            <label htmlFor="isRedondoSeg" className="text-ld">
                                                                Viaje redondo
                                                            </label>
                                                        </div>
                                                    </CardTitle>
                                                </div>
                                            </CardHeader>
                                            <CardContent>
                                                <div className="md:col-span-12 col-span-12">

                                                    <label htmlFor="" className="mb-2 block capitalize text-black">
                                                        <span className="text-red-500">*</span>
                                                        {' '} Pais:
                                                    </label>
                                                    <Combobox
                                                        value={paisRedondoSeg}
                                                        onChange={(value) => selectIdPaisRedondo(value)}
                                                        onClose={() => setQueryIdPaisRedondo("")}
                                                        disabled={!isRedondoSeg}
                                                    >
                                                        <div className="relative">
                                                            <ComboboxInput
                                                                className={clsx(
                                                                    "w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm text-gray-900",
                                                                    "focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                                                                )}
                                                                id="idPaisDestinoRedondoSeg"
                                                                displayValue={(paisRedondo: any) => paisRedondo?.nomPais}
                                                                onChange={(event) => setQueryIdPaisRedondo(event.target.value)}
                                                            />
                                                            <ComboboxButton className="group absolute z-50 inset-y-0 right-0 px-2.5">
                                                                <Icon icon="solar:alt-arrow-down-outline" height={20} />
                                                            </ComboboxButton>
                                                        </div>

                                                        <ComboboxOptions
                                                            anchor="bottom"
                                                            transition
                                                            className={clsx(
                                                                "absolute z-50 mt-1 max-h-60 w-[var(--input-width)] overflow-auto rounded-lg bg-white py-1 shadow-lg ring-1 ring-gray-200 focus:outline-none",
                                                                "transition duration-100 ease-in data-[leave]:data-[closed]:opacity-0"
                                                            )}
                                                        >
                                                            {filterIdPaisRedondo.map((paisRedondo) => (
                                                                <ComboboxOption
                                                                    key={paisRedondo.idPais}
                                                                    value={paisRedondo}
                                                                    className="group flex cursor-pointer gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 data-[focus]:bg-gray-50 data-[focus]:text-primary"
                                                                >
                                                                    <b>
                                                                        {paisRedondo.clavePais}
                                                                    </b>
                                                                    <span>
                                                                        {paisRedondo.nomPais}
                                                                    </span>
                                                                </ComboboxOption>
                                                            ))}
                                                        </ComboboxOptions>
                                                    </Combobox>
                                                    <span className="text-red-500">{errorMessages.idPaisDestinoRedondoSegErr}</span>

                                                </div>

                                                <div className="md:col-span-12 col-span-12 pt-3">

                                                    <label htmlFor="" className="mb-2 block capitalize text-black">
                                                        <span className="text-red-500">*</span>
                                                        {' '} Estado:
                                                    </label>
                                                    <Combobox
                                                        value={estadoRedondoSeg}
                                                        onChange={(value) => selectIdEstadoRedondo(value)}
                                                        onClose={() => setQueryIdEstadoRedondo("")}
                                                        disabled={!isRedondoSeg}
                                                    >
                                                        <div className="relative">
                                                            <ComboboxInput
                                                                className={clsx(
                                                                    "w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm text-gray-900",
                                                                    "focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                                                                )}
                                                                id="idEstadoDestinoRedondoSeg"
                                                                displayValue={(estadoRedondo: any) => estadoRedondo?.nomEstado}
                                                                onChange={(event) => setQueryIdEstadoRedondo(event.target.value)}
                                                            />
                                                            <ComboboxButton className="group absolute z-50 inset-y-0 right-0 px-2.5">
                                                                <Icon icon="solar:alt-arrow-down-outline" height={20} />
                                                            </ComboboxButton>
                                                        </div>

                                                        <ComboboxOptions
                                                            anchor="bottom"
                                                            transition
                                                            className={clsx(
                                                                "absolute z-50 mt-1 max-h-60 w-[var(--input-width)] overflow-auto rounded-lg bg-white py-1 shadow-lg ring-1 ring-gray-200 focus:outline-none",
                                                                "transition duration-100 ease-in data-[leave]:data-[closed]:opacity-0"
                                                            )}
                                                        >
                                                            {filterIdEstadoRedondo.map((estadoRedondo: any) => (
                                                                <ComboboxOption
                                                                    key={estadoRedondo.idEstado}
                                                                    value={estadoRedondo}
                                                                    className="group flex cursor-pointer gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 data-[focus]:bg-gray-50 data-[focus]:text-primary"
                                                                >
                                                                    <b>
                                                                        {estadoRedondo.claveEstado}
                                                                    </b>
                                                                    <span>
                                                                        {estadoRedondo.nomEstado}
                                                                    </span>
                                                                </ComboboxOption>
                                                            ))}
                                                        </ComboboxOptions>
                                                    </Combobox>
                                                    <span className="text-red-500">{errorMessages.idEstadoDestinoRedondoSegErr}</span>

                                                </div>

                                                <div className="md:col-span-12 col-span-12 pt-3">

                                                    <label htmlFor="" className="mb-2 block capitalize text-black">
                                                        <span className="text-red-500">*</span>
                                                        {' '} Población, municipio o delegación:
                                                    </label>

                                                    <TextInput
                                                        name="municipioDestinoRedondoSeg"
                                                        className="form-control"
                                                        type="text"
                                                        onChange={(e) => setMunicipioDestinoRedondoSeg(e.target.value.toUpperCase())}
                                                        value={municipioDestinoRedondoSeg}
                                                        maxLength={200}
                                                        disabled={!isRedondoSeg}
                                                    />
                                                    <span className="text-red-500">{errorMessages.municipioDestinoRedondoSegErr}</span>

                                                </div>
                                            </CardContent>
                                        </Card>
                                    </div>
                                </div>
                        </div>

                        <div className="w-full overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                            <div className="flex items-center gap-3 border-b border-gray-200 bg-gray-50 px-6 py-4">
                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                                    <Icon
                                        icon="solar:route-outline"
                                        className="text-primary"
                                        width={24}
                                    />
                                </div>

                                <div>
                                    <h5 className="text-lg font-semibold text-gray-800">
                                        Ruta de viaje
                                    </h5>
                                    <p className="text-sm text-gray-500">
                                        Repartos o escalas durante el trayecto
                                    </p>
                                </div>
                            </div>

                            <div className="p-6">
                                <div className="md:col-span-12 col-span-12">
                                    <label htmlFor="" className="mb-2 block capitalize text-black">
                                        Ruta de viaje (en caso de realizar repartos/escalas):
                                    </label>
                                    <TextInput
                                        value={rutaViajeSeg}
                                        onChange={(e) => {
                                            setRutaViajeSeg(e.target.value);
                                        }}
                                        onBlur={() => {

                                            if (!rutaViajeSeg.trim()) {

                                                const rutaMinima = construirDescripcionRuta();

                                                setRutaViajeSeg(rutaMinima);
                                                setUltimaDescripcionGenerada(rutaMinima);
                                            }
                                        }}
                                        name="rutaViajeSeg"
                                        className="form-control"
                                        type="text"
                                        maxLength={500}
                                    />
                                    <span className="text-red-500">{errorMessages.rutaViajeSegErr}</span>
                                </div>
                            </div>
                        </div>

                        <div className="w-full overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                            <div className="flex items-center gap-3 border-b border-gray-200 bg-gray-50 px-6 py-4">
                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                                    <Icon
                                        icon="solar:notes-outline"
                                        className="text-primary"
                                        width={24}
                                    />
                                </div>

                                <div>
                                    <h5 className="text-lg font-semibold text-gray-800">
                                        Observaciones
                                    </h5>
                                    <p className="text-sm text-gray-500">
                                        Información adicional relacionada con la solicitud
                                    </p>
                                </div>
                            </div>

                            <div className="grid grid-cols-12 gap-5 p-6">
                                <div className="md:col-span-12 col-span-12">
                                    <label htmlFor="" className="mb-2 block capitalize text-black">
                                        Observaciones:
                                    </label>
                                    <Textarea
                                        placeholder="Observaciones del seguro"
                                        className="resize-none w-full h-[150px]"
                                        onChange={(e) => setObservacionSeg(e.target.value.toUpperCase())}
                                        value={observacionSeg}
                                        maxLength={500}
                                    />
                                </div>
                            </div>
                            
                        </div>

                        <div className="w-full overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                            <div className="flex items-center gap-3 border-b border-gray-200 bg-gray-50 px-6 py-4">
                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                                    <Icon
                                        icon="solar:bill-list-outline"
                                        className="text-primary"
                                        width={24}
                                    />
                                </div>

                                <div>
                                    <h5 className="text-lg font-semibold text-gray-800">
                                        Datos para facturación
                                    </h5>
                                    <p className="text-sm text-gray-500">
                                        Cliente y domicilio de facturación
                                    </p>
                                </div>
                            </div>

                            <div className="grid grid-cols-12 gap-5 p-6">
                                <div className="md:col-span-6 col-span-12">
                                    <div className="flex items-end gap-3">
                                        <div className="flex-1">
                                            <label htmlFor="" className="mb-2 block capitalize text-black">
                                                <span className="text-red-500">*</span>
                                                {' '} Facturar a:
                                            </label>
                                            <Select
                                                id="idClienteSeg"
                                                className="select-md"
                                                name="idClienteSeg"
                                                onChange={(e) => handleCliente(Number(e.target.value))}
                                                value={idClienteSeg}
                                            >
                                                <option value="-1">-Selecciona un cliente-</option>
                                                {clientes.map((item) => [
                                                    <option key={item.idCliente} value={item.idCliente}>{item.nomCliente}</option>
                                                ])}
                                            </Select>
                                            
                                        </div>

                                        <button
                                            type="button"
                                            title="Agregar cliente base"
                                            className="mb-1 flex h-10 w-10 items-center justify-center rounded-lg border border-gray-200 bg-gray-50 text-gray-500 transition hover:border-primary hover:bg-primary/10 hover:text-primary"
                                            onClick={openAddModalClientes}
                                        >
                                            <Icon
                                                icon="ic:baseline-add-circle"
                                                width={24}
                                            />
                                        </button>

                                    </div>
                                    <span className="text-red-500">{errorMessages.idClienteSegErr}</span>
                                </div>

                                <div className="md:col-span-6 col-span-12">
                                    <div className="flex items-end gap-3">
                                        <div className="flex-1">
                                            <label htmlFor="" className="mb-2 block capitalize text-black">
                                                <span className="text-red-500">*</span>
                                                {' '} Dirección de facturación:
                                            </label>
                                            <Select
                                                id="idDomicilioClienteSeg"
                                                className="select-md"
                                                name="idDomicilioClienteSeg"
                                                onChange={(e) => setIdDomicilioClienteSeg(Number(e.target.value))}
                                                value={idDomicilioClienteSeg}
                                            >
                                                <option value="-1">-Selecciona un domicilio-</option>
                                                {domiciliosClientes.map((item) => [
                                                    <option key={item.idDomicilioCliente} value={item.idDomicilioCliente}>
                                                        {item.calleDC}{','}{item.coloniaDC}{','}{item.numExteriorDC}{','}{item.municipioDC}{','}{item.nomEstado}
                                                    </option>
                                                ])}
                                            </Select>
                                        </div>

                                        <button
                                            type="button"
                                            title="Agregar cliente base"
                                            className="mb-1 flex h-10 w-10 items-center justify-center rounded-lg border border-gray-200 bg-gray-50 text-gray-500 transition hover:border-primary hover:bg-primary/10 hover:text-primary"
                                            onClick={openAddModalDomiciliosClientes}
                                        >
                                            <Icon
                                                icon="ic:baseline-add-circle"
                                                width={24}
                                            />
                                        </button>

                                    </div>
                                    <span className="text-red-500">{errorMessages.idDomicilioClienteSegErr}</span>
                                </div>

                            </div>
                        </div>
                    </div>

                    {/* =========================================================
                        NOTA Y FOOTER
                    ========================================================= */}
                    <ModalFooterActions
                        onClose={onClose}
                        isEdit={!!seguroConToEdit}
                    />
                </form>
            </div>

            {/* MODAL PARA AGREGAR  CLIENTE BASE */}
            <Modal show={isModalOpenClientesBase} size="4xl" onClose={closeModalClientesBase} >
                <ModalHeader
                    icon="solar:buildings-2-outline"
                    title={'Agregar un cliente base'}
                    description="Administra la información de los clientes base."
                />
                <Modal.Body>
                    <FormClienteBase onClose={closeModalClientesBase} />
                </Modal.Body>
            </Modal>

            {/* MODAL PARA AGREGAR BENEFICIARIO */}
            <Modal show={isModalOpenBeneficiarios} size="4xl" onClose={closeModalBeneficiarios} >
                <ModalHeader
                    icon="solar:buildings-2-outline"
                    title={'Agregar un beneficiario '}
                    description="Administra la información de los beneficiarios."
                />
                <Modal.Body>
                    <FormBeneficiario onClose={closeModalBeneficiarios} />
                </Modal.Body>
            </Modal>

            {/* MODAL PARA AGREGAR CLIENTE */}
            <Modal show={isModalOpenClientes} size="4xl" onClose={closeModalClientes} >
                <ModalHeader
                    icon="solar:buildings-2-outline"
                    title={'Agregar un cliente '}
                    description="Administra la información de los clientes."
                />
                <Modal.Body>
                    <FormCliente onClose={closeModalClientes} />
                </Modal.Body>
            </Modal>

            {/* MODAL PARA AGREGAR DOMICILIO CLINETE */}
            <Modal show={isModalOpenDomiciliosClientes} size="4xl" onClose={closeModalDomiciliosClientes} >
                <ModalHeader
                    icon="solar:users-group-rounded-outline"
                    title={'Agregar un domicilio '}
                    description="Administra la información de los domicilios del cliente."
                />
                <Modal.Body>
                    <FormDomicilioCliente idClienteDCSeguro={idClienteSeg} onClose={closeModalDomiciliosClientes} />
                </Modal.Body>
            </Modal>

            {/* ALERTAS DE ACCION */}
            <GlobalAlert />

            {/* MODAL LOADING */}
            <LoadingModal loading={loading} />

        </>
    );
};
export default FormSeguroSafeCon;