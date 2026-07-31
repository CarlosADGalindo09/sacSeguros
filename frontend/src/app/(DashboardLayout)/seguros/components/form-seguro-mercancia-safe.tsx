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
import { useSeguroStore } from "../context"; 
import { tipoDataSeguro } from "../type/type-seguro";
import { Icon } from "@iconify/react/dist/iconify.js";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/app/components/shadcn-ui/Default-Ui/card"
import {
  Combobox,
  ComboboxButton,
  ComboboxInput,
  ComboboxOption,
  ComboboxOptions,
  Field,
  RadioGroup
} from "@headlessui/react";
import { HiInformationCircle } from "react-icons/hi";
import FormClientesBase from "./extras/form-cliente-base-extra";
import FormBeneficiarios from "./extras/form-beneficiario-extra";
import FormClientes from "./extras/form-clientes-extra";
import FormDomiciliosClientes from "./extras/form-domicilios-clientes-extra";
import FormLineasTransportistas from "./extras/form-linea-transportista-extra";
import FormVehiculos from "./extras/form-vehiculos-extra";
import FormTraslados from "./extras/form-traslados-extra";
import FormMercancias from "./extras/form-mercancia-extra";
import FormEmpaques from "./extras/form-empaques-extra";
import FormMonedas from "./extras/form-monedas-extra";
import { tipoDataPais } from "../../types/pais/type-pais";
import clsx from "clsx";
import { useSessionStore } from "@/app/auth/context";
import { formatearComoPesos, formatToDateMysql, formatToTime } from "@/app/api/globalFetcher";
import { tipoDataEstado } from "../../types/estado/type-estado";
import { tipoDataComodities } from "../../types/comodities/type-comodities";
import { tipoDataBuque } from "../../types/buques/type-buques";
import { tipoDataPuerto } from "../../types/puertos/type-puertos";
import { tipoDataClienteBase } from "../../catalogos/cliente-base/type/type-cliente-base";
import { tipoDataContenedor } from "../../configuracion/contenedores/type/type-contenedor";
import { tipoDataCantidadContenedor } from "../../types/cantidad-contenedor/type-cantidad-contenedor";
import { tipoDataBeneficiario } from "../../catalogos/beneficiarios/type/type-beneficiario";

interface SeguroMerSafeFormProp{
    seguroMerToEdit?:Omit<tipoDataSeguro,'acciones'> | null;
    onClose:()=>void;
    idTipoSolicitud?:number | null;
}

interface ErrorMessage {
    idClienteBaseSegErr: string;
    idBeneficiarioSegErr: string;
    nomBeneficiarioDosSegErr: string;
    numGuiaSegErr: string;
    idCargaViajaSegErr: string;
    remolqueFullSegErr: string;
    cargaSobredimensionadaSegErr:string;
    aseguraContenedorSegErr: string;
    fechaCoberturaSegErr: string;
    horaCoberturaSegErr: string;
    numCajaSegErr: string;
    numContenedorUnoSegErr: string;
    idTipoContenedorUnoSegErr: string;
    numContenedorDosSegErr: string;
    idTipoContenedorDosSegErr: string;
    nomLineaTransporteSegErr: string;
    idLineaTransporteSegErr: string;
    idVehiculoSegErr: string;
    placasSegErr: string;
    marcaSegErr: string;
    serieSegErr: string;
    colorSegErr: string;
    modeloSegErr: string;
    aceptoModeloSegErr: string;
    motorSegErr: string;
    nomChoferSegErr: string;
    idTransporteSegErr: string;
    idBuqueSegErr: string;
    numViajeBuqueSegErr: string;
    idEmbarqueSegErr: string;
    tieneGpsSegErr: string;
    idTrasladoSegErr: string;
    idPaisOrigenSegErr: string;
    referenciaSegErr: string;
    idPaisOrigenCoberturaSegErr: string;
    idPaisDestinoCoberturaSegErr: string;
    idEstadoOrigenCoberturaSegErr: string;
    idEstadoDestinoCoberturaSegErr: string;
    municipioOrigenCoberturaSegErr: string;
    municipioDestinoCoberturaSegErr: string;
    idUbicacionBienesSegErr: string;
    idPuertoCargaSegErr: string;
    idPuertoDescargaSegErr: string;
    rutaViajeSegErr: string;
    mercanciaSegErr: string;
    idMercanciaSegErr: string;
    idEmpaqueSegErr: string;
    fechaLlegadaSegErr: string;
    idMonedaSegErr: string;
    costoMercanciaSegErr: string;
    incrementalFormSegErr: string;
    estadoMercanciaSegErr: string;
    seguroContratadoSegErr: string;
    observacionSegErr: string;
    idClienteSegErr: string;
    idDomicilioClienteSegErr: string;
    idPaisDestinoRedondoSegErr: string;
    idEstadoDestinoRedondoSegErr: string;
    idCiudadDestinoRedondoSegErr: string;
    calcularContenedorUnoSegErr: string;
    calcularContenedorDosSegErr: string;
    preguntaContenedorUnoErr: string;
    preguntaContenedorDosErr: string;
    preguntaGuiaErr: string;
}

const errorMessage: ErrorMessage = {
    idClienteBaseSegErr:"",
    idBeneficiarioSegErr: "",
    nomBeneficiarioDosSegErr: "",
    numGuiaSegErr: "",
    idCargaViajaSegErr: "",
    remolqueFullSegErr: "",
    cargaSobredimensionadaSegErr: "",
    aseguraContenedorSegErr: "",
    fechaCoberturaSegErr: "",
    horaCoberturaSegErr: "",
    numCajaSegErr: "",
    numContenedorUnoSegErr: "",
    idTipoContenedorUnoSegErr: "",
    numContenedorDosSegErr: "",
    idTipoContenedorDosSegErr: "",
    nomLineaTransporteSegErr: "",
    idLineaTransporteSegErr: "",
    idVehiculoSegErr: "",
    placasSegErr: "",
    marcaSegErr: "",
    serieSegErr: "",
    colorSegErr: "",
    modeloSegErr: "",
    aceptoModeloSegErr:"",
    motorSegErr: "",
    nomChoferSegErr: "",
    idTransporteSegErr: "",
    idBuqueSegErr: "",
    numViajeBuqueSegErr: "",
    idEmbarqueSegErr: "",
    tieneGpsSegErr: "",
    idTrasladoSegErr: "",
    idPaisOrigenSegErr: "",
    referenciaSegErr: "",
    idPaisOrigenCoberturaSegErr: "",
    idPaisDestinoCoberturaSegErr: "",
    idEstadoOrigenCoberturaSegErr: "",
    idEstadoDestinoCoberturaSegErr: "",
    municipioOrigenCoberturaSegErr: "",
    municipioDestinoCoberturaSegErr: "",
    idUbicacionBienesSegErr: "",
    idPuertoCargaSegErr: "",
    idPuertoDescargaSegErr: "",
    rutaViajeSegErr: "",
    mercanciaSegErr: "",
    idMercanciaSegErr: "",
    idEmpaqueSegErr: "",
    fechaLlegadaSegErr: "",
    idMonedaSegErr: "",
    costoMercanciaSegErr: "",
    incrementalFormSegErr: "",
    estadoMercanciaSegErr: "",
    seguroContratadoSegErr: "",
    observacionSegErr: "",
    idClienteSegErr: "",
    idDomicilioClienteSegErr: "",
    idPaisDestinoRedondoSegErr: "",
    idEstadoDestinoRedondoSegErr: "",
    idCiudadDestinoRedondoSegErr: "",
    calcularContenedorUnoSegErr: "",
    calcularContenedorDosSegErr: "",
    preguntaContenedorUnoErr: "",
    preguntaContenedorDosErr: "",
    preguntaGuiaErr: "",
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

const FormSeguroMerSafe:React.FC<SeguroMerSafeFormProp> = ({onClose,seguroMerToEdit,idTipoSolicitud}) => {
    
    const {user}=useSessionStore();
    const userNew=JSON.parse(user);

    const {addSeguroCargaSafeLink,updateSeguro,clientesBase,getClientesBase,getClientesClienteBase,beneficiarios,getBeneficiarios,getBeneficiariosClienteBase,lineasTransporte,getLineasTransporte,vehiculos,getVehiculos,transportes,getTransportes,embarques,getEmbarques,traslados,getTraslados,paises,getPaises,estadosOrigen,estadosDestino,getEstados,empaques,getEmpaques,monedas,getMonedas,clientes,getClientes,domiciliosClientes,getDomiciliosClientes,contenedoresSafe,getContenedores,cantidadContenedor,getCantidadContenedorSafeLink,alert,clearAlert,verifyNumContenedor,getUbicacionesBienes,ubicacionesBienes,getBuques,buques,getPuertos,puertos,getComodities,comodities,tokenSafeLink,loading,seguros,verifyGuiaExiste,estadosRedondo,mensajeClienteBloqueado}=useSeguroStore();

    //VARIABLES DE SOLICITUD DE CARGA    
    const [idClienteBaseSeg,setIdClienteBaseSeg]=useState(seguroMerToEdit?.idClienteBaseSeg || null);
    const [clienteBaseSeg,setClienteBaseSeg]=useState<tipoDataClienteBase | null>(null);
    const [idBeneficiarioSeg,setIdBeneficiarioSeg]=useState(seguroMerToEdit?.idBeneficiarioSeg || null);
    const [beneficiarioSeg,setBeneficiarioSeg]=useState<tipoDataBeneficiario | null>(null);
    const [idBeneficiarioSafeLink,setIdBeneficiarioSafeLink]=useState<number | undefined>(-1);
    const [nomBeneficiarioDosSeg,setNomBeneficiarioDosSeg]=useState(seguroMerToEdit?.nomBeneficiarioDosSeg || '');
    const [numGuiaSeg,setNumGuiaSeg]=useState(seguroMerToEdit?.numGuiaSeg || '');
    const [idCargaViajaSeg,setIdCargaViajaSeg]=useState(seguroMerToEdit?.idCargaViajaSeg || -1);  
    const [idCargaViajaDosSeg,setIdCargaViajaDosSeg]=useState(seguroMerToEdit?.idCargaViajaDosSeg || -1);  
    const [remolqueFullSeg,setRemolqueFullSeg]=useState(seguroMerToEdit?.remolqueFullSeg || 2);
    const [cargaSobredimensionadaSeg,setCargaSobredimensionadaSeg]=useState(seguroMerToEdit?.cargaSobredimensionadaSeg || 2);
    const [aseguraContenedorSeg,setAseguraContenedorSeg]=useState(2);
    const [fechaCoberturaSeg,setFechaCoberturaSeg]=useState(seguroMerToEdit?.fechaCoberturaSeg || '');
    const [horaCoberturaSeg,setHoraCoberturaSeg]=useState(seguroMerToEdit?.horaCoberturaSeg || '');
    const [fechaLlegadaSeg,setFechaLlegadaSeg]=useState(seguroMerToEdit?.fechaLlegadaSeg || '');  
    /* const [numCajaSeg,setNumCajaSeg]=useState(seguroMerToEdit?.numCajaSeg || '');
    const [calcularCajaSeg,setCalcularCajaSeg]=useState(seguroMerToEdit?.calcularCajaSeg || 2); */
    const [numContenedorUnoSeg,setNumContenedorUnoSeg]=useState(seguroMerToEdit?.numContenedorUnoSeg || '');
    const [idTipoContenedorUnoSeg,setIdTipoContenedorUnoSeg]=useState(seguroMerToEdit?.idTipoContenedorUnoSeg || -1);
    const [idCantidadContenedorUnoSeg,setIdCantidadContenedorUnoSeg]=useState(seguroMerToEdit?.idCantidadContenedorUnoSeg || -1);
    const [calcularContenedorUnoSeg,setCalcularContenedorUnoSeg]=useState(seguroMerToEdit?.calcularContenedorUnoSeg || 0);
    const [numContenedorDosSeg,setNumContenedorDosSeg]=useState(seguroMerToEdit?.numContenedorDosSeg || '');
    const [idTipoContenedorDosSeg,setIdTipoContenedorDosSeg]=useState(seguroMerToEdit?.idTipoContenedorDosSeg || -1);
    const [idCantidadContenedorDosSeg,setIdCantidadContenedorDosSeg]=useState(seguroMerToEdit?.idCantidadContenedorDosSeg || -1);
    const [calcularContenedorDosSeg,setCalcularContenedorDosSeg]=useState(seguroMerToEdit?.calcularContenedorDosSeg || 0);
    const [nomLineaTransporteSeg,setNomLineaTransporteSeg]=useState(seguroMerToEdit?.nomLineaTransporteSeg || '');
    const [idLineaTransporteSeg,setIdLineaTransporteSeg]=useState(seguroMerToEdit?.idLineaTransporteSeg || -1);
    const [idVehiculoSeg,setIdVehiculoSeg]=useState(seguroMerToEdit?.idVehiculoSeg || -1);
    const [placasSeg,setPlacasSeg]=useState(seguroMerToEdit?.placasSeg || '');
    const [marcaSeg,setMarcaSeg]=useState(seguroMerToEdit?.marcaSeg || '');
    const [serieSeg,setSerieSeg]=useState(seguroMerToEdit?.serieSeg || '');
    const [colorSeg,setColorSeg]=useState(seguroMerToEdit?.colorSeg || '');
    const [modeloSeg,setModeloSeg]=useState(seguroMerToEdit?.modeloSeg || '');
    //const [aceptoModeloSeg,setAceptoModeloSeg]=useState(seguroMerToEdit?.aceptoModeloSeg || 2);    
    //const [aceptoModeloBoolean,setAceptoModeloBoolean]=useState(seguroMerToEdit?.aceptoModeloSeg===1 ? true : false);          
    const [motorSeg,setMotorSeg]=useState(seguroMerToEdit?.motorSeg || '');
    const [nomChoferSeg,setNomChoferSeg]=useState(seguroMerToEdit?.nomChoferSeg || '');
    const [idTransporteSeg,setIdTransporteSeg]=useState(seguroMerToEdit?.idTransporteSeg || -1);
    const [idBuqueSeg,setIdBuqueSeg]=useState(seguroMerToEdit?.idBuqueSeg || null);
    const [buqueSeg,setBuqueSeg]=useState<tipoDataBuque | null>(null);
    const [numViajeBuqueSeg,setNumViajeBuqueSeg]=useState(seguroMerToEdit?.numViajeBuqueSeg || '');
    const [idEmbarqueSeg,setIdEmbarqueSeg]=useState(seguroMerToEdit?.idEmbarqueSeg || -1);
    const [tieneGpsSeg,setTieneGpsSeg]=useState(seguroMerToEdit?.tieneGpsSeg || 2);
    const [tieneGpsBoolean,setTieneGpsBoolean]=useState(seguroMerToEdit?.tieneGpsSeg===1 ? true : false);
    const [idTrasladoSeg,setIdTrasladoSeg]=useState(seguroMerToEdit?.idTrasladoSeg || -1);
    const [idPaisOrigenSeg,setIdPaisOrigenSeg]=useState(seguroMerToEdit?.idPaisOrigenSeg || null);
    const [paisOrigenSeg,setPaisOrigenSeg]=useState<tipoDataPais | null>(null);
    const [referenciaSeg,setReferenciaSeg]=useState(seguroMerToEdit?.referenciaSeg || '');
    const [idPaisOrigenCoberturaSeg,setIdPaisOrigenCoberturaSeg]=useState(seguroMerToEdit?.idPaisOrigenCoberturaSeg || null); 
    const [paisOrigenCoberturaSeg,setPaisOrigenCoberturaSeg]=useState<tipoDataPais | null>(null);
    const [idPaisDestinoCoberturaSeg,setIdPaisDestinoCoberturaSeg]=useState(seguroMerToEdit?.idPaisDestinoCoberturaSeg || null);
    const [paisDestinoCoberturaSeg,setPaisDestinoCoberturaSeg]=useState<tipoDataPais | null>(null);
    const [idEstadoOrigenCoberturaSeg,setIdEstadoOrigenCoberturaSeg]=useState(seguroMerToEdit?.idEstadoOrigenCoberturaSeg || null);
    const [estadoOrigenCoberturaSeg,setEstadoOrigenCoberturaSeg]=useState<tipoDataEstado | null>(null);
    const [idEstadoDestinoCoberturaSeg,setIdEstadoDestinoCoberturaSeg]=useState(seguroMerToEdit?.idEstadoDestinoCoberturaSeg || null);
    const [estadoDestinoCoberturaSeg,setEstadoDestinoCoberturaSeg]=useState<tipoDataEstado | null>(null);
    const [municipioOrigenCoberturaSeg,setMunicipioOrigenCoberturaSeg]=useState(seguroMerToEdit?.municipioOrigenCoberturaSeg || '');  
    const [municipioDestinoCoberturaSeg,setMunicipioDestinoCoberturaSeg]=useState(seguroMerToEdit?.municipioDestinoCoberturaSeg || '');  
    const [idPaisDestinoRedondoSeg,setIdPaisDestinoRedondoSeg]=useState(seguroMerToEdit?.idPaisDestinoRedondoSeg || null); 
    const [paisRedondoSeg,setPaisRedondoSeg]=useState<tipoDataPais | null>(null);
    const [idEstadoDestinoRedondoSeg,setIdEstadoDestinoRedondoSeg]=useState(seguroMerToEdit?.idEstadoDestinoRedondoSeg || null); 
    const [estadoRedondoSeg,setEstadoRedondoSeg]=useState<tipoDataEstado | null>(null);
    const [ciudadDestinoRedondoSeg,setCiudadDestinoRedondoSeg]=useState(seguroMerToEdit?.ciudadDestinoRedondoSeg || '');
    const [redondoSeg,setRedondoSeg]=useState(seguroMerToEdit?.redondoSeg || 2);
    const [redondoVar,setRedondoVar]=useState(
        seguroMerToEdit?.redondoSeg 
        ? seguroMerToEdit?.redondoSeg==1
            ? true
            : false
        : false
        || false
    );
    const [idUbicacionBienesSeg,setIdUbicacionBienesSeg]=useState(seguroMerToEdit?.idUbicacionBienesSeg || -1);  
    const [idPuertoCargaSeg,setIdPuertoCargaSeg]=useState(seguroMerToEdit?.idPuertoCargaSeg || null);  
    const [puertoCargaSeg,setPuertoCargaSeg]=useState<tipoDataPuerto | null>(null);
    const [idPuertoDescargaSeg,setIdPuertoDescargaSeg]=useState(seguroMerToEdit?.idPuertoDescargaSeg || null);    
    const [puertoDescargaSeg,setPuertoDescargaSeg]=useState<tipoDataPuerto | null>(null);
    const [rutaViajeSeg,setRutaViajeSeg]=useState(seguroMerToEdit?.rutaViajeSeg || '');  
    const [mercanciaSeg,setMercanciaSeg]=useState(seguroMerToEdit?.mercanciaSeg || '');  
    const [idMercanciaSeg,setIdMercanciaSeg]=useState(
        userNew.idPerfilU!=3
            ? seguroMerToEdit?.idMercanciaSeg
                ? seguroMerToEdit?.idMercanciaSeg
                : null
            : null
    ); 
    const [comoditiesIniSeg,setComoditiesIniSeg]=useState<tipoDataComodities | null>(null);  
    const [idEmpaqueSeg,setIdEmpaqueSeg]=useState(seguroMerToEdit?.idEmpaqueSeg || -1);  
    const [idMonedaSeg,setIdMonedaSeg]=useState(seguroMerToEdit?.idMonedaSeg || -1);  
    const [costoMercanciaSeg,setCostoMercanciaSeg]=useState(seguroMerToEdit?.costoMercanciaSeg || '');  
    const [incrementalOpcion,setIncrementalOpcion]=useState(seguroMerToEdit?.incrementalSeg ? true : false);
    const [isIncrementalOpcionImporte,setIsIncrementalOpcionImporte]=useState(false);
    const [incrementalFormSeg,setIncrementalFormSeg]=useState(seguroMerToEdit?.incrementalSeg || ''); 
    const [costoIncrementalMxnSeg,setcostoIncrementalMxnSeg]=useState(seguroMerToEdit?.costoIncrementalMxnSeg || 0); 
    const [costoIncrementaVar,setCostoIncrementaVar]=useState(seguroMerToEdit?.incrementalSeg ? seguroMerToEdit?.costoMercanciaMxnSeg : 0); 
    const [estadoMercanciaSeg,setEstadoMercanciaSeg]=useState(seguroMerToEdit?.estadoMercanciaSeg || 2);  
    const [seguroContratadoSeg,setSeguroContratadoSeg]=useState(seguroMerToEdit?.seguroContratadoSeg || 2);  
    //const [estatusSeguroContratado, setEstatusSeguroContratado] = useState(false);
    //const [idCarreteraSeg,setIdCarreteraSeg]=useState(seguroMerToEdit?.idCarreteraSeg || -1);
    const [observacionSeg,setObservacionSeg]=useState(seguroMerToEdit?.observacionSeg || '');  
    const [idClienteSeg,setIdClienteSeg]=useState(seguroMerToEdit?.idClienteSeg || -1);  
    const [idDomicilioClienteSeg,setIdDomicilioClienteSeg]=useState(seguroMerToEdit?.idDomicilioClienteSeg || -1);  
    const idTipoSolicitudSeg=Number(seguroMerToEdit?.idTipoSolicitudSeg || idTipoSolicitud);  

    //ABRIR VENTANAS MODALES DE CAPTURA
    const [isModalOpenClientesBase,setIsModalOpenClientesBase]=useState(false);
    const [isModalOpenBeneficiarios,setIsModalOpenBeneficiarios]=useState(false);
    const [isModalOpenLineasTransportistas,setIsModalOpenLineasTransportistas]=useState(false);
    const [isModalOpenVehiculos,setIsModalOpenVehiculos]=useState(false);
    const [isModalOpenTraslados,setIsModalOpenTraslados]=useState(false);
    const [isModalOpenMercancias,setIsModalOpenMercancias]=useState(false);
    const [isModalOpenEmpaques,setIsModalOpenEmpaques]=useState(false);
    //const [isModalOpenMonedas,setIsModalOpenMonedas]=useState(false);
    const [isModalOpenClientes,setIsModalOpenClientes]=useState(false);
    const [isModalOpenDomiciliosClientes,setIsModalOpenDomiciliosClientes]=useState(false);

    //BUSQUEDA PARA LOS COMBOBOX
    const [queryIdClienteBase, setQueryIdClienteBase] = useState<string>("");
    const [queryIdBeneficiario, setQueryIdBeneficiario] = useState<string>("");
    const [queryIdPaisOrigen, setQueryIdPaisOrigen] = useState<string>("");
    const [queryIdPaisOrigenCobertura, setQueryIdPaisOrigenCobertura] = useState<string>("");
    const [queryIdEstadoOrigenCobertura, setQueryIdEstadoOrigenCobertura] = useState<string>("");
    const [queryIdPaisDestinoCobertura, setQueryIdPaisDestinoCobertura] = useState<string>("");
    const [queryIdEstadoDestinoCobertura, setQueryIdEstadoDestinoCobertura] = useState<string>("");
    const [queryIdPaisRedondo, setQueryIdPaisRedondo] = useState<string>("");
    const [queryIdEstadoRedondo, setQueryIdEstadoRedondo] = useState<string>("");
    const [queryIdComoditiesSeg, setQueryIdComoditiesSeg] = useState<string>("");
    const [queryBuqueSeg, setQueryBuqueSeg] = useState<string>("");
    const [queryPuertoCargaSeg, setQueryPuertoCargaSeg] = useState<string>("");
    const [queryPuertoDescargaSeg, setQueryPuertoDescargaSeg] = useState<string>("");

    //DATO SELECCIONADO DEL COMBOBOX
    const [estadoOrigenSeleccionado, setEstadoOrigenSeleccionado] = useState<tipoDataEstado[]>(sinEstado);
    const [estadoDestinoSeleccionado, setEstadoDestinoSeleccionado] = useState<tipoDataEstado[]>(sinEstado);
    const [estadoRedondoSeleccionado, setEstadoRedondoSeleccionado] = useState<tipoDataEstado[]>(sinEstado);

    //CAMPOS VISIBLES DE CAPTURA
    const [isVisibleContenedorUno, setIsVisibleContenedorUno] = useState(Number(seguroMerToEdit?.idCargaViajaSeg)>0 ? true : false);
    const [isVisiblePreguntaContenedorUno, setIsVisiblePreguntaContenedorUno] = useState(false);
    const [isVisibleContenedorDos, setIsVisibleContenedorDos] = useState(seguroMerToEdit?.remolqueFullSeg==1 ? true : false);
    const [isVisiblePreguntaContenedorDos, setIsVisiblePreguntaContenedorDos] = useState(false);
    const [isVisibleDatosBuque, setIsVisibleDatosBuque] = useState(false);
    const [isVisiblePuertos, setIsVisiblePuertos] = useState(false);
    const [isVisiblePreguntaGuia, setIsVisiblePreguntaGuia] = useState(false);
    const [preguntaGuia, setPreguntaGuia] = useState(false);
    const [preguntaContenedorUno, setPreguntaContenedorUno] = useState(false);
    const [preguntaContenedorDos, setPreguntaContenedorDos] = useState(false);

    const [tiposContenedorUno, setTiposContenedorUno] = useState<tipoDataContenedor[] | null>(null);
    const [sumasAseguradasContenedorUno, setSumasAseguradasContenedorUno] = useState<tipoDataCantidadContenedor[] | null>(null);
    const [tiposContenedorDos, setTiposContenedorDos] = useState<tipoDataContenedor[] | null>(null);
    const [sumasAseguradasContenedorDos, setSumasAseguradasContenedorDos] = useState<tipoDataCantidadContenedor[] | null>(null);
    const idEstatusSeg=seguroMerToEdit?.idEstatusSeg || 0
    const idSeguroSafeLinkSeg=seguroMerToEdit?.idSeguroSafeLinkSeg || 0

    //VARIABLE PARA SABER QUE SOLO SE AGREGARA UNO, ESTE ES UTIL EN CONTENEDOR
    /* const [inputs, setInputs] = useState([{ id: 1, numContenedorSeg: '', numGuiaSeg: '', idContenedorSeg: -1}]); */

    //ESTADO DE ERRORES
    const [errorMessages, setErrorMessages] = useState(errorMessage);

    //DATOS EXTRA
    const fechaActual = new Date();
    const anoActual = fechaActual.getFullYear();
    const today = new Date().toLocaleDateString('en-CA');  

    //VERIFICAMOS SI EXISTE EL NUMERO DE GUIA EN OTRA SOLICITUD
    const varifyGuiaExiste = (guia:string) => {
        let seguroGuia

        if(seguroMerToEdit?.idSeguro){
            seguroGuia=seguros.find((seguro)=>(seguro.numGuiaSeg===guia && seguro.idSeguro!=seguroMerToEdit?.idSeguro));
        }else{
            seguroGuia=seguros.find((seguro)=>(seguro.numGuiaSeg===guia));
        }
        

        if(seguroGuia){
            verifyGuiaExiste(String(seguroGuia.fechaAltaSeg))
            setIsVisiblePreguntaGuia(true)
        }else{
            setIsVisiblePreguntaGuia(false)
        }
    };

    /* const handleAceptaModelo = (valor:boolean) => {
        setAceptoModeloBoolean(valor);
        valor==true ? setAceptoModeloSeg(1) : setAceptoModeloSeg(2)
    };  */

    const handleTieneGps = (valor:boolean) => {
        setTieneGpsBoolean(valor);
        valor==true ? setTieneGpsSeg(1) : setTieneGpsSeg(2)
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

    const verificarTiempoTranscurrido = (horaSelect:any) => {
        
        const horaActual = new Date(); // Obtiene la hora actual
        
        const horaIni=formatToTime(horaActual);        
        const [hoursIni, minutesIni] = horaIni.split(':').map(Number);
        const totalMillisecondsIni = (hoursIni * 3600000) + (minutesIni * 60000);

        const [hours, minutes] = horaSelect.split(':').map(Number);
        const totalMilliseconds = (hours * 3600000) + (minutes * 60000);

        const diferenciaEnMilisegundos = totalMilliseconds - totalMillisecondsIni;
        setHoraCoberturaSeg(horaSelect);

        const error: ErrorMessage = {
            idClienteBaseSegErr:"",
            idBeneficiarioSegErr: "",
            nomBeneficiarioDosSegErr: "",
            numGuiaSegErr: "",
            idCargaViajaSegErr: "",
            remolqueFullSegErr: "",
            cargaSobredimensionadaSegErr: "",
            aseguraContenedorSegErr: "",
            fechaCoberturaSegErr: "",
            horaCoberturaSegErr: "",
            numCajaSegErr: "",
            numContenedorUnoSegErr: "",
            idTipoContenedorUnoSegErr: "",
            numContenedorDosSegErr: "",
            idTipoContenedorDosSegErr: "",
            nomLineaTransporteSegErr: "",
            idLineaTransporteSegErr: "",
            idVehiculoSegErr: "",
            placasSegErr: "",
            marcaSegErr: "",
            serieSegErr: "",
            colorSegErr: "",
            modeloSegErr: "",
            aceptoModeloSegErr:"",
            motorSegErr: "",
            nomChoferSegErr: "",
            idTransporteSegErr: "",
            idBuqueSegErr: "",
            numViajeBuqueSegErr: "",
            idEmbarqueSegErr: "",
            tieneGpsSegErr: "",
            idTrasladoSegErr: "",
            idPaisOrigenSegErr: "",
            referenciaSegErr: "",
            idPaisOrigenCoberturaSegErr: "",
            idPaisDestinoCoberturaSegErr: "",
            idEstadoOrigenCoberturaSegErr: "",
            idEstadoDestinoCoberturaSegErr: "",
            municipioOrigenCoberturaSegErr: "",
            municipioDestinoCoberturaSegErr: "",
            idUbicacionBienesSegErr: "",
            idPuertoCargaSegErr: "",
            idPuertoDescargaSegErr: "",
            rutaViajeSegErr: "",
            mercanciaSegErr: "",
            idMercanciaSegErr: "",
            idEmpaqueSegErr: "",
            fechaLlegadaSegErr: "",
            idMonedaSegErr: "",
            costoMercanciaSegErr: "",
            incrementalFormSegErr: "",
            estadoMercanciaSegErr: "",
            seguroContratadoSegErr: "",
            observacionSegErr: "",
            idClienteSegErr: "",
            idDomicilioClienteSegErr: "",
            idPaisDestinoRedondoSegErr: "",
            idEstadoDestinoRedondoSegErr: "",
            idCiudadDestinoRedondoSegErr: "",
            calcularContenedorUnoSegErr: "",
            calcularContenedorDosSegErr: "",
            preguntaContenedorUnoErr: "",
            preguntaContenedorDosErr: "",
    
    preguntaGuiaErr: "",
        }; 
        
        // Una hora equivale a 60 minutos * 60 segundos * 1000 milisegundos = 3,600,000 ms
        const UNA_HORA_EN_MILISEGUNDOS = 60 * 60 * 1000;

        if (today === fechaCoberturaSeg){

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
                    numGuiaSegErr: "",
                    idCargaViajaSegErr: "",
                    remolqueFullSegErr: "",
                    cargaSobredimensionadaSegErr: "",
                    aseguraContenedorSegErr: "",
                    fechaCoberturaSegErr: "",
                    horaCoberturaSegErr: "",
                    numCajaSegErr: "",
                    numContenedorUnoSegErr: "",
                    idTipoContenedorUnoSegErr: "",
                    numContenedorDosSegErr: "",
                    idTipoContenedorDosSegErr: "",
                    nomLineaTransporteSegErr: "",
                    idLineaTransporteSegErr: "",
                    idVehiculoSegErr: "",
                    placasSegErr: "",
                    marcaSegErr: "",
                    serieSegErr: "",
                    colorSegErr: "",
                    modeloSegErr: "",
                    aceptoModeloSegErr:"",
                    motorSegErr: "",
                    nomChoferSegErr: "",
                    idTransporteSegErr: "",
                    idBuqueSegErr: "",
                    numViajeBuqueSegErr: "",
                    idEmbarqueSegErr: "",
                    tieneGpsSegErr: "",
                    idTrasladoSegErr: "",
                    idPaisOrigenSegErr: "",
                    referenciaSegErr: "",
                    idPaisOrigenCoberturaSegErr: "",
                    idPaisDestinoCoberturaSegErr: "",
                    idEstadoOrigenCoberturaSegErr: "",
                    idEstadoDestinoCoberturaSegErr: "",
                    municipioOrigenCoberturaSegErr: "",
                    municipioDestinoCoberturaSegErr: "",
                    idUbicacionBienesSegErr: "",
                    idPuertoCargaSegErr: "",
                    idPuertoDescargaSegErr: "",
                    rutaViajeSegErr: "",
                    mercanciaSegErr: "",
                    idMercanciaSegErr: "",
                    idEmpaqueSegErr: "",
                    fechaLlegadaSegErr: "",
                    idMonedaSegErr: "",
                    costoMercanciaSegErr: "",
                    incrementalFormSegErr: "",
                    estadoMercanciaSegErr: "",
                    seguroContratadoSegErr: "",
                    observacionSegErr: "",
                    idClienteSegErr: "",
                    idDomicilioClienteSegErr: "",
                    idPaisDestinoRedondoSegErr: "",
                    idEstadoDestinoRedondoSegErr: "",
                    idCiudadDestinoRedondoSegErr: "",
                    calcularContenedorUnoSegErr: "",
                    calcularContenedorDosSegErr: "",
                    preguntaContenedorUnoErr: "",
                    preguntaContenedorDosErr: "",
            
    preguntaGuiaErr: "",
                }; 
                setErrorMessages(sinError); 
                return true;
            }

        }else{

            const sinError: ErrorMessage = {
                idClienteBaseSegErr:"",
                idBeneficiarioSegErr: "",
                nomBeneficiarioDosSegErr: "",
                numGuiaSegErr: "",
                idCargaViajaSegErr: "",
                remolqueFullSegErr: "",
                cargaSobredimensionadaSegErr: "",
                aseguraContenedorSegErr: "",
                fechaCoberturaSegErr: "",
                horaCoberturaSegErr: "",
                numCajaSegErr: "",
                numContenedorUnoSegErr: "",
                idTipoContenedorUnoSegErr: "",
                numContenedorDosSegErr: "",
                idTipoContenedorDosSegErr: "",
                nomLineaTransporteSegErr: "",
                idLineaTransporteSegErr: "",
                idVehiculoSegErr: "",
                placasSegErr: "",
                marcaSegErr: "",
                serieSegErr: "",
                colorSegErr: "",
                modeloSegErr: "",
                aceptoModeloSegErr:"",
                motorSegErr: "",
                nomChoferSegErr: "",
                idTransporteSegErr: "",
                idBuqueSegErr: "",
                numViajeBuqueSegErr: "",
                idEmbarqueSegErr: "",
                tieneGpsSegErr: "",
                idTrasladoSegErr: "",
                idPaisOrigenSegErr: "",
                referenciaSegErr: "",
                idPaisOrigenCoberturaSegErr: "",
                idPaisDestinoCoberturaSegErr: "",
                idEstadoOrigenCoberturaSegErr: "",
                idEstadoDestinoCoberturaSegErr: "",
                municipioOrigenCoberturaSegErr: "",
                municipioDestinoCoberturaSegErr: "",
                idUbicacionBienesSegErr: "",
                idPuertoCargaSegErr: "",
                idPuertoDescargaSegErr: "",
                rutaViajeSegErr: "",
                mercanciaSegErr: "",
                idMercanciaSegErr: "",
                idEmpaqueSegErr: "",
                fechaLlegadaSegErr: "",
                idMonedaSegErr: "",
                costoMercanciaSegErr: "",
                incrementalFormSegErr: "",
                estadoMercanciaSegErr: "",
                seguroContratadoSegErr: "",
                observacionSegErr: "",
                idClienteSegErr: "",
                idDomicilioClienteSegErr: "",
                idPaisDestinoRedondoSegErr: "",
                idEstadoDestinoRedondoSegErr: "",
                idCiudadDestinoRedondoSegErr: "",
                calcularContenedorUnoSegErr: "",
                calcularContenedorDosSegErr: "",
                preguntaContenedorUnoErr: "",
                preguntaContenedorDosErr: "",
        
    preguntaGuiaErr: "",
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

    const filterIdPaisOrigen = useMemo(() => {
        if (!queryIdPaisOrigen) return paises.slice(0, 10);
        if (queryIdPaisOrigen.length>2){
            return paises.filter(p =>
                p.nomPais?.toUpperCase().includes(queryIdPaisOrigen.toUpperCase())
            );
        }else{
            return sinPais;
        }
    }, [queryIdPaisOrigen, paises]);

    const selectIdPaisOrigen = (valor:any) => {
        if(valor){
            setPaisOrigenSeg(valor);
            setIdPaisOrigenSeg(valor.idPais);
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
                //REDONDO
                setEstadoRedondoSeg(valor);
                setIdEstadoDestinoRedondoSeg(valor.idEstado);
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

    const filterIdComoditiesSeg = useMemo(() => {
        if (!queryIdComoditiesSeg) return comodities;
        return comodities.filter(p =>
            p.nomComodity?.toUpperCase().includes(queryIdComoditiesSeg.toUpperCase())
        );
        
    }, [queryIdComoditiesSeg, comodities]);

    const selectIdComodities = (valor:any) => {
        if(valor){
            setComoditiesIniSeg(valor);
            setIdMercanciaSeg(valor.idComodity);
        }
    }; 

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

    /* CERRAMOS LA VENTANA MODAL DE LINEA TRANSPORTISTA */
    const closeModalLineasTransportistas=()=>{
        setIsModalOpenLineasTransportistas(false);
        getLineasTransporte();
    }
    
    /* ABRIMOS LA VENTANA MODAL DE LINEA TRANSPORTISTA*/
    const openAddModalLineasTransportistas = (e:React.FormEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsModalOpenLineasTransportistas(true);
    }; 

    /* CERRAMOS LA VENTANA MODAL DE VEHICULOS */
    const closeModalVehiculos=()=>{
        setIsModalOpenVehiculos(false);
        getVehiculos();
    }
    
    /* ABRIMOS LA VENTANA MODAL DE VEHICULOS*/
    const openAddModalVehiculos = (e:React.FormEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsModalOpenVehiculos(true);
    }; 

    /* CERRAMOS LA VENTANA MODAL DE TRASLADOS */
    const closeModalTraslados=()=>{
        setIsModalOpenTraslados(false);
        getTraslados();
    }
    
    /* ABRIMOS LA VENTANA MODAL DE TRASLADOS*/
    const openAddModalTraslados = (e:React.FormEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsModalOpenTraslados(true);
    }; 

    /* CERRAMOS LA VENTANA MODAL DE MERCANCIAS */
    const closeModalMercancias=()=>{
        setIsModalOpenMercancias(false);
    }
    
    /* ABRIMOS LA VENTANA MODAL DE MERCANCIAS*/
    /* const openAddModalMercancias = (e:React.FormEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsModalOpenMercancias(true);
    };  */

    /* CERRAMOS LA VENTANA MODAL DE EMPAQUES */
    const closeModalEmpaques=()=>{
        setIsModalOpenEmpaques(false);
        getEmpaques();
    }
    
    /* ABRIMOS LA VENTANA MODAL DE EMPAQUES*/
    const openAddModalEmpaques = (e:React.FormEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsModalOpenEmpaques(true);
    }; 

    /* CERRAMOS LA VENTANA MODAL DE MONEDAS */
    /* const closeModalMonedas=()=>{
        setIsModalOpenMonedas(false);
        getMonedas(2);
    } */
    
    /* ABRIMOS LA VENTANA MODAL DE MONEDAS*/
    /* const openAddModalMonedas = (e:React.FormEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsModalOpenMonedas(true);
    };  */
    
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

        if (idClienteSeg==-1){
            //error.idClienteSegErr = "Campo obligatorio";
            errorMessage.idClienteSegErr = "Campo obligatorio";
            //setErrorMessages(error);
            setErrorMessages(errorMessage);
        } else{

            errorMessage.idClienteSegErr = "";
            //setErrorMessages(sinError);
            setErrorMessages(errorMessage);

            setIsModalOpenDomiciliosClientes(true);
        }
        
    }; 

    const handleVerificarModelo = (modeloVehiculo:number) => {

        /* if (modeloVehiculo<anoActual-29){
            errorMessage.modeloSegErr = "Modelo mayor a 29 años";
            setErrorMessages(errorMessage);
        }else  */if(modeloVehiculo>anoActual){
            errorMessage.modeloSegErr = "Modelo incorrecto";
            setErrorMessages(errorMessage);
        } else{
            errorMessage.modeloSegErr = "";
            setErrorMessages(errorMessage);
        }
    };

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

            setIsVisibleContenedorUno(true);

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

            setIsVisibleContenedorUno(true);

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

            setIsVisibleContenedorUno(true);

        }else{
            setIsVisibleContenedorUno(false);
            setTiposContenedorUno(null)
            setSumasAseguradasContenedorUno(null)
            setIdTipoContenedorUnoSeg(-1)
            setIdCantidadContenedorUnoSeg(-1)
            setCalcularContenedorUnoSeg(-1)
            setNumContenedorUnoSeg('')
            setIsVisibleContenedorDos(false);
            setTiposContenedorDos(null)
            setSumasAseguradasContenedorDos(null)
            setIdTipoContenedorDosSeg(-1)
            setCalcularContenedorDosSeg(-1)
            setNumContenedorDosSeg('')
            setIdCargaViajaDosSeg(-1)
            setRemolqueFullSeg(2)
            setIsVisiblePreguntaContenedorUno(false)
            setPreguntaContenedorUno(false)
        }

        
        setIdCargaViajaSeg(valor);
    };

    //SI PONE CONTENEDOR SECO, REFRIGERADO O ISOTANQUE SE MUESTRA
    const handleAseguraContenedorDos = (valor:number) => {

        //SECO
        if(valor===1){

            setIdTipoContenedorDosSeg(-1)
            setIdCantidadContenedorDosSeg(-1)
            setCalcularContenedorDosSeg(-1)

            const tipoContenedor = contenedoresSafe.filter(
                (item) => item.idTipoContenedorC === valor
            )

            setTiposContenedorDos(tipoContenedor)
            
            const sumasAseguradas = cantidadContenedor.filter(
                (item) => item.idTipoContenedorCC === valor && item.idMonedaCC===2 && item.idProveedorCC===2
            )
            setSumasAseguradasContenedorDos(sumasAseguradas)

            setIsVisibleContenedorDos(true);

        //REFRIGERADO
        }else if(valor==2){
            
            setIdTipoContenedorDosSeg(-1)
            setIdCantidadContenedorDosSeg(-1)
            setCalcularContenedorDosSeg(-1)

            const tipoContenedor = contenedoresSafe.filter(
                (item) => item.idTipoContenedorC === valor
            )

            setTiposContenedorDos(tipoContenedor)

            const sumasAseguradas = cantidadContenedor.filter(
                (item) => item.idTipoContenedorCC === 4 && item.idMonedaCC===2 && item.idProveedorCC===2
            )
            setSumasAseguradasContenedorDos(sumasAseguradas)

            setIsVisibleContenedorDos(true);

        //ISOTANQUE
        }else if(valor==3){
            
            setIdTipoContenedorDosSeg(-1)
            setIdCantidadContenedorDosSeg(-1)
            setCalcularContenedorDosSeg(-1)

            const tipoContenedor = contenedoresSafe.filter(
                (item) => item.idTipoContenedorC === valor
            )

            setTiposContenedorDos(tipoContenedor)

            const sumasAseguradas = cantidadContenedor.filter(
                (item) => item.idTipoContenedorCC === 5 && item.idMonedaCC===2 && item.idProveedorCC===2
            )
            setSumasAseguradasContenedorDos(sumasAseguradas)

            setIsVisibleContenedorDos(true);

        }else{
            setTiposContenedorDos(null)
            setSumasAseguradasContenedorDos(null)
            setIdTipoContenedorDosSeg(-1)
            setIdCantidadContenedorDosSeg(-1)
            setCalcularContenedorDosSeg(-1)
            setNumContenedorDosSeg('')
            setIsVisiblePreguntaContenedorDos(false)
            setPreguntaContenedorDos(false)
        }

        
        setIdCargaViajaDosSeg(valor);
    };

    //CALCULAMOS EL COSTO DE LOS CONTENEDORES
    const handleCalcularContenedor = (valor:number,contenedor:number) =>{

        const sumaAsegurada = cantidadContenedor.find(
            (item) => item.idCantidadContenedor === valor
        )

        if(contenedor==1){
            setCalcularContenedorUnoSeg(Number(sumaAsegurada?.sumaAseguradaCC))
            setIdCantidadContenedorUnoSeg(valor)
        }else{
            setCalcularContenedorDosSeg(Number(sumaAsegurada?.sumaAseguradaCC))
            setIdCantidadContenedorDosSeg(valor)
        }

    }

    //SI ES FULL SE MUESTRA EL CONTENEDOR DOS
    const handleContenedorDos = (valor:number) => {

        //SI
        if(valor===1){
            setIsVisibleContenedorDos(true);
        //NO
        }else{
            setIsVisibleContenedorDos(false);
            setTiposContenedorDos(null)
            setSumasAseguradasContenedorDos(null)
            setIdTipoContenedorDosSeg(-1)
            setCalcularContenedorDosSeg(-1)
            setNumContenedorDosSeg('')
            setIdCargaViajaDosSeg(-1)
            setIsVisiblePreguntaContenedorDos(false)
            setPreguntaContenedorDos(false)
        }

        setRemolqueFullSeg(valor);
    };

    //CORROBORAR SI EL TIPO DE CONTENEDOR ES SECO O REFRIGERADO
    /* const verificarTipoContenedor = (idContenedor:number,numContenedor:number) => {

        const tipoContenedor:any=contenedores.find((contenedor)=>(contenedor.idContenedor===idContenedor));

        //CONTENEDOR UNO
        if(numContenedor===1){
            setIdTipoContenedorUnoSeg(idContenedor);

            if(tipoContenedor.idTipoContenedorC===1){
                setIsVisibleContenedorSecoUno(true);
            }else{
                setIsVisibleContenedorSecoUno(false);
            } 
        //CONTEENDOR DOS
        }else{
            setIdTipoContenedorDosSeg(idContenedor);

            if(tipoContenedor.idTipoContenedorC===1){
                setIsVisibleContenedorSecoDos(true);
            }else{
                setIsVisibleContenedorSecoDos(false);
            }
        }
    }; */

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

    /* const handleEstatusEmbarque = (valor:number) => {
        setEstadoMercanciaSeg(valor);
        if(valor===1){
            setSeguroContratadoSeg(1);
            //setEstatusSeguroContratado(!estatusSeguroContratado);
        }else{
            setSeguroContratadoSeg(2);
            //setEstatusSeguroContratado(!estatusSeguroContratado);
        }
        
    }; */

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

    const handleValidarNumContenedor = async (numContenedor:string,contenedor:number) => {
        const validateNumContenedor=validarNumeroContenedor(numContenedor);

        const error: ErrorMessage = {
            idClienteBaseSegErr:"",
            idBeneficiarioSegErr: "",
            nomBeneficiarioDosSegErr: "",
            numGuiaSegErr: "",
            idCargaViajaSegErr: "",
            remolqueFullSegErr: "",
            cargaSobredimensionadaSegErr: "",
            aseguraContenedorSegErr: "",
            fechaCoberturaSegErr: "",
            horaCoberturaSegErr: "",
            numCajaSegErr: "",
            numContenedorUnoSegErr: "",
            idTipoContenedorUnoSegErr: "",
            numContenedorDosSegErr: "",
            idTipoContenedorDosSegErr: "",
            nomLineaTransporteSegErr: "",
            idLineaTransporteSegErr: "",
            idVehiculoSegErr: "",
            placasSegErr: "",
            marcaSegErr: "",
            serieSegErr: "",
            colorSegErr: "",
            modeloSegErr: "",
            aceptoModeloSegErr:"",
            motorSegErr: "",
            nomChoferSegErr: "",
            idTransporteSegErr: "",
            idBuqueSegErr: "",
            numViajeBuqueSegErr: "",
            idEmbarqueSegErr: "",
            tieneGpsSegErr: "",
            idTrasladoSegErr: "",
            idPaisOrigenSegErr: "",
            referenciaSegErr: "",
            idPaisOrigenCoberturaSegErr: "",
            idPaisDestinoCoberturaSegErr: "",
            idEstadoOrigenCoberturaSegErr: "",
            idEstadoDestinoCoberturaSegErr: "",
            municipioOrigenCoberturaSegErr: "",
            municipioDestinoCoberturaSegErr: "",
            idUbicacionBienesSegErr: "",
            idPuertoCargaSegErr: "",
            idPuertoDescargaSegErr: "",
            rutaViajeSegErr: "",
            mercanciaSegErr: "",
            idMercanciaSegErr: "",
            idEmpaqueSegErr: "",
            fechaLlegadaSegErr: "",
            idMonedaSegErr: "",
            costoMercanciaSegErr: "",
            incrementalFormSegErr: "",
            estadoMercanciaSegErr: "",
            seguroContratadoSegErr: "",
            observacionSegErr: "",
            idClienteSegErr: "",
            idDomicilioClienteSegErr: "",
            idPaisDestinoRedondoSegErr: "",
            idEstadoDestinoRedondoSegErr: "",
            idCiudadDestinoRedondoSegErr: "",
            calcularContenedorUnoSegErr: "",
            calcularContenedorDosSegErr: "",
            preguntaContenedorUnoErr: "",
            preguntaContenedorDosErr: "",
    
    preguntaGuiaErr: "",
        }; 

        if (validateNumContenedor==false && contenedor===1){
            error.numContenedorUnoSegErr = "Contenedor incorrecto";
            setErrorMessages(error); 
        }else if (validateNumContenedor==false && contenedor===2){
            error.numContenedorDosSegErr = "Contenedor incorrecto";
            setErrorMessages(error); 
        }else{
            const sinError: ErrorMessage = {
                idClienteBaseSegErr:"",
                idBeneficiarioSegErr: "",
                nomBeneficiarioDosSegErr: "",
                numGuiaSegErr: "",
                idCargaViajaSegErr: "",
                remolqueFullSegErr: "",
                cargaSobredimensionadaSegErr: "",
                aseguraContenedorSegErr: "",
                fechaCoberturaSegErr: "",
                horaCoberturaSegErr: "",
                numCajaSegErr: "",
                numContenedorUnoSegErr: "",
                idTipoContenedorUnoSegErr: "",
                numContenedorDosSegErr: "",
                idTipoContenedorDosSegErr: "",
                nomLineaTransporteSegErr: "",
                idLineaTransporteSegErr: "",
                idVehiculoSegErr: "",
                placasSegErr: "",
                marcaSegErr: "",
                serieSegErr: "",
                colorSegErr: "",
                modeloSegErr: "",
                aceptoModeloSegErr:"",
                motorSegErr: "",
                nomChoferSegErr: "",
                idTransporteSegErr: "",
                idBuqueSegErr: "",
                numViajeBuqueSegErr: "",
                idEmbarqueSegErr: "",
                tieneGpsSegErr: "",
                idTrasladoSegErr: "",
                idPaisOrigenSegErr: "",
                referenciaSegErr: "",
                idPaisOrigenCoberturaSegErr: "",
                idPaisDestinoCoberturaSegErr: "",
                idEstadoOrigenCoberturaSegErr: "",
                idEstadoDestinoCoberturaSegErr: "",
                municipioOrigenCoberturaSegErr: "",
                municipioDestinoCoberturaSegErr: "",
                idUbicacionBienesSegErr: "",
                idPuertoCargaSegErr: "",
                idPuertoDescargaSegErr: "",
                rutaViajeSegErr: "",
                mercanciaSegErr: "",
                idMercanciaSegErr: "",
                idEmpaqueSegErr: "",
                fechaLlegadaSegErr: "",
                idMonedaSegErr: "",
                costoMercanciaSegErr: "",
                incrementalFormSegErr: "",
                estadoMercanciaSegErr: "",
                seguroContratadoSegErr: "",
                observacionSegErr: "",
                idClienteSegErr: "",
                idDomicilioClienteSegErr: "",
                idPaisDestinoRedondoSegErr: "",
                idEstadoDestinoRedondoSegErr: "",
                idCiudadDestinoRedondoSegErr: "",
                calcularContenedorUnoSegErr: "",
                calcularContenedorDosSegErr: "",
                preguntaContenedorUnoErr: "",
                preguntaContenedorDosErr: "",
        
    preguntaGuiaErr: "",
            };

            setErrorMessages(sinError);

            let existeNumContenedor:tipoDataSeguro | null
            if(seguroMerToEdit?.idSeguro){
                existeNumContenedor=seguros.find((seguro)=>(seguro.numContenedorUnoSeg===numContenedor || seguro.numContenedorDosSeg===numContenedor) && seguro.idSeguro!=seguroMerToEdit?.idSeguro) || null;
            }else{
                existeNumContenedor=seguros.find((seguro)=>(seguro.numContenedorUnoSeg===numContenedor || seguro.numContenedorDosSeg===numContenedor)) || null;
            }

            if(existeNumContenedor!=null){
                if(contenedor===1){
                    setIsVisiblePreguntaContenedorUno(true)
                }else{
                    setIsVisiblePreguntaContenedorDos(true)
                }

                await verifyNumContenedor(String(existeNumContenedor?.fechaAltaSeg));
            }else{
                if(contenedor===1){
                    setIsVisiblePreguntaContenedorUno(false)
                    setPreguntaContenedorUno(false)
                }else{
                    setIsVisiblePreguntaContenedorDos(false)
                    setPreguntaContenedorDos(false)
                }
            }

        }
    };

    //INCREMENTAL
    const handleVerificarPorcentaje = (valor:number) => {
        const error: ErrorMessage = {
            idClienteBaseSegErr:"",
            idBeneficiarioSegErr:"",
            nomBeneficiarioDosSegErr:"",
            numGuiaSegErr:"",
            idCargaViajaSegErr:"",
            remolqueFullSegErr:"",
            cargaSobredimensionadaSegErr:"",
            aseguraContenedorSegErr:"",
            fechaCoberturaSegErr:"",
            horaCoberturaSegErr:"",
            numCajaSegErr:"",
            numContenedorUnoSegErr:"",
            idTipoContenedorUnoSegErr:"",
            numContenedorDosSegErr:"",
            idTipoContenedorDosSegErr:"",
            nomLineaTransporteSegErr:"",
            idLineaTransporteSegErr:"",
            idVehiculoSegErr:"",
            placasSegErr:"",
            marcaSegErr:"",
            serieSegErr:"",
            colorSegErr:"",
            modeloSegErr:"",
            aceptoModeloSegErr:"",
            motorSegErr:"",
            nomChoferSegErr:"",
            idTransporteSegErr:"",
            idBuqueSegErr:"",
            numViajeBuqueSegErr:"",
            idEmbarqueSegErr:"",
            tieneGpsSegErr:"",
            idTrasladoSegErr:"",
            idPaisOrigenSegErr:"",
            referenciaSegErr:"",
            idPaisOrigenCoberturaSegErr:"",
            idPaisDestinoCoberturaSegErr:"",
            idEstadoOrigenCoberturaSegErr:"",
            idEstadoDestinoCoberturaSegErr:"",
            municipioOrigenCoberturaSegErr:"",
            municipioDestinoCoberturaSegErr:"",
            idUbicacionBienesSegErr:"",
            idPuertoCargaSegErr:"",
            idPuertoDescargaSegErr:"",
            rutaViajeSegErr:"",
            mercanciaSegErr:"",
            idMercanciaSegErr:"",
            idEmpaqueSegErr:"",
            fechaLlegadaSegErr:"",
            idMonedaSegErr:"",
            costoMercanciaSegErr:"",
            incrementalFormSegErr: "",
            estadoMercanciaSegErr:"",
            seguroContratadoSegErr:"",
            observacionSegErr:"",
            idClienteSegErr:"",
            idDomicilioClienteSegErr:"",
            idPaisDestinoRedondoSegErr: "",
            idEstadoDestinoRedondoSegErr: "",
            idCiudadDestinoRedondoSegErr: "",
            calcularContenedorUnoSegErr: "",
            calcularContenedorDosSegErr: "",
            preguntaContenedorUnoErr: "",
            preguntaContenedorDosErr: "",
    
    preguntaGuiaErr: "",
        };

        if(!valor){
            setCostoIncrementaVar(0)
            error.incrementalFormSegErr = "Campo obligatorio";
            setErrorMessages(error); 
            return false;
        }else{
            if(valor<1){
                setCostoIncrementaVar(0)
                error.incrementalFormSegErr = "No puede ser menor de 1";
                setErrorMessages(error); 
                return false;
            }else{
                //ES PORCENTAJE
                if(!isIncrementalOpcionImporte){
                    if(valor>100){
                        setCostoIncrementaVar(0)
                        error.incrementalFormSegErr = "En porcentaje no puede ser mayor de 100";
                        setErrorMessages(error); 
                        return false;
                    }else{
                        const sinError: ErrorMessage = {
                            idClienteBaseSegErr:"",
                            idBeneficiarioSegErr: "",
                            nomBeneficiarioDosSegErr: "",
                            numGuiaSegErr: "",
                            idCargaViajaSegErr: "",
                            remolqueFullSegErr: "",
                            cargaSobredimensionadaSegErr: "",
                            aseguraContenedorSegErr: "",
                            fechaCoberturaSegErr: "",
                            horaCoberturaSegErr: "",
                            numCajaSegErr: "",
                            numContenedorUnoSegErr: "",
                            idTipoContenedorUnoSegErr: "",
                            numContenedorDosSegErr: "",
                            idTipoContenedorDosSegErr: "",
                            nomLineaTransporteSegErr: "",
                            idLineaTransporteSegErr: "",
                            idVehiculoSegErr: "",
                            placasSegErr: "",
                            marcaSegErr: "",
                            serieSegErr: "",
                            colorSegErr: "",
                            modeloSegErr: "",
                            aceptoModeloSegErr:"",
                            motorSegErr: "",
                            nomChoferSegErr: "",
                            idTransporteSegErr: "",
                            idBuqueSegErr: "",
                            numViajeBuqueSegErr: "",
                            idEmbarqueSegErr: "",
                            tieneGpsSegErr: "",
                            idTrasladoSegErr: "",
                            idPaisOrigenSegErr: "",
                            referenciaSegErr: "",
                            idPaisOrigenCoberturaSegErr: "",
                            idPaisDestinoCoberturaSegErr: "",
                            idEstadoOrigenCoberturaSegErr: "",
                            idEstadoDestinoCoberturaSegErr: "",
                            municipioOrigenCoberturaSegErr: "",
                            municipioDestinoCoberturaSegErr: "",
                            idUbicacionBienesSegErr: "",
                            idPuertoCargaSegErr: "",
                            idPuertoDescargaSegErr: "",
                            rutaViajeSegErr: "",
                            mercanciaSegErr: "",
                            idMercanciaSegErr: "",
                            idEmpaqueSegErr: "",
                            fechaLlegadaSegErr: "",
                            idMonedaSegErr: "",
                            costoMercanciaSegErr: "",
                            incrementalFormSegErr: "",
                            estadoMercanciaSegErr: "",
                            seguroContratadoSegErr: "",
                            observacionSegErr: "",
                            idClienteSegErr: "",
                            idDomicilioClienteSegErr: "",
                            idPaisDestinoRedondoSegErr: "",
                            idEstadoDestinoRedondoSegErr: "",
                            idCiudadDestinoRedondoSegErr: "",
                            calcularContenedorUnoSegErr: "",
                            calcularContenedorDosSegErr: "",
                            preguntaContenedorUnoErr: "",
                            preguntaContenedorDosErr: "",
                    
    preguntaGuiaErr: "",
                        };
                        setCostoIncrementaVar(Number(costoMercanciaSeg)*(1+(Number(valor)/100)))
                        setcostoIncrementalMxnSeg(Number(costoMercanciaSeg)*(Number(valor)/100))
                        setErrorMessages(sinError);
                        return true;
                    }
                //ES IMPORTE
                }else{
                    const sinError: ErrorMessage = {
                        idClienteBaseSegErr:"",
                        idBeneficiarioSegErr: "",
                        nomBeneficiarioDosSegErr: "",
                        numGuiaSegErr: "",
                        idCargaViajaSegErr: "",
                        remolqueFullSegErr: "",
                        cargaSobredimensionadaSegErr: "",
                        aseguraContenedorSegErr: "",
                        fechaCoberturaSegErr: "",
                        horaCoberturaSegErr: "",
                        numCajaSegErr: "",
                        numContenedorUnoSegErr: "",
                        idTipoContenedorUnoSegErr: "",
                        numContenedorDosSegErr: "",
                        idTipoContenedorDosSegErr: "",
                        nomLineaTransporteSegErr: "",
                        idLineaTransporteSegErr: "",
                        idVehiculoSegErr: "",
                        placasSegErr: "",
                        marcaSegErr: "",
                        serieSegErr: "",
                        colorSegErr: "",
                        modeloSegErr: "",
                        aceptoModeloSegErr:"",
                        motorSegErr: "",
                        nomChoferSegErr: "",
                        idTransporteSegErr: "",
                        idBuqueSegErr: "",
                        numViajeBuqueSegErr: "",
                        idEmbarqueSegErr: "",
                        tieneGpsSegErr: "",
                        idTrasladoSegErr: "",
                        idPaisOrigenSegErr: "",
                        referenciaSegErr: "",
                        idPaisOrigenCoberturaSegErr: "",
                        idPaisDestinoCoberturaSegErr: "",
                        idEstadoOrigenCoberturaSegErr: "",
                        idEstadoDestinoCoberturaSegErr: "",
                        municipioOrigenCoberturaSegErr: "",
                        municipioDestinoCoberturaSegErr: "",
                        idUbicacionBienesSegErr: "",
                        idPuertoCargaSegErr: "",
                        idPuertoDescargaSegErr: "",
                        rutaViajeSegErr: "",
                        mercanciaSegErr: "",
                        idMercanciaSegErr: "",
                        idEmpaqueSegErr: "",
                        fechaLlegadaSegErr: "",
                        idMonedaSegErr: "",
                        costoMercanciaSegErr: "",
                        incrementalFormSegErr: "",
                        estadoMercanciaSegErr: "",
                        seguroContratadoSegErr: "",
                        observacionSegErr: "",
                        idClienteSegErr: "",
                        idDomicilioClienteSegErr: "",
                        idPaisDestinoRedondoSegErr: "",
                        idEstadoDestinoRedondoSegErr: "",
                        idCiudadDestinoRedondoSegErr: "",
                        calcularContenedorUnoSegErr: "",
                        calcularContenedorDosSegErr: "",
                        preguntaContenedorUnoErr: "",
                        preguntaContenedorDosErr: "",
                
    preguntaGuiaErr: "",
                    };
                    setCostoIncrementaVar(Number(costoMercanciaSeg)+Number(valor))
                    setcostoIncrementalMxnSeg(Number(valor))
                    setErrorMessages(sinError);
                    return true;
                }
            }
        }
    };

    const handleSiPorcentaje = (valor:boolean) => {
        setIncrementalOpcion(valor);

        if(valor){
            setIncrementalFormSeg('');
            setIsIncrementalOpcionImporte(false);
        }else{
            setCostoIncrementaVar(0)
            setcostoIncrementalMxnSeg(0)
        }
    }

    const hendleSumaIncremental = (valor:number) => {

        if(incrementalOpcion && Number(incrementalFormSeg)>1){

            //ES PORCENTAJE
            if(!isIncrementalOpcionImporte){
                if(Number(incrementalFormSeg)<100){
                    setCostoIncrementaVar(Number(valor)*(1+(Number(incrementalFormSeg)/100)))
                    setcostoIncrementalMxnSeg(Number(valor)*(Number(incrementalFormSeg)/100))
                }
            //ES IMPORTE
            }else{
                setCostoIncrementaVar(Number(valor)+Number(incrementalFormSeg))
                setcostoIncrementalMxnSeg(Number(incrementalFormSeg))
            }

        }
    }

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        //const isValidTime = verificarTiempoTranscurrido(horaCoberturaSeg);
        const validateNumContenedorUno = validarNumeroContenedor(numContenedorUnoSeg);
        const validateNumContenedorDos = validarNumeroContenedor(numContenedorDosSeg);
        const isValidIncremental = handleVerificarPorcentaje(Number(incrementalFormSeg));
        const clienteFound:any= clientes?.find(p => p.idCliente === idClienteSeg);

        const error: ErrorMessage = {
            idClienteBaseSegErr:"",
            idBeneficiarioSegErr:"",
            nomBeneficiarioDosSegErr:"",
            numGuiaSegErr:"",
            idCargaViajaSegErr:"",
            remolqueFullSegErr:"",
            cargaSobredimensionadaSegErr:"",
            aseguraContenedorSegErr:"",
            fechaCoberturaSegErr:"",
            horaCoberturaSegErr:"",
            numCajaSegErr:"",
            numContenedorUnoSegErr:"",
            idTipoContenedorUnoSegErr:"",
            numContenedorDosSegErr:"",
            idTipoContenedorDosSegErr:"",
            nomLineaTransporteSegErr:"",
            idLineaTransporteSegErr:"",
            idVehiculoSegErr:"",
            placasSegErr:"",
            marcaSegErr:"",
            serieSegErr:"",
            colorSegErr:"",
            modeloSegErr:"",
            aceptoModeloSegErr:"",
            motorSegErr:"",
            nomChoferSegErr:"",
            idTransporteSegErr:"",
            idBuqueSegErr:"",
            numViajeBuqueSegErr:"",
            idEmbarqueSegErr:"",
            tieneGpsSegErr:"",
            idTrasladoSegErr:"",
            idPaisOrigenSegErr:"",
            referenciaSegErr:"",
            idPaisOrigenCoberturaSegErr:"",
            idPaisDestinoCoberturaSegErr:"",
            idEstadoOrigenCoberturaSegErr:"",
            idEstadoDestinoCoberturaSegErr:"",
            municipioOrigenCoberturaSegErr:"",
            municipioDestinoCoberturaSegErr:"",
            idUbicacionBienesSegErr:"",
            idPuertoCargaSegErr:"",
            idPuertoDescargaSegErr:"",
            rutaViajeSegErr:"",
            mercanciaSegErr:"",
            idMercanciaSegErr:"",
            idEmpaqueSegErr:"",
            fechaLlegadaSegErr:"",
            idMonedaSegErr:"",
            costoMercanciaSegErr:"",
            incrementalFormSegErr: "",
            estadoMercanciaSegErr:"",
            seguroContratadoSegErr:"",
            observacionSegErr:"",
            idClienteSegErr:"",
            idDomicilioClienteSegErr:"",
            idPaisDestinoRedondoSegErr: "",
            idEstadoDestinoRedondoSegErr: "",
            idCiudadDestinoRedondoSegErr: "",
            calcularContenedorUnoSegErr: "",
            calcularContenedorDosSegErr: "",
            preguntaContenedorUnoErr: "",
            preguntaContenedorDosErr: "",
    
    preguntaGuiaErr: "",
        };

        // VALIDACIONES

        /* if (!idClienteBaseSeg && userNew.idPerfilU!==3)
            error.idClienteBaseSegErr="Campo obligatorio"; */

        if (!idBeneficiarioSeg)
            error.idBeneficiarioSegErr="Campo obligatorio";

        else if (!numGuiaSeg.trim())
            error.numGuiaSegErr="Campo obligatorio";

        else if (!preguntaGuia && isVisiblePreguntaGuia)
            error.preguntaGuiaErr="Campo obligatorio";

        else if (!fechaCoberturaSeg)
            error.fechaCoberturaSegErr="Campo obligatorio";

        /* else if (!isValidTime)
            return; */

        else if (!fechaLlegadaSeg)
            error.fechaLlegadaSegErr="Campo obligatorio";

        else if (!numContenedorUnoSeg.trim() && idCargaViajaSeg>0)
            error.numContenedorUnoSegErr="Campo obligatorio";

        else if (!validateNumContenedorUno && idCargaViajaSeg>0)
            error.numContenedorUnoSegErr="Contenedor incorrecto";

        else if (idTipoContenedorUnoSeg===-1 && idCargaViajaSeg>0)
            error.idTipoContenedorUnoSegErr="Campo obligatorio";

        else if (idCantidadContenedorUnoSeg===-1 && idCargaViajaSeg>0)
            error.calcularContenedorUnoSegErr="Campo obligatorio";

        else if (!preguntaContenedorUno && isVisiblePreguntaContenedorUno)
            error.preguntaContenedorUnoErr="Campo obligatorio";

        else if (!numContenedorDosSeg.trim() && remolqueFullSeg===1)
            error.numContenedorDosSegErr="Campo obligatorio";

        else if (!validateNumContenedorDos && remolqueFullSeg===1)
            error.numContenedorDosSegErr="Contenedor incorrecto";

        else if (idTipoContenedorDosSeg===-1 && remolqueFullSeg===1)
            error.idTipoContenedorDosSegErr="Campo obligatorio";

        else if (idCantidadContenedorDosSeg===-1 && remolqueFullSeg===1)
            error.calcularContenedorDosSegErr="Campo obligatorio";

        else if (!preguntaContenedorDos && isVisiblePreguntaContenedorDos)
            error.preguntaContenedorDosErr="Campo obligatorio";

        /* else if (!nomLineaTransporteSeg.trim())
            error.nomLineaTransporteSegErr="Campo obligatorio";

        else if (idLineaTransporteSeg===-1)
            error.idLineaTransporteSegErr="Campo obligatorio";

        else if (idVehiculoSeg===-1)
            error.idVehiculoSegErr="Campo obligatorio";

        else if (!placasSeg.trim())
            error.placasSegErr="Campo obligatorio"; */

        else if(Number(modeloSeg)>anoActual)
            error.modeloSegErr="Modelo incorrecto";

        /* else if(aceptoModeloSeg===2)
            error.aceptoModeloSegErr="Campo obligatorio"; */

        else if (idTransporteSeg==-1)
            error.idTransporteSegErr="Campo obligatorio";

        else if (!idBuqueSeg && idTransporteSeg===1)
            error.idBuqueSegErr="Campo obligatorio";

        else if (!numViajeBuqueSeg && idTransporteSeg===1)
            error.numViajeBuqueSegErr="Campo obligatorio";

        else if (idEmbarqueSeg==-1)
            error.idEmbarqueSegErr = "Campo obligatorio";
            
        else if (tieneGpsSeg===2)
            error.tieneGpsSegErr = "Campo obligatorio";
            
        else if (!idTrasladoSeg)
            error.idTrasladoSegErr = "Campo obligatorio";
            
        else if (idTrasladoSeg==-1)
            error.idTrasladoSegErr = "Campo obligatorio";
            
        else if (!idPaisOrigenSeg)
            error.idPaisOrigenSegErr = "Campo obligatorio";
            
        else if (!idPaisOrigenCoberturaSeg)
            error.idPaisOrigenCoberturaSegErr = "Campo obligatorio";
            
        else if (!idPaisDestinoCoberturaSeg)
            error.idPaisDestinoCoberturaSegErr = "Campo obligatorio";
            
        else if (!idEstadoOrigenCoberturaSeg)
            error.idEstadoOrigenCoberturaSegErr = "Campo obligatorio";
            
        else if (!idEstadoDestinoCoberturaSeg)
            error.idEstadoDestinoCoberturaSegErr = "Campo obligatorio";
            
        else if (!municipioOrigenCoberturaSeg.trim())
            error.municipioOrigenCoberturaSegErr = "Campo obligatorio";
            
        else if (!municipioDestinoCoberturaSeg.trim())
            error.municipioDestinoCoberturaSegErr = "Campo obligatorio";

        else if (!idPaisDestinoRedondoSeg && aseguraContenedorSeg==1)
            error.idPaisDestinoRedondoSegErr = "Campo obligatorio";

        else if (!idEstadoDestinoRedondoSeg && aseguraContenedorSeg==1)
            error.idEstadoDestinoRedondoSegErr = "Campo obligatorio";

        else if (!ciudadDestinoRedondoSeg.trim() && aseguraContenedorSeg==1)
            error.idCiudadDestinoRedondoSegErr = "Campo obligatorio";
            
        else if (idUbicacionBienesSeg===-1)
            error.idUbicacionBienesSegErr = "Campo obligatorio";
            
        else if (!idPuertoCargaSeg && (idTransporteSeg===1 || idTransporteSeg===3))
            error.idPuertoCargaSegErr = "Campo obligatorio";
            
        else if (!idPuertoDescargaSeg && (idTransporteSeg===1 || idTransporteSeg===3))
            error.idPuertoDescargaSegErr = "Campo obligatorio";
            
        else if (!mercanciaSeg.trim())
            error.mercanciaSegErr="Campo obligatorio";
        
        else if (!idMercanciaSeg && userNew.idPerfilU!=3)
            error.idMercanciaSegErr = "Campo obligatorio";

        else if (idEmpaqueSeg==-1)
            error.idEmpaqueSegErr="Campo obligatorio";

        else if (idMonedaSeg==-1)
            error.idMonedaSegErr = "Campo obligatorio";

        else if (Number(costoMercanciaSeg)<1)
            error.costoMercanciaSegErr="No puede ser menor a 1";

        else if (!incrementalFormSeg && incrementalOpcion)
            error.incrementalFormSegErr="Campo obligatorio";

        else if (!isValidIncremental && incrementalOpcion)
            return;

        else if (idClienteSeg==-1)
            error.idClienteSegErr="Campo obligatorio";

        else if (clienteFound.idEstatusC==2)
            error.idClienteSegErr = "Cliente bloqueado";

        else if (idDomicilioClienteSeg==-1)
            error.idDomicilioClienteSegErr="Campo obligatorio";


        // SET SOLO UNA VEZ
        setErrorMessages(error);

        // SI HAY ERROR TERMINA
        const hasError = Object.values(error).some(v=>v!=="")

        if (hasError) return;

        //PARA RECONFIRMAR QUE SI NO SE QUIERE INCREMENTAL, LA VARIABLE SEA NULL
        let incrementalSeg:number | null=null
        if(!incrementalOpcion){
            
        }else{
            if(isIncrementalOpcionImporte){
                const porcentaje:number=((Number(incrementalFormSeg)/Number(costoMercanciaSeg))*100);
                incrementalSeg=Number(porcentaje.toFixed(4))
            }else{
                const porcentaje:number=Number(incrementalFormSeg);
                incrementalSeg=Number(porcentaje.toFixed(4))
            }
        }

        // OBJETO FINAL
        let formSeguroMer

        try{
            

            if(seguroMerToEdit?.idSeguro){
                formSeguroMer = {
                    idClienteBaseSeg,
                    idBeneficiarioSeg,
                    idBeneficiarioSafeLink,
                    nomBeneficiarioDosSeg,
                    numGuiaSeg,
                    idCargaViajaSeg,
                    idCargaViajaDosSeg,
                    remolqueFullSeg,
                    cargaSobredimensionadaSeg,
                    aseguraContenedorSeg,
                    fechaCoberturaSeg,
                    horaCoberturaSeg,
                    fechaLlegadaSeg,
                    numContenedorUnoSeg,
                    idTipoContenedorUnoSeg,
                    idCantidadContenedorUnoSeg,
                    calcularContenedorUnoSeg,
                    numContenedorDosSeg,
                    idTipoContenedorDosSeg,
                    idCantidadContenedorDosSeg,
                    calcularContenedorDosSeg,
                    nomLineaTransporteSeg,
                    idLineaTransporteSeg,
                    idVehiculoSeg,
                    placasSeg,
                    marcaSeg,
                    serieSeg,
                    colorSeg,
                    modeloSeg,
                    //aceptoModeloSeg,
                    motorSeg,
                    nomChoferSeg,
                    idTransporteSeg,
                    idBuqueSeg,
                    numViajeBuqueSeg,
                    idEmbarqueSeg,
                    tieneGpsSeg,
                    idTrasladoSeg,
                    idPaisOrigenSeg,
                    referenciaSeg,
                    idPaisOrigenCoberturaSeg,
                    idPaisDestinoCoberturaSeg,
                    idEstadoOrigenCoberturaSeg,
                    idEstadoDestinoCoberturaSeg,
                    municipioOrigenCoberturaSeg,
                    municipioDestinoCoberturaSeg,
                    idUbicacionBienesSeg,
                    idPuertoCargaSeg,
                    idPuertoDescargaSeg,
                    rutaViajeSeg,
                    mercanciaSeg,
                    idMercanciaSeg,
                    idEmpaqueSeg,
                    idMonedaSeg,
                    costoMercanciaSeg,
                    costoIncrementalMxnSeg,
                    incrementalSeg,
                    estadoMercanciaSeg,
                    seguroContratadoSeg,
                    //idCarreteraSeg,
                    observacionSeg,
                    idClienteSeg,
                    idDomicilioClienteSeg,
                    idTipoSolicitudSeg,
                    redondoSeg,
                    idPaisDestinoRedondoSeg,
                    idEstadoDestinoRedondoSeg,
                    ciudadDestinoRedondoSeg,
                    idEstatusSeg,
                    idSeguroSafeLinkSeg
                };
                await updateSeguro(seguroMerToEdit.idSeguro,formSeguroMer,userNew.idUsuario);
            }else{

                formSeguroMer = {
                    idClienteBaseSeg,
                    idBeneficiarioSeg,
                    idBeneficiarioSafeLink,
                    nomBeneficiarioDosSeg,
                    numGuiaSeg,
                    idCargaViajaSeg,
                    idCargaViajaDosSeg,
                    remolqueFullSeg,
                    cargaSobredimensionadaSeg,
                    aseguraContenedorSeg,
                    fechaCoberturaSeg,
                    horaCoberturaSeg,
                    fechaLlegadaSeg,
                    numContenedorUnoSeg,
                    idTipoContenedorUnoSeg,
                    idCantidadContenedorUnoSeg,
                    calcularContenedorUnoSeg,
                    numContenedorDosSeg,
                    idTipoContenedorDosSeg,
                    idCantidadContenedorDosSeg,
                    calcularContenedorDosSeg,
                    nomLineaTransporteSeg,
                    idLineaTransporteSeg,
                    idVehiculoSeg,
                    placasSeg,
                    marcaSeg,
                    serieSeg,
                    colorSeg,
                    modeloSeg,
                    //aceptoModeloSeg,
                    motorSeg,
                    nomChoferSeg,
                    idTransporteSeg,
                    idBuqueSeg,
                    numViajeBuqueSeg,
                    idEmbarqueSeg,
                    tieneGpsSeg,
                    idTrasladoSeg,
                    idPaisOrigenSeg,
                    referenciaSeg,
                    idPaisOrigenCoberturaSeg,
                    idPaisDestinoCoberturaSeg,
                    idEstadoOrigenCoberturaSeg,
                    idEstadoDestinoCoberturaSeg,
                    municipioOrigenCoberturaSeg,
                    municipioDestinoCoberturaSeg,
                    idUbicacionBienesSeg,
                    idPuertoCargaSeg,
                    idPuertoDescargaSeg,
                    rutaViajeSeg,
                    mercanciaSeg,
                    idMercanciaSeg,
                    idEmpaqueSeg,
                    idMonedaSeg,
                    costoMercanciaSeg,
                    costoIncrementalMxnSeg,
                    incrementalSeg,
                    estadoMercanciaSeg,
                    seguroContratadoSeg,
                    //idCarreteraSeg,
                    observacionSeg,
                    idClienteSeg,
                    idDomicilioClienteSeg,
                    idTipoSolicitudSeg,
                    redondoSeg,
                    idPaisDestinoRedondoSeg,
                    idEstadoDestinoRedondoSeg,
                    ciudadDestinoRedondoSeg,

                };

                await addSeguroCargaSafeLink(formSeguroMer,userNew.idUsuario);
            }   

            onClose();

        }catch(e){

            console.error(e);

        }

    };

    //SOLO SE CARGAN UNA VEZ
    useEffect(() => {
        //CARGAMOS LA LISTA DE REGISTROS 
        getTransportes()
        getEmbarques()
        getPaises()
        getContenedores(1)    
        getBeneficiariosClienteBase()
        getCantidadContenedorSafeLink()
        getComodities(idTipoSolicitudSeg)
        getMonedas(2)        
        getClientesClienteBase(0)
        getDomiciliosClientes(0)

    }, []);

    /* useEffect(() => {
        //CARGAMOS LA LISTA DE REGISTROS 
        
        if(idTipoSolicitud===17980){
            getComodities(17980);
        //CARGA DEDUCIBLE 0%
        }else if(idTipoSolicitud===18013){
            getComodities(18013);
        }

    }, []); */

    useEffect(() => {
        //CARGAMOS LA LISTA DE REGISTROS 

        if(userNew.idPerfilU===3){
            getBeneficiarios(Number(userNew.idUsuario));//
            getClientes(Number(userNew.idUsuario));//
        }       

    }, [getBeneficiarios,getClientes]);

    /* useEffect(() => {
        //CARGAMOS LA LISTA DE REGISTROS 
        getClientesBase();

    }, [getClientesBase]); */

    useEffect(() => {
        //CARGAMOS LA LISTA DE REGISTROS 
        getLineasTransporte();

    }, [getLineasTransporte]);

    useEffect(() => {
        //CARGAMOS LA LISTA DE REGISTROS 
        getVehiculos();

    }, [getVehiculos]);

    useEffect(() => {
        //CARGAMOS LA LISTA DE REGISTROS 
        getTraslados();

    }, [getTraslados]);

    useEffect(() => {
        //CARGAMOS LA LISTA DE REGISTROS 
        getEmpaques();          

    }, [getEmpaques]);

   /*  useEffect(() => {
        //CARGAMOS LA LISTA DE REGISTROS 
        getMonedas(2); 

    }, [getMonedas]); */
    
    /* useEffect(() => {
        if(seguroMerToEdit?.idPaisOrigenSeg){
            const paisesNew = paises?.find((pais)=>(pais.idPais===seguroMerToEdit?.idPaisOrigenSeg));
            setPaisOrigenSeg(paisesNew || null);
        }

        if(seguroMerToEdit?.idPaisOrigenCoberturaSeg){
            const paisesNew = paises?.find((pais)=>(pais.idPais===seguroMerToEdit?.idPaisOrigenCoberturaSeg));
            setPaisOrigenCoberturaSeg(paisesNew || null);
        }

        if(seguroMerToEdit?.idPaisDestinoCoberturaSeg){
            const paisesNew = paises?.find((pais)=>(pais.idPais===seguroMerToEdit?.idPaisDestinoCoberturaSeg));
            setPaisDestinoCoberturaSeg(paisesNew || null);
        }

        if(seguroMerToEdit?.idEstadoOrigenCoberturaSeg){
            const estadosNew = estadosOrigen?.find((estado)=>(estado.idEstado===seguroMerToEdit?.idEstadoOrigenCoberturaSeg));
            setEstadoOrigenCoberturaSeg(estadosNew || null);
        }

        if(seguroMerToEdit?.idEstadoDestinoCoberturaSeg){
            const estadosNew = estadosDestino?.find((estado)=>(estado.idEstado===seguroMerToEdit?.idEstadoDestinoCoberturaSeg));
            setEstadoDestinoCoberturaSeg(estadosNew || null);
        }

        if(seguroMerToEdit?.idMercanciaSeg){
            const mercanciasNew = mercancias?.find((mercancia)=>(mercancia.idMercancia===seguroMerToEdit?.idMercanciaSeg));
            setMercanciaIniSeg(mercanciasNew || null);
        }

        if(seguroMerToEdit?.idBuqueSeg){
            const buquesNew = buques?.find((buque)=>(buque.idBuque===seguroMerToEdit?.idBuqueSeg));
            setBuqueSeg(buquesNew || null);
        }

        if(seguroMerToEdit?.idPuertoCargaSeg){
            const puertosNew = puertos?.find((puerto)=>(puerto.idPuertoAeropuerto===seguroMerToEdit?.idPuertoCargaSeg));
            setPuertoCargaSeg(puertosNew || null);
        }

        if(seguroMerToEdit?.idPuertoDescargaSeg){
            const puertosNew = puertos?.find((puerto)=>(puerto.idPuertoAeropuerto===seguroMerToEdit?.idPuertoDescargaSeg));
            setPuertoDescargaSeg(puertosNew || null);
        }
    }, []); */

    const tipoContenedorMap: Record<number, number> = {
        1: 1,
        2: 4,
        3: 5,
    };

    //DATOS A BUSCAR SI ES EN EDITAR
    useEffect(() => {

        //BENEFICIARIO
        if(seguroMerToEdit?.idBeneficiarioSeg){
            const beneficiarioNew = beneficiarios?.find((beneficiario)=>(beneficiario.idBeneficiario===seguroMerToEdit?.idBeneficiarioSeg));

            setBeneficiarioSeg(beneficiarioNew || null);
            //getBeneficiariosClienteBase();
            getClientesClienteBase(Number(seguroMerToEdit?.idClienteBaseSeg));
        }

        //CONTENEDOR UNO
        if(Number(seguroMerToEdit?.idCargaViajaSeg)>0){

            const idTipoContenedorUnoSafeLink =
                        tipoContenedorMap[Number(seguroMerToEdit?.idCargaViajaSeg)];

            const tipoContenedor = contenedoresSafe.filter(
                (item) => item.idTipoContenedorC === Number(seguroMerToEdit?.idCargaViajaSeg)
            )

            setTiposContenedorUno(tipoContenedor)
            
            const sumasAseguradas = cantidadContenedor.filter(
                (item) => item.idTipoContenedorCC === idTipoContenedorUnoSafeLink && item.idMonedaCC===2 && item.idProveedorCC===2
            )
            setSumasAseguradasContenedorUno(sumasAseguradas)

            setIdTipoContenedorUnoSeg(Number(seguroMerToEdit?.idTipoContenedorUnoSeg))
            //setCalcularContenedorUnoSeg(Number(seguroMerToEdit?.calcularContenedorUnoSeg))

        }

        //CONTENEDOR DOS
        if(Number(seguroMerToEdit?.idCargaViajaDosSeg)>0){

            const idTipoContenedorDosSafeLink =
                        tipoContenedorMap[Number(seguroMerToEdit?.idCargaViajaDosSeg)];

            const tipoContenedor = contenedoresSafe.filter(
                (item) => item.idTipoContenedorC === Number(seguroMerToEdit?.idCargaViajaDosSeg)
            )

            setTiposContenedorDos(tipoContenedor)
            
            const sumasAseguradas = cantidadContenedor.filter(
                (item) => item.idTipoContenedorCC === idTipoContenedorDosSafeLink && item.idMonedaCC===2 && item.idProveedorCC===2
            )
            setSumasAseguradasContenedorDos(sumasAseguradas)

            setIdTipoContenedorDosSeg(Number(seguroMerToEdit?.idTipoContenedorDosSeg))
            //setCalcularContenedorDosSeg(Number(seguroMerToEdit?.calcularContenedorDosSeg))

        }
    
        //TRANSPORTE
        if(Number(seguroMerToEdit?.idTransporteSeg)>0){

            //MARITIMO
            if(Number(seguroMerToEdit?.idTransporteSeg)==1){

                setIsVisibleDatosBuque(true)
                setIsVisiblePuertos(true)
                getPuertos(Number(seguroMerToEdit?.idTransporteSeg))
                getBuques(1)

                //CLIENTE BASE
                if(seguroMerToEdit?.idBuqueSeg){
                    const buqueNew = buques?.find((buque)=>(buque.idBuque==seguroMerToEdit?.idBuqueSeg));

                    setBuqueSeg(buqueNew || null);
                }

                //PUERTOS AEROPUERTOS CARGA
                if(seguroMerToEdit?.idPuertoCargaSeg){
                    const puertoCargaNew = puertos?.find((puerto)=>(puerto.idPuertoAeropuerto==seguroMerToEdit?.idPuertoCargaSeg));

                    setPuertoCargaSeg(puertoCargaNew || null);
                }

                //PUERTOS AEROPUERTOS DESCARGA
                if(seguroMerToEdit?.idPuertoDescargaSeg){
                    const puertoDescargaNew = puertos?.find((puerto)=>(puerto.idPuertoAeropuerto==seguroMerToEdit?.idPuertoDescargaSeg));

                    setPuertoDescargaSeg(puertoDescargaNew || null);
                }
                

            //AEREO
            }else if(Number(seguroMerToEdit?.idTransporteSeg)==3){

                setIsVisibleDatosBuque(false)
                setIsVisiblePuertos(true)
                getPuertos(Number(seguroMerToEdit?.idTransporteSeg))
                getBuques(0)

                //PUERTOS AEROPUERTOS CARGA
                if(seguroMerToEdit?.idPuertoCargaSeg){
                    const puertoCargaNew = puertos?.find((puerto)=>(puerto.idPuertoAeropuerto==seguroMerToEdit?.idPuertoCargaSeg));

                    setPuertoCargaSeg(puertoCargaNew || null);
                }

                //PUERTOS AEROPUERTOS DESCARGA
                if(seguroMerToEdit?.idPuertoDescargaSeg){
                    const puertoDescargaNew = puertos?.find((puerto)=>(puerto.idPuertoAeropuerto==seguroMerToEdit?.idPuertoDescargaSeg));

                    setPuertoDescargaSeg(puertoDescargaNew || null);
                }

            }

            getUbicacionesBienes(Number(seguroMerToEdit?.idTransporteSeg))

        }

        //PAIS ORIGEN
        if(seguroMerToEdit?.idPaisOrigenSeg){
            const paisesNew = paises?.find((pais)=>(pais.idPais===seguroMerToEdit?.idPaisOrigenSeg));

            setPaisOrigenSeg(paisesNew || null);
        }

        //PAIS ORIGEN COBERTURA
        if(seguroMerToEdit?.idPaisOrigenCoberturaSeg){
            const paisesNew = paises?.find((pais)=>(pais.idPais===seguroMerToEdit?.idPaisOrigenCoberturaSeg));

            setPaisOrigenCoberturaSeg(paisesNew || null);
            getEstados(Number(seguroMerToEdit?.idPaisOrigenCoberturaSeg),1);
        }
        
        //ESTADO ORIGEN COBERTURA
        if(seguroMerToEdit?.idEstadoOrigenCoberturaSeg){
            //getEstadoEdit(seguroMerToEdit?.idEstadoOrigenCoberturaSeg);
            const estadoNew = estadosOrigen?.find((estado)=>(estado.idEstado===seguroMerToEdit?.idEstadoOrigenCoberturaSeg));
            setEstadoOrigenCoberturaSeg(estadoNew || null);
        } 

        //PAIS DESTINO COBERTURA
        if(seguroMerToEdit?.idPaisDestinoCoberturaSeg){
            const paisesNew = paises?.find((pais)=>(pais.idPais===seguroMerToEdit?.idPaisDestinoCoberturaSeg));

            setPaisDestinoCoberturaSeg(paisesNew || null);
            getEstados(Number(seguroMerToEdit?.idPaisDestinoCoberturaSeg),2);
        }
        
        //ESTADO DESTINO COBERTURA
        if(seguroMerToEdit?.idEstadoDestinoCoberturaSeg){
            //getEstadoEdit(seguroMerToEdit?.idEstadoDestinoCoberturaSeg);
            const estadoNew = estadosDestino?.find((estado)=>(estado.idEstado===seguroMerToEdit?.idEstadoDestinoCoberturaSeg));
            setEstadoDestinoCoberturaSeg(estadoNew || null);
        } 

        //VIAJE REDONDO
        if(seguroMerToEdit?.redondoSeg==1){

            //PAIS REDONDO
            if(seguroMerToEdit?.idPaisDestinoRedondoSeg){
                const paisesNew = paises?.find((pais)=>(pais.idPais===seguroMerToEdit?.idPaisDestinoRedondoSeg));

                setPaisRedondoSeg(paisesNew || null);
                getEstados(Number(seguroMerToEdit?.idPaisDestinoRedondoSeg),6);
            }
            
            //ESTADO REDONDO
            if(seguroMerToEdit?.idEstadoDestinoRedondoSeg){
                //getEstadoEdit(seguroMerToEdit?.idEstadoDestinoRedondoSeg);
                const estadoNew = estadosRedondo?.find((estado)=>(estado.idEstado===seguroMerToEdit?.idEstadoDestinoRedondoSeg));
                setEstadoRedondoSeg(estadoNew || null);
            } 

        }

        //COMODITIES
        if(seguroMerToEdit?.idMercanciaSeg){

            const comoditiesNew = comodities?.find((comodity)=>(comodity.idComodity==seguroMerToEdit?.idMercanciaSeg));

            setComoditiesIniSeg(comoditiesNew || null);

        }
        
        //DOMICILIOS CLIENTES
        if(seguroMerToEdit?.idClienteSeg){

            getDomiciliosClientes(Number(seguroMerToEdit?.idClienteSeg))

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
            <form noValidate onSubmit={handleSubmit}>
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

                <div className="grid grid-cols-12 gap-6 mb-3">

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
                            color="primary"
                            icon={HiInformationCircle}
                            className="rounded-md"
                            >
                            <span className="font-medium">Datos del embarque y transporte</span>
                        </Alert>
                    </div>

                    <div className={isVisiblePreguntaGuia ? 'md:col-span-8 col-span-12' : 'md:col-span-12 col-span-12'}>
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>No. de Guia / BL / Pedimento / Factura (Capture almenos uno de esos datos):
                        </label>
                        <TextInput
                            name="numGuiaSeg"
                            className="form-control"
                            type="text"
                            onChange={(e)=>setNumGuiaSeg(e.target.value.toUpperCase())}
                            onBlur={(e)=>varifyGuiaExiste(e.target.value.toUpperCase())}
                            value={numGuiaSeg}
                            maxLength={100}
                            required
                        />
                        <span className="text-red-500">{errorMessages.numGuiaSegErr}</span>
                    </div>

                    <div className={ isVisiblePreguntaGuia ? 'md:col-span-4 col-span-12' : 'hidden md:col-span-4 col-span-12'}>
                        <div className="flex items-center space-x-2 pt-5">
                            <Checkbox 
                                id="preguntaUno" 
                                onChange={(e)=>setPreguntaGuia(e.target.checked)}
                                checked={preguntaGuia}
                            />
                            <label htmlFor="preguntaUno" className="text-ld">
                            ¿Está seguro de que desea procesar la solicitud con el No. de Guia / BL / Pedimento / Factura que ya fue registrado anteriormente?
                            </label>
                        </div>
                        <span className="text-red-500">{errorMessages.preguntaGuiaErr}</span>
                    </div>

                    <div className="md:col-span-12 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            Referencia:
                        </label>
                        <TextInput
                            name="referenciaSeg"
                            className="form-control"
                            type="text"
                            onChange={(e)=>setReferenciaSeg(e.target.value.toUpperCase())}
                            value={referenciaSeg}
                            maxLength={100}
                        />
                        <span className="text-red-500">{errorMessages.referenciaSegErr}</span>
                    </div>

                    <div className="md:col-span-4 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Cobertura apartir de:
                        </label>
                        <TextInput
                            name="fechaCoberturaSeg"
                            className="form-control"
                            type="date"
                            onChange={(e)=>setFechaCoberturaSeg(e.target.value)}
                            min={seguroMerToEdit?.fechaCoberturaSeg || today}
                            value={fechaCoberturaSeg}
                            required
                        />
                        <span className="text-red-500">{errorMessages.fechaCoberturaSegErr}</span>
                    </div>

                    <div className="md:col-span-4 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            Hora de cobertura:
                        </label>
                        <TextInput
                            name="horaCoberturaSeg"
                            className="form-control"
                            type="time"
                            onChange={(e)=>verificarTiempoTranscurrido(e.target.value)}
                            value={horaCoberturaSeg}
                            maxLength={15}
                        />
                        <span className="text-red-500">{errorMessages.horaCoberturaSegErr}</span>
                    </div>

                    <div className="md:col-span-4 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Fecha tentativa de llegada:
                        </label>
                        <TextInput
                            name="fechaLlegadaSeg"
                            className="form-control"
                            type="date"
                            onChange={(e)=>setFechaLlegadaSeg(e.target.value)}
                            value={fechaLlegadaSeg}                            
                            min={seguroMerToEdit?.fechaLlegadaSeg || today}
                            required
                        />
                        <span className="text-red-500">{errorMessages.fechaLlegadaSegErr}</span>
                    </div>

                    <div className="md:col-span-12 col-span-12">
                        <Alert
                            color="error"
                            icon={HiInformationCircle}
                            className="rounded-md"
                            >
                            <span className="font-medium">NOTA: Es importante resaltar que, si este embarque ya comenzó su recorrido previo a esta solicitud, se anulará el presente documento.</span>
                        </Alert>
                    </div>

                    <div className="md:col-span-12 col-span-12">
                        <Alert
                            color="primary"
                            icon={HiInformationCircle}
                            className="rounded-md"
                            >
                            <span className="font-medium">Datos de la línea del transportista</span>
                        </Alert>
                    </div>

                    <div className="md:col-span-6 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            Nombre de la linea transportista:
                        </label>
                        <TextInput
                            name="nomLineaTransporteSeg"
                            className="form-control"
                            type="text"
                            onChange={(e)=>setNomLineaTransporteSeg(e.target.value.toUpperCase())}
                            value={nomLineaTransporteSeg}
                            maxLength={60}
                        />
                        <span className="text-red-500">{errorMessages.nomLineaTransporteSegErr}</span>
                    </div>

                    <div className="md:col-span-5 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            Tipo de linea transportista:
                        </label>
                        <Select
                            id="idLineaTransporteSeg"
                            className="select-md"
                            name="idLineaTransporteSeg"
                            onChange={(e)=>setIdLineaTransporteSeg(Number(e.target.value))}
                            value={idLineaTransporteSeg}
                        >
                            <option value="-1">-Selecciona linea de transporte-</option>
                            {lineasTransporte.map((item) => [
                                <option key={item.idLineaTransporte} value={item.idLineaTransporte}>{item.nomLineaTransporte}</option>
                            ])}
                        </Select>
                        <span className="text-red-500">{errorMessages.idLineaTransporteSegErr}</span>
                    </div>
                                    
                    <div className="sm:col-span-1 col-span-12">
                        <button title="Agregar tipo de linea transportista" className="hover:text-primary pt-8"  onClick={openAddModalLineasTransportistas}>
                        <Icon icon='ic:baseline-add-circle' className="text-base me-1" width={30} />
                        </button>
                    </div>

                    <div className="md:col-span-5 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            Tipo de vehículo:
                        </label>
                        <Select
                            id="idVehiculoSeg"
                            className="select-md"
                            name="idVehiculoSeg"
                            onChange={(e)=>setIdVehiculoSeg(Number(e.target.value))}
                            value={idVehiculoSeg}
                        >
                            <option value="-1">-Selecciona tipo de vehículo-</option>
                            {vehiculos.map((item) => [
                                <option key={item.idVehiculo} value={item.idVehiculo}>{item.nomVehiculo}</option>
                            ])}
                        </Select>
                        <span className="text-red-500">{errorMessages.idVehiculoSegErr}</span>
                    </div>
                    
                    <div className="sm:col-span-1 col-span-12">
                        <button title="Agregar tipo de vehículo" className="hover:text-primary pt-8"  onClick={openAddModalVehiculos}>
                        <Icon icon='ic:baseline-add-circle' className="text-base me-1" width={30} />
                        </button>
                    </div>

                    <div className="md:col-span-2 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            Placa:
                        </label>
                        <TextInput
                            name="placasSeg"
                            className="form-control"
                            type="text"
                            onChange={(e)=>setPlacasSeg(e.target.value.toUpperCase())}
                            value={placasSeg}
                            maxLength={20}
                            required
                        />
                        <span className="text-red-500">{errorMessages.placasSegErr}</span>
                    </div>

                    <div className="md:col-span-2 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            Marca:
                        </label>
                        <TextInput
                            name="marcaSeg"
                            className="form-control"
                            type="text"
                            onChange={(e)=>setMarcaSeg(e.target.value.toUpperCase())}
                            value={marcaSeg}
                            maxLength={20}
                        />
                        <span className="text-red-500">{errorMessages.marcaSegErr}</span>
                    </div>

                    <div className="md:col-span-2 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            Color:
                        </label>
                        <TextInput
                            name="colorSeg"
                            className="form-control"
                            type="text"
                            onChange={(e)=>setColorSeg(e.target.value.toUpperCase())}
                            value={colorSeg}
                            maxLength={20}
                        />
                        <span className="text-red-500">{errorMessages.colorSegErr}</span>
                    </div>

                    <div className="md:col-span-3 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            Serie:
                        </label>
                        <TextInput
                            name="serieSeg"
                            className="form-control"
                            type="text"
                            onChange={(e)=>setSerieSeg(e.target.value.toUpperCase())}
                            value={serieSeg}
                            maxLength={20}
                        />
                        <span className="text-red-500">{errorMessages.serieSegErr}</span>
                    </div>

                    <div className="md:col-span-2 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            Modelo:
                        </label>
                        <TextInput
                            name="modeloSeg"
                            className="form-control"
                            type="number"
                            onChange={(e)=>setModeloSeg(e.target.value)}
                            onBlur={(e)=>handleVerificarModelo(Number(e.target.value))}
                            value={modeloSeg}
                            maxLength={20}
                            required
                        />
                        <span className="text-red-500">{errorMessages.modeloSegErr}</span>
                    </div>

                    {/* <div className="md:col-span-5 col-span-12">
                        <div className="flex items-center space-x-2 pt-5">
                            <Checkbox 
                                id="aceptoModeloSeg" 
                                onChange={(e)=>handleAceptaModelo(e.target.checked)}
                                checked={aceptoModeloBoolean}
                            />
                            <label htmlFor="aceptoModeloSeg" className="text-ld">
                            Estoy de acuerdo en que, si mi mercancía tiene un siniestro y este es derivado de la antigüedad de la unidad, será un reclamo no procedente.
                            </label>
                        </div>
                        <span className="text-red-500">{errorMessages.aceptoModeloSegErr}</span>
                    </div> */}

                    <div className="md:col-span-3 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            Motor:
                        </label>
                        <TextInput
                            name="motorSeg"
                            className="form-control"
                            type="text"
                            onChange={(e)=>setMotorSeg(e.target.value.toUpperCase())}
                            value={motorSeg}
                            maxLength={30}
                        />
                        <span className="text-red-500">{errorMessages.motorSegErr}</span>
                    </div>

                    <div className="md:col-span-4 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            Nombre del chofer:
                        </label>
                        <TextInput
                            name="nomChoferSeg"
                            className="form-control"
                            type="text"
                            onChange={(e)=>setNomChoferSeg(e.target.value.toUpperCase())}
                            value={nomChoferSeg}
                            maxLength={60}
                        />
                        <span className="text-red-500">{errorMessages.nomChoferSegErr}</span>
                    </div>

                    <div className="md:col-span-12 col-span-12">
                        <Alert
                            color="primary"
                            icon={HiInformationCircle}
                            className="rounded-md"
                            >
                            <span className="font-medium">Datos del embarque</span>
                        </Alert>
                    </div>

                    <div className="md:col-span-3 col-span-12">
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

                    <div className="md:col-span-3 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Embarque:
                        </label>
                        <Select
                            id="idEmbarqueSeg"
                            className="select-md"
                            name="idEmbarqueSeg"
                            onChange={(e)=>setIdEmbarqueSeg(Number(e.target.value))}
                            value={idEmbarqueSeg}
                        >
                            <option value="-1">-Selecciona embarque-</option>
                            {embarques.map((item) => [
                                <option key={item.idEmbarque} value={item.idEmbarque}>{item.nomEmbarque}</option>
                            ])}
                        </Select>
                        <span className="text-red-500">{errorMessages.idEmbarqueSegErr}</span>
                    </div>

                    <div className="md:col-span-6 col-span-12">
                        <div className="flex items-center space-x-2 pt-5">
                            <Checkbox 
                                id="tieneGpsSeg" 
                                onChange={(e)=>handleTieneGps(e.target.checked)}
                                checked={tieneGpsBoolean}
                            />
                            <label htmlFor="tieneGpsSeg" className="text-ld">
                            Confirmo que el vehículo en el que será transportada mi carga cuenta con sistema de localización GPS; en caso contrario, la póliza quedará automáticamente sin validez.
                            </label>
                        </div>
                        <span className="text-red-500">{errorMessages.tieneGpsSegErr}</span>
                    </div>

                    <div className="md:col-span-4 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>¿Se trata de embarques usados, reconstruidos y/o de desperdicio?:
                        </label>
                        <div className="grid grid-cols-12 items-center gap-[1.875rem]">
                        <div className="md:col-span-6 col-span-12  flex items-center gap-2">
                            <Radio id="si" name="estadoMercanciaSeg" value="1" checked={estadoMercanciaSeg===1} onChange={(e) => setEstadoMercanciaSeg(Number(e.target.value))}/>
                            <Label htmlFor="si">Si</Label>
                        </div>
                        <div className="md:col-span-6 col-span-12  flex items-center gap-2">
                            <Radio id="no" name="estadoMercanciaSeg" value="2" checked={estadoMercanciaSeg===2} onChange={(e) => setEstadoMercanciaSeg(Number(e.target.value))}/>
                            <Label htmlFor="no">No</Label>
                        </div>
                        </div>
                        <span className="text-red-500">{errorMessages.estadoMercanciaSegErr}</span>
                    </div>

                    <div className="md:col-span-4 col-span-12">
                            <label htmlFor="" className="mb-2 block capitalize text-black">
                                <span className="text-red-500">*</span>El embarque se asegura como continuidad de transito:
                            </label>
                            <div className="grid grid-cols-12 items-center gap-[1.875rem]">
                            <div className="md:col-span-6 col-span-12  flex items-center gap-2">
                                <Radio id="basica" name="seguroContratadoSeg" value="1" checked={seguroContratadoSeg===1} onChange={(e) => setSeguroContratadoSeg(Number(e.target.value))} />
                                <Label htmlFor="basica">Si</Label>
                            </div>
                            <div className="md:col-span-6 col-span-12  flex items-center gap-2">
                                <Radio id="todoRiesgo" name="seguroContratadoSeg" value="2" checked={seguroContratadoSeg===2} onChange={(e) => setSeguroContratadoSeg(Number(e.target.value))}  />
                                <Label htmlFor="todoRiesgo">No</Label>
                            </div>
                            </div>
                        <span className="text-red-500">{errorMessages.seguroContratadoSegErr}</span>
                    </div>

                    <div className="md:col-span-4 col-span-12">

                        <div className="grid grid-cols-12 gap-6">

                            <div className="md:col-span-10 col-span-12">
                                <label htmlFor="" className="mb-2 block capitalize text-black">
                                    <span className="text-red-500">*</span>El traslado de efectua por:
                                </label>
                                <Select
                                    id="idTrasladoSeg"
                                    className="select-md"
                                    name="idTrasladoSeg"
                                    onChange={(e)=>setIdTrasladoSeg(Number(e.target.value))}
                                    value={idTrasladoSeg}
                                >
                                    <option value="-1">-Selecciona el traslado-</option>
                                    {traslados.map((item) => [
                                        <option key={item.idTraslado} value={item.idTraslado}>{item.nomTraslado}</option>
                                    ])}
                                </Select>
                                <span className="text-red-500">{errorMessages.idTrasladoSegErr}</span>
                            </div>

                            <div className="sm:col-span-2 col-span-12">
                                <button title="Agregar tipo de traslado" className="hover:text-primary pt-8"  onClick={openAddModalTraslados}>
                                <Icon icon='ic:baseline-add-circle' className="text-base me-1" width={30} />
                                </button>
                            </div>

                        </div>
                        
                    </div>

                    <div className="md:col-span-4 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Pais de origen del embarque:
                        </label>

                        <Combobox
                        value={paisOrigenSeg}
                        onChange={(value) => selectIdPaisOrigen(value)}
                        onClose={() => setQueryIdPaisOrigen("")}
                        >
                            <div className="relative">
                                <ComboboxInput
                                className={clsx(
                                    "w-full ui-form-control rounded-md p-2 text-black",
                                    "focus:outline-none focus:dark:ring-2 focus:dark:ring-white/25"
                                )}
                                displayValue={(paisOrigen: any) => paisOrigen?.nomPais}
                                onChange={(event) => setQueryIdPaisOrigen(event.target.value)}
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
                                {filterIdPaisOrigen.map((paisOrigen) => (
                                <ComboboxOption
                                    key={paisOrigen.idPais}
                                    value={paisOrigen}
                                    className="group flex cursor-pointer ui-dropdown-item bg-hover dark:bg-hover hover:text-primary text-primary dark:text-primary data-[focus]:bg-hover data-[focus]:text-primary"
                                >
                                    <div className="text-sm text-ld hover:text-primary data-[focus]:text-primary"><b>
                                    {paisOrigen.clavePais}
                                    </b>
                                    </div>
                                    <div className="text-sm text-ld hover:text-primary data-[focus]:text-primary">
                                    {paisOrigen.nomPais}
                                    </div>
                                </ComboboxOption>
                                ))}
                            </ComboboxOptions>
                        </Combobox>
                        <span className="text-red-500">{errorMessages.idPaisOrigenSegErr}</span>

                    </div>

                </div>

                <div className="grid grid-cols-12 gap-6 mt-4 mb-4">

                    <div className="md:col-span-6 col-span-12">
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

                                <div className="md:col-span-12 col-span-12 pt-3">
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

                                <div className="md:col-span-12 col-span-12 pt-3">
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
                                    <span className="text-red-500">{errorMessages.municipioOrigenCoberturaSegErr}</span>

                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    <div className="md:col-span-6 col-span-12">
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

                                <div className="md:col-span-12 col-span-12 pt-3">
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

                                <div className="md:col-span-12 col-span-12 pt-3">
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
                                    <span className="text-red-500">{errorMessages.municipioDestinoCoberturaSegErr}</span>

                                </div>
                            </CardContent>
                        </Card>
                    </div>

                </div>

                <div className="grid grid-cols-12 gap-6">

                    <div className="md:col-span-4 col-span-12">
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

                    <div className="md:col-span-12 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            Ruta de viaje (en caso de realizar repartos/escalas):
                        </label>
                        <TextInput
                            name="rutaViajeSeg"
                            className="form-control"
                            type="text"
                            onChange={(e)=>setRutaViajeSeg(e.target.value.toUpperCase())}
                            value={rutaViajeSeg}
                            maxLength={200}
                        />
                        <span className="text-red-500">{errorMessages.rutaViajeSegErr}</span>
                    </div>

                    <div className="md:col-span-12 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Tipo de mercancias:
                        </label>
                        <TextInput
                            name="mercanciaSeg"
                            className="form-control"
                            type="text"
                            onChange={(e)=>setMercanciaSeg(e.target.value.toUpperCase())}
                            value={mercanciaSeg}
                            maxLength={60}
                            required
                        />
                        <span className="text-red-500">{errorMessages.mercanciaSegErr}</span>
                    </div>

                    <div className={userNew.idPerfilU!=3 ? "md:col-span-9 col-span-12" :'hidden'}>
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Clasificación de la mercancia:
                        </label>

                        <Combobox
                        value={comoditiesIniSeg}
                        onChange={(value) => selectIdComodities(value)}
                        onClose={() => setQueryIdComoditiesSeg("")}
                        >
                            <div className="relative">
                                <ComboboxInput
                                className={clsx(
                                    "w-full ui-form-control rounded-md p-2 text-black",
                                    "focus:outline-none focus:dark:ring-2 focus:dark:ring-white/25"
                                )}
                                displayValue={(comoditiesIniSeg: any) => comoditiesIniSeg?.nomComodity}
                                onChange={(event) => setQueryIdComoditiesSeg(event.target.value)}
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
                                {filterIdComoditiesSeg.map((comoditiesIniSeg:any) => (
                                <ComboboxOption
                                    key={comoditiesIniSeg.idComodity}
                                    value={comoditiesIniSeg}
                                    className="group flex cursor-pointer ui-dropdown-item bg-hover dark:bg-hover hover:text-primary text-primary dark:text-primary data-[focus]:bg-hover data-[focus]:text-primary"
                                >
                                    <div className="text-sm text-ld hover:text-primary data-[focus]:text-primary">
                                    {comoditiesIniSeg.nomComodity}
                                    </div>
                                </ComboboxOption>
                                ))}
                            </ComboboxOptions>
                        </Combobox>
                        <span className="text-red-500">{errorMessages.idMercanciaSegErr}</span>
                    </div>

                    <div className="md:col-span-3 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                        <span className="text-red-500">*</span>¿Es carga sobredimensionada?:
                        </label>
                        <div className="grid grid-cols-12 items-center gap-[1.875rem]">
                        <div className="md:col-span-6 col-span-12  flex items-center gap-2">
                            <Radio id="si" name="cargaSobredimencionada" value="1" checked={cargaSobredimensionadaSeg===1}   onChange={(e) => setCargaSobredimensionadaSeg(Number(e.target.value))} />
                            <Label htmlFor="si">Si</Label>
                            
                        </div>
                        <div className="md:col-span-6 col-span-12  flex items-center gap-2">
                            <Radio id="no" name="cargaSobredimencionada" value="2" checked={cargaSobredimensionadaSeg===2}   onChange={(e) => setCargaSobredimensionadaSeg(Number(e.target.value))} />
                            <Label htmlFor="no">No</Label>
                        </div>
                        </div> 
                        
                        <span className="text-red-500">{errorMessages.cargaSobredimensionadaSegErr}</span>
                    </div>

                    <div className="md:col-span-7 col-span-12">

                        <div className="grid grid-cols-12 gap-6">

                            <div className="md:col-span-10 col-span-12">

                                <label htmlFor="" className="mb-2 block capitalize text-black">
                                    <span className="text-red-500">*</span>Tipo de empaque:
                                </label>
                                <Select
                                    id="idEmpaqueSeg"
                                    className="select-md"
                                    name="idEmpaqueSeg"
                                    onChange={(e)=>setIdEmpaqueSeg(Number(e.target.value))}
                                    value={idEmpaqueSeg}
                                >
                                    <option value="-1">-Selecciona un empaque-</option>
                                    {empaques.map((item) => [
                                        <option key={item.idEmpaque} value={item.idEmpaque}>{item.nomEmpaque}</option>
                                    ])}
                                </Select>
                                <span className="text-red-500">{errorMessages.idEmpaqueSegErr}</span>

                            </div>

                            <div className="sm:col-span-1 col-span-12">
                                <button title="Agregar tipo de empaque" className="hover:text-primary pt-8"  onClick={openAddModalEmpaques}>
                                <Icon icon='ic:baseline-add-circle' className="text-base me-1" width={30} />
                                </button>
                            </div>

                        </div>
                        
                    </div>

                    <div className="md:col-span-3 col-span-12">

                        <div className="grid grid-cols-12 gap-6">

                            <div className="md:col-span-10 col-span-12">

                                <label htmlFor="" className="mb-2 block capitalize text-black">
                                    <span className="text-red-500">*</span>Moneda:
                                </label>
                                <Select
                                    id="idMonedaSeg"
                                    className="select-md"
                                    name="idMonedaSeg"
                                    onChange={(e)=>setIdMonedaSeg(Number(e.target.value))}
                                    value={idMonedaSeg}
                                >
                                    <option value="-1">-Selecciona un moneda-</option>
                                    {monedas.map((item) => [
                                        <option key={item.idMoneda} value={item.idMoneda}>{item.nomMoneda}</option>
                                    ])}
                                </Select>
                                <span className="text-red-500">{errorMessages.idMonedaSegErr}</span>

                            </div>

                            {/* <div className="sm:col-span-2 col-span-12">
                                <button title="Agregar tipo de moneda" className="hover:text-primary pt-8"  onClick={openAddModalMonedas}>
                                <Icon icon='ic:baseline-add-circle' className="text-base me-1" width={30} />
                                </button>
                            </div> */}

                        </div>

                    </div>

                    <div className="md:col-span-3 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Suma asegurada:
                        </label>
                        <TextInput
                            name="costoMercanciaSeg"
                            className="form-control"
                            type="number"
                            onChange={(e)=>setCostoMercanciaSeg(e.target.value)}
                            onBlur={(e)=>hendleSumaIncremental(Number(e.target.value))}
                            value={costoMercanciaSeg}
                            maxLength={7}
                            required
                        />
                        <span className="text-red-500">{errorMessages.costoMercanciaSegErr}</span>
                    </div>

                    <div className={incrementalOpcion ? "md:col-span-2 col-span-12" : "md:col-span-2 col-span-12 mt-5"} >
                        
                        <label className={incrementalOpcion ? "mb-2 block capitalize text-black font-semibold" : "hidden"} >
                            Total: {formatearComoPesos(Number(costoIncrementaVar))}
                        </label>
                        <div className="flex items-center space-x-2 mt-5">
                            <Checkbox 
                                id="incrementalOpcion" 
                                onChange={(e)=>handleSiPorcentaje(e.target.checked)}
                                checked={incrementalOpcion}
                            />
                            <label htmlFor="incremental" className="text-ld">
                            Incrementables
                            </label>
                        </div>
                    </div>

                    <div className={incrementalOpcion ? 'md:col-span-2 col-span-12' : 'hidden md:col-span-2 col-span-12'}>

                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            {isIncrementalOpcionImporte
                                ? <>
                                    <span className="text-red-500">*</span>Importe:
                                </> 
                                : <>
                                    <span className="text-red-500">*</span>Porcentaje:
                                </> 
                            } 
                        </label>
                        <TextInput
                            name="incrementalFormSeg"
                            className="form-control"
                            type="number"
                            onChange={(e)=>setIncrementalFormSeg(e.target.value)}
                            onBlur={(e)=>handleVerificarPorcentaje(Number(e.target.value))}
                            value={incrementalFormSeg}
                        />
                        <span className="text-red-500">{errorMessages.incrementalFormSegErr}</span>

                    </div>

                    <div className={incrementalOpcion ? 'md:col-span-2 col-span-12 mt-4' : 'hidden md:col-span-2 col-span-12 mt-4'}>
                        <div className="flex items-center space-x-2 pt-5">
                            <Checkbox 
                                id="isIncrementalOpcion" 
                                onChange={(e)=>setIsIncrementalOpcionImporte(e.target.checked)}
                                checked={isIncrementalOpcionImporte}
                            />
                            <label htmlFor="incremental" className="text-ld">
                            En importe ($)
                            </label>
                        </div>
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

                    <div className="md:col-span-6 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>¿Además de la carga se asegura el contenedor?:
                        </label>
                        <div className="grid grid-cols-12 items-center gap-[1.875rem]">
                            <div className="md:col-span-6 col-span-12  flex items-center gap-2">
                                <Radio id="si" name="aseguraContenedor" value="1" checked={aseguraContenedorSeg===1}   onChange={(e) => setAseguraContenedorSeg(Number(e.target.value))} />
                                <Label htmlFor="si">Si</Label>
                            </div>
                            <div className="md:col-span-6 col-span-12  flex items-center gap-2">
                                <Radio id="no" name="aseguraContenedor" value="2" checked={aseguraContenedorSeg===2}   onChange={(e) => setAseguraContenedorSeg(Number(e.target.value))} />
                                <Label htmlFor="no">No</Label>
                            </div>
                        </div>
                        <span className="text-red-500">{errorMessages.aseguraContenedorSegErr}</span>
                    </div>

                    <div className="md:col-span-6 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                        <span className="text-red-500">*</span>¿Es un doble remolque (Carga full)?:
                        </label>
                        <div className="grid grid-cols-12 items-center gap-[1.875rem]">
                        <div className="md:col-span-6 col-span-12  flex items-center gap-2">
                            <Radio id="si" name="remolque" value="1" checked={remolqueFullSeg===1}   onChange={(e) => handleContenedorDos(Number(e.target.value))} disabled={!isVisibleContenedorUno} />
                            <Label htmlFor="si">Si</Label>
                            
                        </div>
                        <div className="md:col-span-6 col-span-12  flex items-center gap-2">
                            <Radio id="no" name="remolque" value="2" checked={remolqueFullSeg===2}   onChange={(e) => handleContenedorDos(Number(e.target.value))} disabled={!isVisibleContenedorUno} />
                            <Label htmlFor="no">No</Label>
                        </div>
                        </div> 
                        
                        <span className="text-red-500">{errorMessages.remolqueFullSegErr}</span>
                    </div>

                    <div className="md:col-span-3 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            Tipo contenedor 1:
                        </label>
                        <Select
                            id="idCargaViajaSeg"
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

                    <div className={ isVisibleContenedorUno ? 'md:col-span-3 col-span-12' : 'hidden md:col-span-3 col-span-12'}>
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Núm contenedor 1:
                        </label>
                        <TextInput
                            name="numContenedorUnoSeg"
                            className="form-control"
                            type="text"
                            onChange={(e)=>setNumContenedorUnoSeg(e.target.value.toUpperCase())}
                            onBlur={(e)=>handleValidarNumContenedor(String(e.target.value),1)}
                            value={numContenedorUnoSeg}
                            maxLength={15}
                        />
                        <span className="text-red-500">{errorMessages.numContenedorUnoSegErr}</span>
                    </div>

                    <div className={ isVisiblePreguntaContenedorUno ? 'md:col-span-4 col-span-12' : 'hidden md:col-span-4 col-span-12'}>
                        <div className="flex items-center space-x-2 pt-5">
                            <Checkbox 
                                id="preguntaUno" 
                                onChange={(e)=>setPreguntaContenedorUno(e.target.checked)}
                                checked={preguntaContenedorUno}
                            />
                            <label htmlFor="preguntaUno" className="text-ld">
                            ¿Está seguro de que desea procesar la solicitud con el número de contenedor 1 que ya fue registrado anteriormente?
                            </label>
                        </div>
                        <span className="text-red-500">{errorMessages.preguntaContenedorUnoErr}</span>
                    </div>

                    <div className={ isVisibleContenedorUno ? 'md:col-span-3 col-span-12' : 'hidden md:col-span-3 col-span-12'}>
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Tamaño de contenedor 1:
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

                    <div className={ isVisibleContenedorUno ? 'md:col-span-3 col-span-12' : 'hidden md:col-span-3 col-span-12'}>
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Asegurar contenedor 1 con?:
                        </label>
                        <Select
                            className="select-md"
                            name="calcularContenedorUnoSeg"
                            onChange={(e) => handleCalcularContenedor(Number(e.target.value),1)}
                            value={idCantidadContenedorUnoSeg}
                        >
                            <option value="-1">-Selecciona la suma-</option>
                            {sumasAseguradasContenedorUno?.map((item:any) => [
                                <option key={`${item.idCantidadContenedor}-suma`} value={item.idCantidadContenedor}>{formatearComoPesos(item.sumaAseguradaCC)}</option>
                            ])}
                        </Select>

                        <span className="text-red-500">{errorMessages.calcularContenedorUnoSegErr}</span>
                    </div> 

                    <div className={ isVisibleContenedorDos ? 'md:col-span-3 col-span-12' : 'hidden md:col-span-3 col-span-12'} >
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            Tipo contenedor 2:
                        </label>
                        <Select
                            id="idCargaViajaSeg"
                            className="select-md"
                            name="idCargaViajaSeg"
                            onChange={(e)=>handleAseguraContenedorDos(Number(e.target.value))}
                            value={idCargaViajaDosSeg}
                        >
                            <option value="-1">-Selecciona el tipo-</option>
                            <option value="1">SECO</option>
                            <option value="2">REFRIGERADO</option>
                            <option value="3">ISOTANQUE</option>
                        </Select>
                        <span className="text-red-500">{errorMessages.idCargaViajaSegErr}</span>
                    </div>
                    
                    <div className={ isVisibleContenedorDos ? 'md:col-span-3 col-span-12' : 'hidden md:col-span-3 col-span-12'}>
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Núm contenedor 2:
                        </label>
                        <TextInput
                            name="numContenedorDosSeg"
                            className="form-control"
                            type="text"
                            onChange={(e)=>setNumContenedorDosSeg(e.target.value.toUpperCase())}
                            onBlur={(e)=>handleValidarNumContenedor(String(e.target.value),2)}
                            value={numContenedorDosSeg}
                            maxLength={15}
                        />
                        <span className="text-red-500">{errorMessages.numContenedorDosSegErr}</span>
                    </div>     
                    
                    <div className={ isVisiblePreguntaContenedorDos ? 'md:col-span-4 col-span-12' : 'hidden md:col-span-4 col-span-12'}>
                        <div className="flex items-center space-x-2 pt-5">
                            <Checkbox 
                                id="preguntaDos" 
                                onChange={(e)=>setPreguntaContenedorDos(e.target.checked)}
                                checked={preguntaContenedorDos}
                            />
                            <label htmlFor="preguntaDos" className="text-ld">
                            ¿Está seguro de que desea procesar la solicitud con el número de contenedor 2 que ya fue registrado anteriormente?
                            </label>
                        </div>
                        <span className="text-red-500">{errorMessages.preguntaContenedorDosErr}</span>
                    </div>               

                    <div className={ isVisibleContenedorDos ? 'md:col-span-3 col-span-12' : 'hidden md:col-span-3 col-span-12'}>
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Tamaño de contenedor 2:
                        </label>
                        <Select
                            id="idTipoContenedorDosSeg"
                            className="select-md"
                            name="idTipoContenedorDosSeg"
                            onChange={(e)=>setIdTipoContenedorDosSeg(Number(e.target.value))}
                            value={idTipoContenedorDosSeg}
                        >
                            <option value="-1">-Selecciona el tamaño-</option>
                            {tiposContenedorDos?.map((item) => [
                                <option key={item.idContenedor} value={item.idContenedor}>{item.idTipoContenedorC===1 ? 'Seco' : item.idTipoContenedorC===2 ? 'Refrigerado' : 'Isotanque'} - {item.nomContenedor}</option>
                            ])}
                        </Select>
                        <span className="text-red-500">{errorMessages.idTipoContenedorDosSegErr}</span>
                    </div>

                    <div className={ isVisibleContenedorDos ? 'md:col-span-3 col-span-12' : 'hidden md:col-span-3 col-span-12'}>
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Asegurar contenedor 2 con?:
                        </label>
                        <Select
                            className="select-md"
                            name="calcularContenedorDosSeg"
                            onChange={(e) => handleCalcularContenedor(Number(e.target.value),2)}
                            value={idCantidadContenedorDosSeg}
                        >
                            <option value="-1">-Selecciona la suma-</option>
                            {sumasAseguradasContenedorDos?.map((item:any) => [
                                <option key={`${item.idCantidadContenedor}-suma`} value={item.idCantidadContenedor}>{formatearComoPesos(item.sumaAseguradaCC)}</option>
                            ])}
                        </Select>
                        <span className="text-red-500">{errorMessages.calcularContenedorDosSegErr}</span>
                    </div>

                    <div className={aseguraContenedorSeg==1 ? 'md:col-span-3 col-span-12' : 'hidden'}>

                        <div className="flex items-center space-x-2 pt-5">
                            <Checkbox 
                                id="redondoSeg" 
                                onChange={(e:any)=>handleRedondo(e.target.checked)}
                                checked={redondoVar}
                            />
                            <label htmlFor="incremental" className="text-ld">
                            Viaje redondo
                            </label>
                        </div>

                    </div>

                    <div className={redondoVar ? 'md:col-span-3 col-span-12' : 'hidden'}>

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

                    <div className={redondoVar ? 'md:col-span-3 col-span-12' : 'hidden'}>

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

                    <div className={redondoVar ? 'md:col-span-3 col-span-12' : 'hidden'}>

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
                <Button color={"primary"} className="bg-primary" type="submit" disabled={loading} >
                    <Icon icon='ic:baseline-save' className="text-base me-1" width={24} /> {seguroMerToEdit ? 'Actualizar' : 'Agregar'}
                </Button>
                <Button color="error" onClick={onClose}>
                    <Icon icon='ic:baseline-cancel' className="text-base me-1" width={24} /> Cancelar
                </Button>
                </Modal.Footer>
            </form>
        </div>

            {/* MODAL PARA AGREGAR CLIENTES BASE */}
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

            {/* MODAL PARA AGREGAR LINEA TRANSPORTISTA */}
            <Modal show={isModalOpenLineasTransportistas} size="4xl" onClose={closeModalLineasTransportistas} >
                <Modal.Header className="pb-0">Agregar una linea transportista</Modal.Header>
                <Modal.Body>
                <FormLineasTransportistas onClose={closeModalLineasTransportistas} />
                </Modal.Body>
            </Modal>

            {/* MODAL PARA AGREGAR VEHICULOS */}
            <Modal show={isModalOpenVehiculos} size="4xl" onClose={closeModalVehiculos} >
                <Modal.Header className="pb-0">Agregar un vehículo</Modal.Header>
                <Modal.Body>
                <FormVehiculos onClose={closeModalVehiculos} />
                </Modal.Body>
            </Modal>

            {/* MODAL PARA AGREGAR TRASLADO */}
            <Modal show={isModalOpenTraslados} size="4xl" onClose={closeModalTraslados} >
                <Modal.Header className="pb-0">Agregar un traslado</Modal.Header>
                <Modal.Body>
                <FormTraslados onClose={closeModalTraslados} />
                </Modal.Body>
            </Modal>

            {/* MODAL PARA AGREGAR MERCANCIA */}
            <Modal show={isModalOpenMercancias} size="4xl" onClose={closeModalMercancias} >
                <Modal.Header className="pb-0">Agregar una mercancia</Modal.Header>
                <Modal.Body>
                <FormMercancias onClose={closeModalMercancias} />
                </Modal.Body>
            </Modal>

            {/* MODAL PARA AGREGAR EMPAQUES */}
            <Modal show={isModalOpenEmpaques} size="4xl" onClose={closeModalEmpaques} >
                <Modal.Header className="pb-0">Agregar un empaque</Modal.Header>
                <Modal.Body>
                <FormEmpaques onClose={closeModalEmpaques} />
                </Modal.Body>
            </Modal>

            {/* MODAL PARA AGREGAR MONEDA */}
            {/* <Modal show={isModalOpenMonedas} size="4xl" onClose={closeModalMonedas} >
                <Modal.Header className="pb-0">Agregar una moneda</Modal.Header>
                <Modal.Body>
                <FormMonedas onClose={closeModalMonedas} />
                </Modal.Body>
            </Modal> */}

            {/* MODAL PARA AGREGAR CLIENTE */}
            <Modal show={isModalOpenClientes} size="6xl" onClose={closeModalClientes} >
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
export default FormSeguroMerSafe;
