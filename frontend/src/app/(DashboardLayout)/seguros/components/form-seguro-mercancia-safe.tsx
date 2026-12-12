"use client";
import { useShallow } from 'zustand/react/shallow';
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Modal,
  TextInput,
  Label,
  Select,
  Radio,
  Textarea,
  Checkbox,
  Button,
} from "flowbite-react";
import { useSeguroStore } from "../context"; 
import { tipoDataSeguro } from "../type/type-seguro";
import { Icon } from "@/lib/iconos";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/app/components/shadcn-ui/Default-Ui/card"
import {
  Combobox,
  ComboboxButton,
  ComboboxInput,
  ComboboxOption,
  ComboboxOptions,
} from "@headlessui/react";
import FormBeneficiario from "../../catalogos/beneficiarios/components/form-beneficiario";
import FormCliente from "../../catalogos/clientes/components/form-cliente";
import FormDomicilioCliente from "../../catalogos/clientes/components/form-domicilio-cliente-c";
import FormLineaTransporte from "../../configuracion/linea-transporte/components/form-linea-transporte";
import FormVehiculo from "../../configuracion/vehiculos/components/form-vehiculo";
import FormTransportista from "../../configuracion/transportistas/components/form-transportista";
import FormTraslado from "../../configuracion/traslados/components/form-traslado";
import FormEmpaque from "../../configuracion/empaques/components/form-empaque";
import { tipoDataPais } from "../../types/pais/type-pais";
import clsx from "clsx";
import { useSessionStore } from "@/app/auth/context";
import { formatearComoPesos, formatToTime } from "@/app/api/globalFetcher";
import { tipoDataEstado } from "../../types/estado/type-estado";
import { tipoDataComodities } from "../../types/comodities/type-comodities";
import { tipoDataBuque } from "../../types/buques/type-buques";
import { tipoDataPuerto } from "../../types/puertos/type-puertos";
import { tipoDataContenedor } from "../../types/contenedor/type-contenedor";
import { tipoDataSumasAseguradasContenedor } from "../../types/sumas-aseguradas-contenedor/sumas-aseguradas-contenedor";
import { tipoDataBeneficiario } from "../../catalogos/beneficiarios/type/type-beneficiario";
import { useHomeStore } from "../../home/context";
import { useBeneficiarioStore } from "../../catalogos/beneficiarios/context";
import { useClienteStore } from "../../catalogos/clientes/context";
import { useLineaTransporteStore } from "../../configuracion/linea-transporte/context";
import { useVehiculoStore } from "../../configuracion/vehiculos/context";
import { useTransportistaStore } from "../../configuracion/transportistas/context";
import { useTrasladoStore } from "../../configuracion/traslados/context";
import { useEmpaqueStore } from "../../configuracion/empaques/context";
import GlobalAlert from "@/hooks/globalAlert";
import LoadingModal from "@/app/components/modal-loading/modal-loading";
import ModalHeader from "@/app/components/modal-header/modal-header";
import ModalFooterActions from "@/app/components/modal-footer-button/modal-footer-button";
import TimePicker24h from "@/app/components/time-picker-24h/time-picker";
import { tipoDataEmpaque } from "../../configuracion/empaques/type/type-empaque";
import { tipoDataTipoVehiculo } from "../../configuracion/vehiculos/type/type-vehiculo";
import { tipoDataTransportista } from "../../configuracion/transportistas/type/type-transportista";
import { useEnfocarError } from "@/hooks/useEnfocarError";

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
    idTipoContenedorUnoSegErr: string;
    isRemolqueFullSegErr: string;
    isCargaSobredimensionadaSegErr:string;
    isContenedorAseguradoSegErr: string;
    fechaCoberturaSegErr: string;
    horaCoberturaSegErr: string;
    numCajaSegErr: string;
    numContenedorUnoSegErr: string;
    idTamanoContenedorUnoSegErr: string;
    numContenedorDosSegErr: string;
    idTamanoContenedorDosSegErr: string;
    idTransportistaSegErr: string;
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
    isGpsSegErr: string;
    idTrasladoSegErr: string;
    idPaisOrigenSegErr: string;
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
    idComoditySegErr: string;
    idEmpaqueSegErr: string;
    fechaLlegadaSegErr: string;
    idMonedaSegErr: string;
    costoMercanciaSegErr: string;
    incrementalFormSegErr: string;
    isMalEstadoMercanciaSegErr: string;
    isContinuidadTransitoSegErr: string;
    observacionSegErr: string;
    idClienteSegErr: string;
    idDomicilioClienteSegErr: string;
    idPaisDestinoRedondoSegErr: string;
    idEstadoDestinoRedondoSegErr: string;
    municipioDestinoRedondoSegErr: string;
    sumaAseguradaContenedorUnoSegErr: string;
    sumaAseguradaContenedorDosSegErr: string;
    preguntaContenedorUnoErr: string;
    preguntaContenedorDosErr: string;
    preguntaGuiaErr: string;
    idCarreteraSegErr: string;
}

const errorMessage: ErrorMessage = {
    idClienteBaseSegErr:"",
    idBeneficiarioSegErr: "",
    nomBeneficiarioDosSegErr: "",
    numGuiaSegErr: "",
    idTipoContenedorUnoSegErr: "",
    isRemolqueFullSegErr: "",
    isCargaSobredimensionadaSegErr: "",
    isContenedorAseguradoSegErr: "",
    fechaCoberturaSegErr: "",
    horaCoberturaSegErr: "",
    numCajaSegErr: "",
    numContenedorUnoSegErr: "",
    idTamanoContenedorUnoSegErr: "",
    numContenedorDosSegErr: "",
    idTamanoContenedorDosSegErr: "",
    idTransportistaSegErr: "",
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
    isGpsSegErr: "",
    idTrasladoSegErr: "",
    idPaisOrigenSegErr: "",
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
    idComoditySegErr: "",
    idEmpaqueSegErr: "",
    fechaLlegadaSegErr: "",
    idMonedaSegErr: "",
    costoMercanciaSegErr: "",
    incrementalFormSegErr: "",
    isMalEstadoMercanciaSegErr: "",
    isContinuidadTransitoSegErr: "",
    observacionSegErr: "",
    idClienteSegErr: "",
    idDomicilioClienteSegErr: "",
    idPaisDestinoRedondoSegErr: "",
    idEstadoDestinoRedondoSegErr: "",
    municipioDestinoRedondoSegErr: "",
    sumaAseguradaContenedorUnoSegErr: "",
    sumaAseguradaContenedorDosSegErr: "",
    preguntaContenedorUnoErr: "",
    preguntaContenedorDosErr: "",
    preguntaGuiaErr: "",
    idCarreteraSegErr: "",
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

const sinEmpaque:tipoDataEmpaque[] = [{
    idEmpaque:-1,
    nomEmpaque:'No hay datos'
}];

const sinVehiculo:tipoDataTipoVehiculo[] = [{
    idVehiculo:-1,
    nomVehiculo:'No hay datos'
}];

const sinTransportista:tipoDataTransportista[] = [{
    idTransportista:-1,
    nomTransportista:'No hay datos'
}];

const FormSeguroMerSafe:React.FC<SeguroMerSafeFormProp> = ({onClose,seguroMerToEdit,idTipoSolicitud}) => {
    
    const user = useSessionStore((s) => s.user);

    const { beneficiarios, getBeneficiario, getMisBeneficiario } = useBeneficiarioStore(useShallow((s) => ({ beneficiarios: s.beneficiarios, getBeneficiario: s.getBeneficiario, getMisBeneficiario: s.getMisBeneficiario })));

    const { getClientesClienteBase, clientes, mensajeClienteBloqueado, getUbicacionesBienes, ubicacionesBienes, getBuques, buques, getPuertos, puertos, getComodities, comodities, searchCommoditySafelink, getEstados, estadosOrigen, estadosDestino, estadosRedondo, getContenedores, arrayContenedores, getSumasAseguradasContenedores, arraySumasAseguradasContenedor, verifyNumContenedor, verifyGuiaExiste, addSeguroCarga, updateSeguro } = useSeguroStore(useShallow((s) => ({ getClientesClienteBase: s.getClientesClienteBase, clientes: s.clientes, mensajeClienteBloqueado: s.mensajeClienteBloqueado, getUbicacionesBienes: s.getUbicacionesBienes, ubicacionesBienes: s.ubicacionesBienes, getBuques: s.getBuques, buques: s.buques, getPuertos: s.getPuertos, puertos: s.puertos, getComodities: s.getComodities, comodities: s.comodities, searchCommoditySafelink: s.searchCommoditySafelink, getEstados: s.getEstados, estadosOrigen: s.estadosOrigen, estadosDestino: s.estadosDestino, estadosRedondo: s.estadosRedondo, getContenedores: s.getContenedores, arrayContenedores: s.arrayContenedores, getSumasAseguradasContenedores: s.getSumasAseguradasContenedores, arraySumasAseguradasContenedor: s.arraySumasAseguradasContenedor, verifyNumContenedor: s.verifyNumContenedor, verifyGuiaExiste: s.verifyGuiaExiste, addSeguroCarga: s.addSeguroCarga, updateSeguro: s.updateSeguro })));

    const { domiciliosClientes, getDomicilioClienteC } = useClienteStore(useShallow((s) => ({ domiciliosClientes: s.domiciliosClientes, getDomicilioClienteC: s.getDomicilioClienteC })));

    const { lineasTransporte, getLineaTransporte } = useLineaTransporteStore(useShallow((s) => ({ lineasTransporte: s.lineasTransporte, getLineaTransporte: s.getLineaTransporte })));

    const { vehiculos, getVehiculo } = useVehiculoStore(useShallow((s) => ({ vehiculos: s.vehiculos, getVehiculo: s.getVehiculo })));

    const { transportistas, getTransportista } = useTransportistaStore(useShallow((s) => ({ transportistas: s.transportistas, getTransportista: s.getTransportista })));

    const { traslados, getTraslado } = useTrasladoStore(useShallow((s) => ({ traslados: s.traslados, getTraslado: s.getTraslado })));

    const { empaques, getEmpaque } = useEmpaqueStore(useShallow((s) => ({ empaques: s.empaques, getEmpaque: s.getEmpaque })));

    const { loading, paises, monedas, transportes, embarques, carreteras } = useHomeStore(useShallow((s) => ({ loading: s.loading, paises: s.paises, monedas: s.monedas, transportes: s.transportes, embarques: s.embarques, carreteras: s.carreteras })));//VARIABLES DE SOLICITUD DE CARGA    
    const idTipoSolicitudSeg=Number(seguroMerToEdit?.idTipoSolicitudSeg || idTipoSolicitud); 
    const [idClienteBaseSeg,setIdClienteBaseSeg]=useState(seguroMerToEdit?.idClienteBaseSeg || null);
    const [idBeneficiarioSeg,setIdBeneficiarioSeg]=useState(seguroMerToEdit?.idBeneficiarioSeg || null);
    const [nomBeneficiarioDosSeg,setNomBeneficiarioDosSeg]=useState(seguroMerToEdit?.nomBeneficiarioDosSeg || '');
    const [numGuiaSeg,setNumGuiaSeg]=useState(seguroMerToEdit?.numGuiaSeg || '');
    const [fechaCoberturaSeg,setFechaCoberturaSeg]=useState(seguroMerToEdit?.fechaCoberturaSeg || '');
    const [horaCoberturaSeg,setHoraCoberturaSeg]=useState(seguroMerToEdit?.horaCoberturaSeg || '');
    const [fechaLlegadaSeg,setFechaLlegadaSeg]=useState(seguroMerToEdit?.fechaLlegadaSeg || '');  
    const [idTransportistaSeg,setIdTransportistaSeg]=useState(seguroMerToEdit?.idTransportistaSeg || -1);
    const [idLineaTransporteSeg,setIdLineaTransporteSeg]=useState(seguroMerToEdit?.idLineaTransporteSeg || -1);
    const [idVehiculoSeg,setIdVehiculoSeg]=useState(seguroMerToEdit?.idVehiculoSeg || -1);
    const [placasSeg,setPlacasSeg]=useState(seguroMerToEdit?.placasSeg || '');
    const [marcaSeg,setMarcaSeg]=useState(seguroMerToEdit?.marcaSeg || '');
    const [serieSeg,setSerieSeg]=useState(seguroMerToEdit?.serieSeg || '');
    const [colorSeg,setColorSeg]=useState(seguroMerToEdit?.colorSeg || '');
    const [modeloSeg,setModeloSeg]=useState(seguroMerToEdit?.modeloSeg || '');       
    const [motorSeg,setMotorSeg]=useState(seguroMerToEdit?.motorSeg || '');
    const [nomChoferSeg,setNomChoferSeg]=useState(seguroMerToEdit?.nomChoferSeg || '');
    const [idTransporteSeg,setIdTransporteSeg]=useState(seguroMerToEdit?.idTransporteSeg || -1);
    const [idBuqueSeg,setIdBuqueSeg]=useState(seguroMerToEdit?.idBuqueSeg || null);
    const [buqueSeg,setBuqueSeg]=useState<tipoDataBuque | null>(null);
    const [numViajeBuqueSeg,setNumViajeBuqueSeg]=useState(seguroMerToEdit?.numViajeBuqueSeg || '');
    const [idEmbarqueSeg,setIdEmbarqueSeg]=useState(seguroMerToEdit?.idEmbarqueSeg || -1);
    const [isGpsSeg,setIsGpsSeg]=useState(seguroMerToEdit?.isGpsSeg || false);
    const [isMalEstadoMercanciaSeg,setIsMalEstadoMercanciaSeg]=useState(seguroMerToEdit?.isMalEstadoMercanciaSeg || false);  
    const [isContinuidadTransitoSeg,setIsContinuidadTransitoSeg]=useState(seguroMerToEdit?.isContinuidadTransitoSeg || false);  
    const [idCarreteraSeg,setIdCarreteraSeg]=useState(seguroMerToEdit?.idCarreteraSeg || -1);
    const [idTrasladoSeg,setIdTrasladoSeg]=useState(seguroMerToEdit?.idTrasladoSeg || -1);
    const [idPaisOrigenSeg,setIdPaisOrigenSeg]=useState(seguroMerToEdit?.idPaisOrigenSeg || null);
    const [idPaisOrigenCoberturaSeg,setIdPaisOrigenCoberturaSeg]=useState(seguroMerToEdit?.idPaisOrigenCoberturaSeg || null); 
    const [idEstadoOrigenCoberturaSeg,setIdEstadoOrigenCoberturaSeg]=useState(seguroMerToEdit?.idEstadoOrigenCoberturaSeg || null);
    const [municipioOrigenCoberturaSeg,setMunicipioOrigenCoberturaSeg]=useState(seguroMerToEdit?.municipioOrigenCoberturaSeg || '');
    const [idPaisDestinoCoberturaSeg,setIdPaisDestinoCoberturaSeg]=useState(seguroMerToEdit?.idPaisDestinoCoberturaSeg || null);
    const [idEstadoDestinoCoberturaSeg,setIdEstadoDestinoCoberturaSeg]=useState(seguroMerToEdit?.idEstadoDestinoCoberturaSeg || null);
    const [municipioDestinoCoberturaSeg,setMunicipioDestinoCoberturaSeg]=useState(seguroMerToEdit?.municipioDestinoCoberturaSeg || '');  
    const [idPaisDestinoRedondoSeg,setIdPaisDestinoRedondoSeg]=useState(seguroMerToEdit?.idPaisDestinoRedondoSeg || null); 
    const [isRedondoSeg,setIsRedondoSeg]=useState(seguroMerToEdit ? Boolean(Number(seguroMerToEdit.isRedondoSeg)) : true); //AL EDITAR TOMA EL VALOR GUARDADO (ANTES SIEMPRE QUEDABA ACTIVADO)
    const [idEstadoDestinoRedondoSeg,setIdEstadoDestinoRedondoSeg]=useState(seguroMerToEdit?.idEstadoDestinoRedondoSeg || null);
    const [municipioDestinoRedondoSeg,setmunicipioDestinoRedondoSeg]=useState(seguroMerToEdit?.municipioDestinoRedondoSeg || '');
    const [rutaViajeSeg,setRutaViajeSeg]=useState(seguroMerToEdit?.rutaViajeSeg || ''); const [idUbicacionBienesSeg,setIdUbicacionBienesSeg]=useState(seguroMerToEdit?.idUbicacionBienesSeg || -1);  
    const [idPuertoCargaSeg,setIdPuertoCargaSeg]=useState(seguroMerToEdit?.idPuertoCargaSeg || null); 
    const [idPuertoDescargaSeg,setIdPuertoDescargaSeg]=useState(seguroMerToEdit?.idPuertoDescargaSeg || null);  
    const [mercanciaSeg,setMercanciaSeg]=useState(seguroMerToEdit?.mercanciaSeg || '');  
    const [idComoditySeg,setIdComoditySeg]=useState(seguroMerToEdit?.idComoditySeg || null);  
    const [isCargaSobredimensionadaSeg,setIsCargaSobredimensionadaSeg]=useState(seguroMerToEdit?.isCargaSobredimensionadaSeg || false); 
    const [idEmpaqueSeg,setIdEmpaqueSeg]=useState(seguroMerToEdit?.idEmpaqueSeg || -1);
    const [idMonedaSeg,setIdMonedaSeg]=useState(seguroMerToEdit?.idMonedaSeg || -1);  
    const [costoMercanciaSeg,setCostoMercanciaSeg]=useState(seguroMerToEdit?.costoMercanciaSeg || '');
    const [isContenedorAseguradoSeg,setIsContenedorAseguradoSeg]=useState(seguroMerToEdit?.isContenedorAseguradoSeg || false);
    const [isRemolqueFullSeg,setIsRemolqueFullSeg]=useState(seguroMerToEdit?.isRemolqueFullSeg || false);
    const [idTipoContenedorUnoSeg,setIdTipoContenedorUnoSeg]=useState(seguroMerToEdit?.idTipoContenedorUnoSeg || -1);
    const [numContenedorUnoSeg,setNumContenedorUnoSeg]=useState(seguroMerToEdit?.numContenedorUnoSeg || '');
    const [idTamanoContenedorUnoSeg,setIdTamanoContenedorUnoSeg]=useState(seguroMerToEdit?.idTamanoContenedorUnoSeg || -1);
    const [idSumaAseguradaContenedorUnoSeg,setIdSumaAseguradaContenedorUnoSeg]=useState(seguroMerToEdit?.idSumaAseguradaContenedorUnoSeg || -1);
    const [sumaAseguradaContenedorUnoSeg,setSumaAseguradaContenedorUnoSeg]=useState(seguroMerToEdit?.sumaAseguradaContenedorUnoSeg || 0);
    const [idTipoContenedorDosSeg,setIdTipoContenedorDosSeg]=useState(seguroMerToEdit?.idTipoContenedorDosSeg || -1);  
    const [numContenedorDosSeg,setNumContenedorDosSeg]=useState(seguroMerToEdit?.numContenedorDosSeg || '');
    const [idTamanoContenedorDosSeg,setIdTamanoContenedorDosSeg]=useState(seguroMerToEdit?.idTamanoContenedorDosSeg || -1);
    const [idSumaAseguradaContenedorDosSeg,setIdSumaAseguradaContenedorDosSeg]=useState(seguroMerToEdit?.idSumaAseguradaContenedorDosSeg || -1);
    const [sumaAseguradaContenedorDosSeg,setSumaAseguradaContenedorDosSeg]=useState(seguroMerToEdit?.sumaAseguradaContenedorDosSeg || 0);
    const [observacionSeg,setObservacionSeg]=useState(seguroMerToEdit?.observacionSeg || '');  
    const [idClienteSeg,setIdClienteSeg]=useState(seguroMerToEdit?.idClienteSeg || -1);  
    const [idDomicilioClienteSeg,setIdDomicilioClienteSeg]=useState(seguroMerToEdit?.idDomicilioClienteSeg || -1);
     

    //ABRIR VENTANAS MODALES DE CAPTURA
    const [isModalOpenBeneficiarios,setIsModalOpenBeneficiarios]=useState(false);
    const [isModalOpenLineasTransportistas,setIsModalOpenLineasTransportistas]=useState(false);
    const [isModalOpenTransportistas,setIsModalOpenTransportistas]=useState(false);
    const [isModalOpenVehiculos,setIsModalOpenVehiculos]=useState(false);
    const [isModalOpenTraslados,setIsModalOpenTraslados]=useState(false);
    const [isModalOpenEmpaques,setIsModalOpenEmpaques]=useState(false);
    const [isModalOpenClientes,setIsModalOpenClientes]=useState(false);
    const [isModalOpenDomiciliosClientes,setIsModalOpenDomiciliosClientes]=useState(false);

    //BUSQUEDA PARA LOS COMBOBOX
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
    const [queryEmpaqueSeg, setQueryEmpaqueSeg] = useState<string>("");
    const [queryIdVehiculoSeg, setQueryIdVehiculoSeg] = useState<string>("");
    const [queryIdTransportistaSeg, setQueryIdTransportistaSeg] = useState<string>("");

    //DATO SELECCIONADO DEL COMBOBOX
    const [estadoOrigenSeleccionado, setEstadoOrigenSeleccionado] = useState<tipoDataEstado[]>(sinEstado);
    const [estadoDestinoSeleccionado, setEstadoDestinoSeleccionado] = useState<tipoDataEstado[]>(sinEstado);
    const [estadoRedondoSeleccionado, setEstadoRedondoSeleccionado] = useState<tipoDataEstado[]>(sinEstado);

    //MOSTRAR SELECCION EN COMBOBOX
    const [beneficiarioSeg,setBeneficiarioSeg]=useState<tipoDataBeneficiario | null>(null);
    const [vehiculoSeg,setVehiculoSeg]=useState<tipoDataTipoVehiculo | null>(null);
    const [transportistaSeg,setTransportistaSeg]=useState<tipoDataTransportista | null>(null);
    const [paisOrigenSeg,setPaisOrigenSeg]=useState<tipoDataPais | null>(null);
    const [paisOrigenCoberturaSeg,setPaisOrigenCoberturaSeg]=useState<tipoDataPais | null>(null);
    const [estadoOrigenCoberturaSeg,setEstadoOrigenCoberturaSeg]=useState<tipoDataEstado | null>(null);
    const [paisDestinoCoberturaSeg,setPaisDestinoCoberturaSeg]=useState<tipoDataPais | null>(null);
    const [estadoDestinoCoberturaSeg,setEstadoDestinoCoberturaSeg]=useState<tipoDataEstado | null>(null);
    const [paisRedondoSeg,setPaisRedondoSeg]=useState<tipoDataPais | null>(null);
    const [estadoRedondoSeg,setEstadoRedondoSeg]=useState<tipoDataEstado | null>(null);
    const [puertoCargaSeg,setPuertoCargaSeg]=useState<tipoDataPuerto | null>(null);
    const [puertoDescargaSeg,setPuertoDescargaSeg]=useState<tipoDataPuerto | null>(null);
    const [comoditySeg,setComoditySeg]=useState<tipoDataComodities | null>(null); 
    const [empaqueSeg,setEmpaqueSeg]=useState<tipoDataEmpaque | null>(null); 

    //EXTRAS PARA EL FUNCIONAMIENTO DE LOS COMPONENTES
    const [ultimaDescripcionGenerada, setUltimaDescripcionGenerada] = useState("");//para la ruta
    const [incrementalOpcion,setIncrementalOpcion]=useState<boolean>(seguroMerToEdit?.incrementalSeg ? true : false);
    const [isIncrementalOpcionImporte,setIsIncrementalOpcionImporte]=useState(false);
    const [incrementalFormSeg,setIncrementalFormSeg]=useState(seguroMerToEdit?.incrementalSeg || '');

    //CAMPOS VISIBLES DE CAPTURA
    const [isVisiblePreguntaContenedorUno, setIsVisiblePreguntaContenedorUno] = useState(false);
    const [isVisibleContenedorDos, setIsVisibleContenedorDos] = useState(seguroMerToEdit?.isRemolqueFullSeg || false);
    const [isVisiblePreguntaContenedorDos, setIsVisiblePreguntaContenedorDos] = useState(false);
    const [isVisibleDatosBuque, setIsVisibleDatosBuque] = useState(false);
    const [isVisiblePuertos, setIsVisiblePuertos] = useState(false);
    const [isVisiblePreguntaGuia, setIsVisiblePreguntaGuia] = useState(false);
    const [preguntaGuia, setPreguntaGuia] = useState(false);
    const [preguntaContenedorUno, setPreguntaContenedorUno] = useState(false);
    const [preguntaContenedorDos, setPreguntaContenedorDos] = useState(false);

    const [tiposContenedorUno, setTiposContenedorUno] = useState<tipoDataContenedor[] | null>(null);
    const [sumasAseguradasContenedorUno, setSumasAseguradasContenedorUno] = useState<tipoDataSumasAseguradasContenedor[] | null>(null);
    const [tiposContenedorDos, setTiposContenedorDos] = useState<tipoDataContenedor[] | null>(null);
    const [sumasAseguradasContenedorDos, setSumasAseguradasContenedorDos] = useState<tipoDataSumasAseguradasContenedor[] | null>(null);

    //ESTADO DE ERRORES
    const [errorMessages, setErrorMessages] = useState(errorMessage);

    //DATOS EXTRA SI SE USAN BIEN
    const fechaActual = new Date();
    const anoActual = fechaActual.getFullYear();
    const today = new Date().toLocaleDateString('en-CA');  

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

            setIdClienteBaseSeg(Number(beneficiarioFound?.idClienteBaseB));
            getClientesClienteBase(Number(beneficiarioFound?.idClienteBaseB));
            getDomicilioClienteC(0);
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

            if(isRedondoSeg){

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

            if(isRedondoSeg){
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
            await getEstados(Number(valor.idPais),3);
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

        if(isRedondoSeg){
            setmunicipioDestinoRedondoSeg(nomMunicipio)
        }
    }
    
    const handleRedondo = (valor:any)=>{
        setIsRedondoSeg(valor)

        if(!valor){
            setIdPaisDestinoRedondoSeg(null)
            setPaisRedondoSeg(null)
            setIdEstadoDestinoRedondoSeg(null)
            setEstadoRedondoSeg(null)
            setmunicipioDestinoRedondoSeg('')
        }else{
            setIdPaisDestinoRedondoSeg(idPaisOrigenCoberturaSeg)
            setPaisRedondoSeg(paisOrigenCoberturaSeg)

            setIdEstadoDestinoRedondoSeg(idEstadoOrigenCoberturaSeg)
            setEstadoRedondoSeg(estadoOrigenCoberturaSeg)

            setmunicipioDestinoRedondoSeg(municipioOrigenCoberturaSeg)
        }
        
    }

    const searchCommodity = async () => {
        
        const idCommodity = await searchCommoditySafelink(mercanciaSeg.trim());

        if(idCommodity>0){
            const commodityFound: any = comodities?.find(p => p.idComodity === idCommodity);
            selectIdComodities(commodityFound);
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
            setComoditySeg(valor);
            setIdComoditySeg(valor.idComodity);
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

    const filterEmpaqueSeg = useMemo(() => {
        if (!queryEmpaqueSeg) return empaques?.slice(0, 10);
        if (queryEmpaqueSeg.length>2){
            return empaques?.filter(p =>
                p.nomEmpaque?.toUpperCase().includes(queryEmpaqueSeg.toUpperCase())
            );
        }else{
            return sinEmpaque;
        }        
    }, [queryEmpaqueSeg, empaques]);

    const selectEmpaqueSeg = (valor:any) => {
        if(valor){
            setEmpaqueSeg(valor);
            setIdEmpaqueSeg(valor.idEmpaque);
        }
    }; 

    const filterIdVehiculoSeg = useMemo(() => {
        if (!queryIdVehiculoSeg) return vehiculos?.slice(0, 10);
        if (queryIdVehiculoSeg.length>2){
            return vehiculos?.filter(p =>
                p.nomVehiculo?.toUpperCase().includes(queryIdVehiculoSeg.toUpperCase())
            );
        }else{
            return sinVehiculo;
        }        
    }, [queryIdVehiculoSeg, vehiculos]);

    const selectIdVehiculoSeg = (valor:any) => {
        if(valor){
            setVehiculoSeg(valor);
            setIdVehiculoSeg(valor.idVehiculo);
        }
    };

    const filterIdTransportistaSeg = useMemo(() => {
        if (!queryIdTransportistaSeg) return transportistas?.slice(0, 10);
        if (queryIdTransportistaSeg.length>2){
            return transportistas?.filter(p =>
                p.nomTransportista?.toUpperCase().includes(queryIdTransportistaSeg.toUpperCase())
            );
        }else{
            return sinTransportista;
        }
    }, [queryIdTransportistaSeg, transportistas]);

    const selectIdTransportistaSeg = (valor:any) => {
        //LA OPCION "No hay datos" (-1) NO SE PUEDE SELECCIONAR
        if(valor && valor.idTransportista>0){
            setTransportistaSeg(valor);
            setIdTransportistaSeg(valor.idTransportista);
        }
    };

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
    
    /* ABRIMOS LA VENTANA MODAL DE BENEFICIARIO*/
    const openAddModalBeneficiarios = (e:React.FormEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsModalOpenBeneficiarios(true);
    }; 

    /* CERRAMOS LA VENTANA MODAL DE BENEFICIARIO */
    const closeModalBeneficiarios=()=>{
        setIsModalOpenBeneficiarios(false);
    }
    
    /* ABRIMOS LA VENTANA MODAL DE LINEA TRANSPORTISTA*/
    const openAddModalLineasTransportistas = (e:React.FormEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsModalOpenLineasTransportistas(true);
    }; 

    /* CERRAMOS LA VENTANA MODAL DE LINEA TRANSPORTISTA */
    const closeModalLineasTransportistas=()=>{
        setIsModalOpenLineasTransportistas(false);
    }
    
    /* ABRIMOS LA VENTANA MODAL DE TRANSPORTISTAS*/
    const openAddModalTransportistas = (e:React.FormEvent) => {
        e.preventDefault();
        e.stopPropagation();
        useTransportistaStore.setState({ ultimoTransportistaAgregado: null });
        setIsModalOpenTransportistas(true);
    };

    /* CERRAMOS LA VENTANA MODAL DE TRANSPORTISTAS (SI SE AGREGO UNO, SE SELECCIONA) */
    const closeModalTransportistas=()=>{
        setIsModalOpenTransportistas(false);

        const { ultimoTransportistaAgregado } = useTransportistaStore.getState();
        if(ultimoTransportistaAgregado?.idTransportista){
            selectIdTransportistaSeg(ultimoTransportistaAgregado);
            useTransportistaStore.setState({ ultimoTransportistaAgregado: null });
        }
    }

    /* ABRIMOS LA VENTANA MODAL DE VEHICULOS*/
    const openAddModalVehiculos = (e:React.FormEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsModalOpenVehiculos(true);
    }; 

    /* CERRAMOS LA VENTANA MODAL DE VEHICULOS */
    const closeModalVehiculos=()=>{
        setIsModalOpenVehiculos(false);
    }
    
    /* ABRIMOS LA VENTANA MODAL DE TRASLADOS*/
    const openAddModalTraslados = (e:React.FormEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsModalOpenTraslados(true);
    }; 

    /* CERRAMOS LA VENTANA MODAL DE TRASLADOS */
    const closeModalTraslados=()=>{
        setIsModalOpenTraslados(false);
    }
    
    /* ABRIMOS LA VENTANA MODAL DE EMPAQUES*/
    const openAddModalEmpaques = (e:React.FormEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsModalOpenEmpaques(true);
    }; 

    /* CERRAMOS LA VENTANA MODAL DE EMPAQUES */
    const closeModalEmpaques=()=>{
        setIsModalOpenEmpaques(false);
    }
    
    /* ABRIMOS LA VENTANA MODAL DE CLIENTES*/
    const openAddModalClientes = (e:React.FormEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsModalOpenClientes(true);
    }; 
    
    /* CERRAMOS LA VENTANA MODAL DE CLIENTES */
    const closeModalClientes=()=>{
        setIsModalOpenClientes(false);
    }
    
    /* ABRIMOS LA VENTANA MODAL DE DOMICILIO CLIENTES*/
    const openAddModalDomiciliosClientes = (e:React.FormEvent) => {
        e.preventDefault();
        e.stopPropagation();

        if (idClienteSeg==-1){
            errorMessage.idClienteSegErr = "Campo obligatorio";
            setErrorMessages(errorMessage);
        } else{
            errorMessage.idClienteSegErr = "";
            setErrorMessages(errorMessage);

            setIsModalOpenDomiciliosClientes(true);
        }
    }; 
    
    /* CERRAMOS LA VENTANA MODAL DE DOMICILIO CLIENTES */
    const closeModalDomiciliosClientes=()=>{
        setIsModalOpenDomiciliosClientes(false);
    }

    //VERIFICAMOS QUE EL MODELO NO SEA MAYOR AL AÑO EN CURSO
    const handleVerificarModelo = (modeloVehiculo:number) => {

        if(modeloVehiculo>anoActual){
            errorMessage.modeloSegErr = "Modelo incorrecto";
            setErrorMessages(errorMessage);
        } else{
            errorMessage.modeloSegErr = "";
            setErrorMessages(errorMessage);
        }
    };

    //AL SELECCIONAR EL CLIENTE VERIFICAMOS SI ESTA BLOQUEADO Y SI NO OBTENEMOS LOS DOMICILIOS
    const handleCliente = (idCliente:number) => {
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

    //SI PONE CONTENEDOR SECO, REFRIGERADO O ISOTANQUE SE MUESTRA
    const handleAseguraContenedorUno = (valor:number) => {

        //SI SI SELECCIONO UN TIPO DE CONTENEDOR
        if(valor>0){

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
            setSumasAseguradasContenedorUno(sumasAseguradas);

        //SI NO SELECCIONO UN TIPO DE CONTENEDOR
        }else{
            setTiposContenedorUno(null)
            setSumasAseguradasContenedorUno(null)
            setIdTamanoContenedorUnoSeg(-1)
            setIdSumaAseguradaContenedorUnoSeg(-1)
            setSumaAseguradaContenedorUnoSeg(-1)
            setNumContenedorUnoSeg('')
            setIsVisibleContenedorDos(false);
            setTiposContenedorDos(null)
            setSumasAseguradasContenedorDos(null)
            setIdTamanoContenedorDosSeg(-1)
            setSumaAseguradaContenedorDosSeg(-1)
            setNumContenedorDosSeg('')
            setIdTipoContenedorDosSeg(-1)
            setIsRemolqueFullSeg(false)
            setIsVisiblePreguntaContenedorUno(false)
            setPreguntaContenedorUno(false)
        }
        setIdTipoContenedorUnoSeg(valor);
    };

    //SI PONE CONTENEDOR SECO, REFRIGERADO O ISOTANQUE SE MUESTRA
    const handleAseguraContenedorDos = (valor:number) => {

        //SI SI SELECCIONO UN TIPO DE CONTENEDOR
        if(valor>0){

            setIdTamanoContenedorDosSeg(-1)
            setIdSumaAseguradaContenedorDosSeg(-1)
            setSumaAseguradaContenedorDosSeg(-1)

            const tipoContenedor = arrayContenedores.filter(
                (item) => item.idTipoContenedorC === valor
            )

            setTiposContenedorDos(tipoContenedor)
            
            const sumasAseguradas = arraySumasAseguradasContenedor.filter(
                (item) => item.idTipoContenedorSAC === valor
            )

            setSumasAseguradasContenedorDos(sumasAseguradas)
            setIsVisibleContenedorDos(true);

        //SI NO SELECCIONO UN TIPO DE CONTENEDOR
        }else{
            setTiposContenedorDos(null)
            setSumasAseguradasContenedorDos(null)
            setIdTamanoContenedorDosSeg(-1)
            setIdSumaAseguradaContenedorDosSeg(-1)
            setSumaAseguradaContenedorDosSeg(-1)
            setNumContenedorDosSeg('')
            setIsVisiblePreguntaContenedorDos(false)
            setPreguntaContenedorDos(false)
        }

        setIdTipoContenedorDosSeg(valor);
    };

    //OBTENEMOS LA SUMA ASEGURADA DEL CONTENEDOR
    const handleCalcularContenedor = (valor:number,contenedor:number) =>{

        const sumaAsegurada = arraySumasAseguradasContenedor.find(
            (item) => item.idSumaAseguradaContenedor === valor
        )

        if(!sumaAsegurada) return;

        if(contenedor==1){
            setSumaAseguradaContenedorUnoSeg(Number(sumaAsegurada.sumaAseguradaSAC))
            setIdSumaAseguradaContenedorUnoSeg(valor)
        }else{
            setSumaAseguradaContenedorDosSeg(Number(sumaAsegurada.sumaAseguradaSAC))
            setIdSumaAseguradaContenedorDosSeg(valor)
        }

    }

    //SI ES FULL SE MUESTRA EL CONTENEDOR DOS
    const handleContenedorDos = (valor:boolean) => {

        //SI
        if(valor){
            setIsVisibleContenedorDos(true);
        //NO
        }else{
            setIsVisibleContenedorDos(false);
            setTiposContenedorDos(null)
            setSumasAseguradasContenedorDos(null)
            setIdTamanoContenedorDosSeg(-1)
            setSumaAseguradaContenedorDosSeg(-1)
            setNumContenedorDosSeg('')
            setIdTipoContenedorDosSeg(-1)
            setIsVisiblePreguntaContenedorDos(false)
            setPreguntaContenedorDos(false)
        }

        setIsRemolqueFullSeg(valor);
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

        setIdUbicacionBienesSeg(-1);
        setBuqueSeg(null);
        setIdBuqueSeg(null);
        setNumViajeBuqueSeg('');
        setPuertoCargaSeg(null);
        setIdPuertoCargaSeg(null);
        setPuertoDescargaSeg(null);
        setIdPuertoDescargaSeg(null);
    };

    //VERIFICAMOS SI EXISTE EL NUMERO DE GUIA EN OTRA SOLICITUD
    const varifyGuiaExiste = async (guia:string) => {
        let seguroGuia

        if(seguroMerToEdit?.idSeguro){
            seguroGuia = await verifyGuiaExiste(guia,seguroMerToEdit?.idSeguro);
        }else{
            seguroGuia = await verifyGuiaExiste(guia,0);
        }
        
        setIsVisiblePreguntaGuia(seguroGuia)
    };

    //VALIDAMOS SI EL NUMERO ESTA EN EL FORMATO CORRECTO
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

    //VERIFICAMOS SI EXISTE EL NUMERO DE CONTENEDOR EN LA BASE DE DATOS
    const handleValidarNumContenedor = async (numContenedor:string,contenedor:number) => {
        const validateNumContenedor=validarNumeroContenedor(numContenedor);

        const error: ErrorMessage = {
            idClienteBaseSegErr:"",
            idBeneficiarioSegErr: "",
            nomBeneficiarioDosSegErr: "",
            numGuiaSegErr: "",
            idTipoContenedorUnoSegErr: "",
            isRemolqueFullSegErr: "",
            isCargaSobredimensionadaSegErr: "",
            isContenedorAseguradoSegErr: "",
            fechaCoberturaSegErr: "",
            horaCoberturaSegErr: "",
            numCajaSegErr: "",
            numContenedorUnoSegErr: "",
            idTamanoContenedorUnoSegErr: "",
            numContenedorDosSegErr: "",
            idTamanoContenedorDosSegErr: "",
            idTransportistaSegErr: "",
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
            isGpsSegErr: "",
            idTrasladoSegErr: "",
            idPaisOrigenSegErr: "",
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
            idComoditySegErr: "",
            idEmpaqueSegErr: "",
            fechaLlegadaSegErr: "",
            idMonedaSegErr: "",
            costoMercanciaSegErr: "",
            incrementalFormSegErr: "",
            isMalEstadoMercanciaSegErr: "",
            isContinuidadTransitoSegErr: "",
            observacionSegErr: "",
            idClienteSegErr: "",
            idDomicilioClienteSegErr: "",
            idPaisDestinoRedondoSegErr: "",
            idEstadoDestinoRedondoSegErr: "",
            municipioDestinoRedondoSegErr: "",
            sumaAseguradaContenedorUnoSegErr: "",
            sumaAseguradaContenedorDosSegErr: "",
            preguntaContenedorUnoErr: "",
            preguntaContenedorDosErr: "",
            preguntaGuiaErr: "",
            idCarreteraSegErr: "",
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
                idTipoContenedorUnoSegErr: "",
                isRemolqueFullSegErr: "",
                isCargaSobredimensionadaSegErr: "",
                isContenedorAseguradoSegErr: "",
                fechaCoberturaSegErr: "",
                horaCoberturaSegErr: "",
                numCajaSegErr: "",
                numContenedorUnoSegErr: "",
                idTamanoContenedorUnoSegErr: "",
                numContenedorDosSegErr: "",
                idTamanoContenedorDosSegErr: "",
                idTransportistaSegErr: "",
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
                isGpsSegErr: "",
                idTrasladoSegErr: "",
                idPaisOrigenSegErr: "",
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
                idComoditySegErr: "",
                idEmpaqueSegErr: "",
                fechaLlegadaSegErr: "",
                idMonedaSegErr: "",
                costoMercanciaSegErr: "",
                incrementalFormSegErr: "",
                isMalEstadoMercanciaSegErr: "",
                isContinuidadTransitoSegErr: "",
                observacionSegErr: "",
                idClienteSegErr: "",
                idDomicilioClienteSegErr: "",
                idPaisDestinoRedondoSegErr: "",
                idEstadoDestinoRedondoSegErr: "",
                municipioDestinoRedondoSegErr: "",
                sumaAseguradaContenedorUnoSegErr: "",
                sumaAseguradaContenedorDosSegErr: "",
                preguntaContenedorUnoErr: "",
                preguntaContenedorDosErr: "",
                preguntaGuiaErr: "",
                idCarreteraSegErr: "",
            };

            setErrorMessages(sinError);

            let existeNumContenedor
            if(seguroMerToEdit?.idSeguro){
                existeNumContenedor=await verifyNumContenedor(numContenedor,seguroMerToEdit?.idSeguro);
            }else{
                existeNumContenedor=await verifyNumContenedor(numContenedor,0);
            }

            if(contenedor===1){
                setIsVisiblePreguntaContenedorUno(existeNumContenedor)
                setPreguntaContenedorUno(existeNumContenedor)
            }else{
                setIsVisiblePreguntaContenedorDos(existeNumContenedor)
                setPreguntaContenedorDos(existeNumContenedor)
            }

            /* if(existeNumContenedor){
                if(contenedor===1){
                    setIsVisiblePreguntaContenedorUno(true)
                }else{
                    setIsVisiblePreguntaContenedorDos(true)
                }

                
            }else{
                if(contenedor===1){
                    setIsVisiblePreguntaContenedorUno(false)
                    setPreguntaContenedorUno(false)
                }else{
                    setIsVisiblePreguntaContenedorDos(false)
                    setPreguntaContenedorDos(false)
                }
            } */

        } 
    };

    //INCREMENTAL
    const handleVerificarPorcentaje = (valor: number) => {
        const error: ErrorMessage = {
            idClienteBaseSegErr: "",
            idBeneficiarioSegErr: "",
            nomBeneficiarioDosSegErr: "",
            numGuiaSegErr: "",
            idTipoContenedorUnoSegErr: "",
            isRemolqueFullSegErr: "",
            isCargaSobredimensionadaSegErr: "",
            isContenedorAseguradoSegErr: "",
            fechaCoberturaSegErr: "",
            horaCoberturaSegErr: "",
            numCajaSegErr: "",
            numContenedorUnoSegErr: "",
            idTamanoContenedorUnoSegErr: "",
            numContenedorDosSegErr: "",
            idTamanoContenedorDosSegErr: "",
            idTransportistaSegErr: "",
            idLineaTransporteSegErr: "",
            idVehiculoSegErr: "",
            placasSegErr: "",
            marcaSegErr: "",
            serieSegErr: "",
            colorSegErr: "",
            modeloSegErr: "",
            aceptoModeloSegErr: "",
            motorSegErr: "",
            nomChoferSegErr: "",
            idTransporteSegErr: "",
            idBuqueSegErr: "",
            numViajeBuqueSegErr: "",
            idEmbarqueSegErr: "",
            isGpsSegErr: "",
            idTrasladoSegErr: "",
            idPaisOrigenSegErr: "",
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
            idComoditySegErr: "",
            idEmpaqueSegErr: "",
            fechaLlegadaSegErr: "",
            idMonedaSegErr: "",
            costoMercanciaSegErr: "",
            incrementalFormSegErr: "",
            isMalEstadoMercanciaSegErr: "",
            isContinuidadTransitoSegErr: "",
            observacionSegErr: "",
            idClienteSegErr: "",
            idDomicilioClienteSegErr: "",
            idPaisDestinoRedondoSegErr: "",
            idEstadoDestinoRedondoSegErr: "",
            municipioDestinoRedondoSegErr: "",
            sumaAseguradaContenedorUnoSegErr: "",
            sumaAseguradaContenedorDosSegErr: "",
            preguntaContenedorUnoErr: "",
            preguntaContenedorDosErr: "",
            preguntaGuiaErr: "",
            idCarreteraSegErr: "",
        };

        // Campo obligatorio
        if (!valor) {
            error.incrementalFormSegErr = "Campo obligatorio";
            setErrorMessages(error);
            return false;
        }

        // No puede ser menor de 1
        if (valor < 1) {
            error.incrementalFormSegErr = "No puede ser menor de 1";
            setErrorMessages(error);
            return false;
        }

        // Si es porcentaje, no puede superar 100
        if (!isIncrementalOpcionImporte && valor > 100) {
            error.incrementalFormSegErr =
                "En porcentaje no puede ser mayor de 100";

            setErrorMessages(error);
            return false;
        }

        // Sin errores
        setErrorMessages(error);

        return true;
    }

    const handleSiPorcentaje = (valor:boolean) => {
        setIncrementalOpcion(valor);

        if(valor){
            setIncrementalFormSeg('');
            setIsIncrementalOpcionImporte(false);
        }
    }

    //CASI NO SE USA PERO NO BORRAR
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
            idTipoContenedorUnoSegErr: "",
            isRemolqueFullSegErr: "",
            isCargaSobredimensionadaSegErr: "",
            isContenedorAseguradoSegErr: "",
            fechaCoberturaSegErr: "",
            horaCoberturaSegErr: "",
            numCajaSegErr: "",
            numContenedorUnoSegErr: "",
            idTamanoContenedorUnoSegErr: "",
            numContenedorDosSegErr: "",
            idTamanoContenedorDosSegErr: "",
            idTransportistaSegErr: "",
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
            isGpsSegErr: "",
            idTrasladoSegErr: "",
            idPaisOrigenSegErr: "",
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
            idComoditySegErr: "",
            idEmpaqueSegErr: "",
            fechaLlegadaSegErr: "",
            idMonedaSegErr: "",
            costoMercanciaSegErr: "",
            incrementalFormSegErr: "",
            isMalEstadoMercanciaSegErr: "",
            isContinuidadTransitoSegErr: "",
            observacionSegErr: "",
            idClienteSegErr: "",
            idDomicilioClienteSegErr: "",
            idPaisDestinoRedondoSegErr: "",
            idEstadoDestinoRedondoSegErr: "",
            municipioDestinoRedondoSegErr: "",
            sumaAseguradaContenedorUnoSegErr: "",
            sumaAseguradaContenedorDosSegErr: "",
            preguntaContenedorUnoErr: "",
            preguntaContenedorDosErr: "",
            preguntaGuiaErr: "",
            idCarreteraSegErr: "",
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
                    idTipoContenedorUnoSegErr: "",
                    isRemolqueFullSegErr: "",
                    isCargaSobredimensionadaSegErr: "",
                    isContenedorAseguradoSegErr: "",
                    fechaCoberturaSegErr: "",
                    horaCoberturaSegErr: "",
                    numCajaSegErr: "",
                    numContenedorUnoSegErr: "",
                    idTamanoContenedorUnoSegErr: "",
                    numContenedorDosSegErr: "",
                    idTamanoContenedorDosSegErr: "",
                    idTransportistaSegErr: "",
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
                    isGpsSegErr: "",
                    idTrasladoSegErr: "",
                    idPaisOrigenSegErr: "",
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
                    idComoditySegErr: "",
                    idEmpaqueSegErr: "",
                    fechaLlegadaSegErr: "",
                    idMonedaSegErr: "",
                    costoMercanciaSegErr: "",
                    incrementalFormSegErr: "",
                    isMalEstadoMercanciaSegErr: "",
                    isContinuidadTransitoSegErr: "",
                    observacionSegErr: "",
                    idClienteSegErr: "",
                    idDomicilioClienteSegErr: "",
                    idPaisDestinoRedondoSegErr: "",
                    idEstadoDestinoRedondoSegErr: "",
                    municipioDestinoRedondoSegErr: "",
                    sumaAseguradaContenedorUnoSegErr: "",
                    sumaAseguradaContenedorDosSegErr: "",
                    preguntaContenedorUnoErr: "",
                    preguntaContenedorDosErr: "",
                    preguntaGuiaErr: "",
                    idCarreteraSegErr: "",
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
                idTipoContenedorUnoSegErr: "",
                isRemolqueFullSegErr: "",
                isCargaSobredimensionadaSegErr: "",
                isContenedorAseguradoSegErr: "",
                fechaCoberturaSegErr: "",
                horaCoberturaSegErr: "",
                numCajaSegErr: "",
                numContenedorUnoSegErr: "",
                idTamanoContenedorUnoSegErr: "",
                numContenedorDosSegErr: "",
                idTamanoContenedorDosSegErr: "",
                idTransportistaSegErr: "",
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
                isGpsSegErr: "",
                idTrasladoSegErr: "",
                idPaisOrigenSegErr: "",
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
                idComoditySegErr: "",
                idEmpaqueSegErr: "",
                fechaLlegadaSegErr: "",
                idMonedaSegErr: "",
                costoMercanciaSegErr: "",
                incrementalFormSegErr: "",
                isMalEstadoMercanciaSegErr: "",
                isContinuidadTransitoSegErr: "",
                observacionSegErr: "",
                idClienteSegErr: "",
                idDomicilioClienteSegErr: "",
                idPaisDestinoRedondoSegErr: "",
                idEstadoDestinoRedondoSegErr: "",
                municipioDestinoRedondoSegErr: "",
                sumaAseguradaContenedorUnoSegErr: "",
                sumaAseguradaContenedorDosSegErr: "",
                preguntaContenedorUnoErr: "",
                preguntaContenedorDosErr: "",
                preguntaGuiaErr: "",
                idCarreteraSegErr: "",
            }; 
            setErrorMessages(sinError); 
            return true;

        }
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!user) return;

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
            idTipoContenedorUnoSegErr:"",
            isRemolqueFullSegErr:"",
            isCargaSobredimensionadaSegErr:"",
            isContenedorAseguradoSegErr:"",
            fechaCoberturaSegErr:"",
            horaCoberturaSegErr:"",
            numCajaSegErr:"",
            numContenedorUnoSegErr:"",
            idTamanoContenedorUnoSegErr:"",
            numContenedorDosSegErr:"",
            idTamanoContenedorDosSegErr:"",
            idTransportistaSegErr:"",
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
            isGpsSegErr:"",
            idTrasladoSegErr:"",
            idPaisOrigenSegErr:"",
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
            idComoditySegErr:"",
            idEmpaqueSegErr:"",
            fechaLlegadaSegErr:"",
            idMonedaSegErr:"",
            costoMercanciaSegErr:"",
            incrementalFormSegErr: "",
            isMalEstadoMercanciaSegErr:"",
            isContinuidadTransitoSegErr:"",
            observacionSegErr:"",
            idClienteSegErr:"",
            idDomicilioClienteSegErr:"",
            idPaisDestinoRedondoSegErr: "",
            idEstadoDestinoRedondoSegErr: "",
            municipioDestinoRedondoSegErr: "",
            sumaAseguradaContenedorUnoSegErr: "",
            sumaAseguradaContenedorDosSegErr: "",
            preguntaContenedorUnoErr: "",
            preguntaContenedorDosErr: "",
            preguntaGuiaErr: "",
            idCarreteraSegErr: "",
        };

        // VALIDACIONES

        if (!idBeneficiarioSeg)
            error.idBeneficiarioSegErr="Campo obligatorio";

        else if (!numGuiaSeg.trim())
            error.numGuiaSegErr="Campo obligatorio";

        else if (!preguntaGuia && isVisiblePreguntaGuia)
            error.preguntaGuiaErr="Campo obligatorio";

        else if (!fechaCoberturaSeg)
            error.fechaCoberturaSegErr="Campo obligatorio";

        else if (!fechaLlegadaSeg)
            error.fechaLlegadaSegErr="Campo obligatorio";

        else if (!numContenedorUnoSeg.trim() && idTipoContenedorUnoSeg>0)
            error.numContenedorUnoSegErr="Campo obligatorio";

        else if (!validateNumContenedorUno && idTipoContenedorUnoSeg>0)
            error.numContenedorUnoSegErr="Contenedor incorrecto";

        else if (idTamanoContenedorUnoSeg===-1 && idTipoContenedorUnoSeg>0)
            error.idTamanoContenedorUnoSegErr="Campo obligatorio";

        else if (idSumaAseguradaContenedorUnoSeg===-1 && idTipoContenedorUnoSeg>0)
            error.sumaAseguradaContenedorUnoSegErr="Campo obligatorio";

        else if (!preguntaContenedorUno && isVisiblePreguntaContenedorUno)
            error.preguntaContenedorUnoErr="Campo obligatorio";

        else if (!numContenedorDosSeg.trim() && isRemolqueFullSeg)
            error.numContenedorDosSegErr="Campo obligatorio";

        else if (!validateNumContenedorDos && isRemolqueFullSeg)
            error.numContenedorDosSegErr="Contenedor incorrecto";

        else if (idTamanoContenedorDosSeg===-1 && isRemolqueFullSeg)
            error.idTamanoContenedorDosSegErr="Campo obligatorio";

        else if (idSumaAseguradaContenedorDosSeg===-1 && isRemolqueFullSeg)
            error.sumaAseguradaContenedorDosSegErr="Campo obligatorio";

        else if (!preguntaContenedorDos && isVisiblePreguntaContenedorDos)
            error.preguntaContenedorDosErr="Campo obligatorio";

        else if(Number(modeloSeg)>anoActual)
            error.modeloSegErr="Modelo incorrecto";

        else if (idTransporteSeg==-1)
            error.idTransporteSegErr="Campo obligatorio";

        else if ((!idBuqueSeg || idBuqueSeg===-1) && idTransporteSeg===1)
            error.idBuqueSegErr="Campo obligatorio";

        else if (!numViajeBuqueSeg && idTransporteSeg===1)
            error.numViajeBuqueSegErr="Campo obligatorio";

        else if (idEmbarqueSeg==-1)
            error.idEmbarqueSegErr = "Campo obligatorio";
            
        else if (!isGpsSeg)
            error.isGpsSegErr = "Campo obligatorio";
            
        else if (!idTrasladoSeg)
            error.idTrasladoSegErr = "Campo obligatorio";
            
        else if (idTrasladoSeg==-1)
            error.idTrasladoSegErr = "Campo obligatorio";
            
        else if (!idPaisOrigenSeg || idPaisOrigenSeg===-1)
            error.idPaisOrigenSegErr = "Campo obligatorio";
            
        else if (!idPaisOrigenCoberturaSeg || idPaisOrigenCoberturaSeg===-1)
            error.idPaisOrigenCoberturaSegErr = "Campo obligatorio";
            
        else if (!idPaisDestinoCoberturaSeg || idPaisDestinoCoberturaSeg===-1)
            error.idPaisDestinoCoberturaSegErr = "Campo obligatorio";
            
        else if (!idEstadoOrigenCoberturaSeg || idEstadoOrigenCoberturaSeg===-1)
            error.idEstadoOrigenCoberturaSegErr = "Campo obligatorio";
            
        else if (!idEstadoDestinoCoberturaSeg || idEstadoDestinoCoberturaSeg===-1)
            error.idEstadoDestinoCoberturaSegErr = "Campo obligatorio";
            
        else if (!municipioOrigenCoberturaSeg.trim())
            error.municipioOrigenCoberturaSegErr = "Campo obligatorio";
            
        else if (!municipioDestinoCoberturaSeg.trim())
            error.municipioDestinoCoberturaSegErr = "Campo obligatorio";

        else if ((!idPaisDestinoRedondoSeg || idPaisDestinoRedondoSeg===-1) && isRedondoSeg)
            error.idPaisDestinoRedondoSegErr = "Campo obligatorio";

        else if ((!idEstadoDestinoRedondoSeg || idEstadoDestinoRedondoSeg===-1) && isRedondoSeg)
            error.idEstadoDestinoRedondoSegErr = "Campo obligatorio";

        else if (!municipioDestinoRedondoSeg.trim() && isRedondoSeg)
            error.municipioDestinoRedondoSegErr = "Campo obligatorio";
            
        else if (idUbicacionBienesSeg===-1)
            error.idUbicacionBienesSegErr = "Campo obligatorio";
            
        else if ((!idPuertoCargaSeg || idPuertoCargaSeg===-1) && (idTransporteSeg===1 || idTransporteSeg===3))
            error.idPuertoCargaSegErr = "Campo obligatorio";
            
        else if ((!idPuertoDescargaSeg  || idPuertoDescargaSeg===-1)&& (idTransporteSeg===1 || idTransporteSeg===3))
            error.idPuertoDescargaSegErr = "Campo obligatorio";
            
        else if (!mercanciaSeg.trim())
            error.mercanciaSegErr="Campo obligatorio";
        
        else if (!idComoditySeg || idComoditySeg===-1)
            error.idComoditySegErr = "Campo obligatorio";

        else if (!idEmpaqueSeg || idEmpaqueSeg==-1)
            error.idEmpaqueSegErr="Campo obligatorio";

        else if (idMonedaSeg==-1)
            error.idMonedaSegErr = "Campo obligatorio";

        else if (Number(costoMercanciaSeg)<1)
            error.costoMercanciaSegErr="No puede ser menor a 1";

        else if (!incrementalFormSeg && incrementalOpcion)
            error.incrementalFormSegErr="Campo obligatorio";

        else if (!isValidIncremental && incrementalOpcion)
            return;

        else if (idCarreteraSeg===-1 && isContenedorAseguradoSeg)
            error.idCarreteraSegErr="Campo obligatorio";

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
        if(incrementalOpcion){
            if(isIncrementalOpcionImporte){
                const porcentaje:number=((Number(incrementalFormSeg)/Number(costoMercanciaSeg))*100);
                incrementalSeg=Number(porcentaje.toFixed(4))
            }else{
                const porcentaje:number=Number(incrementalFormSeg);
                incrementalSeg=Number(porcentaje.toFixed(4))
            }
        }

        // OBJETO FINAL
        const formSeguroMer = {
            idClienteBaseSeg,
            idBeneficiarioSeg,
            nomBeneficiarioDosSeg,
            numGuiaSeg,
            idTipoContenedorUnoSeg,
            idTipoContenedorDosSeg,
            isRemolqueFullSeg,
            isCargaSobredimensionadaSeg,
            isContenedorAseguradoSeg,
            fechaCoberturaSeg,
            horaCoberturaSeg,
            fechaLlegadaSeg,
            numContenedorUnoSeg,
            idTamanoContenedorUnoSeg,
            idSumaAseguradaContenedorUnoSeg,
            sumaAseguradaContenedorUnoSeg,
            numContenedorDosSeg,
            idTamanoContenedorDosSeg,
            idSumaAseguradaContenedorDosSeg,
            sumaAseguradaContenedorDosSeg,
            idTransportistaSeg,
            idLineaTransporteSeg,
            idVehiculoSeg,
            placasSeg,
            marcaSeg,
            serieSeg,
            colorSeg,
            modeloSeg,
            motorSeg,
            nomChoferSeg,
            idTransporteSeg,
            idBuqueSeg,
            numViajeBuqueSeg,
            idEmbarqueSeg,
            isGpsSeg,
            idTrasladoSeg,
            idPaisOrigenSeg,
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
            idComoditySeg,
            idEmpaqueSeg,
            idMonedaSeg,
            costoMercanciaSeg,
            incrementalSeg,
            isMalEstadoMercanciaSeg,
            isContinuidadTransitoSeg,
            observacionSeg,
            idClienteSeg,
            idDomicilioClienteSeg,
            idTipoSolicitudSeg,
            isRedondoSeg,
            idPaisDestinoRedondoSeg,
            idEstadoDestinoRedondoSeg,
            municipioDestinoRedondoSeg,
            idCarreteraSeg
        };

        try{
            
            let result = false;
            if(seguroMerToEdit?.idSeguro){
                /* formSeguroMer = {
                    idClienteBaseSeg,
                    idBeneficiarioSeg,
                    nomBeneficiarioDosSeg,
                    numGuiaSeg,
                    idTipoContenedorUnoSeg,
                    idTipoContenedorDosSeg,
                    isRemolqueFullSeg,
                    isCargaSobredimensionadaSeg,
                    isContenedorAseguradoSeg,
                    fechaCoberturaSeg,
                    horaCoberturaSeg,
                    fechaLlegadaSeg,
                    numContenedorUnoSeg,
                    idTamanoContenedorUnoSeg,
                    idSumaAseguradaContenedorUnoSeg,
                    sumaAseguradaContenedorUnoSeg,
                    numContenedorDosSeg,
                    idTamanoContenedorDosSeg,
                    idSumaAseguradaContenedorDosSeg,
                    sumaAseguradaContenedorDosSeg,
                    idTransportistaSeg,
                    idLineaTransporteSeg,
                    idVehiculoSeg,
                    placasSeg,
                    marcaSeg,
                    serieSeg,
                    colorSeg,
                    modeloSeg,
                    motorSeg,
                    nomChoferSeg,
                    idTransporteSeg,
                    idBuqueSeg,
                    numViajeBuqueSeg,
                    idEmbarqueSeg,
                    isGpsSeg,
                    idTrasladoSeg,
                    idPaisOrigenSeg,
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
                    idComoditySeg,
                    idEmpaqueSeg,
                    idMonedaSeg,
                    costoMercanciaSeg,
                    incrementalSeg,
                    isMalEstadoMercanciaSeg,
                    isContinuidadTransitoSeg,
                    observacionSeg,
                    idClienteSeg,
                    idDomicilioClienteSeg,
                    idTipoSolicitudSeg,
                    isRedondoSeg,
                    idPaisDestinoRedondoSeg,
                    idEstadoDestinoRedondoSeg,
                    municipioDestinoRedondoSeg,
                }; */
                result = await updateSeguro(seguroMerToEdit.idSeguro,formSeguroMer);
            }else{

                /* formSeguroMer = {
                    idClienteBaseSeg,
                    idBeneficiarioSeg,
                    nomBeneficiarioDosSeg,
                    numGuiaSeg,
                    idTipoContenedorUnoSeg,
                    idTipoContenedorDosSeg,
                    isRemolqueFullSeg,
                    isCargaSobredimensionadaSeg,
                    isContenedorAseguradoSeg,
                    fechaCoberturaSeg,
                    horaCoberturaSeg,
                    fechaLlegadaSeg,
                    numContenedorUnoSeg,
                    idTamanoContenedorUnoSeg,
                    idSumaAseguradaContenedorUnoSeg,
                    sumaAseguradaContenedorUnoSeg,
                    numContenedorDosSeg,
                    idTamanoContenedorDosSeg,
                    idSumaAseguradaContenedorDosSeg,
                    sumaAseguradaContenedorDosSeg,
                    idTransportistaSeg,
                    idLineaTransporteSeg,
                    idVehiculoSeg,
                    placasSeg,
                    marcaSeg,
                    serieSeg,
                    colorSeg,
                    modeloSeg,
                    motorSeg,
                    nomChoferSeg,
                    idTransporteSeg,
                    idBuqueSeg,
                    numViajeBuqueSeg,
                    idEmbarqueSeg,
                    isGpsSeg,
                    idTrasladoSeg,
                    idPaisOrigenSeg,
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
                    idComoditySeg,
                    idEmpaqueSeg,
                    idMonedaSeg,
                    costoMercanciaSeg,
                    incrementalSeg,
                    isMalEstadoMercanciaSeg,
                    isContinuidadTransitoSeg,
                    observacionSeg,
                    idClienteSeg,
                    idDomicilioClienteSeg,
                    idTipoSolicitudSeg,
                    isRedondoSeg,
                    idPaisDestinoRedondoSeg,
                    idEstadoDestinoRedondoSeg,
                    municipioDestinoRedondoSeg,
                    idCarreteraSeg
                }; */

                result = await addSeguroCarga(formSeguroMer);
            }   

            if(result===false) onClose();

        }catch(e){

            console.error(e);

        }

    };

    //SOLO SE CARGAN UNA VEZ
    useEffect(() => {
        //CARGAMOS LA LISTA DE REGISTROS 
        getContenedores();
        getSumasAseguradasContenedores();
        getComodities();
        getClientesClienteBase(0);
        getDomicilioClienteC(0);

    }, []);

    useEffect(() => {
        if (!user) return;

        if(user.idPerfilU===3){
            getMisBeneficiario(Number(user.idUsuario));
        }else{    
            getBeneficiario();
        }  

    }, []);

    useEffect(() => {
        //CARGAMOS LA LISTA DE REGISTROS 
        getLineaTransporte();
        getVehiculo();
        getTransportista();
        getTraslado();
        getEmpaque();    

    }, []);

    //DATOS A BUSCAR SI ES EN EDITAR
    useEffect(() => {

        //BENEFICIARIO
        if(seguroMerToEdit?.idBeneficiarioSeg){
            const beneficiarioNew = beneficiarios?.find((beneficiario)=>(beneficiario.idBeneficiario===seguroMerToEdit?.idBeneficiarioSeg));

            setBeneficiarioSeg(beneficiarioNew || null);
            
            getClientesClienteBase(Number(seguroMerToEdit?.idClienteBaseSeg));
        }

    }, [beneficiarios]);

    //DATOS A BUSCAR SI ES EN EDITAR
    useEffect(() => {

        //LINEA TRANSPORTISTA
        if(Number(seguroMerToEdit?.idTransportistaSeg)>0){
            const transportistaNew = transportistas?.find((transportista)=>(transportista.idTransportista===Number(seguroMerToEdit?.idTransportistaSeg)));

            //SI EL TRANSPORTISTA YA FUE ELIMINADO DEL CATALOGO SE MUESTRA CON EL NOMBRE GUARDADO EN EL SEGURO
            setTransportistaSeg(transportistaNew || {
                idTransportista: Number(seguroMerToEdit?.idTransportistaSeg),
                nomTransportista: seguroMerToEdit?.nomTransportista,
            });
        }

    }, [transportistas]);

    //DATOS A BUSCAR SI ES EN EDITAR
    useEffect(() => {

        //TIPO DE VEHICULO
        if(Number(seguroMerToEdit?.idVehiculoSeg)>0){
            const vehiculoNew = vehiculos?.find((vehiculo)=>(vehiculo.idVehiculo===Number(seguroMerToEdit?.idVehiculoSeg)));

            //SI EL VEHICULO YA FUE ELIMINADO DEL CATALOGO SE MUESTRA CON EL NOMBRE GUARDADO EN EL SEGURO
            setVehiculoSeg(vehiculoNew || {
                idVehiculo: Number(seguroMerToEdit?.idVehiculoSeg),
                nomVehiculo: seguroMerToEdit?.nomVehiculo,
            });
        }

    }, [vehiculos]);

    //DATOS A BUSCAR SI ES EN EDITAR
    useEffect(() => {

        //BENEFICIARIO
        if(seguroMerToEdit?.idEmpaqueSeg){
            const empaqueNew = empaques?.find((empaque)=>(empaque.idEmpaque===seguroMerToEdit?.idEmpaqueSeg));

            setEmpaqueSeg(empaqueNew || null);
        }

    }, [empaques]);

    //DATOS A BUSCAR SI ES EN EDITAR
    useEffect(() => {

        //CONTENEDOR UNO
        if(Number(seguroMerToEdit?.idTipoContenedorUnoSeg)>0){

            const tipoContenedor = arrayContenedores.filter(
                (item) => item.idTipoContenedorC === Number(seguroMerToEdit?.idTipoContenedorUnoSeg)
            )

            setTiposContenedorUno(tipoContenedor)
            
            const sumasAseguradas = arraySumasAseguradasContenedor.filter(
                (item) => item.idTipoContenedorSAC === Number(seguroMerToEdit?.idTipoContenedorUnoSeg)
            )
            setSumasAseguradasContenedorUno(sumasAseguradas)

            setIdTamanoContenedorUnoSeg(Number(seguroMerToEdit?.idTamanoContenedorUnoSeg))

        }
    }, [arrayContenedores,arraySumasAseguradasContenedor]);

    //DATOS A BUSCAR SI ES EN EDITAR
    useEffect(() => {

        //CONTENEDOR DOS
        if(Number(seguroMerToEdit?.idTipoContenedorDosSeg)>0){

            const tipoContenedor = arrayContenedores.filter(
                (item) => item.idTipoContenedorC === Number(seguroMerToEdit?.idTipoContenedorDosSeg)
            )

            setTiposContenedorDos(tipoContenedor)
            
            const sumasAseguradas = arraySumasAseguradasContenedor.filter(
                (item) => item.idTipoContenedorSAC === Number(seguroMerToEdit?.idTipoContenedorDosSeg)
            )
            setSumasAseguradasContenedorDos(sumasAseguradas)

            setIdTamanoContenedorDosSeg(Number(seguroMerToEdit?.idTamanoContenedorDosSeg))

        }

    }, [arrayContenedores,arraySumasAseguradasContenedor]);

    //DATOS A BUSCAR SI ES EN EDITAR
    useEffect(() => {
    
        //TRANSPORTE
        if(Number(seguroMerToEdit?.idTransporteSeg)>0){

            getPuertos(Number(seguroMerToEdit?.idTransporteSeg))

            //MARITIMO
            if(Number(seguroMerToEdit?.idTransporteSeg)==1){
                getBuques(1);
            //AEREO
            }else if(Number(seguroMerToEdit?.idTransporteSeg)==3){
                getBuques(0);
            }

        }

    }, []);

    //DATOS A BUSCAR SI ES EN EDITAR
    const datosEditInicializadosPuertosBuques = useRef(false);
        
    useEffect(() => {

        // Ya inicializamos los datos, no volver a hacerlo
        if (datosEditInicializadosPuertosBuques.current) {
            return;
        }

        const idTransporte = Number(seguroMerToEdit?.idTransporteSeg);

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

            if (seguroMerToEdit?.idBuqueSeg) {
                const buqueNew = buques?.find(
                    buque => buque.idBuque == seguroMerToEdit.idBuqueSeg
                );

                setBuqueSeg(buqueNew || null);
            }

            if (seguroMerToEdit?.idPuertoCargaSeg) {
                const puertoCargaNew = puertos.find(
                    puerto => puerto.idPuertoAeropuerto == seguroMerToEdit.idPuertoCargaSeg
                );

                setPuertoCargaSeg(puertoCargaNew || null);
            }

            if (seguroMerToEdit?.idPuertoDescargaSeg) {
                const puertoDescargaNew = puertos.find(
                    puerto => puerto.idPuertoAeropuerto == seguroMerToEdit.idPuertoDescargaSeg
                );

                setPuertoDescargaSeg(puertoDescargaNew || null);
            }

        // AÉREO
        } else if (idTransporte === 3) {

            setIsVisibleDatosBuque(false);
            setIsVisiblePuertos(true);

            if (seguroMerToEdit?.idPuertoCargaSeg) {
                const puertoCargaNew = puertos.find(
                    puerto => puerto.idPuertoAeropuerto == seguroMerToEdit.idPuertoCargaSeg
                );

                setPuertoCargaSeg(puertoCargaNew || null);
            }

            if (seguroMerToEdit?.idPuertoDescargaSeg) {
                const puertoDescargaNew = puertos.find(
                    puerto => puerto.idPuertoAeropuerto == seguroMerToEdit.idPuertoDescargaSeg
                );

                setPuertoDescargaSeg(puertoDescargaNew || null);
            }
        }

        if(idTransporte){  
            getUbicacionesBienes(idTransporte);
        }

        // IMPORTANTE:
        // Marcamos como inicializado DESPUÉS de cargar los datos
        datosEditInicializadosPuertosBuques.current = true;

    }, [buques, puertos, seguroMerToEdit]);

    //DATOS A BUSCAR SI ES EN EDITAR
    useEffect(() => {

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

        //PAIS DESTINO COBERTURA
        if(seguroMerToEdit?.idPaisDestinoCoberturaSeg){
            const paisesNew = paises?.find((pais)=>(pais.idPais===seguroMerToEdit?.idPaisDestinoCoberturaSeg));

            setPaisDestinoCoberturaSeg(paisesNew || null);
            getEstados(Number(seguroMerToEdit?.idPaisDestinoCoberturaSeg),2);
        }

        //VIAJE REDONDO
        if(seguroMerToEdit?.isRedondoSeg){

            //PAIS REDONDO
            if(seguroMerToEdit?.idPaisDestinoRedondoSeg){
                const paisesNew = paises?.find((pais)=>(pais.idPais===seguroMerToEdit?.idPaisDestinoRedondoSeg));

                setPaisRedondoSeg(paisesNew || null);
                getEstados(Number(seguroMerToEdit?.idPaisDestinoRedondoSeg),3);
            }

        }

        //DOMICILIOS CLIENTES
        if(seguroMerToEdit?.idClienteSeg){

            getDomicilioClienteC(Number(seguroMerToEdit?.idClienteSeg))

        }      

    }, []);

    //DATOS A BUSCAR SI ES EN EDITAR
    useEffect(() => {
        
        //ESTADO ORIGEN COBERTURA
        if(seguroMerToEdit?.idEstadoOrigenCoberturaSeg){
            //getEstadoEdit(seguroMerToEdit?.idEstadoOrigenCoberturaSeg);
            const estadoNew = estadosOrigen?.find((estado)=>(estado.idEstado===seguroMerToEdit?.idEstadoOrigenCoberturaSeg));
            setEstadoOrigenCoberturaSeg(estadoNew || null);
        }
        
    }, [estadosOrigen]);

    //DATOS A BUSCAR SI ES EN EDITAR
    useEffect(() => { 
        
        //ESTADO DESTINO COBERTURA
        if(seguroMerToEdit?.idEstadoDestinoCoberturaSeg){
            //getEstadoEdit(seguroMerToEdit?.idEstadoDestinoCoberturaSeg);
            const estadoNew = estadosDestino?.find((estado)=>(estado.idEstado===seguroMerToEdit?.idEstadoDestinoCoberturaSeg));
            setEstadoDestinoCoberturaSeg(estadoNew || null);
        } 
        
    }, [estadosDestino]);

    //DATOS A BUSCAR SI ES EN EDITAR
    useEffect(() => {

        //VIAJE REDONDO
        if(seguroMerToEdit?.isRedondoSeg){
            
            //ESTADO REDONDO
            if(seguroMerToEdit?.idEstadoDestinoRedondoSeg){
                //getEstadoEdit(seguroMerToEdit?.idEstadoDestinoRedondoSeg);
                const estadoNew = estadosRedondo?.find((estado)=>(estado.idEstado===seguroMerToEdit?.idEstadoDestinoRedondoSeg));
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

    //DATOS A BUSCAR SI ES EN EDITAR
    useEffect(() => {

        //COMODITIES
        if(seguroMerToEdit?.idComoditySeg){

            const comoditiesNew = comodities?.find((comodity)=>(comodity.idComodity==seguroMerToEdit?.idComoditySeg));

            setComoditySeg(comoditiesNew || null);

        }
        
    }, [comodities]);

    //AL HABER UN ERROR SE ENFOCA EL CAMPO PARA CORREGIRLO
    useEnfocarError(errorMessages, { preguntaContenedorUnoErr: "preguntaUno", preguntaContenedorDosErr: "preguntaDos" });

    if (!user) return null;

    return (
        <>
        <div>
            <form noValidate onSubmit={handleSubmit}>

                <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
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

                    <div className="grid grid-cols-12 gap-6 p-6">
                        <div className="md:col-span-7 col-span-12">
                            <div className="flex items-end gap-3">

                                <div className="flex-1">
                                    <label htmlFor="" className="mb-2 block capitalize text-black">
                                        <span className="text-red-500">*</span> 
                                        {' '} Beneficiario:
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
                                id="nomBeneficiarioDosSeg"
                                name="nomBeneficiarioDosSeg"
                                className="form-control"
                                type="text"
                                onChange={(e)=>setNomBeneficiarioDosSeg(e.target.value.toUpperCase())}
                                value={nomBeneficiarioDosSeg}
                                maxLength={60}
                            />
                        </div>
                    </div>
                </div>

                <div className="rounded-xl border border-gray-200 bg-white shadow-sm mt-6">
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
                                Información de la guia, referencia y fechas
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-12 gap-6 p-6">

                        <div className={isVisiblePreguntaGuia ? 'md:col-span-8 col-span-12' : 'md:col-span-12 col-span-12'}>
                            <label htmlFor="" className="mb-2 block capitalize text-black">
                                <span className="text-red-500">*</span> 
                                {' '} No. de Guia / BL / Pedimento / Factura (Capture almenos uno de esos datos):
                            </label>
                            <TextInput
                                id="numGuiaSeg"
                                name="numGuiaSeg"
                                className="form-control"
                                type="text"
                                onChange={(e)=>setNumGuiaSeg(e.target.value.toUpperCase())}
                                onBlur={(e)=>varifyGuiaExiste(e.target.value.toUpperCase())}
                                value={numGuiaSeg}
                                maxLength={100}
                            />
                            <span className="text-red-500">{errorMessages.numGuiaSegErr}</span>
                        </div>

                        <div className={ isVisiblePreguntaGuia ? 'md:col-span-4 col-span-12' : 'hidden md:col-span-4 col-span-12'}>
                            <div className="flex h-full items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3">            
                                <Checkbox
                                    id="preguntaGuia" 
                                    onChange={(e)=>setPreguntaGuia(e.target.checked)}
                                    checked={preguntaGuia}
                                />
    
                                <label
                                    htmlFor="preguntaGuia"
                                    className="cursor-pointer text-sm font-medium text-gray-700"
                                >
                                    ¿Está seguro de que desea procesar la solicitud con el No. de Guia / BL / Pedimento / Factura que ya fue registrado anteriormente?
                                </label>
                            </div>
                            <span className="text-red-500">{errorMessages.preguntaGuiaErr}</span>
                        </div>

                        <div className="md:col-span-4 col-span-12">
                            <label htmlFor="" className="mb-2 block capitalize text-black">
                                <span className="text-red-500">*</span> 
                                {' '} Cobertura apartir de:
                            </label>
                            <TextInput
                                id="fechaCoberturaSeg"
                                name="fechaCoberturaSeg"
                                className="form-control"
                                type="date"
                                onChange={(e)=>setFechaCoberturaSeg(e.target.value)}
                                min={seguroMerToEdit?.fechaCoberturaSeg || today}
                                value={fechaCoberturaSeg}
                            />
                            <span className="text-red-500">{errorMessages.fechaCoberturaSegErr}</span>
                        </div>

                        <div className="md:col-span-4 col-span-12">
                            <TimePicker24h 
                                id="horaCoberturaSeg" 
                                name="horaCoberturaSeg" 
                                label="Hora de cobertura:" 
                                value={horaCoberturaSeg} 
                                onChange={(value) => { verificarTiempoTranscurrido(value); }} 
                                error={errorMessages.horaCoberturaSegErr} 
                            />
                        </div>

                        <div className="md:col-span-4 col-span-12">
                            <label htmlFor="" className="mb-2 block capitalize text-black">
                                <span className="text-red-500">*</span> 
                                {' '} Fecha tentativa de llegada:
                            </label>
                            <TextInput
                                id="fechaLlegadaSeg"
                                name="fechaLlegadaSeg"
                                className="form-control"
                                type="date"
                                onChange={(e)=>setFechaLlegadaSeg(e.target.value)}
                                value={fechaLlegadaSeg}                            
                                min={seguroMerToEdit?.fechaLlegadaSeg || today}
                            />
                            <span className="text-red-500">{errorMessages.fechaLlegadaSegErr}</span>
                        </div>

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
                        
                    </div>
                </div>

                <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm mt-6">
                    <div className="flex items-center gap-3 border-b border-gray-200 bg-gray-50 px-6 py-4">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                            <Icon
                                icon="mdi:truck-outline"
                                className="text-primary"
                                width={24}
                            />
                        </div>

                        <div>
                            <h5 className="text-lg font-semibold text-gray-800">
                                Datos de la línea del transportista
                            </h5>

                            <p className="text-sm text-gray-500">
                                Información de la unidad que realizara el servicio logistico.
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-12 gap-6 p-6">

                        <div className="md:col-span-7 col-span-12">
                            <label htmlFor="" className="mb-2 block capitalize text-black">
                                Nombre de la linea transportista:
                            </label>
                            <div className="flex items-end gap-3">
                                <div className="flex-1">
                                    <Combobox
                                        value={transportistaSeg}
                                        onChange={(value) => selectIdTransportistaSeg(value)}
                                        onClose={() => setQueryIdTransportistaSeg("")}
                                    >
                                        <div className="relative">
                                            <ComboboxInput
                                                className={clsx(
                                                    "w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm text-gray-900",
                                                    "focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                                                )}
                                                id="idTransportistaSeg"
                                                name="idTransportistaSeg"
                                                displayValue={(transportista: any) => transportista?.nomTransportista}
                                                onChange={(event) => setQueryIdTransportistaSeg(event.target.value)}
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
                                            {filterIdTransportistaSeg.map((transportista) => (
                                                <ComboboxOption
                                                    key={transportista.idTransportista}
                                                    value={transportista}
                                                    className="group flex cursor-pointer gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 data-[focus]:bg-gray-50 data-[focus]:text-primary"
                                                >
                                                    <span>
                                                        {transportista.nomTransportista}
                                                    </span>
                                                </ComboboxOption>
                                            ))}
                                        </ComboboxOptions>
                                    </Combobox>
                                </div>

                                <button
                                    type="button"
                                    title="Agregar transportista"
                                    className="flex h-10 w-10 items-center justify-center rounded-lg border border-gray-200 bg-gray-50 text-gray-500 transition hover:border-primary hover:bg-primary/10 hover:text-primary"
                                    onClick={openAddModalTransportistas}
                                >
                                    <Icon
                                        icon="ic:baseline-add-circle"
                                        width={24}
                                    />
                                </button>

                            </div>
                            <span className="text-red-500">{errorMessages.idTransportistaSegErr}</span>
                        </div>

                        <div className="md:col-span-5 col-span-12">
                            <div className="flex items-end gap-3">
                                <div className="flex-1">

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

                                </div>

                                <button
                                    type="button"
                                    title="Agregar beneficiario"
                                    className="flex h-10 w-10 items-center justify-center rounded-lg border border-gray-200 bg-gray-50 text-gray-500 transition hover:border-primary hover:bg-primary/10 hover:text-primary"
                                    onClick={openAddModalLineasTransportistas}
                                >
                                    <Icon
                                        icon="ic:baseline-add-circle"
                                        width={24}
                                    />
                                </button>

                            </div>
                            <span className="text-red-500">{errorMessages.idLineaTransporteSegErr}</span>
                        </div>

                        <div className="md:col-span-6 col-span-12">
                            <div className="flex items-end gap-3">
                                <div className="flex-1">
                                    <label htmlFor="" className="mb-2 block capitalize text-black">
                                        Tipo de vehículo:
                                    </label>
                                    <Combobox
                                        value={vehiculoSeg}
                                        onChange={(value) => selectIdVehiculoSeg(value)}
                                        onClose={() => setQueryIdVehiculoSeg("")}
                                    >
                                        <div className="relative">
                                            <ComboboxInput
                                                className={clsx(
                                                    "w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm text-gray-900",
                                                    "focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                                                )}
                                                id="idVehiculoSeg"
                                                name="idVehiculoSeg"
                                                displayValue={(vehiculo: any) => vehiculo?.nomVehiculo}
                                                onChange={(event) => setQueryIdVehiculoSeg(event.target.value)}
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
                                            {filterIdVehiculoSeg.map((vehiculo) => (
                                                <ComboboxOption
                                                    key={vehiculo.idVehiculo}
                                                    value={vehiculo}
                                                    className="group flex cursor-pointer gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 data-[focus]:bg-gray-50 data-[focus]:text-primary"
                                                >
                                                    <span>
                                                        {vehiculo.nomVehiculo}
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
                                    onClick={openAddModalVehiculos}
                                >
                                    <Icon
                                        icon="ic:baseline-add-circle"
                                        width={24}
                                    />
                                </button>

                            </div>
                            <span className="text-red-500">{errorMessages.idVehiculoSegErr}</span>
                        </div>

                        <div className="md:col-span-2 col-span-12">
                            <label htmlFor="" className="mb-2 block capitalize text-black">
                                Placa:
                            </label>
                            <TextInput
                                id="placasSeg"
                                name="placasSeg"
                                className="form-control"
                                type="text"
                                onChange={(e)=>setPlacasSeg(e.target.value.toUpperCase())}
                                value={placasSeg}
                                maxLength={20}
                            />
                            <span className="text-red-500">{errorMessages.placasSegErr}</span>
                        </div>

                        <div className="md:col-span-2 col-span-12">
                            <label htmlFor="" className="mb-2 block capitalize text-black">
                                Marca:
                            </label>
                            <TextInput
                                id="marcaSeg"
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
                                id="colorSeg"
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
                                id="serieSeg"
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
                                id="modeloSeg"
                                name="modeloSeg"
                                className="form-control"
                                type="number"
                                onChange={(e)=>setModeloSeg(e.target.value)}
                                onBlur={(e)=>handleVerificarModelo(Number(e.target.value))}
                                value={modeloSeg}
                                maxLength={20}
                            />
                            <span className="text-red-500">{errorMessages.modeloSegErr}</span>
                        </div>

                        <div className="md:col-span-3 col-span-12">
                            <label htmlFor="" className="mb-2 block capitalize text-black">
                                Motor:
                            </label>
                            <TextInput
                                id="motorSeg"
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
                                id="nomChoferSeg"
                                name="nomChoferSeg"
                                className="form-control"
                                type="text"
                                onChange={(e)=>setNomChoferSeg(e.target.value.toUpperCase())}
                                value={nomChoferSeg}
                                maxLength={60}
                            />
                            <span className="text-red-500">{errorMessages.nomChoferSegErr}</span>
                        </div>
                        
                    </div>
                </div>

                <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm mt-6">
                    <div className="flex items-center gap-3 border-b border-gray-200 bg-gray-50 px-6 py-4">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                            <Icon
                                icon="ic:outline-directions-boat"
                                className="text-primary"
                                width={24}
                            />
                        </div>

                        <div>
                            <h5 className="text-lg font-semibold text-gray-800">
                                Datos del embarque
                            </h5>

                            <p className="text-sm text-gray-500">
                                Información principal de la solicitud
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-12 gap-6 p-6">

                        <div className="md:col-span-3 col-span-12">
                            <label htmlFor="" className="mb-2 block capitalize text-black">
                                <span className="text-red-500">*</span> 
                                {' '} Medio de transporte:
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
                                                    id="idBuqueSeg"
                                    className={clsx(
                                        "w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm text-gray-900",
                                        "focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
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
                                    "absolute z-50 mt-1 max-h-60 w-[var(--input-width)] overflow-auto rounded-lg bg-white py-1 text-base shadow-lg ring-1 ring-gray-200 focus:outline-none sm:text-sm",
                                    "transition duration-100 ease-in data-[leave]:data-[closed]:opacity-0"
                                    )}
                                >
                                    {filterBuqueSeg?.map((buque) => (
                                    <ComboboxOption
                                        key={buque.idBuque}
                                        value={buque}
                                        className="group flex cursor-pointer px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 data-[focus]:bg-gray-50 data-[focus]:text-primary"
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

                        <div className={ isVisibleDatosBuque ? 'md:col-span-3 col-span-12' : 'hidden md:col-span-3 col-span-12'}>
                            <label htmlFor="" className="mb-2 block capitalize text-black">
                                <span className="text-red-500">*</span> 
                                {' '} Número de viaje:
                            </label>
                            <TextInput
                                id="numViajeBuqueSeg"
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
                                <span className="text-red-500">*</span> 
                                {' '} Embarque:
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
                            <div className="flex h-full items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3">            
                                <Checkbox
                                    id="isGpsSeg"
                                    onChange={(e) => setIsGpsSeg(e.target.checked)}
                                    checked={isGpsSeg}
                                />
    
                                <label
                                    htmlFor="isGpsSeg"
                                    className="cursor-pointer text-sm font-medium text-gray-700"
                                >
                                    Confirmo que el vehículo en el que será transportada mi carga cuenta con sistema de localización GPS; en caso contrario, la póliza quedará automáticamente sin validez.
                                </label>
                            </div>
                            <span className="text-red-500">{errorMessages.isGpsSegErr}</span>
                        </div>

                        <div className="md:col-span-4 col-span-12">
                            <div className="flex h-full items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3">            
                                <Checkbox
                                    id="isMalEstadoMercanciaSeg"
                                    onChange={(e) => setIsMalEstadoMercanciaSeg(e.target.checked)}
                                    checked={isMalEstadoMercanciaSeg}
                                />
    
                                <label
                                    htmlFor="isMalEstadoMercanciaSeg"
                                    className="cursor-pointer text-sm font-medium text-gray-700"
                                >
                                    Se trata de embarques usados, reconstruidos y/o de desperdicio.
                                </label>
                            </div>
                            <span className="text-red-500">{errorMessages.isMalEstadoMercanciaSegErr}</span>
                        </div>

                        <div className="md:col-span-4 col-span-12">
                            <div className="flex h-full items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3">            
                                <Checkbox
                                    id="isContinuidadTransitoSeg"
                                    onChange={(e) => setIsContinuidadTransitoSeg(e.target.checked)}
                                    checked={isContinuidadTransitoSeg}
                                />
    
                                <label
                                    htmlFor="isContinuidadTransitoSeg"
                                    className="cursor-pointer text-sm font-medium text-gray-700"
                                >
                                    Confirmo que el embarque aun no ha iniciado el recorrido.
                                </label>
                            </div>
                            <span className="text-red-500">{errorMessages.isContinuidadTransitoSegErr}</span>
                        </div>

                        <div className="md:col-span-4 col-span-12">

                            <div className="flex items-end gap-3">
                                <div className="flex-1">
                                    <label htmlFor="" className="mb-2 block capitalize text-black">
                                        <span className="text-red-500">*</span> 
                                        {' '} El traslado de efectua por:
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
                                </div>
                                <button
                                    type="button"
                                    title="Agregar cliente base"
                                    className="mb-1 flex h-10 w-10 items-center justify-center rounded-lg border border-gray-200 bg-gray-50 text-gray-500 transition hover:border-primary hover:bg-primary/10 hover:text-primary"
                                    onClick={openAddModalTraslados}
                                >
                                    <Icon
                                        icon="ic:baseline-add-circle"
                                        width={24}
                                    />
                                </button>
                            </div>
                            <span className="text-red-500">{errorMessages.idTrasladoSegErr}</span>
                        </div>

                        <div className="md:col-span-4 col-span-12">
                            <label htmlFor="" className="mb-2 block capitalize text-black">
                                <span className="text-red-500">*</span> 
                                {' '} Pais de origen del embarque:
                            </label>

                            <Combobox
                            value={paisOrigenSeg}
                            onChange={(value) => selectIdPaisOrigen(value)}
                            onClose={() => setQueryIdPaisOrigen("")}
                            >
                                <div className="relative">
                                    <ComboboxInput
                                                    id="idPaisOrigenSeg"
                                    className={clsx(
                                        "w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm text-gray-900",
                                        "focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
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
                                    "absolute z-50 mt-1 max-h-60 w-[var(--input-width)] overflow-auto rounded-lg bg-white py-1 text-base shadow-lg ring-1 ring-gray-200 focus:outline-none sm:text-sm",
                                    "transition duration-100 ease-in data-[leave]:data-[closed]:opacity-0"
                                    )}
                                >
                                    {filterIdPaisOrigen.map((paisOrigen) => (
                                    <ComboboxOption
                                        key={paisOrigen.idPais}
                                        value={paisOrigen}
                                        className="group flex cursor-pointer gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 data-[focus]:bg-gray-50 data-[focus]:text-primary"
                                    >
                                        <b>{paisOrigen.clavePais}</b>
        
                                        <span>
                                            {paisOrigen.nomPais}
                                        </span>
                                    </ComboboxOption>
                                    ))}
                                </ComboboxOptions>
                            </Combobox>
                            <span className="text-red-500">{errorMessages.idPaisOrigenSegErr}</span>

                        </div>
                        
                    </div>
                </div>

                <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm mt-6">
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
                                Origen, destino final e informacion de la mercancia
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-12 gap-6 p-6">

                        <div className="md:col-span-6 col-span-12">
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
                                id="municipioOrigenCoberturaSeg"
                                            name="municipioOrigenCoberturaSeg"
                                            className="form-control"
                                            type="text"
                                            onChange={(e) => handleMunicipioOrigen(e.target.value.toUpperCase())}
                                            value={municipioOrigenCoberturaSeg}
                                            maxLength={200}
                                        />
                                        <span className="text-red-500">{errorMessages.municipioOrigenCoberturaSegErr}</span>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        <div className="md:col-span-6 col-span-12">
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
                                id="municipioDestinoCoberturaSeg"
                                            name="municipioDestinoCoberturaSeg"
                                            className="form-control"
                                            type="text"
                                            onChange={(e) => setMunicipioDestinoCoberturaSeg(e.target.value.toUpperCase())}
                                            value={municipioDestinoCoberturaSeg}
                                            maxLength={200}
                                        />
                                        <span className="text-red-500">{errorMessages.municipioDestinoCoberturaSegErr}</span>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                        
                    </div>

                    <div className="grid grid-cols-12 gap-6 pr-6 pl-6 pb-6">

                        <div className="md:col-span-5 col-span-12">
                            <label htmlFor="" className="mb-2 block capitalize text-black">
                                <span className="text-red-500">*</span>
                                {' '} Ubicación de los bienes al momento de la solicitud:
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

                        <div className={ isVisiblePuertos ? 'md:col-span-3 col-span-12' : 'hidden md:col-span-3 col-span-12'}>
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
                                                    id="idPuertoCargaSeg"
                                    className={clsx(
                                        "w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm text-gray-900",
                                        "focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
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

                        <div className={ isVisiblePuertos ? 'md:col-span-3 col-span-12' : 'hidden md:col-span-3 col-span-12'}>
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
                                                    id="idPuertoDescargaSeg"
                                    className={clsx(
                                        "w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm text-gray-900",
                                        "focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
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

                        <div className="md:col-span-10 col-span-12">
                            <label htmlFor="" className="mb-2 block capitalize text-black">
                                <span className="text-red-500">*</span>Tipo de mercancias:
                            </label>
                            <TextInput
                                id="mercanciaSeg"
                                name="mercanciaSeg"
                                className="form-control"
                                type="text"
                                onChange={(e)=>setMercanciaSeg(e.target.value.toUpperCase())}
                                value={mercanciaSeg}
                                maxLength={60}
                            />
                            <span className="text-red-500">{errorMessages.mercanciaSegErr}</span>
                        </div>

                        <div className="md:col-span-2 col-span-12 flex items-center pt-3">
                            <Button
                                color="primary"
                                title="Buscar commodity"
                                disabled={mercanciaSeg.trim().length>0 ? false : true}
                                onClick={searchCommodity}
                                className="
                                    !py-1.5
                                    whitespace-nowrap
                                    text-md
                                "
                            >
                                <Icon
                                    icon="material-symbols:search-rounded"
                                    className="me-1.5"
                                    width={24}
                                />
                                Commodity
                            </Button>
                        </div>

                        <div className={"md:col-span-9 col-span-12"}>
                            <label htmlFor="" className="mb-2 block capitalize text-black">
                                <span className="text-red-500">*</span>
                                {' '} Clasificación de la mercancia:
                            </label>

                            <Combobox
                            value={comoditySeg}
                            onChange={(value) => selectIdComodities(value)}
                            onClose={() => setQueryIdComoditiesSeg("")}
                            >
                                <div className="relative">
                                    <ComboboxInput
                                    id="idComoditySeg"
                                    className={clsx(
                                        "w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm text-gray-900",
                                        "focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                                    )}
                                    displayValue={(comoditySeg: any) => comoditySeg?.nomComodity}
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
                                    "absolute z-50 mt-1 max-h-60 w-[var(--input-width)] overflow-auto rounded-lg bg-white py-1 shadow-lg ring-1 ring-gray-200 focus:outline-none",
                                    "transition duration-100 ease-in data-[leave]:data-[closed]:opacity-0"
                                    )}
                                >
                                    {filterIdComoditiesSeg.map((comoditySeg:any) => (
                                    <ComboboxOption
                                        key={comoditySeg.idComodity}
                                        value={comoditySeg}
                                        className="group flex cursor-pointer gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 data-[focus]:bg-gray-50 data-[focus]:text-primary"
                                    >
                                        <span>
                                        {comoditySeg.nomComodity}
                                        </span>
                                    </ComboboxOption>
                                    ))}
                                </ComboboxOptions>
                            </Combobox>
                            <span className="text-red-500">{errorMessages.idComoditySegErr}</span>
                        </div>

                        <div className="md:col-span-3 col-span-12">
                            <div className="flex h-full items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3">            
                                <Checkbox
                                    id="isCargaSobredimensionadaSeg"
                                    onChange={(e) => setIsCargaSobredimensionadaSeg(e.target.checked)}
                                    checked={isCargaSobredimensionadaSeg}
                                />
    
                                <label
                                    htmlFor="isCargaSobredimensionadaSeg"
                                    className="cursor-pointer text-sm font-medium text-gray-700"
                                >
                                    Confirmo que es carga sobredimensionada.
                                </label>
                            </div>                            
                            <span className="text-red-500">{errorMessages.isCargaSobredimensionadaSegErr}</span>
                        </div>

                        <div className="md:col-span-8 col-span-12">
                            <div className="flex items-end gap-3">
                                <div className="flex-1">
                                    <label htmlFor="" className="mb-2 block capitalize text-black">
                                        <span className="text-red-500">*</span>
                                        {' '} Tipo de empaque:
                                    </label>

                                    <Combobox
                                    value={empaqueSeg}
                                    onChange={(value) => selectEmpaqueSeg(value)}
                                    onClose={() => setQueryEmpaqueSeg("")}
                                    >
                                        <div className="relative">
                                            <ComboboxInput
                                                    id="idEmpaqueSeg"
                                            className={clsx(
                                                "w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm text-gray-900",
                                                "focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                                            )}
                                            displayValue={(empaque: any) => empaque?.nomEmpaque}
                                            onChange={(event) => setQueryEmpaqueSeg(event.target.value)}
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
                                            {filterEmpaqueSeg.map((empaque:any) => (
                                            <ComboboxOption
                                                key={empaque.idEmpaque}
                                                value={empaque}
                                                className="group flex cursor-pointer gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 data-[focus]:bg-gray-50 data-[focus]:text-primary"
                                            >
                                                <span>
                                                {empaque.nomEmpaque}
                                                </span>
                                            </ComboboxOption>
                                            ))}
                                        </ComboboxOptions>
                                    </Combobox>
                                </div>
                                <button
                                    type="button"
                                    title="Agregar cliente base"
                                    className="mb-1 flex h-10 w-10 items-center justify-center rounded-lg border border-gray-200 bg-gray-50 text-gray-500 transition hover:border-primary hover:bg-primary/10 hover:text-primary"
                                    onClick={openAddModalEmpaques}
                                >
                                    <Icon
                                        icon="ic:baseline-add-circle"
                                        width={24}
                                    />
                                </button>
                            </div>
                            <span className="text-red-500">{errorMessages.idEmpaqueSegErr}</span>                            
                        </div>

                        <div className="md:col-span-4 col-span-12">

                            <label htmlFor="" className="mb-2 block capitalize text-black">
                                <span className="text-red-500">*</span>
                                {' '} Moneda:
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

                        <div className="md:col-span-3 col-span-12">
                            <label htmlFor="" className="mb-2 block capitalize text-black">
                                <span className="text-red-500">*</span>
                                {' '} Suma asegurada:
                            </label>
                            <TextInput
                                id="costoMercanciaSeg"
                                name="costoMercanciaSeg"
                                className="form-control"
                                type="number"
                                onChange={(e)=>setCostoMercanciaSeg(e.target.value)}
                                value={costoMercanciaSeg}
                                maxLength={7}
                            />
                            <span className="text-red-500">{errorMessages.costoMercanciaSegErr}</span>
                        </div>

                        <div className="md:col-span-2 col-span-12 mt-5" >
                            <div className="flex h-full items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3">            
                                <Checkbox
                                    id="incrementalOpcion" 
                                    onChange={(e)=>handleSiPorcentaje(e.target.checked)}
                                    checked={incrementalOpcion}
                                />
    
                                <label
                                    htmlFor="incrementalOpcion"
                                    className="cursor-pointer text-sm font-medium text-gray-700"
                                >
                                    Incrementables
                                </label>
                            </div>
                        </div>

                        <div className={incrementalOpcion ? 'md:col-span-2 col-span-12' : 'hidden md:col-span-2 col-span-12'}>

                            <label htmlFor="" className="mb-2 block capitalize text-black">
                                {isIncrementalOpcionImporte
                                    ? <>
                                        <span className="text-red-500">*</span>
                                        {' '} Importe:
                                    </> 
                                    : <>
                                        <span className="text-red-500">*</span>
                                        {' '} Porcentaje:
                                    </> 
                                } 
                            </label>
                            <TextInput
                                id="incrementalFormSeg"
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
                            <div className="flex h-full items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3">            
                                <Checkbox
                                    id="isIncrementalOpcion" 
                                    onChange={(e)=>setIsIncrementalOpcionImporte(e.target.checked)}
                                    checked={isIncrementalOpcionImporte}
                                />
    
                                <label
                                    htmlFor="isIncrementalOpcion"
                                    className="cursor-pointer text-sm font-medium text-gray-700"
                                >
                                    En importe ($)
                                </label>
                            </div>
                        </div>

                    </div>
                </div>

                <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm mt-6">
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

                    <div className="grid grid-cols-12 gap-6 p-6">

                        <div className={isContenedorAseguradoSeg ? "md:col-span-4 col-span-12" : "md:col-span-6 col-span-12"}>
                            <div className="flex h-full items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3">            
                                <Checkbox
                                    id="isContenedorAseguradoSeg" 
                                    onChange={(e)=>setIsContenedorAseguradoSeg(e.target.checked)}
                                    checked={isContenedorAseguradoSeg}
                                />
    
                                <label
                                    htmlFor="isContenedorAseguradoSeg"
                                    className="cursor-pointer text-sm font-medium text-gray-700"
                                >
                                    Confirmo que además de la carga se asegura el contenedor.
                                </label>
                            </div>
                            <span className="text-red-500">{errorMessages.isContenedorAseguradoSegErr}</span>
                        </div>

                        <div className={isContenedorAseguradoSeg ? "md:col-span-4 col-span-12" : "md:col-span-6 col-span-12"}>
                            <div className="flex h-full items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3">            
                                <Checkbox
                                    id="isRemolqueFullSeg" 
                                    onChange={(e)=>handleContenedorDos(e.target.checked)}
                                    checked={isRemolqueFullSeg}
                                />
    
                                <label
                                    htmlFor="isRemolqueFullSeg"
                                    className="cursor-pointer text-sm font-medium text-gray-700"
                                >
                                    Confirmo que es un doble remolque (Carga full).
                                </label>
                            </div>                            
                            <span className="text-red-500">{errorMessages.isRemolqueFullSegErr}</span>
                        </div>

                        <div className={isContenedorAseguradoSeg ? "md:col-span-4 col-span-12" : "hidden"}>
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

                        <div className="md:col-span-3 col-span-12">
                            <label htmlFor="" className="mb-2 block capitalize text-black">
                                Tipo contenedor 1:
                            </label>
                            <Select
                                id="idTipoContenedorUnoSeg"
                                className="select-md"
                                name="idTipoContenedorUnoSeg"
                                onChange={(e)=>handleAseguraContenedorUno(Number(e.target.value))}
                                value={idTipoContenedorUnoSeg}
                            >
                                <option value="-1">-Selecciona el tipo-</option>
                                <option value="1">SECO</option>
                                <option value="4">REFRIGERADO</option>
                                <option value="5">ISOTANQUE</option>
                            </Select>
                            <span className="text-red-500">{errorMessages.idTipoContenedorUnoSegErr}</span>
                        </div>

                        <div className={'md:col-span-3 col-span-12'}>
                            <label htmlFor="" className="mb-2 block capitalize text-black">
                                Núm contenedor 1:
                            </label>
                            <TextInput
                                id="numContenedorUnoSeg"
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
                            <div className="flex h-full items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3">            
                                <Checkbox
                                    id="preguntaUno" 
                                    onChange={(e)=>setPreguntaContenedorUno(e.target.checked)}
                                    checked={preguntaContenedorUno}
                                />
    
                                <label
                                    htmlFor="preguntaUno"
                                    className="cursor-pointer text-sm font-medium text-gray-700"
                                >
                                    ¿Está seguro de que desea procesar la solicitud con el número de contenedor 1 que ya fue registrado anteriormente?
                                </label>
                            </div>
                            <span className="text-red-500">{errorMessages.preguntaContenedorUnoErr}</span>
                        </div>

                        <div className={'md:col-span-3 col-span-12'}>
                            <label htmlFor="" className="mb-2 block capitalize text-black">
                                Tamaño de contenedor 1:
                            </label>
                            <Select
                                id="idTamanoContenedorUnoSeg"
                                className="select-md"
                                name="idTamanoContenedorUnoSeg"
                                onChange={(e)=>setIdTamanoContenedorUnoSeg(Number(e.target.value))}
                                value={idTamanoContenedorUnoSeg}
                            >
                                <option value="-1">-Selecciona el tamaño-</option>
                                {tiposContenedorUno?.map((item) => [
                                    <option key={item.idContenedor} value={item.idContenedor}>{item.idTipoContenedorC===1 ? 'Seco' : item.idTipoContenedorC===4 ? 'Refrigerado' : 'Isotanque'} - {item.nomContenedor}</option>
                                ])}
                            </Select>
                            <span className="text-red-500">{errorMessages.idTamanoContenedorUnoSegErr}</span>
                        </div>

                        <div className={ isContenedorAseguradoSeg ? 'md:col-span-3 col-span-12' : 'hidden md:col-span-3 col-span-12'}>
                            <label htmlFor="" className="mb-2 block capitalize text-black">
                                <span className="text-red-500">*</span>
                                {' '} Asegurar contenedor 1 con?:
                            </label>
                            <Select
                                className="select-md"
                                name="sumaAseguradaContenedorUnoSeg"
                                onChange={(e) => handleCalcularContenedor(Number(e.target.value),1)}
                                value={idSumaAseguradaContenedorUnoSeg}
                            >
                                <option value="-1">-Selecciona la suma-</option>
                                {sumasAseguradasContenedorUno?.map((item:any) => [
                                    <option key={`${item.idSumaAseguradaContenedor}-suma`} value={item.idSumaAseguradaContenedor}>{formatearComoPesos(item.sumaAseguradaSAC)}</option>
                                ])}
                            </Select>

                            <span className="text-red-500">{errorMessages.sumaAseguradaContenedorUnoSegErr}</span>
                        </div> 

                    </div>

                    <div className={isVisibleContenedorDos ? "grid grid-cols-12 gap-6 p-6" : 'hidden'}>

                        <div className={ 'md:col-span-3 col-span-12'} >
                            <label htmlFor="" className="mb-2 block capitalize text-black">
                                Tipo contenedor 2:
                            </label>
                            <Select
                                id="idTipoContenedorUnoSeg"
                                className="select-md"
                                name="idTipoContenedorUnoSeg"
                                onChange={(e)=>handleAseguraContenedorDos(Number(e.target.value))}
                                value={idTipoContenedorDosSeg}
                            >
                                <option value="-1">-Selecciona el tipo-</option>
                                <option value="1">SECO</option>
                                <option value="4">REFRIGERADO</option>
                                <option value="5">ISOTANQUE</option>
                            </Select>
                            <span className="text-red-500">{errorMessages.idTipoContenedorUnoSegErr}</span>
                        </div>
                        
                        <div className={ 'md:col-span-3 col-span-12'}>
                            <label htmlFor="" className="mb-2 block capitalize text-black">
                                <span className="text-red-500">*</span>
                                {' '} Núm contenedor 2:
                            </label>
                            <TextInput
                                id="numContenedorDosSeg"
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
                            <div className="flex h-full items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3">            
                                <Checkbox
                                    id="preguntaDos" 
                                    onChange={(e)=>setPreguntaContenedorDos(e.target.checked)}
                                    checked={preguntaContenedorDos}
                                />
    
                                <label
                                    htmlFor="preguntaDos"
                                    className="cursor-pointer text-sm font-medium text-gray-700"
                                >
                                    ¿Está seguro de que desea procesar la solicitud con el número de contenedor 2 que ya fue registrado anteriormente?
                                </label>
                            </div>
                            <span className="text-red-500">{errorMessages.preguntaContenedorDosErr}</span>
                        </div>               

                        <div className={ 'md:col-span-3 col-span-12'}>
                            <label htmlFor="" className="mb-2 block capitalize text-black">
                                <span className="text-red-500">*</span>
                                {' '} Tamaño de contenedor 2:
                            </label>
                            <Select
                                id="idTamanoContenedorDosSeg"
                                className="select-md"
                                name="idTamanoContenedorDosSeg"
                                onChange={(e)=>setIdTamanoContenedorDosSeg(Number(e.target.value))}
                                value={idTamanoContenedorDosSeg}
                            >
                                <option value="-1">-Selecciona el tamaño-</option>
                                {tiposContenedorDos?.map((item) => [
                                    <option key={item.idContenedor} value={item.idContenedor}>{item.idTipoContenedorC===1 ? 'Seco' : item.idTipoContenedorC===4 ? 'Refrigerado' : 'Isotanque'} - {item.nomContenedor}</option>
                                ])}
                            </Select>
                            <span className="text-red-500">{errorMessages.idTamanoContenedorDosSegErr}</span>
                        </div>

                        <div className={ isContenedorAseguradoSeg ? 'md:col-span-3 col-span-12' : 'hidden md:col-span-3 col-span-12'}>
                            <label htmlFor="" className="mb-2 block capitalize text-black">
                                <span className="text-red-500">*</span>
                                {' '} Asegurar contenedor 2 con?:
                            </label>
                            <Select
                                className="select-md"
                                name="sumaAseguradaContenedorDosSeg"
                                onChange={(e) => handleCalcularContenedor(Number(e.target.value),2)}
                                value={idSumaAseguradaContenedorDosSeg}
                            >
                                <option value="-1">-Selecciona la suma-</option>
                                {sumasAseguradasContenedorDos?.map((item:any) => [
                                    <option key={`${item.idSumaAseguradaContenedor}-suma`} value={item.idSumaAseguradaContenedor}>{formatearComoPesos(item.sumaAseguradaSAC)}</option>
                                ])}
                            </Select>
                            <span className="text-red-500">{errorMessages.sumaAseguradaContenedorDosSegErr}</span>
                        </div>
                        
                    </div>

                    <div className="grid grid-cols-12 gap-6 pl-6 pr-6 pb-6">

                        <div className={'md:col-span-3 col-span-12'}>
                            <div className="flex h-full items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3">            
                                <Checkbox
                                    id="isRedondoSeg" 
                                    onChange={(e)=>handleRedondo(Boolean(e.target.checked))}
                                    checked={isRedondoSeg}
                                />
    
                                <label
                                    htmlFor="isRedondoSeg"
                                    className="cursor-pointer text-sm font-medium text-gray-700"
                                >
                                    Viaje redondo
                                </label>
                            </div>
                        </div>

                        <div className={'md:col-span-3 col-span-12'}>

                            <label htmlFor="" className="mb-2 block capitalize text-black">
                                Pais:
                            </label>
                            <Combobox
                            value={paisRedondoSeg}
                            onChange={(value) => selectIdPaisRedondo(value)}
                            onClose={() => setQueryIdPaisRedondo("")}
                            disabled={!isRedondoSeg}
                            >
                                <div className="relative">
                                    <ComboboxInput
                                                    id="idPaisDestinoRedondoSeg"
                                    className={clsx(
                                        "w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm text-gray-900",
                                        "focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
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

                        <div className={'md:col-span-3 col-span-12'}>

                            <label htmlFor="" className="mb-2 block capitalize text-black">
                                Estado:
                            </label>
                            <Combobox
                            value={estadoRedondoSeg}
                            onChange={(value) => selectIdEstadoRedondo(value)}
                            onClose={() => setQueryIdEstadoRedondo("")} 
                            disabled={!isRedondoSeg}
                            >
                                <div className="relative">
                                    <ComboboxInput
                                                    id="idEstadoDestinoRedondoSeg"
                                    className={clsx(
                                        "w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm text-gray-900",
                                        "focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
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
                                    "absolute z-50 mt-1 max-h-60 w-[var(--input-width)] overflow-auto rounded-lg bg-white py-1 shadow-lg ring-1 ring-gray-200 focus:outline-none",
                                    "transition duration-100 ease-in data-[leave]:data-[closed]:opacity-0"
                                    )}
                                >
                                    {filterIdEstadoRedondo.map((estadoRedondo:any) => (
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

                        <div className={'md:col-span-3 col-span-12'}>

                            <label htmlFor="" className="mb-2 block capitalize text-black">
                                Población, municipio o delegación:
                            </label>
        
                            <TextInput
                                id="municipioDestinoRedondoSeg"
                                name="municipioDestinoRedondoSeg"
                                className="form-control"
                                type="text"
                                onChange={(e)=>setmunicipioDestinoRedondoSeg(e.target.value.toUpperCase())}
                                value={municipioDestinoRedondoSeg}
                                maxLength={200}
                                disabled={!isRedondoSeg}
                            />
                            <span className="text-red-500">{errorMessages.municipioDestinoRedondoSegErr}</span>

                        </div>

                        <div className="md:col-span-12 col-span-12">
                            <label htmlFor="" className="mb-2 block capitalize text-black">
                                Ruta de viaje (en caso de realizar repartos/escalas):
                            </label>
                            <TextInput
                                id="rutaViajeSeg"
                                name="rutaViajeSeg"
                                className="form-control"
                                type="text"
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
                                maxLength={500}
                            />
                            <span className="text-red-500">{errorMessages.rutaViajeSegErr}</span>
                        </div>
                        
                    </div>
                </div>

                <div className="w-full overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm mt-6">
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

                <div className="w-full overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm mt-6">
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

                {/* =========================================================
                    NOTA Y FOOTER
                ========================================================= */}
                <ModalFooterActions
                    onClose={onClose}
                    isEdit={!!seguroMerToEdit}
                />
            </form>
        </div>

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

        {/* MODAL PARA AGREGAR LINEA TRANSPORTISTA */}
        <Modal show={isModalOpenLineasTransportistas} size="4xl" onClose={closeModalLineasTransportistas} >
            <ModalHeader 
                icon="solar:map-arrow-right-outline"
                title={'Agregar una linea de trasporte'}
                description="Administra la información de las lineas de transporte." 
            />
            <Modal.Body>
            <FormLineaTransporte onClose={closeModalLineasTransportistas} />
            </Modal.Body>
        </Modal>

        {/* MODAL PARA AGREGAR TRANSPORTISTAS */}
        <Modal show={isModalOpenTransportistas} size="4xl" onClose={closeModalTransportistas} >
            <ModalHeader
                icon="tabler:truck-delivery"
                title={'Agregar transportista'}
                description="Administra las líneas transportistas."
            />
            <Modal.Body>
            <FormTransportista onClose={closeModalTransportistas} />
            </Modal.Body>
        </Modal>

        {/* MODAL PARA AGREGAR VEHICULOS */}
        <Modal show={isModalOpenVehiculos} size="4xl" onClose={closeModalVehiculos} >
            <ModalHeader 
                icon="tabler:car"
                title={'Agregar tipo de vehículos'}
                description="Administra la información de los vehículos." 
            />
            <Modal.Body>
            <FormVehiculo onClose={closeModalVehiculos} />
            </Modal.Body>
        </Modal>

        {/* MODAL PARA AGREGAR TRASLADO */}
        <Modal show={isModalOpenTraslados} size="4xl" onClose={closeModalTraslados} >
            <ModalHeader 
                icon="solar:routing-2-linear"
                title={'Agregar un traslado'}
                description="Administra la información de los traslados." 
            />
            <Modal.Body>
            <FormTraslado onClose={closeModalTraslados} />
            </Modal.Body>
        </Modal>

        {/* MODAL PARA AGREGAR EMPAQUES */}
        <Modal show={isModalOpenEmpaques} size="4xl" onClose={closeModalEmpaques} >
            <ModalHeader 
                icon="solar:box-outline"
                title={'Agregar un empaque'}
                description="Administra la información de los empaques." 
            />
            <Modal.Body>
            <FormEmpaque onClose={closeModalEmpaques} />
            </Modal.Body>
        </Modal>

        {/* MODAL PARA AGREGAR CLIENTE */}
        <Modal show={isModalOpenClientes} size="6xl" onClose={closeModalClientes} >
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
export default FormSeguroMerSafe;
