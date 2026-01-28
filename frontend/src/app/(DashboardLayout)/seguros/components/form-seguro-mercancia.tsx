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
import TableContenedorSeguroMer from "./table-contenedor-mercancia";
import TableCajaSeguroMer from "./table-caja-mercancia";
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
import FormEmpaques from "./extras/form-empaques-extra";
import FormMonedas from "./extras/form-monedas-extra";
import { tipoDataPais } from "../../types/pais/type-pais";
import clsx from "clsx";
import { useSessionStore } from "@/app/auth/context";
import { formatToDate, formatToTime } from "@/app/api/globalFetcher";

interface SeguroMerFormProp{
    seguroMerToEdit?:Omit<tipoDataSeguro,'acciones'> | null;
    onClose:()=>void;
}

interface ErrorMessage {
    idClienteBaseSegErr: string;
    idBeneficiarioSegErr: string;
    nomBeneficiarioDosSegErr: string;
    numGuiaSegErr: string;
    remolqueFullSegErr: string;
    aseguraContenedorSegErr: string;
    fechaCoberturaSegErr: string;
    horaCoberturaSegErr: string;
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
    idEmbarqueSegErr: string;
    tieneGpsSegErr: string;
    idTrasladoSegErr: string;
    paisOrigenSegErr: string;
    referenciaSegErr: string;
    paisOrigenCoberturaSegErr: string;
    paisDestinoCoberturaSegErr: string;
    estadoOrigenCoberturaSegErr: string;
    estadoDestinoCoberturaSegErr: string;
    municipioOrigenCoberturaSegErr: string;
    municipioDestinoCoberturaSegErr: string;
    mercanciaSegErr: string;
    idMercanciaSegErr: string;
    idEmpaqueSegErr: string;
    fechaLlegadaSegErr: string;
    idMonedaSegErr: string;
    costoEmbarqueSegErr: string;
    estadoEmbarqueSegErr: string;
    seguroContratadoSegErr: string;
    observacionSegErr: string;
    idClienteSegErr: string;
    idDomicilioClienteSegErr: string;
}
const errorMessage: ErrorMessage = {
    idClienteBaseSegErr:"",
    idBeneficiarioSegErr: "",
    nomBeneficiarioDosSegErr: "",
    numGuiaSegErr: "",
    remolqueFullSegErr: "",
    aseguraContenedorSegErr: "",
    fechaCoberturaSegErr: "",
    horaCoberturaSegErr: "",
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
    idEmbarqueSegErr: "",
    tieneGpsSegErr: "",
    idTrasladoSegErr: "",
    paisOrigenSegErr: "",
    referenciaSegErr: "",
    paisOrigenCoberturaSegErr: "",
    paisDestinoCoberturaSegErr: "",
    estadoOrigenCoberturaSegErr: "",
    estadoDestinoCoberturaSegErr: "",
    municipioOrigenCoberturaSegErr: "",
    municipioDestinoCoberturaSegErr: "",
    mercanciaSegErr: "",
    idMercanciaSegErr: "",
    idEmpaqueSegErr: "",
    fechaLlegadaSegErr: "",
    idMonedaSegErr: "",
    costoEmbarqueSegErr: "",
    estadoEmbarqueSegErr: "",
    seguroContratadoSegErr: "",
    observacionSegErr: "",
    idClienteSegErr: "",
    idDomicilioClienteSegErr: "",
};

const FormSeguroMer:React.FC<SeguroMerFormProp> = ({onClose,seguroMerToEdit}) => {
    const {addSeguro,updateSeguro,clientesBase,getClientesBase,getClientesClienteBase,beneficiarios,getBeneficiarios,getBeneficiariosClienteBase,lineasTransporte,getLineasTransporte,vehiculos,getVehiculos,transportes,getTransportes,embarques,getEmbarques,traslados,getTraslados,paises,getPaises,estados,getEstados,municipios,getMunicipios,empaques,getEmpaques,monedas,getMonedas,clientes,getClientes,domiciliosClientes,getDomiciliosClientes,alert,clearAlert}=useSeguroStore();

    const [form, setForm] = useState({
        idClienteBaseSeg: seguroMerToEdit?.idClienteBaseSeg ?? -1,
        idBeneficiarioSeg: seguroMerToEdit?.idBeneficiarioSeg ?? -1,
        nomBeneficiarioDosSeg: seguroMerToEdit?.nomBeneficiarioDosSeg ?? '',
        numGuiaSeg: seguroMerToEdit?.numGuiaSeg ?? '',
        remolqueFullSeg: seguroMerToEdit?.remolqueFullSeg ?? 1,
        aseguraContenedorSeg: seguroMerToEdit?.aseguraContenedorSeg ?? 1,
        fechaCoberturaSeg: seguroMerToEdit?.fechaCoberturaSeg ?? '',
        horaCoberturaSeg: seguroMerToEdit?.horaCoberturaSeg ?? '',
        nomLineaTransporteSeg: seguroMerToEdit?.nomLineaTransporteSeg ?? '',
        idLineaTransporteSeg: seguroMerToEdit?.idLineaTransporteSeg ?? -1,
        idVehiculoSeg: seguroMerToEdit?.idVehiculoSeg ?? -1,
        placasSeg: seguroMerToEdit?.placasSeg ?? '',
        marcaSeg: seguroMerToEdit?.marcaSeg ?? '',
        serieSeg: seguroMerToEdit?.serieSeg ?? '',
        colorSeg: seguroMerToEdit?.colorSeg ?? '',
        modeloSeg: seguroMerToEdit?.modeloSeg ?? '',
        aceptoModeloSeg: seguroMerToEdit?.aceptoModeloSeg ?? false,
        motorSeg: seguroMerToEdit?.motorSeg ?? '',
        nomChoferSeg: seguroMerToEdit?.nomChoferSeg ?? '',
        idTransporteSeg: seguroMerToEdit?.idTransporteSeg ?? -1,
        idEmbarqueSeg: seguroMerToEdit?.idEmbarqueSeg ?? -1,
        tieneGpsSeg: seguroMerToEdit?.tieneGpsSeg ?? 1,
        idTrasladoSeg: seguroMerToEdit?.idTrasladoSeg ?? -1,
        paisOrigenSeg: seguroMerToEdit?.paisOrigenSeg ?? '',
        referenciaSeg: seguroMerToEdit?.referenciaSeg ?? '',
        paisOrigenCoberturaSeg: seguroMerToEdit?.paisOrigenCoberturaSeg ?? '',
        paisDestinoCoberturaSeg: seguroMerToEdit?.paisDestinoCoberturaSeg ?? '',
        estadoOrigenCoberturaSeg: seguroMerToEdit?.estadoOrigenCoberturaSeg ?? '',
        estadoDestinoCoberturaSeg: seguroMerToEdit?.estadoDestinoCoberturaSeg ?? '',
        municipioOrigenCoberturaSeg: seguroMerToEdit?.municipioOrigenCoberturaSeg ?? '',
        municipioDestinoCoberturaSeg: seguroMerToEdit?.municipioDestinoCoberturaSeg ?? '',
        mercanciaSeg: seguroMerToEdit?.mercanciaSeg ?? '',
        idMercanciaSeg: seguroMerToEdit?.idMercanciaSeg ?? -1,
        idEmpaqueSeg: seguroMerToEdit?.idEmpaqueSeg ?? -1,
        fechaLlegadaSeg: seguroMerToEdit?.fechaLlegadaSeg ?? '',
        idMonedaSeg: seguroMerToEdit?.idMonedaSeg ?? -1,
        costoEmbarqueSeg: seguroMerToEdit?.costoEmbarqueSeg ?? '',
        estadoEmbarqueSeg: seguroMerToEdit?.estadoEmbarqueSeg ?? 2,
        seguroContratadoSeg: seguroMerToEdit?.seguroContratadoSeg ?? 2,
        observacionSeg: seguroMerToEdit?.observacionSeg ?? '',
        idClienteSeg: seguroMerToEdit?.idClienteSeg ?? -1,
        idDomicilioClienteSeg: seguroMerToEdit?.idDomicilioClienteSeg ?? -1,
    });

    const [idClienteBaseSeg,setIdClienteBaseSeg]=useState(seguroMerToEdit?.idClienteBaseSeg || -1);
    const [idBeneficiarioSeg,setIdBeneficiarioSeg]=useState(seguroMerToEdit?.idBeneficiarioSeg || -1);
    const [nomBeneficiarioDosSeg,setNomBeneficiarioDosSeg]=useState(seguroMerToEdit?.nomBeneficiarioDosSeg || '');
    const [numGuiaSeg,setNumGuiaSeg]=useState(seguroMerToEdit?.numGuiaSeg || '');
    const [remolqueFullSeg,setRemolqueFullSeg]=useState(seguroMerToEdit?.remolqueFullSeg || 1);
    const [aseguraContenedorSeg,setAseguraContenedorSeg]=useState(seguroMerToEdit?.aseguraContenedorSeg || 1);
    const [fechaCoberturaSeg,setFechaCoberturaSeg]=useState(seguroMerToEdit?.fechaCoberturaSeg || '');
    const [horaCoberturaSeg,setHoraCoberturaSeg]=useState(seguroMerToEdit?.horaCoberturaSeg || '');
    const [nomLineaTransporteSeg,setNomLineaTransporteSeg]=useState(seguroMerToEdit?.nomLineaTransporteSeg || '');
    const [idLineaTransporteSeg,setIdLineaTransporteSeg]=useState(seguroMerToEdit?.idLineaTransporteSeg || -1);
    const [idVehiculoSeg,setIdVehiculoSeg]=useState(seguroMerToEdit?.idVehiculoSeg || -1);
    const [placasSeg,setPlacasSeg]=useState(seguroMerToEdit?.placasSeg || '');
    const [marcaSeg,setMarcaSeg]=useState(seguroMerToEdit?.marcaSeg || '');
    const [serieSeg,setSerieSeg]=useState(seguroMerToEdit?.serieSeg || '');
    const [colorSeg,setColorSeg]=useState(seguroMerToEdit?.colorSeg || '');
    const [modeloSeg,setModeloSeg]=useState(seguroMerToEdit?.modeloSeg || '');
    const [aceptoModeloSeg,setAceptoModeloSeg]=useState(seguroMerToEdit?.aceptoModeloSeg || false);     
    const [motorSeg,setMotorSeg]=useState(seguroMerToEdit?.motorSeg || '');
    const [nomChoferSeg,setNomChoferSeg]=useState(seguroMerToEdit?.nomChoferSeg || '');
    const [idTransporteSeg,setIdTransporteSeg]=useState(seguroMerToEdit?.idTransporteSeg || -1);
    const [idEmbarqueSeg,setIdEmbarqueSeg]=useState(seguroMerToEdit?.idEmbarqueSeg || -1);
    const [tieneGpsSeg,setTieneGpsSeg]=useState(seguroMerToEdit?.tieneGpsSeg || 1);
    const [idTrasladoSeg,setIdTrasladoSeg]=useState(seguroMerToEdit?.idTrasladoSeg || -1);
    const [paisOrigenSeg,setPaisOrigenSeg]=useState(seguroMerToEdit?.paisOrigenSeg || '');
    const [referenciaSeg,setReferenciaSeg]=useState(seguroMerToEdit?.referenciaSeg || '');
    const [paisOrigenCoberturaSeg,setPaisOrigenCoberturaSeg]=useState(seguroMerToEdit?.paisOrigenCoberturaSeg || '');
    const [paisDestinoCoberturaSeg,setPaisDestinoCoberturaSeg]=useState(seguroMerToEdit?.paisDestinoCoberturaSeg || '');
    const [estadoOrigenCoberturaSeg,setEstadoOrigenCoberturaSeg]=useState(seguroMerToEdit?.estadoOrigenCoberturaSeg || '');
    const [estadoDestinoCoberturaSeg,setEstadoDestinoCoberturaSeg]=useState(seguroMerToEdit?.estadoDestinoCoberturaSeg || '');
    const [municipioOrigenCoberturaSeg,setMunicipioOrigenCoberturaSeg]=useState(seguroMerToEdit?.municipioOrigenCoberturaSeg || '');  
    const [municipioDestinoCoberturaSeg,setMunicipioDestinoCoberturaSeg]=useState(seguroMerToEdit?.municipioDestinoCoberturaSeg || '');  
    const [mercanciaSeg,setMercanciaSeg]=useState(seguroMerToEdit?.mercanciaSeg || '');  
    const [idMercanciaSeg,setIdMercanciaSeg]=useState(seguroMerToEdit?.idMercanciaSeg || -1);  
    const [idEmpaqueSeg,setIdEmpaqueSeg]=useState(seguroMerToEdit?.idEmpaqueSeg || -1);  
    const [fechaLlegadaSeg,setFechaLlegadaSeg]=useState(seguroMerToEdit?.fechaLlegadaSeg || '');  
    const [idMonedaSeg,setIdMonedaSeg]=useState(seguroMerToEdit?.idMonedaSeg || -1);  
    const [costoEmbarqueSeg,setCostoEmbarqueSeg]=useState(seguroMerToEdit?.costoEmbarqueSeg || '');  
    const [estadoEmbarqueSeg,setEstadoEmbarqueSeg]=useState(seguroMerToEdit?.estadoEmbarqueSeg || 2);  
    const [seguroContratadoSeg,setSeguroContratadoSeg]=useState(seguroMerToEdit?.seguroContratadoSeg || 2);  
    const [medidaSeguridadSeg,setMedidaSeguridadSeg]=useState(seguroMerToEdit?.medidaSeguridadSeg || -1);
    const [observacionSeg,setObservacionSeg]=useState(seguroMerToEdit?.observacionSeg || '');  
    const [idClienteSeg,setIdClienteSeg]=useState(seguroMerToEdit?.idClienteSeg || -1);  
    const [idDomicilioClienteSeg,setIdDomicilioClienteSeg]=useState(seguroMerToEdit?.idDomicilioClienteSeg || -1);  
    const [isModalOpenClientesBase,setIsModalOpenClientesBase]=useState(false);
    const [isModalOpenBeneficiarios,setIsModalOpenBeneficiarios]=useState(false);
    const [isModalOpenLineasTransportistas,setIsModalOpenLineasTransportistas]=useState(false);
    const [isModalOpenVehiculos,setIsModalOpenVehiculos]=useState(false);
    const [isModalOpenTraslados,setIsModalOpenTraslados]=useState(false);
    const [isModalOpenEmpaques,setIsModalOpenEmpaques]=useState(false);
    const [isModalOpenMonedas,setIsModalOpenMonedas]=useState(false);
    const [isModalOpenClientes,setIsModalOpenClientes]=useState(false);
    const [isModalOpenDomiciliosClientes,setIsModalOpenDomiciliosClientes]=useState(false);
    const [queryPaisOrigen, setQueryPaisOrigen] = useState<string>("");
    const [queryPaisOrigenCobertura, setQueryPaisOrigenCobertura] = useState<string>("");
    const [queryEstadoOrigenCobertura, setQueryEstadoOrigenCobertura] = useState<string>("");
    const [queryMunicipioOrigenCobertura, setQueryMunicipioOrigenCobertura] = useState<string>("");
    const [queryPaisDestinoCobertura, setQueryPaisDestinoCobertura] = useState<string>("");
    const [queryEstadoDestinoCobertura, setQueryEstadoDestinoCobertura] = useState<string>("");
    const [queryMunicipioDestinoCobertura, setQueryMunicipioDestinoCobertura] = useState<string>("");
    const [inputs, setInputs] = useState([{ id: 1, numContenedorSeg: '', numGuiaSeg: '', idContenedorSeg: -1}]);
    const [errorMessages, setErrorMessages] = useState(errorMessage);
    const fechaActual = new Date();
    const anoActual = fechaActual.getFullYear();
    const idTipoSeguroSeg=1;  
    const idCertificadoSeg=0;  
    const {user}=useSessionStore();
    const userNew=JSON.parse(user);
    const today = new Date().toLocaleDateString('en-CA');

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
            remolqueFullSegErr: "",
            aseguraContenedorSegErr: "",
            fechaCoberturaSegErr: "",
            horaCoberturaSegErr: "",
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
            idEmbarqueSegErr: "",
            tieneGpsSegErr: "",
            idTrasladoSegErr: "",
            paisOrigenSegErr: "",
            referenciaSegErr: "",
            paisOrigenCoberturaSegErr: "",
            paisDestinoCoberturaSegErr: "",
            estadoOrigenCoberturaSegErr: "",
            estadoDestinoCoberturaSegErr: "",
            municipioOrigenCoberturaSegErr: "",
            municipioDestinoCoberturaSegErr: "",
            mercanciaSegErr: "",
            idMercanciaSegErr: "",
            idEmpaqueSegErr: "",
            fechaLlegadaSegErr: "",
            idMonedaSegErr: "",
            costoEmbarqueSegErr: "",
            estadoEmbarqueSegErr: "",
            seguroContratadoSegErr: "",
            observacionSegErr: "",
            idClienteSegErr: "",
            idDomicilioClienteSegErr: "",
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
                    remolqueFullSegErr: "",
                    aseguraContenedorSegErr: "",
                    fechaCoberturaSegErr: "",
                    horaCoberturaSegErr: "",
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
                    idEmbarqueSegErr: "",
                    tieneGpsSegErr: "",
                    idTrasladoSegErr: "",
                    paisOrigenSegErr: "",
                    referenciaSegErr: "",
                    paisOrigenCoberturaSegErr: "",
                    paisDestinoCoberturaSegErr: "",
                    estadoOrigenCoberturaSegErr: "",
                    estadoDestinoCoberturaSegErr: "",
                    municipioOrigenCoberturaSegErr: "",
                    municipioDestinoCoberturaSegErr: "",
                    mercanciaSegErr: "",
                    idMercanciaSegErr: "",
                    idEmpaqueSegErr: "",
                    fechaLlegadaSegErr: "",
                    idMonedaSegErr: "",
                    costoEmbarqueSegErr: "",
                    estadoEmbarqueSegErr: "",
                    seguroContratadoSegErr: "",
                    observacionSegErr: "",
                    idClienteSegErr: "",
                    idDomicilioClienteSegErr: "",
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
                remolqueFullSegErr: "",
                aseguraContenedorSegErr: "",
                fechaCoberturaSegErr: "",
                horaCoberturaSegErr: "",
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
                idEmbarqueSegErr: "",
                tieneGpsSegErr: "",
                idTrasladoSegErr: "",
                paisOrigenSegErr: "",
                referenciaSegErr: "",
                paisOrigenCoberturaSegErr: "",
                paisDestinoCoberturaSegErr: "",
                estadoOrigenCoberturaSegErr: "",
                estadoDestinoCoberturaSegErr: "",
                municipioOrigenCoberturaSegErr: "",
                municipioDestinoCoberturaSegErr: "",
                mercanciaSegErr: "",
                idMercanciaSegErr: "",
                idEmpaqueSegErr: "",
                fechaLlegadaSegErr: "",
                idMonedaSegErr: "",
                costoEmbarqueSegErr: "",
                estadoEmbarqueSegErr: "",
                seguroContratadoSegErr: "",
                observacionSegErr: "",
                idClienteSegErr: "",
                idDomicilioClienteSegErr: "",
            }; 
            setErrorMessages(sinError); 
            return true;

        }
    };

    const filterPaisOrigen = useMemo(() => {
        if (!queryPaisOrigen) return paises;
        return paises.filter(p =>
            p.nomPais?.toUpperCase().includes(queryPaisOrigen.toUpperCase())
        );
    }, [queryPaisOrigen, paises]);

    const selectPaisOrigen = (valor:any) => {
        setPaisOrigenSeg(valor);
        setQueryPaisOrigen(valor);
    }; 

    const filterPaisOrigenCobertura = useMemo(() => {
        if (!queryPaisOrigenCobertura) return paises;
        return paises.filter(p =>
            p.nomPais?.toUpperCase().includes(queryPaisOrigenCobertura.toUpperCase())
        );
    }, [queryPaisOrigenCobertura, paises]);

    const selectPaisOrigenCobertura = (valor:any) => {
        setPaisOrigenCoberturaSeg(valor);
        setQueryPaisOrigenCobertura(valor);
    }; 

    const filterEstadoOrigenCobertura = useMemo(() => {
        if (!queryEstadoOrigenCobertura) return estados;
        return estados.filter(p =>
            p.nomEstado?.toUpperCase().includes(queryEstadoOrigenCobertura.toUpperCase())
        );
    }, [queryEstadoOrigenCobertura, estados]);

    const selectEstadoOrigenCobertura = (valor:any) => {
        setEstadoOrigenCoberturaSeg(valor);
        setQueryEstadoOrigenCobertura(valor);
    }; 

    const filterMunicipioOrigenCobertura = useMemo(() => {
        if (!queryMunicipioOrigenCobertura) return municipios;
        return municipios.filter(p =>
            p.nomMunicipio?.toUpperCase().includes(queryMunicipioOrigenCobertura.toUpperCase())
        );
    }, [queryMunicipioOrigenCobertura, municipios]);

    const selectMunicipioOrigenCobertura = (valor:any) => {
        setMunicipioOrigenCoberturaSeg(valor);
        setQueryMunicipioOrigenCobertura(valor);
    }; 

    const filterPaisDestinoCobertura = useMemo(() => {
        if (!queryPaisDestinoCobertura) return paises;
        return paises.filter(p =>
            p.nomPais?.toUpperCase().includes(queryPaisDestinoCobertura.toUpperCase())
        );
    }, [queryPaisDestinoCobertura, paises]);

    const selectPaisDestinoCobertura = (valor:any) => {
        setPaisDestinoCoberturaSeg(valor);
        setQueryPaisDestinoCobertura(valor);
    }; 

    const filterEstadoDestinoCobertura = useMemo(() => {
        if (!queryEstadoDestinoCobertura) return estados;
        return estados.filter(p =>
            p.nomEstado?.toUpperCase().includes(queryEstadoDestinoCobertura.toUpperCase())
        );
    }, [queryEstadoDestinoCobertura, estados]);

    const selectEstadoDestinoCobertura = (valor:any) => {
        setEstadoDestinoCoberturaSeg(valor);
        setQueryEstadoDestinoCobertura(valor);
    }; 

    const filterMunicipioDestinoCobertura = useMemo(() => {
        if (!queryMunicipioDestinoCobertura) return municipios;
        return municipios.filter(p =>
            p.nomMunicipio?.toUpperCase().includes(queryMunicipioDestinoCobertura.toUpperCase())
        );
    }, [queryMunicipioDestinoCobertura, municipios]);

    const selectMunicipioDestinoCobertura = (valor:any) => {
        setMunicipioDestinoCoberturaSeg(valor);
        setQueryMunicipioDestinoCobertura(valor);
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
            getBeneficiariosClienteBase(idClienteBaseSeg);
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
    const closeModalMonedas=()=>{
        setIsModalOpenMonedas(false);
        getMonedas();
    }
    
    /* ABRIMOS LA VENTANA MODAL DE MONEDAS*/
    const openAddModalMonedas = (e:React.FormEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsModalOpenMonedas(true);
    }; 
    
    /* CERRAMOS LA VENTANA MODAL DE CLIENTES */
    const closeModalClientes=()=>{
        setIsModalOpenClientes(false);
        if(userNew.idPerfilU!==3){
            getClientesClienteBase(idClienteBaseSeg);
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

        /* const error: ErrorMessage = {
            idClienteBaseSegErr:"",
            idBeneficiarioSegErr: "",
            nomBeneficiarioDosSegErr: "",
            numGuiaSegErr: "",
            remolqueFullSegErr: "",
            aseguraContenedorSegErr: "",
            fechaCoberturaSegErr: "",
            horaCoberturaSegErr: "",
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
            idEmbarqueSegErr: "",
            tieneGpsSegErr: "",
            idTrasladoSegErr: "",
            paisOrigenSegErr: "",
            referenciaSegErr: "",
            paisOrigenCoberturaSegErr: "",
            paisDestinoCoberturaSegErr: "",
            estadoOrigenCoberturaSegErr: "",
            estadoDestinoCoberturaSegErr: "",
            municipioOrigenCoberturaSegErr: "",
            municipioDestinoCoberturaSegErr: "",
            mercanciaSegErr: "",
            idMercanciaSegErr: "",
            idEmpaqueSegErr: "",
            fechaLlegadaSegErr: "",
            idMonedaSegErr: "",
            costoEmbarqueSegErr: "",
            estadoEmbarqueSegErr: "",
            seguroContratadoSegErr: "",
            observacionSegErr: "",
            idClienteSegErr: "",
            idDomicilioClienteSegErr: "",
        }; */

        if (idClienteSeg==-1){
            //error.idClienteSegErr = "Campo obligatorio";
            errorMessage.idClienteSegErr = "Campo obligatorio";
            //setErrorMessages(error);
            setErrorMessages(errorMessage);
        } else{
            /* const sinError: ErrorMessage = {
                idClienteBaseSegErr:"",
                idBeneficiarioSegErr: "",
                nomBeneficiarioDosSegErr: "",
                numGuiaSegErr: "",
                remolqueFullSegErr: "",
                aseguraContenedorSegErr: "",
                fechaCoberturaSegErr: "",
                horaCoberturaSegErr: "",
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
                idEmbarqueSegErr: "",
                tieneGpsSegErr: "",
                idTrasladoSegErr: "",
                paisOrigenSegErr: "",
                referenciaSegErr: "",
                paisOrigenCoberturaSegErr: "",
                paisDestinoCoberturaSegErr: "",
                estadoOrigenCoberturaSegErr: "",
                estadoDestinoCoberturaSegErr: "",
                municipioOrigenCoberturaSegErr: "",
                municipioDestinoCoberturaSegErr: "",
                mercanciaSegErr: "",
                idMercanciaSegErr: "",
                idEmpaqueSegErr: "",
                fechaLlegadaSegErr: "",
                idMonedaSegErr: "",
                costoEmbarqueSegErr: "",
                estadoEmbarqueSegErr: "",
                seguroContratadoSegErr: "",
                observacionSegErr: "",
                idClienteSegErr: "",
                idDomicilioClienteSegErr: "",
            }; */

            errorMessage.idClienteSegErr = "";
            //setErrorMessages(sinError);
            setErrorMessages(errorMessage);

            setIsModalOpenDomiciliosClientes(true);
        }
        
    }; 

    const handleVerificarModelo = (numContenedor:number) => {
        /* const error: ErrorMessage = {
            idClienteBaseSegErr:"",
            idBeneficiarioSegErr: "",
            nomBeneficiarioDosSegErr: "",
            numGuiaSegErr: "",
            remolqueFullSegErr: "",
            aseguraContenedorSegErr: "",
            fechaCoberturaSegErr: "",
            horaCoberturaSegErr: "",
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
            idEmbarqueSegErr: "",
            tieneGpsSegErr: "",
            idTrasladoSegErr: "",
            paisOrigenSegErr: "",
            referenciaSegErr: "",
            paisOrigenCoberturaSegErr: "",
            paisDestinoCoberturaSegErr: "",
            estadoOrigenCoberturaSegErr: "",
            estadoDestinoCoberturaSegErr: "",
            municipioOrigenCoberturaSegErr: "",
            municipioDestinoCoberturaSegErr: "",
            mercanciaSegErr: "",
            idMercanciaSegErr: "",
            idEmpaqueSegErr: "",
            fechaLlegadaSegErr: "",
            idMonedaSegErr: "",
            costoEmbarqueSegErr: "",
            estadoEmbarqueSegErr: "",
            seguroContratadoSegErr: "",
            observacionSegErr: "",
            idClienteSegErr: "",
            idDomicilioClienteSegErr: "",
        }; */

        if (numContenedor<anoActual-29 || numContenedor>anoActual){
            //error.modeloSegErr = "Modelo incorrecto";
            errorMessage.modeloSegErr = "Modelo incorrecto";
            //setErrorMessages(error);
            setErrorMessages(errorMessage);
        }else{
            /* const sinError: ErrorMessage = {

            idClienteBaseSegErr:"",
            idBeneficiarioSegErr: "",
            nomBeneficiarioDosSegErr: "",
            numGuiaSegErr: "",
            remolqueFullSegErr: "",
            aseguraContenedorSegErr: "",
            fechaCoberturaSegErr: "",
            horaCoberturaSegErr: "",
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
            idEmbarqueSegErr: "",
            tieneGpsSegErr: "",
            idTrasladoSegErr: "",
            paisOrigenSegErr: "",
            referenciaSegErr: "",
            paisOrigenCoberturaSegErr: "",
            paisDestinoCoberturaSegErr: "",
            estadoOrigenCoberturaSegErr: "",
            estadoDestinoCoberturaSegErr: "",
            municipioOrigenCoberturaSegErr: "",
            municipioDestinoCoberturaSegErr: "",
            mercanciaSegErr: "",
            idMercanciaSegErr: "",
            idEmpaqueSegErr: "",
            fechaLlegadaSegErr: "",
            idMonedaSegErr: "",
            costoEmbarqueSegErr: "",
            estadoEmbarqueSegErr: "",
            seguroContratadoSegErr: "",
            observacionSegErr: "",
            idClienteSegErr: "",
            idDomicilioClienteSegErr: "",
        }; */

            errorMessage.modeloSegErr = "";
            setErrorMessages(errorMessage);
        }
    };

    const handleClienteBase = (idClienteBase:number) => {
        setIdClienteBaseSeg(idClienteBase);
        getBeneficiariosClienteBase(idClienteBase);
        getClientesClienteBase(idClienteBase);
    };

    const handleCliente = (idCliente:number) => {
        setIdClienteSeg(idCliente);
        getDomiciliosClientes(idCliente);
    };

    const handleSubmit = async (e: { preventDefault: () => void }) => {
        e.preventDefault();

        const isValidTime = verificarTiempoTranscurrido(horaCoberturaSeg);

        const error: ErrorMessage = {
            idClienteBaseSegErr:"",
            idBeneficiarioSegErr: "",
            nomBeneficiarioDosSegErr: "",
            numGuiaSegErr: "",
            remolqueFullSegErr: "",
            aseguraContenedorSegErr: "",
            fechaCoberturaSegErr: "",
            horaCoberturaSegErr: "",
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
            idEmbarqueSegErr: "",
            tieneGpsSegErr: "",
            idTrasladoSegErr: "",
            paisOrigenSegErr: "",
            referenciaSegErr: "",
            paisOrigenCoberturaSegErr: "",
            paisDestinoCoberturaSegErr: "",
            estadoOrigenCoberturaSegErr: "",
            estadoDestinoCoberturaSegErr: "",
            municipioOrigenCoberturaSegErr: "",
            municipioDestinoCoberturaSegErr: "",
            mercanciaSegErr: "",
            idMercanciaSegErr: "",
            idEmpaqueSegErr: "",
            fechaLlegadaSegErr: "",
            idMonedaSegErr: "",
            costoEmbarqueSegErr: "",
            estadoEmbarqueSegErr: "",
            seguroContratadoSegErr: "",
            observacionSegErr: "",
            idClienteSegErr: "",
            idDomicilioClienteSegErr: "",
        };

        /* console.log(aseguraContenedorSeg) */

        if (idClienteBaseSeg==-1 && userNew.idPerfilU!==3) {
            error.idClienteBaseSegErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (idBeneficiarioSeg==-1) {
            error.idBeneficiarioSegErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!numGuiaSeg){
            error.numGuiaSegErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (remolqueFullSeg==-1){
            error.remolqueFullSegErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (aseguraContenedorSeg===-1){
            error.aseguraContenedorSegErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!fechaCoberturaSeg){
            error.fechaCoberturaSegErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!isValidTime){
            return;
        } else if (!nomLineaTransporteSeg){
            error.nomLineaTransporteSegErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (idLineaTransporteSeg==-1){
            error.idLineaTransporteSegErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (idVehiculoSeg==-1){
            error.idVehiculoSegErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!placasSeg){
            error.placasSegErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!marcaSeg){
            error.marcaSegErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!serieSeg){
            error.serieSegErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!colorSeg){
            error.colorSegErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(modeloSeg)<anoActual-29 || Number(modeloSeg)>anoActual){
            error.modeloSegErr = "Modelo incorrecto";
            setErrorMessages(error);
        } else if(aceptoModeloSeg===false){
            error.aceptoModeloSegErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!motorSeg){
            error.motorSegErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!nomChoferSeg){
            error.nomChoferSegErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (idTransporteSeg==-1){
            error.idTransporteSegErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (idEmbarqueSeg==-1){
            error.idEmbarqueSegErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (tieneGpsSeg==-1){
            error.tieneGpsSegErr = "Campo obligatorio";
            setErrorMessages(error);
        }  else if (!idTrasladoSeg){
            error.idTrasladoSegErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (idTrasladoSeg==-1){
            error.idTrasladoSegErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!paisOrigenSeg){
            error.paisOrigenSegErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!referenciaSeg){
            error.referenciaSegErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!paisOrigenCoberturaSeg){
            error.paisOrigenCoberturaSegErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!paisDestinoCoberturaSeg){
            error.paisDestinoCoberturaSegErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!estadoOrigenCoberturaSeg){
            error.estadoOrigenCoberturaSegErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!estadoDestinoCoberturaSeg){
            error.estadoDestinoCoberturaSegErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!municipioOrigenCoberturaSeg){
            error.municipioOrigenCoberturaSegErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!municipioDestinoCoberturaSeg){
            error.municipioDestinoCoberturaSegErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!mercanciaSeg){
            error.mercanciaSegErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (idEmpaqueSeg==-1){
            error.idEmpaqueSegErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!fechaLlegadaSeg){
            error.fechaLlegadaSegErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (idMonedaSeg==-1){
            error.idMonedaSegErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(costoEmbarqueSeg)<1){
            error.costoEmbarqueSegErr = "No puede ser menor a 1";
            setErrorMessages(error);
        } else if (!estadoEmbarqueSeg){
            error.estadoEmbarqueSegErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!seguroContratadoSeg){
            error.seguroContratadoSegErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (idClienteSeg==-1){
            error.idClienteSegErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (idDomicilioClienteSeg==-1){
            error.idDomicilioClienteSegErr = "Campo obligatorio";
            setErrorMessages(error);
        } else{

            const sinError: ErrorMessage = {
                idClienteBaseSegErr:"",
                idBeneficiarioSegErr: "",
                nomBeneficiarioDosSegErr: "",
                numGuiaSegErr: "",
                remolqueFullSegErr: "",
                aseguraContenedorSegErr: "",
                fechaCoberturaSegErr: "",
                horaCoberturaSegErr: "",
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
                idEmbarqueSegErr: "",
                tieneGpsSegErr: "",
                idTrasladoSegErr: "",
                paisOrigenSegErr: "",
                referenciaSegErr: "",
                paisOrigenCoberturaSegErr: "",
                paisDestinoCoberturaSegErr: "",
                estadoOrigenCoberturaSegErr: "",
                estadoDestinoCoberturaSegErr: "",
                municipioOrigenCoberturaSegErr: "",
                municipioDestinoCoberturaSegErr: "",
                mercanciaSegErr: "",
                idMercanciaSegErr: "",
                idEmpaqueSegErr: "",
                fechaLlegadaSegErr: "",
                idMonedaSegErr: "",
                costoEmbarqueSegErr: "",
                estadoEmbarqueSegErr: "",
                seguroContratadoSegErr: "",
                observacionSegErr: "",
                idClienteSegErr: "",
                idDomicilioClienteSegErr: "",
            };

            setErrorMessages(sinError);

            const formSeguroMer = {idClienteBaseSeg,idBeneficiarioSeg,nomBeneficiarioDosSeg,numGuiaSeg,remolqueFullSeg,aseguraContenedorSeg,fechaCoberturaSeg,horaCoberturaSeg,nomLineaTransporteSeg,idLineaTransporteSeg,idVehiculoSeg,placasSeg,marcaSeg,serieSeg,colorSeg,modeloSeg,aceptoModeloSeg,motorSeg,nomChoferSeg,idTransporteSeg,idEmbarqueSeg,tieneGpsSeg,idTrasladoSeg,paisOrigenSeg,referenciaSeg,paisOrigenCoberturaSeg,paisDestinoCoberturaSeg,estadoOrigenCoberturaSeg,estadoDestinoCoberturaSeg,municipioOrigenCoberturaSeg,municipioDestinoCoberturaSeg,mercanciaSeg,idMercanciaSeg,idEmpaqueSeg,fechaLlegadaSeg,idMonedaSeg,costoEmbarqueSeg,estadoEmbarqueSeg,seguroContratadoSeg,medidaSeguridadSeg,observacionSeg,idClienteSeg,idDomicilioClienteSeg,idCertificadoSeg,idTipoSeguroSeg}
        
            if(seguroMerToEdit?.idSeguro){
            await updateSeguro(seguroMerToEdit.idSeguro,formSeguroMer);
            }else{
            await addSeguro(inputs,formSeguroMer);
            }
            onClose();

        }
    };

    useEffect(() => {
        //CARGAMOS LA LISTA DE REGISTROS 
        getClientesBase();
        getLineasTransporte();
        getVehiculos();
        getTransportes();
        getEmbarques();
        getTraslados();
        getPaises();
        getEstados();
        getMunicipios();
        getEmpaques();
        getMonedas(); 

        if(userNew.idPerfilU===3){
            getBeneficiarios(Number(userNew.idUsuario));
            getClientes(Number(userNew.idUsuario));
        }
    }, [getBeneficiarios,getClientesBase,getLineasTransporte,getVehiculos,getTransportes,getEmbarques,getTraslados,getPaises,getEstados,getMunicipios,getEmpaques,getMonedas,getClientes]);

    useEffect(() => {
        //ACTIVAN LAS ALERTAS DE MENSAJES DE ACCION 
        if(alert){
        const timer=setTimeout(() => {
        clearAlert();
        }, 3000);
        return ()=> clearTimeout(timer);
        }
    }, [alert, clearAlert]);

    /* useEffect(()=>{
        //CARGAMOS LA LISTA DE REGISTROS 
        getClientesBase();
        getLineasTransporte();
        getVehiculos();
        getTransportes();
        getEmbarques();
        getTraslados();
        getPaises();
        getEstados();
        getMunicipios();
        getEmpaques();
        getMonedas(); 

        if(userNew.idPerfilU===3){
            getBeneficiarios(Number(userNew.idUsuario));
            getClientes(Number(userNew.idUsuario));
        }

        //ACTIVAN LAS ALERTAS DE MENSAJES DE ACCION 
        if(alert){
        const timer=setTimeout(() => {
        clearAlert();
        }, 3000);
        return ()=> clearTimeout(timer);
        }
    },[getBeneficiarios,getClientesBase,getLineasTransporte,getVehiculos,getTransportes,getEmbarques,getTraslados,getPaises,getEstados,getMunicipios,getEmpaques,getMonedas,getClientes,alert,clearAlert]); */

    return (
        <>
        <div>
            <form noValidate onSubmit={handleSubmit}>
                {userNew.idPerfilU===3
                    ? ''
                    : ( <div className="grid grid-cols-12 gap-6 pb-5">
    
                            <div className="md:col-span-11 col-span-12">
                                <label htmlFor="" className="mb-2 block capitalize text-black">
                                    <span className="text-red-500">*</span>Cliente base:
                                </label>
                                <Select
                                    id="idClienteBaseSeg"
                                    className="select-md"
                                    name="idClienteBaseSeg"
                                    onChange={(e)=>handleClienteBase(Number(e.target.value))}
                                    value={idClienteBaseSeg}
                                >
                                    <option value="-1">-Selecciona un Cliente base-</option>
                                    {clientesBase.map((item) => [
                                        <option key={item.idClienteBase} value={item.idClienteBase}>{item.nomClienteBase}</option>
                                    ])}
                                </Select>
                                    <span className="text-red-500">{errorMessages.idClienteBaseSegErr}</span>
                            </div>
            
                            <div className="sm:col-span-1 col-span-12">
                                <button title="Agregar un cliente base" className="hover:text-primary pt-8"  onClick={openAddModalClientesBase}>
                                <Icon icon='ic:baseline-add-circle' className="text-base me-1" width={30} />
                                </button>
                            </div>
    
                        </div>
                    )
                }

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
                        <Select
                            id="idBeneficiarioSeg"
                            className="select-md"
                            name="idBeneficiarioSeg"
                            onChange={(e)=>setIdBeneficiarioSeg(Number(e.target.value))}
                            value={idBeneficiarioSeg}
                        >
                            <option value="-1">-Selecciona un beneficiario-</option>
                            {beneficiarios.map((item) => [
                                <option key={item.idBeneficiario} value={item.idBeneficiario}>{item.nomBeneficiario}</option>
                            ])}
                        </Select>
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

                    <div className="md:col-span-6 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>No. de Guia / BL / Pedimento / Factura (Capture almenos uno de esos datos):
                        </label>
                        <TextInput
                            name="numGuiaSeg"
                            className="form-control"
                            type="text"
                            onChange={(e)=>setNumGuiaSeg(e.target.value.toUpperCase())}
                            value={numGuiaSeg}
                            maxLength={60}
                            required
                        />
                        <span className="text-red-500">{errorMessages.numGuiaSegErr}</span>
                    </div>

                    <div className="md:col-span-6 col-span-12">

                        {/* <RadioGroup defaultValue={1} value={remolqueFullSeg}  onChange={handleRemolqueFull}> */}
                            <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>¿Es un doble remolque (Carga full)?:
                            </label>
                            <div className="grid grid-cols-12 items-center gap-[1.875rem]">
                            <div className="md:col-span-6 col-span-12  flex items-center gap-2">
                                <Radio id="si" name="remolque" value="1" checked={remolqueFullSeg===1}   onChange={(e) => setRemolqueFullSeg(Number(e.target.value))} />
                                <Label htmlFor="si">Si</Label>
                                
                            </div>
                            <div className="md:col-span-6 col-span-12  flex items-center gap-2">
                                <Radio id="no" name="remolque" value="2" checked={remolqueFullSeg===2}   onChange={(e) => setRemolqueFullSeg(Number(e.target.value))} />
                                <Label htmlFor="no">No</Label>
                            </div>
                            </div> 
                        {/* </RadioGroup> */}
                        
                        <span className="text-red-500">{errorMessages.remolqueFullSegErr}</span>
                    </div>

                    <div className="md:col-span-4 col-span-12">
                        {/* <RadioGroup value={aseguraContenedorSeg} onChange={(e:any)=>setAseguraContenedorSeg(e.target.value.toUpperCase())}> */}
                            <label htmlFor="" className="mb-2 block capitalize text-black">
                                <span className="text-red-500">*</span>¿Además de la carga se asegura el contenedor?:
                            </label>
                            <div className="grid grid-cols-12 items-center gap-[1.875rem]">
                                <div className="md:col-span-6 col-span-12  flex items-center gap-2">
                                    <Radio id="si" name="aseguraContenedor" value="1" checked={aseguraContenedorSeg===1}   onChange={(e) => setAseguraContenedorSeg(Number(e.target.value))}  />
                                    <Label htmlFor="si">Si</Label>
                                </div>
                                <div className="md:col-span-6 col-span-12  flex items-center gap-2">
                                    <Radio id="no" name="aseguraContenedor" value="2" checked={aseguraContenedorSeg===2}   onChange={(e) => setAseguraContenedorSeg(Number(e.target.value))}  />
                                    <Label htmlFor="no">No</Label>
                                </div>
                            </div>
                        {/* </RadioGroup> */}
                        <span className="text-red-500">{errorMessages.aseguraContenedorSegErr}</span>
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
                            min={today}
                            value={fechaCoberturaSeg}
                            required
                        />
                        <span className="text-red-500">{errorMessages.fechaCoberturaSegErr}</span>
                    </div>

                    <div className="md:col-span-4 col-span-12">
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

                    <div className="md:col-span-12 col-span-12">
                        <Alert
                            color="error"
                            icon={HiInformationCircle}
                            className="rounded-md"
                            >
                            <span className="font-medium">NOTA: Es importante resaltar que si este embarque ya comenzo su recorrido previo a esta solicitud, se anulara el presente documento.</span>
                        </Alert>
                    </div>

                </div>

                <Tabs aria-label="Tabs with underline" variant="underline">

                    <Tabs.Item
                    active
                    title="Contenedores"
                    icon={() => <Icon icon="ic:round-featured-play-list" height={20} />}
                    >
                        <TableContenedorSeguroMer />
                    </Tabs.Item>

                    <Tabs.Item
                    title="Cajas / otro (seca o refrigerada)"
                    icon={() => <Icon icon="ic:baseline-local-shipping" height={20} />}
                    >
                        <TableCajaSeguroMer />
                    </Tabs.Item>
                </Tabs>

                <div className="grid grid-cols-12 gap-6">

                    <div className="md:col-span-12 col-span-12">
                        <Alert
                            color="primary"
                            icon={HiInformationCircle}
                            className="rounded-md"
                            >
                            <span className="font-medium">Datos de la linea del transportista</span>
                        </Alert>
                    </div>

                    <div className="md:col-span-6 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Nombre de la linea transportista:
                        </label>
                        <TextInput
                            name="nomLineaTransporteSeg"
                            className="form-control"
                            type="text"
                            onChange={(e)=>setNomLineaTransporteSeg(e.target.value.toUpperCase())}
                            value={nomLineaTransporteSeg}
                            maxLength={60}
                            required
                        />
                        <span className="text-red-500">{errorMessages.nomLineaTransporteSegErr}</span>
                    </div>

                    <div className="md:col-span-5 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Tipo de linea transportista:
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
                            <span className="text-red-500">*</span>Tipo de vehículo:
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

                    <div className="md:col-span-3 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Placa:
                        </label>
                        <TextInput
                            name="placasSeg"
                            className="form-control"
                            type="text"
                            onChange={(e)=>setPlacasSeg(e.target.value.toUpperCase())}
                            value={placasSeg}
                            maxLength={60}
                            required
                        />
                        <span className="text-red-500">{errorMessages.placasSegErr}</span>
                    </div>

                    <div className="md:col-span-3 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Marca:
                        </label>
                        <TextInput
                            name="marcaSeg"
                            className="form-control"
                            type="text"
                            onChange={(e)=>setMarcaSeg(e.target.value.toUpperCase())}
                            value={marcaSeg}
                            maxLength={60}
                            required
                        />
                        <span className="text-red-500">{errorMessages.marcaSegErr}</span>
                    </div>

                    <div className="md:col-span-3 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Serie:
                        </label>
                        <TextInput
                            name="serieSeg"
                            className="form-control"
                            type="text"
                            onChange={(e)=>setSerieSeg(e.target.value.toUpperCase())}
                            value={serieSeg}
                            maxLength={60}
                            required
                        />
                        <span className="text-red-500">{errorMessages.serieSegErr}</span>
                    </div>

                    <div className="md:col-span-3 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Color:
                        </label>
                        <TextInput
                            name="colorSeg"
                            className="form-control"
                            type="text"
                            onChange={(e)=>setColorSeg(e.target.value.toUpperCase())}
                            value={colorSeg}
                            maxLength={60}
                            required
                        />
                        <span className="text-red-500">{errorMessages.colorSegErr}</span>
                    </div>

                    <div className="md:col-span-3 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Modelo:
                        </label>
                        <TextInput
                            name="modeloSeg"
                            className="form-control"
                            type="number"
                            onChange={(e)=>setModeloSeg(e.target.value)}
                            onBlur={(e)=>handleVerificarModelo(Number(e.target.value))}
                            value={modeloSeg}
                            maxLength={60}
                            required
                        />
                        <span className="text-red-500">{errorMessages.modeloSegErr}</span>
                    </div>

                    <div className="md:col-span-3 col-span-12">
                        <div className="flex items-center space-x-2 pt-5">
                            <Checkbox 
                                id="aceptoModeloSeg" 
                                onChange={(e)=>setAceptoModeloSeg(e.target.checked)}
                                checked={aceptoModeloSeg}
                            />
                            <label htmlFor="aceptoModeloSeg" className="text-ld text-red-500">
                            Acepto que el modelo del vehículo que transportara la carga no es mayor a 29 años.
                            </label>
                        </div>
                        <span className="text-red-500">{errorMessages.aceptoModeloSegErr}</span>
                    </div>

                    <div className="md:col-span-3 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Motor:
                        </label>
                        <TextInput
                            name="motorSeg"
                            className="form-control"
                            type="text"
                            onChange={(e)=>setMotorSeg(e.target.value.toUpperCase())}
                            value={motorSeg}
                            maxLength={60}
                            required
                        />
                        <span className="text-red-500">{errorMessages.motorSegErr}</span>
                    </div>

                    <div className="md:col-span-9 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Nombre del chofer:
                        </label>
                        <TextInput
                            name="nomChoferSeg"
                            className="form-control"
                            type="text"
                            onChange={(e)=>setNomChoferSeg(e.target.value.toUpperCase())}
                            value={nomChoferSeg}
                            maxLength={60}
                            required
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

                    <div className="md:col-span-4 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Medio de transporte:
                        </label>
                        <Select
                            id="idTransporteSeg"
                            className="select-md"
                            name="idTransporteSeg"
                            onChange={(e)=>setIdTransporteSeg(Number(e.target.value))}
                            value={idTransporteSeg}
                        >
                            <option value="-1">-Selecciona linea de transporte-</option>
                            {transportes.map((item) => [
                                <option key={item.idTransporte} value={item.idTransporte}>{item.nomTransporte}</option>
                            ])}
                        </Select>
                        <span className="text-red-500">{errorMessages.idTransporteSegErr}</span>
                    </div>

                    <div className="md:col-span-4 col-span-12">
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

                    <div className="md:col-span-4 col-span-12">
                        {/* <RadioGroup value={tieneGpsSeg} onChange={(e:any)=>setTieneGpsSeg(e.target.value.toUpperCase())}> */}
                            <label htmlFor="" className="mb-2 block capitalize text-black">
                                <span className="text-red-500">*</span>¿Cuenta con GPS?:
                            </label>
                            <div className="grid grid-cols-12 items-center gap-[1.875rem]">
                            <div className="md:col-span-6 col-span-12  flex items-center gap-2">
                                <Radio id="si" name="gps" value="1" checked={tieneGpsSeg===1}   onChange={(e) => setTieneGpsSeg(Number(e.target.value))} />
                                <Label htmlFor="si">Si</Label>
                            </div>
                            <div className="md:col-span-6 col-span-12  flex items-center gap-2">
                                <Radio id="no" name="gps" value="2" checked={tieneGpsSeg===2}   onChange={(e) => setTieneGpsSeg(Number(e.target.value))} />
                                <Label htmlFor="no">No</Label>
                            </div>
                            </div>
                        {/* </RadioGroup> */}
                        <span className="text-red-500">{errorMessages.tieneGpsSegErr}</span>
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

                        <div className="max-w-sm">
                        <Combobox
                        value={paisOrigenSeg}
                        onChange={(value) => setPaisOrigenSeg(value || '')}
                        /* onClose={() => setQueryPaisOrigen("")} */
                        >
                            <div className="relative">
                                <ComboboxInput
                                className={clsx(
                                    "w-full ui-form-control rounded-md p-2 text-black",
                                    "focus:outline-none focus:dark:ring-2 focus:dark:ring-white/25"
                                )}
                                displayValue={(paisOrigen: any) => paisOrigen || queryPaisOrigen}
                                onChange={(event) => selectPaisOrigen(event.target.value.toUpperCase())}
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
                                {filterPaisOrigen.map((paisOrigen) => (
                                <ComboboxOption
                                    key={paisOrigen.idPais}
                                    value={paisOrigen.nomPais}
                                    className="group flex cursor-pointer ui-dropdown-item bg-hover dark:bg-hover hover:text-primary text-primary dark:text-primary data-[focus]:bg-hover data-[focus]:text-primary"
                                >
                                    <Icon
                                    icon="solar:check-read-linear"
                                    className="invisible  group-data-[paisOrigenSeg]:visible"
                                    height={20}
                                    />
                                    <div className="text-sm text-ld hover:text-primary data-[focus]:text-primary">
                                    {paisOrigen.nomPais}
                                    </div>
                                </ComboboxOption>
                                ))}
                            </ComboboxOptions>
                            </Combobox>
                        </div>
                        <span className="text-red-500">{errorMessages.paisOrigenSegErr}</span>

                    </div>

                    <div className="md:col-span-4 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Referencia:
                        </label>
                        <TextInput
                            name="referenciaSeg"
                            className="form-control"
                            type="text"
                            onChange={(e)=>setReferenciaSeg(e.target.value.toUpperCase())}
                            value={referenciaSeg}
                            maxLength={60}
                            required
                        />
                        <span className="text-red-500">{errorMessages.referenciaSegErr}</span>
                    </div>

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
                                    onChange={(value) => setPaisOrigenCoberturaSeg(value || '')}
                                    /* onClose={() => setQueryPaisOrigenCobertura("")} */
                                    >
                                        <div className="relative">
                                            <ComboboxInput
                                            className={clsx(
                                                "w-full ui-form-control rounded-md p-2 text-black",
                                                "focus:outline-none focus:dark:ring-2 focus:dark:ring-white/25"
                                            )}
                                            displayValue={(paisOrigenCobertura: any) => paisOrigenCobertura || queryPaisOrigenCobertura}
                                            onChange={(event) => selectPaisOrigenCobertura(event.target.value.toUpperCase())}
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
                                            {filterPaisOrigenCobertura.map((paisOrigenCobertura) => (
                                            <ComboboxOption
                                                key={paisOrigenCobertura.idPais}
                                                value={paisOrigenCobertura.nomPais}
                                                className="group flex cursor-pointer ui-dropdown-item bg-hover dark:bg-hover hover:text-primary text-primary dark:text-primary data-[focus]:bg-hover data-[focus]:text-primary"
                                            >
                                                <Icon
                                                icon="solar:check-read-linear"
                                                className="invisible  group-data-[paisOrigenCoberturaSeg]:visible"
                                                height={20}
                                                />
                                                <div className="text-sm text-ld hover:text-primary data-[focus]:text-primary">
                                                {paisOrigenCobertura.nomPais}
                                                </div>
                                            </ComboboxOption>
                                            ))}
                                        </ComboboxOptions>
                                    </Combobox>
                                    <span className="text-red-500">{errorMessages.paisOrigenCoberturaSegErr}</span>
                                    
                                </div>                                   

                                <div className="md:col-span-12 col-span-12 pt-3">
                                    <label htmlFor="" className="mb-2 block capitalize text-black">
                                        <span className="text-red-500">*</span>Estado:
                                    </label>

                                    <Combobox
                                    value={estadoOrigenCoberturaSeg}
                                    onChange={(value) => setEstadoOrigenCoberturaSeg(value || '')}
                                    /* onClose={() => setQueryPaisOrigenCobertura("")} */
                                    >
                                        <div className="relative">
                                            <ComboboxInput
                                            className={clsx(
                                                "w-full ui-form-control rounded-md p-2 text-black",
                                                "focus:outline-none focus:dark:ring-2 focus:dark:ring-white/25"
                                            )}
                                            displayValue={(estadoOrigenCobertura: any) => estadoOrigenCobertura || queryEstadoOrigenCobertura}
                                            onChange={(event) => selectEstadoOrigenCobertura(event.target.value.toUpperCase())}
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
                                            {filterEstadoOrigenCobertura.map((estadoOrigenCobertura) => (
                                            <ComboboxOption
                                                key={estadoOrigenCobertura.idEstado}
                                                value={estadoOrigenCobertura.nomEstado}
                                                className="group flex cursor-pointer ui-dropdown-item bg-hover dark:bg-hover hover:text-primary text-primary dark:text-primary data-[focus]:bg-hover data-[focus]:text-primary"
                                            >
                                                <Icon
                                                icon="solar:check-read-linear"
                                                className="invisible  group-data-[estadoOrigenCoberturaSeg]:visible"
                                                height={20}
                                                />
                                                <div className="text-sm text-ld hover:text-primary data-[focus]:text-primary">
                                                {estadoOrigenCobertura.nomEstado}
                                                </div>
                                            </ComboboxOption>
                                            ))}
                                        </ComboboxOptions>
                                    </Combobox>
                                    <span className="text-red-500">{errorMessages.estadoOrigenCoberturaSegErr}</span>

                                </div>

                                <div className="md:col-span-12 col-span-12 pt-3">
                                    <label htmlFor="" className="mb-2 block capitalize text-black">
                                        <span className="text-red-500">*</span>Población, municipio o delegación:
                                    </label>

                                    <Combobox
                                    value={municipioOrigenCoberturaSeg}
                                    onChange={(value) => setMunicipioOrigenCoberturaSeg(value || '')}
                                    /* onClose={() => setQueryPaisOrigenCobertura("")} */
                                    >
                                        <div className="relative">
                                            <ComboboxInput
                                            className={clsx(
                                                "w-full ui-form-control rounded-md p-2 text-black",
                                                "focus:outline-none focus:dark:ring-2 focus:dark:ring-white/25"
                                            )}
                                            displayValue={(municipioOrigenCobertura: any) => municipioOrigenCobertura || queryMunicipioOrigenCobertura}
                                            onChange={(event) => selectMunicipioOrigenCobertura(event.target.value.toUpperCase())}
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
                                            {filterMunicipioOrigenCobertura.map((municipioOrigenCobertura) => (
                                            <ComboboxOption
                                                key={municipioOrigenCobertura.idMunicipio}
                                                value={municipioOrigenCobertura.nomMunicipio}
                                                className="group flex cursor-pointer ui-dropdown-item bg-hover dark:bg-hover hover:text-primary text-primary dark:text-primary data-[focus]:bg-hover data-[focus]:text-primary"
                                            >
                                                <Icon
                                                icon="solar:check-read-linear"
                                                className="invisible  group-data-[municipioOrigenCoberturaSeg]:visible"
                                                height={20}
                                                />
                                                <div className="text-sm text-ld hover:text-primary data-[focus]:text-primary">
                                                {municipioOrigenCobertura.nomMunicipio}
                                                </div>
                                            </ComboboxOption>
                                            ))}
                                        </ComboboxOptions>
                                    </Combobox>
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
                                        onChange={(value) => setPaisDestinoCoberturaSeg(value || '')}
                                        /* onClose={() => setQueryPaisDestinoCobertura("")} */
                                        >
                                            <div className="relative">
                                                <ComboboxInput
                                                className={clsx(
                                                    "w-full ui-form-control rounded-md p-2 text-black",
                                                    "focus:outline-none focus:dark:ring-2 focus:dark:ring-white/25"
                                                )}
                                                displayValue={(paisDestinoCobertura: any) => paisDestinoCobertura || queryPaisDestinoCobertura}
                                                onChange={(event) => selectPaisDestinoCobertura(event.target.value.toUpperCase())}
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
                                                {filterPaisDestinoCobertura.map((paisDestinoCobertura) => (
                                                <ComboboxOption
                                                    key={paisDestinoCobertura.idPais}
                                                    value={paisDestinoCobertura.nomPais}
                                                    className="group flex cursor-pointer ui-dropdown-item bg-hover dark:bg-hover hover:text-primary text-primary dark:text-primary data-[focus]:bg-hover data-[focus]:text-primary"
                                                >
                                                    <Icon
                                                    icon="solar:check-read-linear"
                                                    className="invisible  group-data-[paisDestinoCoberturaSeg]:visible"
                                                    height={20}
                                                    />
                                                    <div className="text-sm text-ld hover:text-primary data-[focus]:text-primary">
                                                    {paisDestinoCobertura.nomPais}
                                                    </div>
                                                </ComboboxOption>
                                                ))}
                                            </ComboboxOptions>
                                    </Combobox>
                                    <span className="text-red-500">{errorMessages.paisDestinoCoberturaSegErr}</span>
                                </div>

                                <div className="md:col-span-12 col-span-12 pt-3">
                                    <label htmlFor="" className="mb-2 block capitalize text-black">
                                        <span className="text-red-500">*</span>Estado:
                                    </label>

                                    <Combobox
                                        value={estadoDestinoCoberturaSeg}
                                        onChange={(value) => setEstadoDestinoCoberturaSeg(value || '')}
                                        /* onClose={() => setQueryPaisDestinoCobertura("")} */
                                        >
                                            <div className="relative">
                                                <ComboboxInput
                                                className={clsx(
                                                    "w-full ui-form-control rounded-md p-2 text-black",
                                                    "focus:outline-none focus:dark:ring-2 focus:dark:ring-white/25"
                                                )}
                                                displayValue={(estadoDestinoCobertura: any) => estadoDestinoCobertura || queryEstadoDestinoCobertura}
                                                onChange={(event) => selectEstadoDestinoCobertura(event.target.value.toUpperCase())}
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
                                                {filterEstadoDestinoCobertura.map((estadoDestinoCobertura) => (
                                                <ComboboxOption
                                                    key={estadoDestinoCobertura.idEstado}
                                                    value={estadoDestinoCobertura.nomEstado}
                                                    className="group flex cursor-pointer ui-dropdown-item bg-hover dark:bg-hover hover:text-primary text-primary dark:text-primary data-[focus]:bg-hover data-[focus]:text-primary"
                                                >
                                                    <Icon
                                                    icon="solar:check-read-linear"
                                                    className="invisible  group-data-[estadoDestinoCoberturaSeg]:visible"
                                                    height={20}
                                                    />
                                                    <div className="text-sm text-ld hover:text-primary data-[focus]:text-primary">
                                                    {estadoDestinoCobertura.nomEstado}
                                                    </div>
                                                </ComboboxOption>
                                                ))}
                                            </ComboboxOptions>
                                    </Combobox>
                                    <span className="text-red-500">{errorMessages.estadoDestinoCoberturaSegErr}</span>

                                </div>

                                <div className="md:col-span-12 col-span-12 pt-3">
                                    <label htmlFor="" className="mb-2 block capitalize text-black">
                                        <span className="text-red-500">*</span>Población, municipio o delegación:
                                    </label>

                                    <Combobox
                                        value={municipioDestinoCoberturaSeg}
                                        onChange={(value) => setMunicipioDestinoCoberturaSeg(value || '')}
                                        /* onClose={() => setQueryPaisDestinoCobertura("")} */
                                        >
                                            <div className="relative">
                                                <ComboboxInput
                                                className={clsx(
                                                    "w-full ui-form-control rounded-md p-2 text-black",
                                                    "focus:outline-none focus:dark:ring-2 focus:dark:ring-white/25"
                                                )}
                                                displayValue={(municipioDestinoCobertura: any) => municipioDestinoCobertura || queryMunicipioDestinoCobertura}
                                                onChange={(event) => selectMunicipioDestinoCobertura(event.target.value.toUpperCase())}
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
                                                {filterMunicipioDestinoCobertura.map((municipioDestinoCobertura) => (
                                                <ComboboxOption
                                                    key={municipioDestinoCobertura.idMunicipio}
                                                    value={municipioDestinoCobertura.nomMunicipio}
                                                    className="group flex cursor-pointer ui-dropdown-item bg-hover dark:bg-hover hover:text-primary text-primary dark:text-primary data-[focus]:bg-hover data-[focus]:text-primary"
                                                >
                                                    <Icon
                                                    icon="solar:check-read-linear"
                                                    className="invisible  group-data-[municipioDestinoCoberturaSeg]:visible"
                                                    height={20}
                                                    />
                                                    <div className="text-sm text-ld hover:text-primary data-[focus]:text-primary">
                                                    {municipioDestinoCobertura.nomMunicipio}
                                                    </div>
                                                </ComboboxOption>
                                                ))}
                                            </ComboboxOptions>
                                    </Combobox>
                                    <span className="text-red-500">{errorMessages.municipioDestinoCoberturaSegErr}</span>

                                </div>
                            </CardContent>
                        </Card>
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

                    <div className="md:col-span-4 col-span-12">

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

                            <div className="sm:col-span-2 col-span-12">
                                <button title="Agregar tipo de moneda" className="hover:text-primary pt-8"  onClick={openAddModalMonedas}>
                                <Icon icon='ic:baseline-add-circle' className="text-base me-1" width={30} />
                                </button>
                            </div>

                        </div>

                    </div>

                    <div className="md:col-span-2 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Importe:
                        </label>
                        <TextInput
                            name="costoEmbarqueSeg"
                            className="form-control"
                            type="number"
                            onChange={(e)=>setCostoEmbarqueSeg(e.target.value)}
                            value={costoEmbarqueSeg}
                            maxLength={7}
                            required
                        />
                        <span className="text-red-500">{errorMessages.costoEmbarqueSegErr}</span>
                    </div>

                    <div className="md:col-span-6 col-span-12">
                        <RadioGroup value={estadoEmbarqueSeg} onChange={(e:any)=>setEstadoEmbarqueSeg(e.target.value.toUpperCase())}>
                            <label htmlFor="" className="mb-2 block capitalize text-black">
                                <span className="text-red-500">*</span>¿Se trata de embarques usados, reconstruidos y/o de desperdicio?:
                            </label>
                            <div className="grid grid-cols-12 items-center gap-[1.875rem]">
                            <div className="md:col-span-6 col-span-12  flex items-center gap-2">
                                <Radio id="si" name="estadoEmbarqueSeg" value="Si" />
                                <Label htmlFor="si">Si</Label>
                            </div>
                            <div className="md:col-span-6 col-span-12  flex items-center gap-2">
                                <Radio id="no" name="estadoEmbarqueSeg" value="No" defaultChecked />
                                <Label htmlFor="no">No</Label>
                            </div>
                            </div>
                        </RadioGroup>
                        <span className="text-red-500">{errorMessages.estadoEmbarqueSegErr}</span>
                    </div>

                    <div className="md:col-span-6 col-span-12">
                        {/* <RadioGroup value={seguroContratadoSeg} onChange={(e:any)=>setSeguroContratadoSeg(e.target.value.toUpperCase())}> */}
                            <label htmlFor="" className="mb-2 block capitalize text-black">
                                <span className="text-red-500">*</span>Tipo de cobertura:
                            </label>
                            <div className="grid grid-cols-12 items-center gap-[1.875rem]">
                            <div className="md:col-span-6 col-span-12  flex items-center gap-2">
                                <Radio id="basica" name="seguroContratadoSeg" value="1" checked={seguroContratadoSeg===1} onChange={(e) => setSeguroContratadoSeg(Number(e.target.value))}/>
                                <Label htmlFor="basica">Basica</Label>
                            </div>
                            <div className="md:col-span-6 col-span-12  flex items-center gap-2">
                                <Radio id="todoRiesgo" name="seguroContratadoSeg" value="2" checked={seguroContratadoSeg===2} onChange={(e) => setSeguroContratadoSeg(Number(e.target.value))} />
                                <Label htmlFor="todoRiesgo">Todo riesgo</Label>
                            </div>
                            </div>
                        {/* </RadioGroup> */}
                        <span className="text-red-500">{errorMessages.seguroContratadoSegErr}</span>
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
                                    {item.calleDC}{','}{item.coloniaDC}{','}{item.numExteriorDC}{','}{item.municipioDC}{','}{item.estadoDC}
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
                <Button color={"primary"} className="bg-primary" type="submit">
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

            {/* MODAL PARA AGREGAR EMPAQUES */}
            <Modal show={isModalOpenEmpaques} size="4xl" onClose={closeModalEmpaques} >
                <Modal.Header className="pb-0">Agregar un empaque</Modal.Header>
                <Modal.Body>
                <FormEmpaques onClose={closeModalEmpaques} />
                </Modal.Body>
            </Modal>

            {/* MODAL PARA AGREGAR MONEDA */}
            <Modal show={isModalOpenMonedas} size="4xl" onClose={closeModalMonedas} >
                <Modal.Header className="pb-0">Agregar una moneda</Modal.Header>
                <Modal.Body>
                <FormMonedas onClose={closeModalMonedas} />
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
export default FormSeguroMer;
