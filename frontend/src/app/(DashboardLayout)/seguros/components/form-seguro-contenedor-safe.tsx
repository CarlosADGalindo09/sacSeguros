"use client";
import React, { useEffect, useMemo, useState } from "react";
import {
  Modal,
  Button,
  TextInput,
  Label,
  Select,
  Radio,
  Datepicker,
  Tabs,
  Textarea,
  Alert,
  Checkbox,
} from "flowbite-react";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/app/components/shadcn-ui/Default-Ui/card";
import {
  Combobox,
  ComboboxButton,
  ComboboxInput,
  ComboboxOption,
  ComboboxOptions,
  RadioGroup
} from "@headlessui/react";
import { useSeguroStore } from "../context"; 
import { tipoDataSeguro } from "../type/type-seguro";
import { HiInformationCircle } from "react-icons/hi";
import { Icon } from "@iconify/react/dist/iconify.js";
import FormBeneficiarios from "./extras/form-beneficiario-extra";
import FormClientes from "./extras/form-clientes-extra";
import FormDomiciliosClientes from "./extras/form-domicilios-clientes-extra";
import FormClientesBase from "./extras/form-cliente-base-extra";
import { useSessionStore } from "@/app/auth/context";
import clsx from "clsx";
import { formatearComoPesos, formatToDateMysql, formatToTime } from "@/app/api/globalFetcher";
import { tipoDataEstado } from "../../types/estado/type-estado";
import { tipoDataClienteBase } from "../../catalogos/cliente-base/type/type-cliente-base";
import { tipoDataPuerto } from "../../types/puertos/type-puertos";
import { tipoDataBuque } from "../../types/buques/type-buques";
import { tipoDataPais } from "../../types/pais/type-pais";
import { tipoDataContenedor } from "../../configuracion/contenedores/type/type-contenedor";
import { tipoDataCantidadContenedor } from "../../types/cantidad-contenedor/type-cantidad-contenedor";
import { tipoDataBeneficiario } from "../../catalogos/beneficiarios/type/type-beneficiario";

interface SeguroConSafeFormProp{
    seguroConToEdit?:Omit<tipoDataSeguro,'acciones'> | null;
    onClose:()=>void;
    idTipoSolicitud?:number | null;
}

interface ErrorMessage {
    idClienteBaseSegErr: string;
    idBeneficiarioSegErr: string;
    nomBeneficiarioDosSegErr: string;
    idMonedaSegErr: string;
    numGuiaSegErr: string;
    numContenedorUnoSegErr: string;
    idTipoContenedorUnoSegErr: string;
    calcularContenedorUnoSegErr: string;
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
    idCiudadDestinoRedondoSegErr: string;
    preguntaContenedorUnoErr: string;
    idCargaViajaSegErr: string;
    preguntaGuiaErr: string;
}

const errorMessage: ErrorMessage = {
    idClienteBaseSegErr:"",
    idBeneficiarioSegErr: "",
    nomBeneficiarioDosSegErr: "",
    idMonedaSegErr: "",
    numGuiaSegErr: "",
    numContenedorUnoSegErr: "",
    idTipoContenedorUnoSegErr: "",
    calcularContenedorUnoSegErr: "",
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
    idCiudadDestinoRedondoSegErr: "",
    preguntaContenedorUnoErr: "",
    idCargaViajaSegErr: "",
    preguntaGuiaErr: ""
};

const sinPais:tipoDataPais[] = [{
    idPais:-1,
    clavePais:'SP',
    nomPais:'No hay datos'
}];

const sinEstado:tipoDataEstado[] = [{
    idEstado:-1,
    idPaisE:-1,
    claveEstado:'SE',
    nomEstado:'No hay datos'
}];

const sinBuque:tipoDataBuque[] = [{
    idBuque:-1,
    nomBuque:'No hay datos'
}];

const sinPuerto:tipoDataPuerto[] = [{
    idPuertoAeropuerto:-1,
    nomPuertoAeropuerto:'No hay datos'
}];

const FormSeguroSafeCon:React.FC<SeguroConSafeFormProp> = ({onClose,seguroConToEdit,idTipoSolicitud}) => {
    const {addSeguroContenedorSafeLink,updateSeguro,clientesBase,getClientesBase,beneficiarios,getBeneficiarios,getBeneficiariosClienteBase,clientes,getClientes,getClientesClienteBase,domiciliosClientes,getDomiciliosClientes,getPaises,paises,getEstados,estadosOrigen,estadosDestino,estadosRedondo,contenedoresSafe,getContenedores,carreteras,getCarreteras,monedas,getMonedas,cantidadContenedor,getCantidadContenedorSafeLink,alert,clearAlert,verifyNumContenedor,tokenSafeLink,loading,seguros,verifyGuiaExiste,getUbicacionesBienes,ubicacionesBienes,getBuques,buques,getPuertos,puertos,transportes,getTransportes,mensajeClienteBloqueado}=useSeguroStore();

    const [idClienteBaseSeg,setIdClienteBaseSeg]=useState(seguroConToEdit?.idClienteBaseSeg || null);
    const [clienteBaseSeg,setClienteBaseSeg]=useState<tipoDataClienteBase | null>(null);
    const [idBeneficiarioSeg,setIdBeneficiarioSeg]=useState(seguroConToEdit?.idBeneficiarioSeg || null);
    const [beneficiarioSeg,setBeneficiarioSeg]=useState<tipoDataBeneficiario | null>(null);
    const [idBeneficiarioSafeLink,setIdBeneficiarioSafeLink]=useState<number | undefined>(-1);
    const [nomBeneficiarioDosSeg,setNomBeneficiarioDosSeg]=useState(seguroConToEdit?.nomBeneficiarioDosSeg || '');
    const [fechaLlegadaSeg,setFechaLlegadaSeg]=useState(formatToDateMysql(seguroConToEdit?.fechaLlegadaSeg) || '');  
    const [fechaCoberturaSeg,setFechaCoberturaSeg]=useState(formatToDateMysql(seguroConToEdit?.fechaCoberturaSeg) || '');
    const [horaCoberturaSeg,setHoraCoberturaSeg]=useState(seguroConToEdit?.horaCoberturaSeg || '');
    const [idCarreteraSeg,setIdCarreteraSeg]=useState(seguroConToEdit?.idCarreteraSeg || -1);
    const [idEstadoOrigenCoberturaSeg,setIdEstadoOrigenCoberturaSeg]=useState(seguroConToEdit?.idEstadoOrigenCoberturaSeg || null);
    const [estadoOrigenCoberturaSeg,setEstadoOrigenCoberturaSeg]=useState<tipoDataEstado | null>(null);
    const [idEstadoDestinoCoberturaSeg,setIdEstadoDestinoCoberturaSeg]=useState(seguroConToEdit?.idEstadoDestinoCoberturaSeg || null);
    const [estadoDestinoCoberturaSeg,setEstadoDestinoCoberturaSeg]=useState<tipoDataEstado | null>(null);
    const [municipioOrigenCoberturaSeg,setMunicipioOrigenCoberturaSeg]=useState(seguroConToEdit?.municipioOrigenCoberturaSeg || '');  
    const [municipioDestinoCoberturaSeg,setMunicipioDestinoCoberturaSeg]=useState(seguroConToEdit?.municipioDestinoCoberturaSeg || '');  
    const [idClienteSeg,setIdClienteSeg]=useState(seguroConToEdit?.idClienteSeg || -1);  
    const [idDomicilioClienteSeg,setIdDomicilioClienteSeg]=useState(seguroConToEdit?.idDomicilioClienteSeg || -1);  
    const [observacionSeg,setObservacionSeg]=useState(seguroConToEdit?.observacionSeg || '');  
    const [idPaisOrigenCoberturaSeg,setIdPaisOrigenCoberturaSeg]=useState(seguroConToEdit?.idPaisOrigenCoberturaSeg || null); 
    const [paisOrigenCoberturaSeg,setPaisOrigenCoberturaSeg]=useState<tipoDataPais | null>(null);
    const [idPaisDestinoCoberturaSeg,setIdPaisDestinoCoberturaSeg]=useState(seguroConToEdit?.idPaisDestinoCoberturaSeg || null);
    const [paisDestinoCoberturaSeg,setPaisDestinoCoberturaSeg]=useState<tipoDataPais | null>(null);
    const [idPaisDestinoRedondoSeg,setIdPaisDestinoRedondoSeg]=useState(seguroConToEdit?.idPaisDestinoRedondoSeg || null); 
    const [paisRedondoSeg,setPaisRedondoSeg]=useState<tipoDataPais | null>(null);
    const [idEstadoDestinoRedondoSeg,setIdEstadoDestinoRedondoSeg]=useState(seguroConToEdit?.idEstadoDestinoRedondoSeg || null); 
    const [estadoRedondoSeg,setEstadoRedondoSeg]=useState<tipoDataEstado | null>(null);
    const [ciudadDestinoRedondoSeg,setCiudadDestinoRedondoSeg]=useState(seguroConToEdit?.ciudadDestinoRedondoSeg || '');  
    const [idTransporteSeg,setIdTransporteSeg]=useState(seguroConToEdit?.idTransporteSeg || -1);
    const [idBuqueSeg,setIdBuqueSeg]=useState(seguroConToEdit?.idBuqueSeg || null);
    const [buqueSeg,setBuqueSeg]=useState<tipoDataBuque | null>(null);
    const [numViajeBuqueSeg,setNumViajeBuqueSeg]=useState(seguroConToEdit?.numViajeBuqueSeg || '');
    const [idUbicacionBienesSeg,setIdUbicacionBienesSeg]=useState(seguroConToEdit?.idUbicacionBienesSeg || -1);  
    const [idPuertoCargaSeg,setIdPuertoCargaSeg]=useState(seguroConToEdit?.idPuertoCargaSeg || null);  
    const [puertoCargaSeg,setPuertoCargaSeg]=useState<tipoDataPuerto | null>(null);
    const [idPuertoDescargaSeg,setIdPuertoDescargaSeg]=useState(seguroConToEdit?.idPuertoDescargaSeg || null);    
    const [puertoDescargaSeg,setPuertoDescargaSeg]=useState<tipoDataPuerto | null>(null);
    const [redondoSeg,setRedondoSeg]=useState(seguroConToEdit?.redondoSeg || 1);
    const [redondoVar,setRedondoVar]=useState(
        seguroConToEdit?.redondoSeg 
        ? seguroConToEdit?.redondoSeg==1
            ? true
            : false
        : true
        || true
    );

    //VARIABLES DE EDITAR
    const [numGuiaSeg,setNumGuiaSeg]=useState(seguroConToEdit?.numGuiaSeg);
    const [isVisiblePreguntaGuia, setIsVisiblePreguntaGuia] = useState(false);
    const [preguntaGuia, setPreguntaGuia] = useState(false);
    const [numContenedorUnoSeg,setNumContenedorUnoSeg]=useState(seguroConToEdit?.numContenedorUnoSeg);
    const [isVisiblePreguntaContenedorUno, setIsVisiblePreguntaContenedorUno] = useState(false);
    const [preguntaContenedorUno, setPreguntaContenedorUno] = useState(false);
    const [idMonedaSeg,setIdMonedaSeg]=useState(2); 
    const [idCargaViajaSeg,setIdCargaViajaSeg]=useState(Number(seguroConToEdit?.idCargaViajaSeg));  
    const [idTipoContenedorUnoSeg,setIdTipoContenedorUnoSeg]=useState(seguroConToEdit?.idTipoContenedorUnoSeg);
    const [idCantidadContenedorUnoSeg,setIdCantidadContenedorUnoSeg]=useState(seguroConToEdit?.idCantidadContenedorUnoSeg || -1);
    const [calcularContenedorUnoSeg,setCalcularContenedorUnoSeg]=useState(seguroConToEdit?.calcularContenedorUnoSeg);
    const [tiposContenedorUno, setTiposContenedorUno] = useState<tipoDataContenedor[] | null>(null);
    const [sumasAseguradasContenedorUno, setSumasAseguradasContenedorUno] = useState<tipoDataCantidadContenedor[] | null>(null);

    //ABRIR VENTANAS MODALES DE CAPTURA
    const [isModalOpenClientesBase,setIsModalOpenClientesBase]=useState(false);   
    const [isModalOpenBeneficiarios,setIsModalOpenBeneficiarios]=useState(false);
    const [isModalOpenClientes,setIsModalOpenClientes]=useState(false);
    const [isModalOpenDomiciliosClientes,setIsModalOpenDomiciliosClientes]=useState(false);

    //BUSQUEDA PARA LOS COMBOBOX
    const [queryIdClienteBase, setQueryIdClienteBase] = useState<string>("");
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
    const idTipoSolicitudSeg=Number(seguroConToEdit?.idTipoSolicitudSeg || idTipoSolicitud);
    const idEstatusSeg=seguroConToEdit?.idEstatusSeg || 0
    const idSeguroSafeLinkSeg=seguroConToEdit?.idSeguroSafeLinkSeg || 0

    //VARIABLE PARA SABER CUANTOS CONTENEDORES SE AGREGARAN
    const [inputsNumContenedor, setInputsNumContenedor] = useState([{ id: 1, numContenedorUnoSeg: '', numGuiaSeg: '',isVisiblePreguntaGuia:false,preguntaGuia:false,idMonedaSeg:-1,idContenedorForma:-1,isVisiblePreguntaContenedor:false,preguntaContenedor:false, idTipoContenedorUnoSeg: -1, idCantidadContenedorUnoSeg:-1,calcularContenedorUnoSeg: 0, arraySumas:[{}], arrayTamano:contenedoresSafe,isVisibleSuma:false}]);
    const [nextId, setNextId] = useState(2);

    //ESTADO DE ERRORES
    const [errorMessages, setErrorMessages] = useState(errorMessage);

    //DATOS EXTRA
    const {user}=useSessionStore();
    const userNew=JSON.parse(user);
    const today = new Date().toLocaleDateString('en-CA');

    //AQUI INICIA FUNCIONES PARA AGREGAR
    /* CERRAMOS LA VENTANA MODAL DE UPDATE */
    const varifyGuiaExiste = (guia:string,id:number) => {
        const seguroGuia:any=seguros.find((seguro)=>(seguro.numGuiaSeg===guia));
        if(seguroGuia){
            verifyGuiaExiste(seguroGuia.fechaAltaSeg)
            setInputsNumContenedor(prev =>
                prev.map(item =>
                    item.id === id
                    ? {
                        ...item,
                        ['isVisiblePreguntaGuia']: true,
                        }
                    : item
                )
            );
        }else{
            setInputsNumContenedor(prev =>
                prev.map(item =>
                    item.id === id
                    ? {
                        ...item,
                        ['isVisiblePreguntaGuia']: false,
                        }
                    : item
                )
            );
        }
    };

    // Función para duplicar el último input
    const duplicarInput = () => {
        const ultimoInput = inputsNumContenedor[inputsNumContenedor.length - 1];
        setInputsNumContenedor([...inputsNumContenedor, { id: nextId, numContenedorUnoSeg: '',numGuiaSeg:'',isVisiblePreguntaGuia:false,preguntaGuia:false,idMonedaSeg:-1,idContenedorForma:-1,isVisiblePreguntaContenedor:false,preguntaContenedor:false,idTipoContenedorUnoSeg:-1, idCantidadContenedorUnoSeg:-1, calcularContenedorUnoSeg:-1,arraySumas:[{}], arrayTamano:ultimoInput.arrayTamano,isVisibleSuma:false}]);
        setNextId(nextId + 1);
    };

    const handleChangeForm = (id: number,e:any) => {
        
        const { name, value } = e.target;

        setInputsNumContenedor(prev =>
            prev.map(item => {

                if (item.id !== id) return item;

                const updatedItem: any = {
                    ...item,
                    [name]: value.toUpperCase(),
                };

                if (name === 'idCantidadContenedorUnoSeg'){
                    const cantidadContenedorFound = cantidadContenedor.find(
                            cont =>
                                cont.idCantidadContenedor == value
                        );

                    updatedItem.calcularContenedorUnoSeg=Number(cantidadContenedorFound?.sumaAseguradaCC)
                }

                if (name === 'idTipoContenedorUnoSeg') {

                    const contenedorFound: any = contenedoresSafe.find(
                        contenedor => contenedor.idContenedor === Number(value)
                    );

                    if (contenedorFound) {

                        //MAPEO DE DATOS
                        const tipoContenedorMap: Record<number, number> = {
                            1: 1,
                            2: 4,
                            3: 5,
                        };

                        const tipoContenedorVar =
                            tipoContenedorMap[contenedorFound.idTipoContenedorC];

                        updatedItem.arraySumas = cantidadContenedor.filter(
                            cont =>
                                cont.idTipoContenedorCC ==
                                tipoContenedorVar && cont.idMonedaCC == updatedItem.idMonedaSeg
                        );

                        updatedItem.isVisibleSuma =
                            true;

                    }
                }
                return updatedItem;
            })
        );

    };

    //SOLO PARA SAFELINK ELIGE EL TIPO DE CONTENEDOR PARA VER LOS TAMAÑOS
    const handleTipoContenedor = (id:number,e:any) => {

        const { name, value } = e.target;

        const arrays = contenedoresSafe.filter(
        item => item.idTipoContenedorC == value
        );

        setInputsNumContenedor(prev =>
        prev.map(item =>
            item.id === id
            ? {
                ...item,
                [name]: value,
                arrayTamano: arrays,
                }
            : item
        )
        );

    };

    //SOLO PARA SAFELINK ELIGE EL TIPO DE CONTENEDOR PARA VER LOS TAMAÑOS
    const handlePreguntas = (id:number,e:any) => {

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

    //VERIFICA EL ARRAY DE NUM DE CONTENEDORES AL DAR GUARDAR
    const verifyNumContenedorArray = (inputsNumContenedor:any) => {

        for (const input of inputsNumContenedor) {
            const validateNumContenedor=validarNumeroContenedor(input.numContenedorUnoSeg);

            if (validateNumContenedor==false){
                document.getElementById(`spamNumContenedor-${input.id}`)?.classList.remove('hidden');
                return true
            }else{
                document.getElementById(`spamNumContenedor-${input.id}`)?.classList.add('hidden');
            }
        }

        return false;
    };

    //VERIFICA EL ARRAY DE NUM DE GUIA AL DAR GUARDAR
    const verifyNumGuiaArray = (inputsNumGuia:any) => {

        for (const input of inputsNumGuia) {

            if (!input.numGuiaSeg){
                document.getElementById(`spamNumGuia-${input.id}`)?.classList.remove('hidden');
                return true
            }else{
                document.getElementById(`spamNumGuia-${input.id}`)?.classList.add('hidden');
            }
        }

        return false;
    };
     //VERIFICA EL ARRAY DE LA PREGUTNA CONTENEDOR
    const verifyPreguntaGuiaArray = (inputsPreguntaGuia:any) => {

        for (const input of inputsPreguntaGuia) {

            if (!input.preguntaGuia && input.isVisiblePreguntaGuia){
                document.getElementById(`spamPreguntaGuia-${input.id}`)?.classList.remove('hidden');
                return true
            }else{
                document.getElementById(`spamPreguntaGuia-${input.id}`)?.classList.add('hidden');
            }
        }

        return false;
    };

    //VERIFICA EL ARRAY DE NUM DE CONTENEDORES AL DAR GUARDAR
    const verifyIdTipoContenedorUnoSegArray = (inputsIdTipoContenedorUnoSeg:any) => {

        for (const input of inputsIdTipoContenedorUnoSeg) {

            if (!input.idTipoContenedorUnoSeg || input.idTipoContenedorUnoSeg==-1 || input.idTipoContenedorUnoSeg==0){
                document.getElementById(`spamIdTipoContenedorUnoSeg-${input.id}`)?.classList.remove('hidden');
                return true
            }else{
                document.getElementById(`spamIdTipoContenedorUnoSeg-${input.id}`)?.classList.add('hidden');
            }
        }

        return false;
    };

    //VERIFICA EL ARRAY DE SUMA ASEGURADA
    const verifySumaAsegurada = (inputsIdTipoContenedorUnoSeg:any) => {

        for (const input of inputsIdTipoContenedorUnoSeg) {

            if (!input.calcularContenedorUnoSeg){
                document.getElementById(`spamSumaAsegurada-${input.id}`)?.classList.remove('hidden');
                return true
            }else{
                document.getElementById(`spamSumaAsegurada-${input.id}`)?.classList.add('hidden');
            }
        }

        return false;
    };

    //VERIFICA EL ARRAY DE LA PREGUTNA CONTENEDOR
    const verifyPreguntaContenedorArray = (inputsPreguntaContenedor:any) => {

        for (const input of inputsPreguntaContenedor) {

            if (!input.preguntaContenedor && input.isVisiblePreguntaContenedor){
                document.getElementById(`spamPreguntaContenedor-${input.id}`)?.classList.remove('hidden');
                return true
            }else{
                document.getElementById(`spamPreguntaContenedor-${input.id}`)?.classList.add('hidden');
            }
        }

        return false;
    };

    // Opcional: eliminar un input (excepto el primero)
    const eliminarInput = (id: number) => {
        if (inputsNumContenedor.length === 1) return; // siempre dejar al menos uno
        setInputsNumContenedor(inputsNumContenedor.filter(item => item.id !== id));
    };

    const filterIdBeneficiario = useMemo(() => {
        if (!queryIdBeneficiario) return beneficiarios.slice(0, 10);
        return beneficiarios.filter(p =>
            p.nomBeneficiario?.toUpperCase().includes(queryIdBeneficiario.toUpperCase())
        );
    }, [queryIdBeneficiario, beneficiarios]);

    const selectIdBeneficiario = (valor:any) => {
        
        if(valor){
            setBeneficiarioSeg(valor);
            setIdBeneficiarioSeg(valor.idBeneficiario);

            const beneficiarioFound = beneficiarios.find((beneficiario)=>(beneficiario.idBeneficiario===valor.idBeneficiario));

            setIdBeneficiarioSafeLink(beneficiarioFound?.idBeneficiarioSafeLink);

            setIdClienteBaseSeg(Number(beneficiarioFound?.idClienteBaseB));
            getClientesClienteBase(Number(beneficiarioFound?.idClienteBaseB));
        }
    }; 
    
    //VERIFICA POR INPUT INDIVIDUAL AL SALIR DEL MISMO EN AGREGAR
    const verifyNumContenedorIndividual = async (id:number,numContenedor:string) => {
        const validateNumContenedor=validarNumeroContenedor(numContenedor);

        if (validateNumContenedor==false){
            document.getElementById(`spamNumContenedor-${id}`)?.classList.remove('hidden');
        }else{
            document.getElementById(`spamNumContenedor-${id}`)?.classList.add('hidden');

            const existeNumContenedor:tipoDataSeguro | null=seguros.find((seguro)=>(seguro.numContenedorUnoSeg===numContenedor || seguro.numContenedorDosSeg===numContenedor)) || null;

            if(existeNumContenedor!=null){

                setInputsNumContenedor(prev =>
                    prev.map(item =>
                        item.id === id
                        ? {
                            ...item,
                            ['isVisiblePreguntaContenedor']: true,
                            }
                        : item
                    )
                );
                
                verifyNumContenedor(String(existeNumContenedor?.fechaAltaSeg));
            }else{
                setInputsNumContenedor(prev =>
                    prev.map(item =>
                        item.id === id
                        ? {
                            ...item,
                            ['isVisiblePreguntaContenedor']: false,
                            ['preguntaContenedor']: false,
                            }
                        : item
                    )
                );
            }
        }
    };

    //AQUI TERMINA FUNCIONES DE AGREGAR



    //AQUI INICIA FUNCIONES PARA AMBOS
    const verificarTiempoTranscurrido = (horaSelect:any) => {
        const horaActual = new Date(); // Obtiene la hora actual
        
        const horaIni=formatToTime(horaActual);
        const [hoursIni, minutesIni] = horaIni.split(':').map(Number);
        const totalMillisecondsIni = (hoursIni * 3600000) + (minutesIni * 60000) + (1 * 1000);

        const [hours, minutes] = horaSelect.split(':').map(Number);
        const totalMilliseconds = (hours * 3600000) + (minutes * 60000) + (1 * 1000);

        const diferenciaEnMilisegundos = totalMilliseconds - totalMillisecondsIni;
        setHoraCoberturaSeg(horaSelect);

        const error: ErrorMessage = {
            idClienteBaseSegErr:"",
            idBeneficiarioSegErr: "",
            nomBeneficiarioDosSegErr: "",
            idMonedaSegErr: "",
            numGuiaSegErr: "",
            numContenedorUnoSegErr: "",
            idTipoContenedorUnoSegErr: "",
            calcularContenedorUnoSegErr: "",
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
            idCiudadDestinoRedondoSegErr: "",
            preguntaContenedorUnoErr: "",
            idCargaViajaSegErr: "",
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
            }else{
                const sinError: ErrorMessage = {
                    idClienteBaseSegErr:"",
                    idBeneficiarioSegErr: "",
                    nomBeneficiarioDosSegErr: "",
                    idMonedaSegErr: "",
                    numGuiaSegErr: "",
                    numContenedorUnoSegErr: "",
                    idTipoContenedorUnoSegErr: "",
                    calcularContenedorUnoSegErr: "",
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
                    idCiudadDestinoRedondoSegErr: "",
                    preguntaContenedorUnoErr: "",
                    idCargaViajaSegErr: "",
    preguntaGuiaErr: ""
                }; 
                setErrorMessages(sinError); 
                return true;
            }
            
        } else{

            const sinError: ErrorMessage = {
                idClienteBaseSegErr:"",
                idBeneficiarioSegErr: "",
                nomBeneficiarioDosSegErr: "",
                idMonedaSegErr: "",
                numGuiaSegErr: "",
                numContenedorUnoSegErr: "",
                idTipoContenedorUnoSegErr: "",
                calcularContenedorUnoSegErr: "",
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
                idCiudadDestinoRedondoSegErr: "",
                preguntaContenedorUnoErr: "",
                idCargaViajaSegErr: "",
    preguntaGuiaErr: ""
            }; 
            setErrorMessages(sinError); 
            return true;

        }
    };
        
    const filterIdClienteBase = useMemo(() => {
        if (!queryIdClienteBase) return clientesBase.slice(0, 10);
        return clientesBase.filter(p =>
            p.nomClienteBase?.toUpperCase().includes(queryIdClienteBase.toUpperCase())
        );
    }, [queryIdClienteBase, clientesBase]);

    const selectIdClienteBase = (valor:any) => {
        if(valor){
            setClienteBaseSeg(valor);
            setIdClienteBaseSeg(valor.idClienteBase);
            getBeneficiariosClienteBase();
            getClientesClienteBase(Number(valor.idClienteBase));
        }
    }; 

    const filterIdPaisOrigenCobertura = useMemo(() => {
        if (!queryIdPaisOrigenCobertura) return paises.slice(0, 10);
        if (queryIdPaisOrigenCobertura.length>2){
            return paises.filter(p =>
                p.nomPais?.toUpperCase().includes(queryIdPaisOrigenCobertura.toUpperCase())
            );
        }else{
            return sinPais;
        }
        
    }, [queryIdPaisOrigenCobertura, paises]);

    const selectIdPaisOrigenCobertura = async (valor:any) => {
        if(valor){
            setPaisOrigenCoberturaSeg(valor);
            setIdPaisOrigenCoberturaSeg(valor.idPais);

            setEstadoOrigenCoberturaSeg(null);
            setIdEstadoOrigenCoberturaSeg(null);
            await getEstados(Number(valor.idPais),1);

            if(redondoVar){

                //ASIGNAMOS EL MISMO VALOR AL PAIS REDONDO
                setPaisRedondoSeg(valor);
                setIdPaisDestinoRedondoSeg(valor.idPais)

                //OBTENEMOS LOS ESTADOS PARA EL VIAJE REDONDO
                setEstadoRedondoSeg(null);
                setIdEstadoDestinoRedondoSeg(null);
                await getEstados(Number(valor.idPais),6);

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
        if (queryIdEstadoOrigenCobertura.length>2){
            return estadoOrigenSeleccionado.filter(p =>
                p.nomEstado?.toUpperCase().includes(queryIdEstadoOrigenCobertura.toUpperCase())
            );
        }else{
            return sinEstado;
        }
        
    }, [queryIdEstadoOrigenCobertura, estadoOrigenSeleccionado]);

    const filterIdEstadoRedondo = useMemo(() => {
        if (!queryIdEstadoRedondo) return estadoRedondoSeleccionado.slice(0, 10);
        if (queryIdEstadoRedondo.length>2){
            return estadoRedondoSeleccionado.filter(p =>
                p.nomEstado?.toUpperCase().includes(queryIdEstadoRedondo.toUpperCase())
            );
        }else{
            return sinEstado;
        }
        
    }, [queryIdEstadoRedondo, estadoRedondoSeleccionado]);

    const selectIdEstadoOrigenCobertura = (valor:any) => {
        if(valor){
            setEstadoOrigenCoberturaSeg(valor);
            setIdEstadoOrigenCoberturaSeg(valor.idEstado);

            if(redondoVar){
                //ASIGNAMOS EL MISMO VALOR AL ESTADO REDONDO
                setEstadoRedondoSeg(valor);
                setIdEstadoDestinoRedondoSeg(valor.idEstado)
            }
        }
    }; 

    const filterIdPaisDestinoCobertura = useMemo(() => {
        if (!queryIdPaisDestinoCobertura) return paises.slice(0, 10);
        if (queryIdPaisDestinoCobertura.length>2){
            return paises.filter(p =>
                p.nomPais?.toUpperCase().includes(queryIdPaisDestinoCobertura.toUpperCase())
            );
        }else{
            return sinPais;
        }
    }, [queryIdPaisDestinoCobertura, paises]);

    const selectIdPaisDestinoCobertura = async (valor:any) => {
        if(valor){
            setPaisDestinoCoberturaSeg(valor);
            setIdPaisDestinoCoberturaSeg(valor.idPais);
            setEstadoDestinoCoberturaSeg(null);
            setIdEstadoDestinoCoberturaSeg(null);
            await getEstados(Number(valor.idPais),2);
        }
    }; 

    useEffect(() => {
        setEstadoDestinoSeleccionado(estadosDestino);   
    }, [estadosDestino]);

    const filterIdEstadoDestinoCobertura = useMemo(() => {
        if (!queryIdEstadoDestinoCobertura) return estadoDestinoSeleccionado.slice(0, 10);
        if (queryIdEstadoDestinoCobertura.length>2){
            return estadoDestinoSeleccionado.filter(p =>
                p.nomEstado?.toUpperCase().includes(queryIdEstadoDestinoCobertura.toUpperCase())
            );
        }else{
            return sinEstado;
        }
    }, [queryIdEstadoDestinoCobertura, estadoDestinoSeleccionado]);

    const selectIdEstadoDestinoCobertura = (valor:any) => {
        if(valor){
            setEstadoDestinoCoberturaSeg(valor);
            setIdEstadoDestinoCoberturaSeg(valor.idEstado);
        }
    }; 

    const filterIdPaisRedondo = useMemo(() => {
        if (!queryIdPaisRedondo) return paises.slice(0, 10);
        if (queryIdPaisRedondo.length>2){
            return paises.filter(p =>
                p.nomPais?.toUpperCase().includes(queryIdPaisRedondo.toUpperCase())
            );
        }else{
            return sinPais;
        }
        
    }, [queryIdPaisRedondo, paises]);

    const selectIdPaisRedondo = async (valor:any) => {
        if(valor){
            setPaisRedondoSeg(valor);
            setIdPaisDestinoRedondoSeg(valor.idPais);

            setEstadoRedondoSeg(null);
            setIdEstadoDestinoRedondoSeg(null);
            await getEstados(Number(valor.idPais),6);
        }
    };  

    const selectIdEstadoRedondo = (valor:any) => {
        if(valor){
            setEstadoRedondoSeg(valor);
            setIdEstadoDestinoRedondoSeg(valor.idEstado);
        }
    }; 

    const handleMunicipioOrigen = (nomMunicipio:string) =>{
        setMunicipioOrigenCoberturaSeg(nomMunicipio)

        if(redondoVar){
            setCiudadDestinoRedondoSeg(nomMunicipio)
        }
    }
    
    const handleRedondo = (valor:boolean)=>{
        setRedondoVar(valor)
        setRedondoSeg(valor ? 1 : 2)

        if(!valor){
            setIdPaisDestinoRedondoSeg(null)
            setPaisRedondoSeg(null)
            setIdEstadoDestinoRedondoSeg(null)
            setEstadoRedondoSeg(null)
            setCiudadDestinoRedondoSeg('')
        }else{
            setIdPaisDestinoRedondoSeg(idPaisOrigenCoberturaSeg)
            setPaisRedondoSeg(paisOrigenCoberturaSeg)

            setIdEstadoDestinoRedondoSeg(idEstadoOrigenCoberturaSeg)
            setEstadoRedondoSeg(estadoOrigenCoberturaSeg)

            setCiudadDestinoRedondoSeg(municipioOrigenCoberturaSeg)
        }
        
    }

    const filterBuqueSeg = useMemo(() => {
        if (!queryBuqueSeg) return buques?.slice(0, 10);
        if (queryBuqueSeg.length>2){
            return buques?.filter(p =>
                p.nomBuque?.toUpperCase().includes(queryBuqueSeg.toUpperCase())
            );
        }else{
            return sinBuque;
        }
    }, [queryBuqueSeg, buques]);

    const selectBuqueSeg = (valor:any) => {
        if(valor){
            setBuqueSeg(valor);
            setIdBuqueSeg(valor.idBuque);
        }
    }; 

    const filterPuertoCargaSeg = useMemo(() => {
        if (!queryPuertoCargaSeg) return puertos?.slice(0, 10);
        if (queryPuertoCargaSeg.length>2){
            return puertos?.filter(p =>
                p.nomPuertoAeropuerto?.toUpperCase().includes(queryPuertoCargaSeg.toUpperCase())
            );
        }else{
            return sinPuerto;
        }        
    }, [queryPuertoCargaSeg, puertos]);

    const selectPuertoCargaSeg = (valor:any) => {
        if(valor){
            setPuertoCargaSeg(valor);
            setIdPuertoCargaSeg(valor.idPuertoAeropuerto);
        }
    }; 

    const filterPuertoDescargaSeg = useMemo(() => {
        if (!queryPuertoDescargaSeg) return puertos?.slice(0, 10);
        if (queryPuertoDescargaSeg.length>2){
            return puertos?.filter(p =>
                p.nomPuertoAeropuerto?.toUpperCase().includes(queryPuertoDescargaSeg.toUpperCase())
            );
        }else{
            return sinPuerto;
        }        
    }, [queryPuertoDescargaSeg, puertos]);

    const selectPuertoDescargaSeg = (valor:any) => {
        if(valor){
            setPuertoDescargaSeg(valor);
            setIdPuertoDescargaSeg(valor.idPuertoAeropuerto);
        }
    }; 

    /* CERRAMOS LA VENTANA MODAL DE CLIENTE BASE */
    const closeModalClientesBase=()=>{
        setIsModalOpenClientesBase(false);
        getClientesBase();
    }
    
    /* ABRIMOS LA VENTANA MODAL DE CLIENTE BASE*/
    const openAddModalClientesBase = (e:React.FormEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsModalOpenClientesBase(true);
    }; 
    
    /* CERRAMOS LA VENTANA MODAL DE BENEFICIARIO */
    const closeModalBeneficiarios=()=>{
        setIsModalOpenBeneficiarios(false);
        if(userNew.idPerfilU!==3){
            getBeneficiariosClienteBase();
        }
    }
    
    /* ABRIMOS LA VENTANA MODAL DE BENEFICIARIO*/
    const openAddModalBeneficiarios = (e:React.FormEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsModalOpenBeneficiarios(true);
    }; 

    /* CERRAMOS LA VENTANA MODAL DE CLIENTES */
    const closeModalClientes=()=>{
        setIsModalOpenClientes(false);
        if(userNew.idPerfilU!==3){
            getClientesClienteBase(Number(idClienteBaseSeg));
        }
    }
    
    /* ABRIMOS LA VENTANA MODAL DE CLIENTES*/
    const openAddModalClientes = (e:React.FormEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsModalOpenClientes(true);
    }; 
    
    /* CERRAMOS LA VENTANA MODAL DE DOMICILIO CLIENTES */
    const closeModalDomiciliosClientes=()=>{
        setIsModalOpenDomiciliosClientes(false);
        getDomiciliosClientes(idClienteSeg);
    }
    
    /* ABRIMOS LA VENTANA MODAL DE DOMICILIO CLIENTES*/
    const openAddModalDomiciliosClientes = (e:React.FormEvent) => {
        e.preventDefault();
        e.stopPropagation();

        const error: ErrorMessage = {
            idClienteBaseSegErr:"",
            idBeneficiarioSegErr: "",
            nomBeneficiarioDosSegErr: "",
            idMonedaSegErr: "",
            numGuiaSegErr: "",
            numContenedorUnoSegErr: "",
            idTipoContenedorUnoSegErr: "",
            calcularContenedorUnoSegErr: "",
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
            idCiudadDestinoRedondoSegErr: "",
            preguntaContenedorUnoErr: "",
            idCargaViajaSegErr: "",
            preguntaGuiaErr: ""
        };

        if (idClienteSeg==-1){
            error.idClienteSegErr = "Campo obligatorio";
            setErrorMessages(error);
        } else{
            const sinError: ErrorMessage = {
                idClienteBaseSegErr:"",
                idBeneficiarioSegErr: "",
                nomBeneficiarioDosSegErr: "",
                idMonedaSegErr: "",
                numGuiaSegErr: "",
                numContenedorUnoSegErr: "",
                idTipoContenedorUnoSegErr: "",
                calcularContenedorUnoSegErr: "",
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
                idCiudadDestinoRedondoSegErr: "",
                preguntaContenedorUnoErr: "",
                idCargaViajaSegErr: "",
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

    const handleCliente = (idCliente:number) => {
        if(idCliente>-1){
            const clienteFound:any= clientes?.find(p => p.idCliente === idCliente);
            if(clienteFound.idEstatusC==2){
                mensajeClienteBloqueado()
            }
            setIdClienteSeg(idCliente);
            getDomiciliosClientes(idCliente);
        }
    };

    //SI EL TRANSPORTE ES MARITIMO SE VERAN LOS DATOS DEL BUQUE
    const handleVerDatosBuque = (valor:number) => {
        //AEREO
        if(valor===3){
            setIsVisibleDatosBuque(false);
            setIsVisiblePuertos(true);
            getPuertos(valor);
            getBuques(0);
        //MARITIMO
        }else if(valor===1){
            setIsVisibleDatosBuque(true);
            setIsVisiblePuertos(true);
            getPuertos(valor);
            getBuques(1);
        //OTROS
        }else{
            setIsVisibleDatosBuque(false);
            setIsVisiblePuertos(false);
            getPuertos(0);
            getBuques(0);
        }
        
        getUbicacionesBienes(valor);

        setIdTransporteSeg(valor);
    };

    //AQUI TERMINA FUNCIONES PARA AMBOS


    //AQUI INICIA FUNCIONES PARA EDITAR
    //VERIFICAMOS SI EXISTE EL NUMERO DE GUIA EN OTRA SOLICITUD
    const varifyGuiaExisteEdit = (guia:string) => {
        const seguroGuia:any=seguros.find((seguro)=>(seguro.numGuiaSeg===guia && seguro.idSeguro!=seguroConToEdit?.idSeguro));

        if(seguroGuia){
            verifyGuiaExiste(seguroGuia.fechaAltaSeg)
            setIsVisiblePreguntaGuia(true)
        }else{
            setIsVisiblePreguntaGuia(false)
        }
    };

    const handleValidarNumContenedor = async (numContenedor:string) => {
        const validateNumContenedor=validarNumeroContenedor(numContenedor);

        const error: ErrorMessage = {
            idClienteBaseSegErr:"",
            idBeneficiarioSegErr: "",
            nomBeneficiarioDosSegErr: "",
            idMonedaSegErr: "",
            numGuiaSegErr: "",
            numContenedorUnoSegErr: "",
            idTipoContenedorUnoSegErr: "",
            calcularContenedorUnoSegErr: "",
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
            idCiudadDestinoRedondoSegErr: "",
            preguntaContenedorUnoErr: "",
            idCargaViajaSegErr: "",
            preguntaGuiaErr: ""
        }; 

        if (validateNumContenedor==false){
            error.numContenedorUnoSegErr = "Contenedor incorrecto";
            setErrorMessages(error); 
        }else{
            const sinError: ErrorMessage = {
                idClienteBaseSegErr:"",
                idBeneficiarioSegErr: "",
                nomBeneficiarioDosSegErr: "",
                idMonedaSegErr: "",
                numGuiaSegErr: "",
                numContenedorUnoSegErr: "",
                idTipoContenedorUnoSegErr: "",
                calcularContenedorUnoSegErr: "",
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
                idCiudadDestinoRedondoSegErr: "",
                preguntaContenedorUnoErr: "",
                idCargaViajaSegErr: "",
                preguntaGuiaErr: ""
            };

            setErrorMessages(sinError);

            const existeNumContenedor:tipoDataSeguro | null=seguros.find((seguro)=>(seguro.numContenedorUnoSeg===numContenedor || seguro.numContenedorDosSeg===numContenedor) && seguro.idSeguro!=seguroConToEdit?.idSeguro) || null;

            if(existeNumContenedor!=null){
                setIsVisiblePreguntaContenedorUno(true)
                await verifyNumContenedor(String(existeNumContenedor?.fechaAltaSeg));
            }else{
                setIsVisiblePreguntaContenedorUno(false)
                setPreguntaContenedorUno(false)
            }

        }
    };

    //SI PONE CONTENEDOR SECO, REFRIGERADO O ISOTANQUE SE MUESTRA
    const handleAseguraContenedorUno = (valor:number) => {

        //SECO
        if(valor===1){

            setIdTipoContenedorUnoSeg(-1)
            setIdCantidadContenedorUnoSeg(-1)
            setCalcularContenedorUnoSeg(-1)

            const tipoContenedor = contenedoresSafe.filter(
                (item) => item.idTipoContenedorC === valor
            )

            setTiposContenedorUno(tipoContenedor)
            
            const sumasAseguradas = cantidadContenedor.filter(
                (item) => item.idTipoContenedorCC === valor && item.idMonedaCC===2 && item.idProveedorCC===2
            )
            setSumasAseguradasContenedorUno(sumasAseguradas)

        //REFRIGERADO
        }else if(valor==2){
            
            setIdTipoContenedorUnoSeg(-1)
            setIdCantidadContenedorUnoSeg(-1)
            setCalcularContenedorUnoSeg(-1)

            const tipoContenedor = contenedoresSafe.filter(
                (item) => item.idTipoContenedorC === valor
            )

            setTiposContenedorUno(tipoContenedor)

            const sumasAseguradas = cantidadContenedor.filter(
                (item) => item.idTipoContenedorCC === 4 && item.idMonedaCC===2 && item.idProveedorCC===2
            )
            setSumasAseguradasContenedorUno(sumasAseguradas)

        //ISOTANQUE
        }else if(valor==3){
            
            setIdTipoContenedorUnoSeg(-1)
            setIdCantidadContenedorUnoSeg(-1)
            setCalcularContenedorUnoSeg(-1)

            const tipoContenedor = contenedoresSafe.filter(
                (item) => item.idTipoContenedorC === valor
            )

            setTiposContenedorUno(tipoContenedor)

            const sumasAseguradas = cantidadContenedor.filter(
                (item) => item.idTipoContenedorCC === 5 && item.idMonedaCC===2 && item.idProveedorCC===2
            )
            setSumasAseguradasContenedorUno(sumasAseguradas)

        }else{
            setTiposContenedorUno(null)
            setSumasAseguradasContenedorUno(null)
            setIdTipoContenedorUnoSeg(-1)
            setIdCantidadContenedorUnoSeg(-1)
            setCalcularContenedorUnoSeg(-1)
            setNumContenedorUnoSeg('')
            setIsVisiblePreguntaContenedorUno(false)
            setPreguntaContenedorUno(false)
        }

        
        setIdCargaViajaSeg(valor);
    };

    //CALCULAMOS EL COSTO DE LOS CONTENEDORES
    const handleCalcularContenedor = (valor:number,) =>{

        const sumaAsegurada = cantidadContenedor.find(
            (item) => item.idCantidadContenedor === valor
        )

        setCalcularContenedorUnoSeg(Number(sumaAsegurada?.sumaAseguradaCC))
        setIdCantidadContenedorUnoSeg(valor)

    }

    //VERIFICA POR INPUT INDIVIDUAL AL SALIR DEL MISMO EN EDITAR
    /* const verifyNumContenedorIndEdit = (numContenedor:string) => {
        const validateNumContenedor=validarNumeroContenedor(numContenedor);

        const error: ErrorMessage = {
            idClienteBaseSegErr:"",
            idBeneficiarioSegErr: "",
            nomBeneficiarioDosSegErr: "",
            idMonedaSegErr: "",
            numGuiaSegErr: "",
            numContenedorUnoSegErr: "",
            idTipoContenedorUnoSegErr: "",
            calcularContenedorUnoSegErr: "",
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
        }; 

        if (validateNumContenedor==false){
            error.numContenedorUnoSegErr = "Número de contenedor incorrecto";
            setErrorMessages(error); 
        }else{
            const sinError: ErrorMessage = {
                idClienteBaseSegErr:"",
                idBeneficiarioSegErr: "",
                nomBeneficiarioDosSegErr: "",
                idMonedaSegErr: "",
                numGuiaSegErr: "",
                numContenedorUnoSegErr: "",
                idTipoContenedorUnoSegErr: "",
                calcularContenedorUnoSegErr: "",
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
            };

            setErrorMessages(sinError);

            verifyNumContenedor(numContenedor);

        }
    }; */


    /* const tieneAlgunCampoVacio = (valores:any[]): boolean => {
        return valores.some(valor => 
            Object.values(valor).some(valor => {
            if (valor === '' || valor === null || valor === undefined || valor === -1) return true;
            if (Array.isArray(valor) && valor.length === 0) return true;
            return false;
            })
        );
    }; */


    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        const clienteFound:any= clientes?.find(p => p.idCliente === idClienteSeg);

        const error: ErrorMessage = {
            idClienteBaseSegErr:"",
            idBeneficiarioSegErr: "",
            nomBeneficiarioDosSegErr: "",
            idMonedaSegErr: "",
            numGuiaSegErr: "",
            numContenedorUnoSegErr: "",
            idTipoContenedorUnoSegErr: "",
            calcularContenedorUnoSegErr: "",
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
            idCiudadDestinoRedondoSegErr: "",
            preguntaContenedorUnoErr: "",
            idCargaViajaSegErr: "",
            preguntaGuiaErr: ""
        };

        /* if (!idClienteBaseSeg && userNew.idPerfilU!==3)
            error.idClienteBaseSegErr = "Campo obligatorio"; */

        if (!idBeneficiarioSeg)
            error.idBeneficiarioSegErr = "Campo obligatorio";

        else if (!numGuiaSeg && seguroConToEdit?.idSeguro)
            error.numGuiaSegErr = "Campo obligatorio";

        else if(idCargaViajaSeg==-1  && seguroConToEdit?.idSeguro)
            error.idCargaViajaSegErr = "Campo obligatorio";

        else if (!numContenedorUnoSeg?.trim() && seguroConToEdit?.idSeguro)
            error.numContenedorUnoSegErr = "Campo obligatorio";

        else if (idTipoContenedorUnoSeg==-1 && seguroConToEdit?.idSeguro)
            error.idTipoContenedorUnoSegErr = "Campo obligatorio";

        else if(calcularContenedorUnoSeg==-1 && seguroConToEdit?.idSeguro)
            error.calcularContenedorUnoSegErr = "Campo obligatorio";

        else if (verifyNumGuiaArray(inputsNumContenedor) && !seguroConToEdit?.idSeguro)
            return

        else if (verifyPreguntaGuiaArray(inputsNumContenedor) && !seguroConToEdit?.idSeguro)
            return

        else if (verifyNumContenedorArray(inputsNumContenedor) && !seguroConToEdit?.idSeguro)
            return

        else if (verifyIdTipoContenedorUnoSegArray(inputsNumContenedor) && !seguroConToEdit?.idSeguro)
            return

        else if (verifySumaAsegurada(inputsNumContenedor) && !seguroConToEdit?.idSeguro)
            return

        else if (verifyPreguntaContenedorArray(inputsNumContenedor) && !seguroConToEdit?.idSeguro)
            return

        else if (!fechaCoberturaSeg)
            error.fechaCoberturaSegErr = "Campo obligatorio";

        else if (verificarTiempoTranscurrido(horaCoberturaSeg)==false)
            return;
            
        else if (!fechaLlegadaSeg)
            error.fechaLlegadaSegErr = "Campo obligatorio";

        else if (idCarreteraSeg==-1)
            error.idCarreteraSegErr = "Campo obligatorio";

        else if (!idPaisOrigenCoberturaSeg)
            error.idPaisOrigenCoberturaSegErr = "Campo obligatorio";
            
        else if (!idPaisDestinoCoberturaSeg)
            error.idPaisDestinoCoberturaSegErr = "Campo obligatorio";

        else if (!idEstadoOrigenCoberturaSeg)
            error.idEstadoOrigenCoberturaSegErr = "Campo obligatorio";

        else if (!idEstadoDestinoCoberturaSeg)
            error.idEstadoDestinoCoberturaSegErr = "Campo obligatorio";

        else if (!municipioOrigenCoberturaSeg.trim())
            error.idMunicipioOrigenCoberturaSegErr = "Campo obligatorio";

        else if (!municipioDestinoCoberturaSeg.trim())
            error.idMunicipioDestinoCoberturaSegErr = "Campo obligatorio";

        else if (!idPaisDestinoRedondoSeg && redondoSeg==1)
            error.idPaisDestinoRedondoSegErr = "Campo obligatorio";

        else if (!idEstadoDestinoRedondoSeg && redondoSeg==1)
            error.idEstadoDestinoRedondoSegErr = "Campo obligatorio";

        else if (!ciudadDestinoRedondoSeg.trim() && redondoSeg==1)
            error.idCiudadDestinoRedondoSegErr = "Campo obligatorio";

        else if (idTransporteSeg==-1)
            error.idTransporteSegErr="Campo obligatorio";

        else if (!idBuqueSeg && idTransporteSeg===1)
            error.idBuqueSegErr="Campo obligatorio";

        else if (!numViajeBuqueSeg && idTransporteSeg===1)
            error.numViajeBuqueSegErr="Campo obligatorio";

        else if (idUbicacionBienesSeg===-1)
            error.idUbicacionBienesSegErr = "Campo obligatorio";
            
        else if (!idPuertoCargaSeg && (idTransporteSeg===1 || idTransporteSeg===3))
            error.idPuertoCargaSegErr = "Campo obligatorio";
            
        else if (!idPuertoDescargaSeg && (idTransporteSeg===1 || idTransporteSeg===3))
            error.idPuertoDescargaSegErr = "Campo obligatorio";

        else if (idClienteSeg==-1)
            error.idClienteSegErr = "Campo obligatorio";

        else if (clienteFound.idEstatusC==2)
            error.idClienteSegErr = "Cliente bloqueado";

        else if (idDomicilioClienteSeg==-1)
            error.idDomicilioClienteSegErr = "Campo obligatorio";

        // SET SOLO UNA VEZ
        setErrorMessages(error);

        // SI HAY ERROR TERMINA
        const hasError = Object.values(error).some(v=>v!=="")

        if (hasError) return;

        const sinError: ErrorMessage = {
            idClienteBaseSegErr:"",
            idBeneficiarioSegErr: "",
            nomBeneficiarioDosSegErr: "",
            idMonedaSegErr: "",
            numGuiaSegErr: "",
            numContenedorUnoSegErr: "",
            idTipoContenedorUnoSegErr: "",
            calcularContenedorUnoSegErr: "",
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
            idCiudadDestinoRedondoSegErr: "",
            preguntaContenedorUnoErr: "",
            idCargaViajaSegErr: "",
            preguntaGuiaErr: ""
        };
        
        setErrorMessages(sinError);

        try {

            if(seguroConToEdit?.idSeguro){

                const formSeguroCon = {idClienteBaseSeg,idBeneficiarioSeg,idBeneficiarioSafeLink,nomBeneficiarioDosSeg,numGuiaSeg,idCargaViajaSeg,numContenedorUnoSeg,idTipoContenedorUnoSeg,calcularContenedorUnoSeg,fechaCoberturaSeg,horaCoberturaSeg,fechaLlegadaSeg,idCarreteraSeg,idPaisOrigenCoberturaSeg,idPaisDestinoCoberturaSeg,idEstadoOrigenCoberturaSeg,idEstadoDestinoCoberturaSeg,municipioOrigenCoberturaSeg,municipioDestinoCoberturaSeg,idTransporteSeg,idBuqueSeg,numViajeBuqueSeg,idUbicacionBienesSeg,idPuertoCargaSeg,idPuertoDescargaSeg,idClienteSeg,idDomicilioClienteSeg,idTipoSolicitudSeg,redondoSeg,idPaisDestinoRedondoSeg,idEstadoDestinoRedondoSeg,ciudadDestinoRedondoSeg,idEstatusSeg,idSeguroSafeLinkSeg}

                await updateSeguro(seguroConToEdit?.idSeguro,formSeguroCon,userNew.idUsuario)

            }else{

                const formSeguroCon = {idClienteBaseSeg,idBeneficiarioSeg,idBeneficiarioSafeLink,nomBeneficiarioDosSeg,fechaCoberturaSeg,horaCoberturaSeg,fechaLlegadaSeg,idCarreteraSeg,idPaisOrigenCoberturaSeg,idPaisDestinoCoberturaSeg,idEstadoOrigenCoberturaSeg,idEstadoDestinoCoberturaSeg,municipioOrigenCoberturaSeg,municipioDestinoCoberturaSeg,idTransporteSeg,idBuqueSeg,numViajeBuqueSeg,idUbicacionBienesSeg,idPuertoCargaSeg,idPuertoDescargaSeg,idClienteSeg,idDomicilioClienteSeg,idTipoSolicitudSeg,redondoSeg,idPaisDestinoRedondoSeg,idEstadoDestinoRedondoSeg,ciudadDestinoRedondoSeg}


                await addSeguroContenedorSafeLink(inputsNumContenedor,formSeguroCon,userNew.idUsuario);

            }
            
            onClose();
            
        } catch (error) {
            console.log(error);
        }
  };

    useEffect(() => {
        //CARGAMOS LA LISTA DE REGISTROS 
        if(userNew.idPerfilU===3){
            getBeneficiarios(Number(userNew.idUsuario));
            getClientes(Number(userNew.idUsuario));
        }
    }, [getBeneficiarios,getClientes]);

    useEffect(() => {
        //CARGAMOS LA LISTA DE REGISTROS 
        getClientesBase();
    }, [getClientesBase]);

    //CONTENEDORES Y CARRETERAS
    useEffect(() => {
        getContenedores(1);
        getMonedas(2);
        getCarreteras(); 
        getCantidadContenedorSafeLink();
        getBeneficiariosClienteBase()
        getTransportes()
        getPaises()
        getClientesClienteBase(0)
        getDomiciliosClientes(0)
    }, []);

    const tipoContenedorMap: Record<number, number> = {
        1: 1,
        2: 4,
        3: 5,
    };

    //DATOS A BUSCAR SI ES EN EDITAR
    useEffect(() => {

        //PERSONAL DE SAC
        if(userNew.idPerfilU!=3){

            //CLIENTE BASE
            if(seguroConToEdit?.idClienteBaseSeg){
                const clienteBaseNew = clientesBase?.find((clienteBase)=>(clienteBase.idClienteBase===seguroConToEdit?.idClienteBaseSeg));

                setClienteBaseSeg(clienteBaseNew || null);
                getBeneficiariosClienteBase();
                getClientesClienteBase(Number(seguroConToEdit?.idClienteBaseSeg));
            }

        //PERSONAL CLIENTE
        }else{

        }

        //CONTENEDOR UNO
        if(Number(seguroConToEdit?.idCargaViajaSeg)>0){

            const idTipoContenedorUnoSafeLink =
                        tipoContenedorMap[Number(seguroConToEdit?.idCargaViajaSeg)];

            const tipoContenedor = contenedoresSafe.filter(
                (item) => item.idTipoContenedorC === Number(seguroConToEdit?.idCargaViajaSeg)
            )

            setTiposContenedorUno(tipoContenedor)
            
            const sumasAseguradas = cantidadContenedor.filter(
                (item) => item.idTipoContenedorCC === idTipoContenedorUnoSafeLink && item.idMonedaCC===2 && item.idProveedorCC===2
            )
            setSumasAseguradasContenedorUno(sumasAseguradas)

            setIdTipoContenedorUnoSeg(Number(seguroConToEdit?.idTipoContenedorUnoSeg))
            //setCalcularContenedorUnoSeg(Number(seguroConToEdit?.calcularContenedorUnoSeg))

        }

        //TRANSPORTE
        if(Number(seguroConToEdit?.idTransporteSeg)>0){

            //MARITIMO
            if(Number(seguroConToEdit?.idTransporteSeg)==1){

                setIsVisibleDatosBuque(true)
                setIsVisiblePuertos(true)
                getPuertos(Number(seguroConToEdit?.idTransporteSeg))
                getBuques(1)

                //CLIENTE BASE
                if(seguroConToEdit?.idBuqueSeg){
                    const buqueNew = buques?.find((buque)=>(buque.idBuque==seguroConToEdit?.idBuqueSeg));

                    setBuqueSeg(buqueNew || null);
                }

                //PUERTOS AEROPUERTOS CARGA
                if(seguroConToEdit?.idPuertoCargaSeg){
                    const puertoCargaNew = puertos?.find((puerto)=>(puerto.idPuertoAeropuerto==seguroConToEdit?.idPuertoCargaSeg));

                    setPuertoCargaSeg(puertoCargaNew || null);
                }

                //PUERTOS AEROPUERTOS DESCARGA
                if(seguroConToEdit?.idPuertoDescargaSeg){
                    const puertoDescargaNew = puertos?.find((puerto)=>(puerto.idPuertoAeropuerto==seguroConToEdit?.idPuertoDescargaSeg));

                    setPuertoDescargaSeg(puertoDescargaNew || null);
                }
                

            //AEREO
            }else if(Number(seguroConToEdit?.idTransporteSeg)==3){

                setIsVisibleDatosBuque(false)
                setIsVisiblePuertos(true)
                getPuertos(Number(seguroConToEdit?.idTransporteSeg))
                getBuques(0)

                //PUERTOS AEROPUERTOS CARGA
                if(seguroConToEdit?.idPuertoCargaSeg){
                    const puertoCargaNew = puertos?.find((puerto)=>(puerto.idPuertoAeropuerto==seguroConToEdit?.idPuertoCargaSeg));

                    setPuertoCargaSeg(puertoCargaNew || null);
                }

                //PUERTOS AEROPUERTOS DESCARGA
                if(seguroConToEdit?.idPuertoDescargaSeg){
                    const puertoDescargaNew = puertos?.find((puerto)=>(puerto.idPuertoAeropuerto==seguroConToEdit?.idPuertoDescargaSeg));

                    setPuertoDescargaSeg(puertoDescargaNew || null);
                }

            }

            getUbicacionesBienes(Number(seguroConToEdit?.idTransporteSeg))

        }

        //PAIS ORIGEN COBERTURA
        if(seguroConToEdit?.idPaisOrigenCoberturaSeg){
            const paisesNew = paises?.find((pais)=>(pais.idPais===seguroConToEdit?.idPaisOrigenCoberturaSeg));

            setPaisOrigenCoberturaSeg(paisesNew || null);
            getEstados(Number(seguroConToEdit?.idPaisOrigenCoberturaSeg),1);
        }
        
        //ESTADO ORIGEN COBERTURA
        if(seguroConToEdit?.idEstadoOrigenCoberturaSeg){
            //getEstadoEdit(seguroConToEdit?.idEstadoOrigenCoberturaSeg);
            const estadoNew = estadosOrigen?.find((estado)=>(estado.idEstado===seguroConToEdit?.idEstadoOrigenCoberturaSeg));
            setEstadoOrigenCoberturaSeg(estadoNew || null);
        } 

        //PAIS DESTINO COBERTURA
        if(seguroConToEdit?.idPaisDestinoCoberturaSeg){
            const paisesNew = paises?.find((pais)=>(pais.idPais===seguroConToEdit?.idPaisDestinoCoberturaSeg));

            setPaisDestinoCoberturaSeg(paisesNew || null);
            getEstados(Number(seguroConToEdit?.idPaisDestinoCoberturaSeg),2);
        }
        
        //ESTADO DESTINO COBERTURA
        if(seguroConToEdit?.idEstadoDestinoCoberturaSeg){
            //getEstadoEdit(seguroConToEdit?.idEstadoDestinoCoberturaSeg);
            const estadoNew = estadosDestino?.find((estado)=>(estado.idEstado===seguroConToEdit?.idEstadoDestinoCoberturaSeg));
            setEstadoDestinoCoberturaSeg(estadoNew || null);
        } 

        //VIAJE REDONDO
        if(seguroConToEdit?.redondoSeg==1){

            //PAIS REDONDO
            if(seguroConToEdit?.idPaisDestinoRedondoSeg){
                const paisesNew = paises?.find((pais)=>(pais.idPais===seguroConToEdit?.idPaisDestinoRedondoSeg));

                setPaisRedondoSeg(paisesNew || null);
                getEstados(Number(seguroConToEdit?.idPaisDestinoRedondoSeg),6);
            }
            
            //ESTADO REDONDO
            if(seguroConToEdit?.idEstadoDestinoRedondoSeg){
                //getEstadoEdit(seguroConToEdit?.idEstadoDestinoRedondoSeg);
                const estadoNew = estadosRedondo?.find((estado)=>(estado.idEstado===seguroConToEdit?.idEstadoDestinoRedondoSeg));
                setEstadoRedondoSeg(estadoNew || null);
            } 

        }

        //DOMICILIOS CLIENTES
        if(seguroConToEdit?.idClienteSeg){

            getDomiciliosClientes(Number(seguroConToEdit?.idClienteSeg))

        }

    }, []);
    
    useEffect(() => {
        //ACTIVAN LAS ALERTAS DE MENSAJES DE ACCION 
        if(alert){
        const timer=setTimeout(() => {
        clearAlert();
        }, 3000);
        return ()=> clearTimeout(timer);
        }
    }, [alert, clearAlert]);

  return (
    <>
      <div>
        <form onSubmit={handleSubmit}>
                        
            {/* {userNew.idPerfilU===3
                ? ''
                : ( <div className="grid grid-cols-12 gap-6 pb-5">

                        <div className="md:col-span-11 col-span-12">
                            <label htmlFor="" className="mb-2 block capitalize text-black">
                                <span className="text-red-500">*</span>Cliente base:
                            </label>
                            
                            <Combobox
                            value={clienteBaseSeg}
                            onChange={(value) => selectIdClienteBase(value)}
                            onClose={() => setQueryIdClienteBase("")}
                            >
                                <div className="relative">
                                    <ComboboxInput
                                    className={clsx(
                                        "w-full ui-form-control rounded-md p-2 text-black",
                                        "focus:outline-none focus:dark:ring-2 focus:dark:ring-white/25"
                                    )}
                                    displayValue={(clienteBase: any) => clienteBase?.nomClienteBase}
                                    onChange={(event) => setQueryIdClienteBase(event.target.value)}
                                    />
                                    <ComboboxButton className="group absolute z-50 inset-y-0 right-0 px-2.5">
                                    <Icon icon="solar:alt-arrow-down-outline" height={20} />
                                    </ComboboxButton>
                                </div>

                                <ComboboxOptions
                                    anchor="bottom"
                                    transition
                                    className={clsx(
                                    "absolute z-50 mt-1 max-h-60 w-[var(--input-width)] overflow-auto rounded-md bg-white dark:bg-dark py-1 text-base shadow-md dark:shadow-dark-md ring-1 ring-border ring-opacity-5 focus:outline-none sm:text-sm",
                                    "transition duration-100 ease-in data-[leave]:data-[closed]:opacity-0"
                                    )}
                                >
                                    {filterIdClienteBase.map((clienteBase) => (
                                    <ComboboxOption
                                        key={clienteBase.idClienteBase}
                                        value={clienteBase}
                                        className="group flex cursor-pointer ui-dropdown-item bg-hover dark:bg-hover hover:text-primary text-primary dark:text-primary data-[focus]:bg-hover data-[focus]:text-primary"
                                    >
                                        <div className="text-sm text-ld hover:text-primary data-[focus]:text-primary">
                                        {clienteBase.nomClienteBase}
                                        </div>
                                    </ComboboxOption>
                                    ))}
                                </ComboboxOptions>
                            </Combobox>
                            <span className="text-red-500">{errorMessages.idClienteBaseSegErr}</span>
                        </div>
        
                        <div className="sm:col-span-1 col-span-12">
                            <button title="Agregar un cliente base" className="hover:text-primary pt-8"  onClick={openAddModalClientesBase}>
                            <Icon icon='ic:baseline-add-circle' className="text-base me-1" width={30} />
                            </button>
                        </div>

                    </div>
                )
            } */}

            <div className="grid grid-cols-12 gap-6">

                <div className="md:col-span-12 col-span-12">
                    <Alert
                        color="primary"
                        icon={HiInformationCircle}
                        className="rounded-md"
                        >
                        <span className="font-medium">Datos del asegurado y beneficiario</span>
                    </Alert>
                </div>

                <div className="md:col-span-6 col-span-12">
                    <label htmlFor="" className="mb-2 block capitalize text-black">
                        <span className="text-red-500">*</span>Beneficiario:
                    </label>

                    <Combobox
                        value={beneficiarioSeg}
                        onChange={(value) => selectIdBeneficiario(value)}
                        onClose={() => setQueryIdBeneficiario("")}
                    >
                        <div className="relative">
                            <ComboboxInput
                            className={clsx(
                                "w-full ui-form-control rounded-md p-2 text-black",
                                "focus:outline-none focus:dark:ring-2 focus:dark:ring-white/25"
                            )}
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
                            "absolute z-50 mt-1 max-h-60 w-[var(--input-width)] overflow-auto rounded-md bg-white dark:bg-dark py-1 text-base shadow-md dark:shadow-dark-md ring-1 ring-border ring-opacity-5 focus:outline-none sm:text-sm",
                            "transition duration-100 ease-in data-[leave]:data-[closed]:opacity-0"
                            )}
                        >
                            {filterIdBeneficiario.map((beneficiario) => (
                            <ComboboxOption
                                key={beneficiario.idBeneficiario}
                                value={beneficiario}
                                className="group flex cursor-pointer ui-dropdown-item bg-hover dark:bg-hover hover:text-primary text-primary dark:text-primary data-[focus]:bg-hover data-[focus]:text-primary"
                            >
                                <div className="text-sm text-ld hover:text-primary data-[focus]:text-primary">
                                {beneficiario.nomBeneficiario}
                                </div>
                            </ComboboxOption>
                            ))}
                        </ComboboxOptions>
                    </Combobox>
                    
                    <span className="text-red-500">{errorMessages.idBeneficiarioSegErr}</span>
                </div>
                
                <div className="sm:col-span-1 col-span-12">
                    <button title="Agregar un beneficiario" className="hover:text-primary pt-8"  onClick={openAddModalBeneficiarios}>
                    <Icon icon='ic:baseline-add-circle' className="text-base me-1" width={30} />
                    </button>
                </div>

                <div className="md:col-span-5 col-span-12">
                    <label htmlFor="" className="mb-2 block capitalize text-black">
                        Beneficiario adicional:
                    </label>
                    <TextInput
                        name="nomBeneficiarioDosSeg"
                        className="form-control"
                        type="text"
                        onChange={(e)=>setNomBeneficiarioDosSeg(e.target.value.toUpperCase())}
                        value={nomBeneficiarioDosSeg}
                        maxLength={60}
                    />
                </div>

                <div className="md:col-span-12 col-span-12">
                    <Alert
                        color="error"
                        icon={HiInformationCircle}
                        className="rounded-md"
                        >
                        <span className="font-medium">NOTA: Es importante resaltar que si este embarque ya comenzo su recorrido previo a esta solicitud, se anulara el presente documento.</span>
                    </Alert>
                </div>

                <div className="md:col-span-12 col-span-12">
                    <Alert
                        color="primary"
                        icon={HiInformationCircle}
                        className="rounded-md"
                        >
                        <span className="font-medium">Datos del contenedor</span>
                    </Alert>
                </div>

            </div>

            <div className={"pt-3 pb-3 border-b-2 border-gray-300"}></div>


    {
        !seguroConToEdit?.idSeguro
            ? <div >

                {inputsNumContenedor.map((item, index) => ( 
                    <div key={`${item.id}-Uno`}>
                    <div key={`${item.id}`} className="grid grid-cols-12 gap-6 pt-3">

                        <div key={`guia-${item.id}`} className="md:col-span-5 col-span-12">
                            <label htmlFor="" className="mb-2 block capitalize text-black">
                                <span className="text-red-500">*</span>No. de Guia / BL / Pedimento / Factura {index + 1}:
                            </label>
                            <TextInput
                                name="numGuiaSeg"
                                id={`numGuia-${item.id}`}
                                className="form-control"
                                type="text"
                                onChange={(e) => handleChangeForm(item.id, e)}
                                onBlur={(e)=>varifyGuiaExiste(e.target.value.toUpperCase(),item.id)}
                                value={item.numGuiaSeg}
                                maxLength={100}
                                required
                            />
                            <span id={`spamNumGuia-${item.id}`} className="text-red-500 hidden">Campo obligatorio</span>
                        </div>

                        <div key={`preguntaGuia-${item.id}`} className={ item.isVisiblePreguntaGuia ? 'md:col-span-4 col-span-12' : 'hidden md:col-span-4 col-span-12'}>
                            <div className="flex items-center space-x-2 pt-5">
                                <Checkbox 
                                    name="preguntaGuia"
                                    onChange={(e) => handlePreguntas(item.id, e)}
                                    checked={item.preguntaGuia}
                                />
                                <label htmlFor="preguntaUno" className="text-ld">
                                ¿Está seguro de que desea procesar la solicitud con el No. de Guia / BL / Pedimento / Factura que ya fue registrado anteriormente?
                                </label>
                            </div>
                            <span id={`spamPreguntaGuia-${item.id}`} className="text-red-500 hidden">Campo obligatorio</span>
                        </div>

                        <div key={`cont-${item.id}`} className={'md:col-span-3 col-span-12'}>
                            <label className="block mb-2 text-sm font-medium text-gray-900">
                            <span className="text-red-500">*</span> Núm de contenedor {index + 1}:
                            </label>
                            <TextInput
                                name="numContenedorUnoSeg"
                                type="text"
                                id={`numContenedor-${item.id}`}
                                className="form-control"
                                value={item.numContenedorUnoSeg}
                                onChange={(e) => handleChangeForm(item.id, e)}
                                onBlur={(e)=>verifyNumContenedorIndividual(item.id,e.target.value.toUpperCase())}
                                maxLength={15}
                                required
                            />
                            <span id={`spamNumContenedor-${item.id}`} className="text-red-500 hidden">Número de contenedor incorrecto</span>
                        </div>

                        <div key={`preguntaCont-${item.id}`} className={ item.isVisiblePreguntaContenedor ? 'md:col-span-4 col-span-12' : 'hidden md:col-span-4 col-span-12'}>
                            <div className="flex items-center space-x-2 pt-5">
                                <Checkbox 
                                    name="preguntaContenedor"
                                    onChange={(e) => handlePreguntas(item.id, e)}
                                    checked={item.preguntaContenedor}
                                />
                                <label htmlFor="preguntaUno" className="text-ld">
                                ¿Está seguro de que desea procesar la solicitud con el número de contenedor 1 que ya fue registrado anteriormente?
                                </label>
                            </div>
                            <span id={`spamPreguntaContenedor-${item.id}`} className="text-red-500 hidden">Campo obligatorio</span>
                        </div>

                        <div key={`monedaDiv-${item.id}`} className="md:col-span-3 col-span-12">
                            <label htmlFor="" className="mb-2 block capitalize text-black">
                                <span className="text-red-500">*</span>Moneda {index + 1}:
                            </label>

                            <Select
                                id={`monedaInput-${item.id}`}
                                className="select-md"
                                name="idMonedaSeg"
                                onChange={(e)=>handleChangeForm(item.id,e)}
                                value={item.idMonedaSeg}
                            >
                                <option value="-1">-Selecciona un moneda-</option>
                                {monedas.map((item) => [
                                    item.idMoneda==2 ?
                                    <option key={item.idMoneda} value={item.idMoneda}>{item.nomMoneda}</option>
                                    : null
                                ])}
                            </Select>
                            <span className="text-red-500">{errorMessages.idMonedaSegErr}</span>

                        </div>

                        <div key={`${item.id}-tipoCon`} className="md:col-span-3 col-span-12">

                            <label htmlFor="" className="mb-2 block capitalize text-black">
                                <span className="text-red-500">*</span>Tipo: {index + 1}:
                            </label>
                            <Select
                                id={`contenedorSafe-${item.id}`}
                                className="select-md"
                                name="idContenedorForma"
                                onChange={(e) => handleTipoContenedor(item.id,e)}
                                value={item.idContenedorForma}
                            >
                                <option value="-1">-Selecciona el tipo-</option>
                                <option value="1">SECO</option>
                                <option value="2">REFRIGERADO</option>
                                <option value="3">ISOTANQUE</option>
                                
                            </Select>
                            <span id={`spamTipoContenedor-${item.id}`} className="text-red-500 hidden">Campo obligatorio</span>

                        </div>

                        <div key={`${item.id}-idCon`} className="md:col-span-3 col-span-12">

                            <label htmlFor="" className="mb-2 block capitalize text-black">
                                <span className="text-red-500">*</span>Tamaño: {index + 1}:
                            </label>
                            <Select
                                id={`idTipoContenedorUnoSeg-${item.id}`}
                                className="select-md"
                                name="idTipoContenedorUnoSeg"
                                onChange={(e) => handleChangeForm(item.id, e)}
                                value={item.idTipoContenedorUnoSeg}
                            >
                                <option value="-1">-Selecciona el tamaño-</option>
                                {item.arrayTamano.map((array) => [
                                    <option key={array.idContenedor} value={array.idContenedor}>{array.nomContenedor}</option>
                                ])}
                            </Select>
                            <span id={`spamIdContenedor-${item.id}`} className="text-red-500">{errorMessages.idTipoContenedorUnoSegErr}</span>

                        </div>

                        {/* SUMA ASEGURADA */}
                        <div key={`${item.id}-sumaAse`} className={'md:col-span-4 col-span-12'}>

                            <label htmlFor="" className="mb-2 block capitalize text-black">
                                <span className="text-red-500">*</span>Suma asegurada: {index + 1}:
                            </label>
                            <Select
                                id={`calcularContenedorUnoSeg-${item.id}`}
                                className="select-md"
                                name="idCantidadContenedorUnoSeg"
                                onChange={(e) => handleChangeForm(item.id, e)}
                                value={item.idCantidadContenedorUnoSeg}
                            >
                                <option value="-1">-Selecciona la suma-</option>
                                {item.arraySumas.map((array:any) => [
                                    <option key={`${array.idCantidadContenedor}-suma`} value={array.idCantidadContenedor}>{formatearComoPesos(array.sumaAseguradaCC)}</option>
                                ])}
                            </Select>
                            <span id={`spamSumaAsegurada-${item.id}`} className="text-red-500">{errorMessages.calcularContenedorUnoSegErr}</span>

                        </div>

                        {/* DUPLICAR */}
                        <div key={`${item.id}-add`}  className="md:col-span-1 col-span-12 pt-8">

                            <button
                            type="button"
                            onClick={duplicarInput}
                            className="text-white bg-blue-700 hover:bg-blue-600 focus:ring-4 focus:ring-blue-300 font-medium rounded-lg text-sm px-5 py-2.5"
                            >
                            <Icon icon="ic:baseline-plus" className="h-4 w-4" width={30} />
                            </button>

                        </div>

                        {/* Botón eliminar (solo si hay más de uno) */}
                        {inputsNumContenedor.length > 1 && (
                            <div key={`${item.id}-elim`}  className="md:col-span-1 col-span-12 pt-8">
                                <Button
                                    color={'error'}
                                    type="button"
                                    onClick={() => eliminarInput(item.id)}
                                    className="mt-auto self-start sm:self-end text-white"
                                >
                                    <Icon icon="ic:baseline-delete-forever" className="h-4 w-4" width={30} />
                                </Button>
                            </div>
                        )}
                        
                    </div>

                    <div key={`${item.id}-linea`} className="pt-3 pb-3 border-b-2 border-gray-300"></div>
                    </div>
                ))}

            </div>
            :<div className="grid grid-cols-12 gap-6 pt-3">

                <div className="md:col-span-5 col-span-12">
                    <label htmlFor="" className="mb-2 block capitalize text-black">
                        <span className="text-red-500">*</span>No. de Guia / BL / Pedimento / Factura:
                    </label>
                    <TextInput
                        name="numGuiaSeg"
                        className="form-control"
                        type="text"
                        onChange={(e)=>setNumGuiaSeg(e.target.value.toUpperCase())}
                        onBlur={(e)=>varifyGuiaExisteEdit(e.target.value.toUpperCase())}
                        value={numGuiaSeg}
                        maxLength={100}
                        required
                    />
                    <span className="text-red-500">{errorMessages.numGuiaSegErr}</span>
                </div>

                <div className={ isVisiblePreguntaGuia ? 'md:col-span-4 col-span-12' : 'hidden md:col-span-4 col-span-12'}>

                    <div className="flex items-center space-x-2 pt-5">
                        <Checkbox 
                            name="preguntaGuia"
                            onChange={(e)=>setPreguntaGuia(e.target.checked)}
                            checked={preguntaGuia}
                        />
                        <label htmlFor="preguntaUno" className="text-ld">
                        ¿Está seguro de que desea procesar la solicitud con el No. de Guia / BL / Pedimento / Factura que ya fue registrado anteriormente?
                        </label>
                    </div>
                    <span className="text-red-500">{errorMessages.preguntaGuiaErr}</span>
                </div>

                <div className={'md:col-span-3 col-span-12'}>
                    <label className="block mb-2 text-sm font-medium text-gray-900">
                    <span className="text-red-500">*</span> Núm de contenedor:
                    </label>
                    <TextInput
                        name="numContenedorUnoSeg"
                        type="text"
                        className="form-control"
                        onChange={(e)=>setNumContenedorUnoSeg(e.target.value.toUpperCase())}
                        onBlur={(e)=>handleValidarNumContenedor(String(e.target.value))}
                        value={numContenedorUnoSeg}
                        maxLength={15}
                        required
                    />
                    <span className="text-red-500 hidden">{errorMessages.numContenedorUnoSegErr}</span>
                </div>

                <div className={ isVisiblePreguntaContenedorUno ? 'md:col-span-4 col-span-12' : 'hidden md:col-span-4 col-span-12'}>
                    <div className="flex items-center space-x-2 pt-5">
                        <Checkbox 
                            name="preguntaContenedor"
                            onChange={(e)=>setPreguntaContenedorUno(e.target.checked)}
                            checked={preguntaContenedorUno}
                        />
                        <label htmlFor="preguntaUno" className="text-ld">
                        ¿Está seguro de que desea procesar la solicitud con el número de contenedor que ya fue registrado anteriormente?
                        </label>
                    </div>
                    <span className="text-red-500">{errorMessages.preguntaContenedorUnoErr}</span>
                </div>

                <div className="md:col-span-3 col-span-12">
                    <label htmlFor="" className="mb-2 block capitalize text-black">
                        <span className="text-red-500">*</span>Moneda:
                    </label>

                    <Select
                        className="select-md"
                        name="idMonedaSeg"
                        onChange={(e)=>setIdMonedaSeg(Number(e.target.value))}
                        value={idMonedaSeg}
                    >
                        <option value="-1">-Selecciona un moneda-</option>
                        {monedas.map((item) => [
                            item.idMoneda==2 ?
                            <option key={item.idMoneda} value={item.idMoneda}>{item.nomMoneda}</option>
                            : null
                        ])}
                    </Select>
                    <span className="text-red-500">{errorMessages.idMonedaSegErr}</span>

                </div>

                <div className="md:col-span-3 col-span-12">

                    <label htmlFor="" className="mb-2 block capitalize text-black">
                        <span className="text-red-500">*</span>Tipo:
                    </label>
                    <Select
                        className="select-md"
                        name="idCargaViajaSeg"
                        onChange={(e)=>handleAseguraContenedorUno(Number(e.target.value))}
                        value={idCargaViajaSeg}
                    >
                        <option value="-1">-Selecciona el tipo-</option>
                        <option value="1">SECO</option>
                        <option value="2">REFRIGERADO</option>
                        <option value="3">ISOTANQUE</option>
                        
                    </Select>
                    <span className="text-red-500">{errorMessages.idCargaViajaSegErr}</span>

                </div>

                <div className="md:col-span-3 col-span-12">

                    <label htmlFor="" className="mb-2 block capitalize text-black">
                        <span className="text-red-500">*</span>Tamaño:
                    </label>
                    <Select
                        id="idTipoContenedorUnoSeg"
                        className="select-md"
                        name="idTipoContenedorUnoSeg"
                        onChange={(e)=>setIdTipoContenedorUnoSeg(Number(e.target.value))}
                        value={idTipoContenedorUnoSeg}
                    >
                        <option value="-1">-Selecciona el tamaño-</option>
                        {tiposContenedorUno?.map((item) => [
                            <option key={item.idContenedor} value={item.idContenedor}>{item.idTipoContenedorC===1 ? 'Seco' : item.idTipoContenedorC===2 ? 'Refrigerado' : 'Isotanque'} - {item.nomContenedor}</option>
                        ])}
                    </Select>
                    <span className="text-red-500">{errorMessages.idTipoContenedorUnoSegErr}</span>

                </div>

                {/* SUMA ASEGURADA */}
                <div className={'md:col-span-4 col-span-12'}>

                    <label htmlFor="" className="mb-2 block capitalize text-black">
                        <span className="text-red-500">*</span>Suma asegurada:
                    </label>
                    <Select
                        className="select-md"
                        name="calcularContenedorUnoSeg"
                        onChange={(e) => handleCalcularContenedor(Number(e.target.value))}
                        value={idCantidadContenedorUnoSeg}
                    >
                        <option value="-1">-Selecciona la suma-</option>
                        {sumasAseguradasContenedorUno?.map((item:any) => [
                            <option key={`${item.idCantidadContenedor}-suma`} value={item.idCantidadContenedor}>{formatearComoPesos(item.sumaAseguradaCC)}</option>
                        ])}
                    </Select>
                    <span className="text-red-500">{errorMessages.calcularContenedorUnoSegErr}</span>

                </div>

            </div>
    }
            
                         

            <div className="grid grid-cols-12 gap-6 pt-5">

                <div className="md:col-span-3 col-span-12">
                    <label htmlFor="" className="mb-2 block capitalize text-black">
                        <span className="text-red-500">*</span>Cobertura apartir de:
                    </label>
                    <TextInput
                        name="fechaCoberturaSeg"
                        className="form-control"
                        type="date"
                        onChange={(e)=>setFechaCoberturaSeg(e.target.value)}
                        value={fechaCoberturaSeg}
                        min={today}
                        maxLength={15}
                        required
                    />
                    <span className="text-red-500">{errorMessages.fechaCoberturaSegErr}</span>
                </div>

                <div className="md:col-span-3 col-span-12">
                    <label htmlFor="" className="mb-2 block capitalize text-black">
                        <span className="text-red-500">*</span>Hora de cobertura:
                    </label>
                    <TextInput
                        name="horaCoberturaSeg"
                        className="form-control"
                        type="time"
                        onChange={(e)=>verificarTiempoTranscurrido(e.target.value)}
                        value={horaCoberturaSeg}
                        maxLength={15}
                        required
                    />
                    <span className="text-red-500">{errorMessages.horaCoberturaSegErr}</span>
                </div>

                <div className="md:col-span-3 col-span-12">
                    <label htmlFor="" className="mb-2 block capitalize text-black">
                        <span className="text-red-500">*</span>Fecha tentativa de llegada:
                    </label>
                    <TextInput
                        name="fechaLlegadaSeg"
                        className="form-control"
                        type="date"
                        onChange={(e)=>setFechaLlegadaSeg(e.target.value)}
                        value={fechaLlegadaSeg}
                        min={today}
                        maxLength={15}
                        required
                    />
                    <span className="text-red-500">{errorMessages.fechaLlegadaSegErr}</span>
                </div>

                <div className="md:col-span-3 col-span-12">
                    <label htmlFor="" className="mb-2 block capitalize text-black">
                        <span className="text-red-500">*</span>Medidas de seguridad:
                    </label>
                    <Select
                        id="idCarreteraSeg"
                        className="select-md"
                        name="idCarreteraSeg"
                        onChange={(e)=>setIdCarreteraSeg(Number(e.target.value))}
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
                        <span className="text-red-500">*</span>Medio de transporte:
                    </label>
                    <Select
                        id="idTransporteSeg"
                        className="select-md"
                        name="idTransporteSeg"
                        onChange={(e)=>handleVerDatosBuque(Number(e.target.value))}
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
                        <span className="text-red-500">*</span>Ubicación de los bienes al momento de la solicitud:
                    </label>
                    <Select
                        id="idUbicacionBienesSeg"
                        className="select-md"
                        name="idUbicacionBienesSeg"
                        onChange={(e)=>setIdUbicacionBienesSeg(Number(e.target.value))}
                        value={idUbicacionBienesSeg}
                    >
                        <option value="-1">-Selecciona la ubicacion-</option>
                        {ubicacionesBienes.map((item) => [
                            <option key={item.idUbicacionBien} value={item.idUbicacionBien}>{item.nomUbicacionBien}</option>
                        ])}
                    </Select>
                    <span className="text-red-500">{errorMessages.idUbicacionBienesSegErr}</span>
                </div>

                <div className={ isVisibleDatosBuque ? 'md:col-span-3 col-span-12' : 'hidden md:col-span-3 col-span-12'}>
                    <label htmlFor="" className="mb-2 block capitalize text-black">
                        <span className="text-red-500">*</span>Nombre del buque:
                    </label>
                    <Combobox
                    value={buqueSeg}
                    onChange={(value) => selectBuqueSeg(value)}
                    onClose={() => setQueryBuqueSeg("")}
                    >
                        <div className="relative">
                            <ComboboxInput
                            className={clsx(
                                "w-full ui-form-control rounded-md p-2 text-black",
                                "focus:outline-none focus:dark:ring-2 focus:dark:ring-white/25"
                            )}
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
                            "absolute z-50 mt-1 max-h-60 w-[var(--input-width)] overflow-auto rounded-md bg-white dark:bg-dark py-1 text-base shadow-md dark:shadow-dark-md ring-1 ring-border ring-opacity-5 focus:outline-none sm:text-sm",
                            "transition duration-100 ease-in data-[leave]:data-[closed]:opacity-0"
                            )}
                        >
                            {filterBuqueSeg?.map((buque) => (
                            <ComboboxOption
                                key={buque.idBuque}
                                value={buque}
                                className="group flex cursor-pointer ui-dropdown-item bg-hover dark:bg-hover hover:text-primary text-primary dark:text-primary data-[focus]:bg-hover data-[focus]:text-primary"
                            >
                                <div className="text-sm text-ld hover:text-primary data-[focus]:text-primary">
                                {buque.nomBuque}
                                </div>
                            </ComboboxOption>
                            ))}
                        </ComboboxOptions>
                    </Combobox>
                    <span className="text-red-500">{errorMessages.idBuqueSegErr}</span>
                </div>

                <div className={ isVisibleDatosBuque ? 'md:col-span-3 col-span-12' : 'hidden md:col-span-3 col-span-12'}>
                    <label htmlFor="" className="mb-2 block capitalize text-black">
                        <span className="text-red-500">*</span>Número de viaje:
                    </label>
                    <TextInput
                        name="numViajeBuqueSeg"
                        className="form-control"
                        type="text"
                        onChange={(e)=>setNumViajeBuqueSeg(e.target.value)}
                        value={numViajeBuqueSeg}
                        maxLength={30}
                    />
                    <span className="text-red-500">{errorMessages.numViajeBuqueSegErr}</span>
                </div>

                <div className={ isVisiblePuertos ? 'md:col-span-4 col-span-12' : 'hidden md:col-span-4 col-span-12'}>
                    <label htmlFor="" className="mb-2 block capitalize text-black">
                        <span className="text-red-500">*</span>Puerto y/o aeropuerto de carga:
                    </label>
                    <Combobox
                    value={puertoCargaSeg}
                    onChange={(value) => selectPuertoCargaSeg(value)}
                    onClose={() => setQueryPuertoCargaSeg("")}
                    >
                        <div className="relative">
                            <ComboboxInput
                            className={clsx(
                                "w-full ui-form-control rounded-md p-2 text-black",
                                "focus:outline-none focus:dark:ring-2 focus:dark:ring-white/25"
                            )}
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
                            "absolute z-50 mt-1 max-h-60 w-[var(--input-width)] overflow-auto rounded-md bg-white dark:bg-dark py-1 text-base shadow-md dark:shadow-dark-md ring-1 ring-border ring-opacity-5 focus:outline-none sm:text-sm",
                            "transition duration-100 ease-in data-[leave]:data-[closed]:opacity-0"
                            )}
                        >
                            {filterPuertoCargaSeg?.map((puertoCarga) => (
                            <ComboboxOption
                                key={puertoCarga.idPuertoAeropuerto}
                                value={puertoCarga}
                                className="group flex cursor-pointer ui-dropdown-item bg-hover dark:bg-hover hover:text-primary text-primary dark:text-primary data-[focus]:bg-hover data-[focus]:text-primary"
                            >
                                <div className="text-sm text-ld hover:text-primary data-[focus]:text-primary">
                                {puertoCarga.nomPuertoAeropuerto}
                                </div>
                            </ComboboxOption>
                            ))}
                        </ComboboxOptions>
                    </Combobox>
                    <span className="text-red-500">{errorMessages.idPuertoCargaSegErr}</span>
                </div>

                <div className={ isVisiblePuertos ? 'md:col-span-4 col-span-12' : 'hidden md:col-span-4 col-span-12'}>
                    <label htmlFor="" className="mb-2 block capitalize text-black">
                        <span className="text-red-500">*</span>Puerto y/o aeropuerto de descarga:
                    </label>
                    <Combobox
                    value={puertoDescargaSeg}
                    onChange={(value) => selectPuertoDescargaSeg(value)}
                    onClose={() => setQueryPuertoDescargaSeg("")}
                    >
                        <div className="relative">
                            <ComboboxInput
                            className={clsx(
                                "w-full ui-form-control rounded-md p-2 text-black",
                                "focus:outline-none focus:dark:ring-2 focus:dark:ring-white/25"
                            )}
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
                            "absolute z-50 mt-1 max-h-60 w-[var(--input-width)] overflow-auto rounded-md bg-white dark:bg-dark py-1 text-base shadow-md dark:shadow-dark-md ring-1 ring-border ring-opacity-5 focus:outline-none sm:text-sm",
                            "transition duration-100 ease-in data-[leave]:data-[closed]:opacity-0"
                            )}
                        >
                            {filterPuertoDescargaSeg?.map((puertoDescarga) => (
                            <ComboboxOption
                                key={puertoDescarga.idPuertoAeropuerto}
                                value={puertoDescarga}
                                className="group flex cursor-pointer ui-dropdown-item bg-hover dark:bg-hover hover:text-primary text-primary dark:text-primary data-[focus]:bg-hover data-[focus]:text-primary"
                            >
                                <div className="text-sm text-ld hover:text-primary data-[focus]:text-primary">
                                {puertoDescarga.nomPuertoAeropuerto}
                                </div>
                            </ComboboxOption>
                            ))}
                        </ComboboxOptions>
                    </Combobox>
                    <span className="text-red-500">{errorMessages.idPuertoDescargaSegErr}</span>
                </div>

            </div>

            <div className="grid grid-cols-12 gap-6 pt-5">

                <div className="md:col-span-4 col-span-12">
                    <Card className="w-full">
                        <CardHeader className="flex flex-row justify-between w-full items-center">
                            <div>
                            <CardTitle>Origen de cobertura</CardTitle>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="md:col-span-15 col-span-12">
                                <label htmlFor="" className="mb-2 block capitalize text-black">
                                    <span className="text-red-500">*</span>Pais:
                                </label>
                                <Combobox
                                value={paisOrigenCoberturaSeg}
                                onChange={(value) => selectIdPaisOrigenCobertura(value)}
                                onClose={() => setQueryIdPaisOrigenCobertura("")}
                                >
                                    <div className="relative">
                                        <ComboboxInput
                                        className={clsx(
                                            "w-full ui-form-control rounded-md p-2 text-black",
                                            "focus:outline-none focus:dark:ring-2 focus:dark:ring-white/25"
                                        )}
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
                                        "absolute z-50 mt-1 max-h-60 w-[var(--input-width)] overflow-auto rounded-md bg-white dark:bg-dark py-1 text-base shadow-md dark:shadow-dark-md ring-1 ring-border ring-opacity-5 focus:outline-none sm:text-sm",
                                        "transition duration-100 ease-in data-[leave]:data-[closed]:opacity-0"
                                        )}
                                    >
                                        {filterIdPaisOrigenCobertura.map((paisOrigenCobertura) => (
                                        <ComboboxOption
                                            key={paisOrigenCobertura.idPais}
                                            value={paisOrigenCobertura}
                                            className="group flex cursor-pointer ui-dropdown-item bg-hover dark:bg-hover hover:text-primary text-primary dark:text-primary data-[focus]:bg-hover data-[focus]:text-primary"
                                        >
                                            <div className="text-sm text-ld hover:text-primary data-[focus]:text-primary"><b>
                                            {paisOrigenCobertura.clavePais}
                                            </b>
                                            </div>
                                            <div className="text-sm text-ld hover:text-primary data-[focus]:text-primary">
                                            {paisOrigenCobertura.nomPais}
                                            </div>
                                        </ComboboxOption>
                                        ))}
                                    </ComboboxOptions>
                                </Combobox>
                                <span className="text-red-500">{errorMessages.idPaisOrigenCoberturaSegErr}</span>
                                
                            </div>  

                            <div className="md:col-span-6 col-span-12 pt-3">
                                <label htmlFor="" className="mb-2 block capitalize text-black">
                                    <span className="text-red-500">*</span>Estado:
                                </label>
                                <Combobox
                                value={estadoOrigenCoberturaSeg}
                                onChange={(value) => selectIdEstadoOrigenCobertura(value)}
                                onClose={() => setQueryIdEstadoOrigenCobertura("")} 
                                >
                                    <div className="relative">
                                        <ComboboxInput
                                        className={clsx(
                                            "w-full ui-form-control rounded-md p-2 text-black",
                                            "focus:outline-none focus:dark:ring-2 focus:dark:ring-white/25"
                                        )}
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
                                        "absolute z-50 mt-1 max-h-60 w-[var(--input-width)] overflow-auto rounded-md bg-white dark:bg-dark py-1 text-base shadow-md dark:shadow-dark-md ring-1 ring-border ring-opacity-5 focus:outline-none sm:text-sm",
                                        "transition duration-100 ease-in data-[leave]:data-[closed]:opacity-0"
                                        )}
                                    >
                                        {filterIdEstadoOrigenCobertura.map((estadoOrigenCobertura:any) => (
                                        <ComboboxOption
                                            key={estadoOrigenCobertura.idEstado}
                                            value={estadoOrigenCobertura}
                                            className="group flex cursor-pointer ui-dropdown-item bg-hover dark:bg-hover hover:text-primary text-primary dark:text-primary data-[focus]:bg-hover data-[focus]:text-primary"
                                        >
                                            <div className="text-sm text-ld hover:text-primary data-[focus]:text-primary"><b>
                                            {estadoOrigenCobertura.claveEstado}
                                            </b>
                                            </div>
                                            <div className="text-sm text-ld hover:text-primary data-[focus]:text-primary">
                                            {estadoOrigenCobertura.nomEstado}
                                            </div>
                                        </ComboboxOption>
                                        ))}
                                    </ComboboxOptions>
                                </Combobox>
                                <span className="text-red-500">{errorMessages.idEstadoOrigenCoberturaSegErr}</span>
                            </div>

                            <div className="md:col-span-6 col-span-12 pt-3">
                                <label htmlFor="" className="mb-2 block capitalize text-black">
                                    <span className="text-red-500">*</span>Población, municipio o delegación:
                                </label>

                                <TextInput
                                    name="municipioOrigenCoberturaSeg"
                                    className="form-control"
                                    type="text"
                                    onChange={(e)=>handleMunicipioOrigen(e.target.value.toUpperCase())}
                                    value={municipioOrigenCoberturaSeg}
                                    maxLength={200}
                                />
                                <span className="text-red-500">{errorMessages.idMunicipioOrigenCoberturaSegErr}</span>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                <div className="md:col-span-4 col-span-12">
                    <Card className="w-full">
                        <CardHeader className="flex flex-row justify-between w-full items-center">
                            <div>
                            <CardTitle>Destino final</CardTitle>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="md:col-span-12 col-span-12">
                                <label htmlFor="" className="mb-2 block capitalize text-black">
                                    <span className="text-red-500">*</span>Pais:
                                </label>

                                <Combobox
                                    value={paisDestinoCoberturaSeg}
                                    onChange={(value) => selectIdPaisDestinoCobertura(value)}
                                    onClose={() => setQueryIdPaisDestinoCobertura("")} 
                                    >
                                        <div className="relative">
                                            <ComboboxInput
                                            className={clsx(
                                                "w-full ui-form-control rounded-md p-2 text-black",
                                                "focus:outline-none focus:dark:ring-2 focus:dark:ring-white/25"
                                            )}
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
                                            "absolute z-50 mt-1 max-h-60 w-[var(--input-width)] overflow-auto rounded-md bg-white dark:bg-dark py-1 text-base shadow-md dark:shadow-dark-md ring-1 ring-border ring-opacity-5 focus:outline-none sm:text-sm",
                                            "transition duration-100 ease-in data-[leave]:data-[closed]:opacity-0"
                                            )}
                                        >
                                            {filterIdPaisDestinoCobertura.map((paisDestinoCobertura) => (
                                            <ComboboxOption
                                                key={paisDestinoCobertura.idPais}
                                                value={paisDestinoCobertura}
                                                className="group flex cursor-pointer ui-dropdown-item bg-hover dark:bg-hover hover:text-primary text-primary dark:text-primary data-[focus]:bg-hover data-[focus]:text-primary"
                                            >
                                                <div className="text-sm text-ld hover:text-primary data-[focus]:text-primary"><b>
                                                {paisDestinoCobertura.clavePais}
                                                </b>
                                                </div>
                                                <div className="text-sm text-ld hover:text-primary data-[focus]:text-primary">
                                                {paisDestinoCobertura.nomPais}
                                                </div>
                                            </ComboboxOption>
                                            ))}
                                        </ComboboxOptions>
                                </Combobox>
                                <span className="text-red-500">{errorMessages.idPaisDestinoCoberturaSegErr}</span>
                            </div>

                            <div className="md:col-span-6 col-span-12 pt-3">
                                <label htmlFor="" className="mb-2 block capitalize text-black">
                                    <span className="text-red-500">*</span>Estado:
                                </label>

                                <Combobox
                                value={estadoDestinoCoberturaSeg}
                                onChange={(value) => selectIdEstadoDestinoCobertura(value)}
                                onClose={() => setQueryIdEstadoDestinoCobertura("")}
                                >
                                    <div className="relative">
                                        <ComboboxInput
                                        className={clsx(
                                            "w-full ui-form-control rounded-md p-2 text-black",
                                            "focus:outline-none focus:dark:ring-2 focus:dark:ring-white/25"
                                        )}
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
                                        "absolute z-50 mt-1 max-h-60 w-[var(--input-width)] overflow-auto rounded-md bg-white dark:bg-dark py-1 text-base shadow-md dark:shadow-dark-md ring-1 ring-border ring-opacity-5 focus:outline-none sm:text-sm",
                                        "transition duration-100 ease-in data-[leave]:data-[closed]:opacity-0"
                                        )}
                                    >
                                        {filterIdEstadoDestinoCobertura.map((estadoDestinoCobertura) => (
                                        <ComboboxOption
                                            key={estadoDestinoCobertura.idEstado}
                                            value={estadoDestinoCobertura}
                                            className="group flex cursor-pointer ui-dropdown-item bg-hover dark:bg-hover hover:text-primary text-primary dark:text-primary data-[focus]:bg-hover data-[focus]:text-primary"
                                        >
                                            <div className="text-sm text-ld hover:text-primary data-[focus]:text-primary"><b>
                                            {estadoDestinoCobertura.claveEstado}
                                            </b>
                                            </div>
                                            <div className="text-sm text-ld hover:text-primary data-[focus]:text-primary">
                                            {estadoDestinoCobertura.nomEstado}
                                            </div>
                                        </ComboboxOption>
                                        ))}
                                    </ComboboxOptions>
                            </Combobox>
                                <span className="text-red-500">{errorMessages.idEstadoDestinoCoberturaSegErr}</span>
                            </div>

                            <div className="md:col-span-6 col-span-12 pt-3">
                                <label htmlFor="" className="mb-2 block capitalize text-black">
                                    <span className="text-red-500">*</span>Población, municipio o delegación:
                                </label>

                                <TextInput
                                    name="municipioDestinoCoberturaSeg"
                                    className="form-control"
                                    type="text"
                                    onChange={(e)=>setMunicipioDestinoCoberturaSeg(e.target.value.toUpperCase())}
                                    value={municipioDestinoCoberturaSeg}
                                    maxLength={200}
                                />
                                <span className="text-red-500">{errorMessages.idMunicipioDestinoCoberturaSegErr}</span>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                <div className="md:col-span-4 col-span-12">
                    <Card className="w-full">
                        <CardHeader className="flex flex-row justify-between w-full items-center">
                            <div>
                            <CardTitle>
                                <div className="flex items-center space-x-2">
                                    <Checkbox 
                                        id="redondoSeg" 
                                        onChange={(e:any)=>handleRedondo(e.target.checked)}
                                        checked={redondoVar}
                                    />
                                    <label htmlFor="incremental" className="text-ld">
                                    Viaje redondo
                                    </label>
                                </div>
                            </CardTitle>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="md:col-span-12 col-span-12">

                                <label htmlFor="" className="mb-2 block capitalize text-black">
                                    <span className="text-red-500">*</span>Pais:
                                </label>
                                <Combobox
                                value={paisRedondoSeg}
                                onChange={(value) => selectIdPaisRedondo(value)}
                                onClose={() => setQueryIdPaisRedondo("")}
                                disabled={!redondoVar}
                                >
                                    <div className="relative">
                                        <ComboboxInput
                                        className={clsx(
                                            "w-full ui-form-control rounded-md p-2 text-black",
                                            "focus:outline-none focus:dark:ring-2 focus:dark:ring-white/25"
                                        )}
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
                                        "absolute z-50 mt-1 max-h-60 w-[var(--input-width)] overflow-auto rounded-md bg-white dark:bg-dark py-1 text-base shadow-md dark:shadow-dark-md ring-1 ring-border ring-opacity-5 focus:outline-none sm:text-sm",
                                        "transition duration-100 ease-in data-[leave]:data-[closed]:opacity-0"
                                        )}
                                    >
                                        {filterIdPaisRedondo.map((paisRedondo) => (
                                        <ComboboxOption
                                            key={paisRedondo.idPais}
                                            value={paisRedondo}
                                            className="group flex cursor-pointer ui-dropdown-item bg-hover dark:bg-hover hover:text-primary text-primary dark:text-primary data-[focus]:bg-hover data-[focus]:text-primary"
                                        >
                                            <div className="text-sm text-ld hover:text-primary data-[focus]:text-primary"><b>
                                            {paisRedondo.clavePais}
                                            </b>
                                            </div>
                                            <div className="text-sm text-ld hover:text-primary data-[focus]:text-primary">
                                            {paisRedondo.nomPais}
                                            </div>
                                        </ComboboxOption>
                                        ))}
                                    </ComboboxOptions>
                                </Combobox>
                                <span className="text-red-500">{errorMessages.idPaisDestinoRedondoSegErr}</span>
                                
                            </div>

                            <div className="md:col-span-12 col-span-12 pt-3">

                                <label htmlFor="" className="mb-2 block capitalize text-black">
                                    <span className="text-red-500">*</span>Estado:
                                </label>
                                <Combobox
                                value={estadoRedondoSeg}
                                onChange={(value) => selectIdEstadoRedondo(value)}
                                onClose={() => setQueryIdEstadoRedondo("")} 
                                disabled={!redondoVar}
                                >
                                    <div className="relative">
                                        <ComboboxInput
                                        className={clsx(
                                            "w-full ui-form-control rounded-md p-2 text-black",
                                            "focus:outline-none focus:dark:ring-2 focus:dark:ring-white/25"
                                        )}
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
                                        "absolute z-50 mt-1 max-h-60 w-[var(--input-width)] overflow-auto rounded-md bg-white dark:bg-dark py-1 text-base shadow-md dark:shadow-dark-md ring-1 ring-border ring-opacity-5 focus:outline-none sm:text-sm",
                                        "transition duration-100 ease-in data-[leave]:data-[closed]:opacity-0"
                                        )}
                                    >
                                        {filterIdEstadoRedondo.map((estadoRedondo:any) => (
                                        <ComboboxOption
                                            key={estadoRedondo.idEstado}
                                            value={estadoRedondo}
                                            className="group flex cursor-pointer ui-dropdown-item bg-hover dark:bg-hover hover:text-primary text-primary dark:text-primary data-[focus]:bg-hover data-[focus]:text-primary"
                                        >
                                            <div className="text-sm text-ld hover:text-primary data-[focus]:text-primary"><b>
                                            {estadoRedondo.claveEstado}
                                            </b>
                                            </div>
                                            <div className="text-sm text-ld hover:text-primary data-[focus]:text-primary">
                                            {estadoRedondo.nomEstado}
                                            </div>
                                        </ComboboxOption>
                                        ))}
                                    </ComboboxOptions>
                                </Combobox>
                                <span className="text-red-500">{errorMessages.idEstadoDestinoRedondoSegErr}</span>

                            </div>

                            <div className="md:col-span-12 col-span-12 pt-3">

                                <label htmlFor="" className="mb-2 block capitalize text-black">
                                    <span className="text-red-500">*</span>Población, municipio o delegación:
                                </label>
            
                                <TextInput
                                    name="ciudadDestinoRedondoSeg"
                                    className="form-control"
                                    type="text"
                                    onChange={(e)=>setCiudadDestinoRedondoSeg(e.target.value.toUpperCase())}
                                    value={ciudadDestinoRedondoSeg}
                                    maxLength={200}
                                    disabled={!redondoVar}
                                />
                                <span className="text-red-500">{errorMessages.idCiudadDestinoRedondoSegErr}</span>

                            </div>
                        </CardContent>
                    </Card>
                </div>

            </div>

            <div className="grid grid-cols-12 gap-6 pt-5">

                <div className="md:col-span-12 col-span-12">
                    <label htmlFor="" className="mb-2 block capitalize text-black">
                        Observaciones:
                    </label>
                    <Textarea
                        placeholder="Observaciones del seguro"
                        className="resize-none w-full h-[150px]"
                        onChange={(e)=>setObservacionSeg(e.target.value.toUpperCase())}
                        value={observacionSeg}
                        maxLength={500}
                    />
                </div>

                <div className="md:col-span-12 col-span-12">
                    <Alert
                        color="primary"
                        icon={HiInformationCircle}
                        className="rounded-md"
                        >
                        <span className="font-medium">Datos para facturación</span>
                    </Alert>
                </div>

                <div className="md:col-span-11 col-span-12">
                    <label htmlFor="" className="mb-2 block capitalize text-black">
                        <span className="text-red-500">*</span>Facturar a:
                    </label>
                    <Select
                        id="idClienteSeg"
                        className="select-md"
                        name="idClienteSeg"
                        onChange={(e)=>handleCliente(Number(e.target.value))}
                        value={idClienteSeg}
                    >
                        <option value="-1">-Selecciona un cliente-</option>
                        {clientes.map((item) => [
                            <option key={item.idCliente} value={item.idCliente}>{item.nomCliente}</option>
                        ])}
                    </Select>
                        <span className="text-red-500">{errorMessages.idClienteSegErr}</span>
                </div>

                <div className="sm:col-span-1 col-span-12">
                    <button title="Agregar un cliente" className="hover:text-primary pt-8"  onClick={openAddModalClientes}>
                    <Icon icon='ic:baseline-add-circle' className="text-base me-1" width={30} />
                    </button>
                </div>

                <div className="md:col-span-11 col-span-12">
                    <label htmlFor="" className="mb-2 block capitalize text-black">
                        <span className="text-red-500">*</span>Dirección de facturación:
                    </label>
                    <Select
                        id="idDomicilioClienteSeg"
                        className="select-md"
                        name="idDomicilioClienteSeg"
                        onChange={(e)=>setIdDomicilioClienteSeg(Number(e.target.value))}
                        value={idDomicilioClienteSeg}
                    >
                        <option value="-1">-Selecciona un domicilio-</option>
                        {domiciliosClientes.map((item) => [
                            <option key={item.idDomicilioCliente} value={item.idDomicilioCliente}>
                                {item.calleDC}{','}{item.coloniaDC}{','}{item.numExteriorDC}{','}{item.municipioDC}{','}{item.nomEstado}
                            </option>
                        ])}
                    </Select>
                        <span className="text-red-500">{errorMessages.idDomicilioClienteSegErr}</span>
                </div>

                <div className="sm:col-span-1 col-span-12">
                    <button title="Agregar un domicilio del cliente" className="hover:text-primary pt-8"  onClick={openAddModalDomiciliosClientes}>
                    <Icon icon='ic:baseline-add-circle' className="text-base me-1" width={30} />
                    </button>
                </div>

            </div>

            <div className="md:col-span-6 col-span-12 pt-3">
            Nota: Los campos señalados con el <span className="text-red-500">*</span> son obligatorios.
            </div>
            <Modal.Footer className="p-0 pt-6">
            <Button color={"primary"} className="bg-primary" type="submit" disabled={loading}>
                <Icon icon='ic:baseline-save' className="text-base me-1" width={24} /> {seguroConToEdit ? 'Actualizar' : 'Agregar'}
            </Button>
            <Button color="error" onClick={onClose}>
                <Icon icon='ic:baseline-cancel' className="text-base me-1" width={24} /> Cancelar
            </Button>
            </Modal.Footer>
        </form>
      </div>

        {/* MODAL PARA AGREGAR  CLIENTE BASE */}
        <Modal show={isModalOpenClientesBase} size="4xl" onClose={closeModalClientesBase} >
            <Modal.Header className="pb-0">Agregar un cliente base</Modal.Header>
            <Modal.Body>
            <FormClientesBase onClose={closeModalClientesBase} />
            </Modal.Body>
        </Modal>

        {/* MODAL PARA AGREGAR BENEFICIARIO */}
        <Modal show={isModalOpenBeneficiarios} size="4xl" onClose={closeModalBeneficiarios} >
            <Modal.Header className="pb-0">Agregar un beneficiario</Modal.Header>
            <Modal.Body>
            <FormBeneficiarios onClose={closeModalBeneficiarios} />
            </Modal.Body>
        </Modal>

        {/* MODAL PARA AGREGAR CLIENTE */}
        <Modal show={isModalOpenClientes} size="4xl" onClose={closeModalClientes} >
            <Modal.Header className="pb-0">Agregar un cliente</Modal.Header>
            <Modal.Body>
            <FormClientes onClose={closeModalClientes} />
            </Modal.Body>
        </Modal>

        {/* MODAL PARA AGREGAR DOMICILIO CLINETE */}
        <Modal show={isModalOpenDomiciliosClientes} size="4xl" onClose={closeModalDomiciliosClientes} >
            <Modal.Header className="pb-0">Agregar un domicilio del cliente</Modal.Header>
            <Modal.Body>
            <FormDomiciliosClientes idClienteDC={idClienteSeg} onClose={closeModalDomiciliosClientes} />
            </Modal.Body>
        </Modal>
      
        {/* ALERTAS DE ACCION */}
        {alert && (
            <Alert
            color={alert.type}
            rounded
            className="fixed mx-auto start-0 end-0 top-3 w-fit z-50"
            icon={() => (
                <Icon
                icon={alert.icon}
                className="text-green"
                height={25}
                />
            )}
            >
            <span className="ms-2 font-medium">{alert.message}</span>
            </Alert>
        )}
      
    </>
  );
};
export default FormSeguroSafeCon;