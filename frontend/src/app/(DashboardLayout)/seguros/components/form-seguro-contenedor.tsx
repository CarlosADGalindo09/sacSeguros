"use client";
import React, { useEffect, useMemo, useState } from "react";
import {
  Modal,
  Button,
  TextInput,
  Label,
  Select,
  Alert,
  Textarea,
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
import { formatToTime } from "@/app/api/globalFetcher";
import { tipoDataEstado } from "../../types/estado/type-estado";
import { tipoDataMunicipio } from "../../types/municipio/type-municipio";

interface SeguroConFormProp{
    seguroConToEdit?:Omit<tipoDataSeguro,'acciones'> | null;
    onClose:()=>void;
}

interface ErrorMessage {
    idClienteBaseSegErr: string;
    idBeneficiarioSegErr: string;
    nomBeneficiarioDosSegErr: string;
    numGuiaSegErr: string;
    numContenedorSegErr: string;
    idContenedorSegErr: string;
    fechaCoberturaSegErr: string;
    horaCoberturaSegErr: string;
    fechaLlegadaSegErr: string;
    medidaSeguridadSegErr: string;
    idEstadoOrigenCoberturaSegErr: string;
    idMunicipioOrigenCoberturaSegErr: string;
    idEstadoDestinoCoberturaSegErr: string;
    idMunicipioDestinoCoberturaSegErr: string;
    idClienteSegErr: string;
    idDomicilioClienteSegErr: string;
}

const errorMessage: ErrorMessage = {
    idClienteBaseSegErr:"",
    idBeneficiarioSegErr: "",
    nomBeneficiarioDosSegErr: "",
    numGuiaSegErr: "",
    numContenedorSegErr: "",
    idContenedorSegErr: "",
    fechaCoberturaSegErr: "",
    horaCoberturaSegErr: "",
    fechaLlegadaSegErr: "",
    medidaSeguridadSegErr: "",
    idEstadoOrigenCoberturaSegErr: "",
    idMunicipioOrigenCoberturaSegErr: "",
    idEstadoDestinoCoberturaSegErr: "",
    idMunicipioDestinoCoberturaSegErr: "",
    idClienteSegErr: "",
    idDomicilioClienteSegErr: "",
};
    
const sinEstado:tipoDataEstado[] = [{
    idEstado:-1,
    idPaisE:-1,
    nomEstado:'No hay datos'
}];

const sinMunicipio:tipoDataMunicipio[] = [{
    idMunicipio:-1,
    idEstadoM:-1,
    nomMunicipio:'No hay datos'
}];

const FormSeguroCon:React.FC<SeguroConFormProp> = ({onClose,seguroConToEdit}) => {
    const {addSeguro,updateSeguro,clientesBase,getClientesBase,beneficiarios,getBeneficiarios,getBeneficiariosClienteBase,clientes,getClientes,getClientesClienteBase,domiciliosClientes,getDomiciliosClientes,estados,getEstadosContenedor,municipios,getMunicipios,contenedores,carreteras,alert,clearAlert,verifyNumContenedorContenedor}=useSeguroStore();
    const [idClienteBaseSeg,setIdClienteBaseSeg]=useState(seguroConToEdit?.idClienteBaseSeg || -1);
    const [idBeneficiarioSeg,setIdBeneficiarioSeg]=useState(seguroConToEdit?.idBeneficiarioSeg || -1);
    const [nomBeneficiarioDosSeg,setNomBeneficiarioDosSeg]=useState(seguroConToEdit?.nomBeneficiarioDosSeg || '');
    const [fechaLlegadaSeg,setFechaLlegadaSeg]=useState(seguroConToEdit?.fechaLlegadaSeg || '');  
    const [numGuiaSeg,setNumGuiaSeg]=useState(seguroConToEdit?.numGuiaSeg || '');
    const [numContenedorSeg,setNumContenedorSeg]=useState(seguroConToEdit?.numContenedorSeg || '');
    const [idContenedorSeg,setIdContenedorSeg]=useState(seguroConToEdit?.idContenedorSeg || -1);
    const [fechaCoberturaSeg,setFechaCoberturaSeg]=useState(seguroConToEdit?.fechaCoberturaSeg || '');
    const [horaCoberturaSeg,setHoraCoberturaSeg]=useState(seguroConToEdit?.horaCoberturaSeg || '');
    const [medidaSeguridadSeg,setMedidaSeguridadSeg]=useState(seguroConToEdit?.medidaSeguridadSeg || -1);const [idEstadoOrigenCoberturaSeg,setIdEstadoOrigenCoberturaSeg]=useState(seguroConToEdit?.idEstadoOrigenCoberturaSeg || null);
    const [estadoOrigenCoberturaSeg,setEstadoOrigenCoberturaSeg]=useState<tipoDataEstado | null>(null);
    const [idEstadoDestinoCoberturaSeg,setIdEstadoDestinoCoberturaSeg]=useState(seguroConToEdit?.idEstadoDestinoCoberturaSeg || null);
    const [estadoDestinoCoberturaSeg,setEstadoDestinoCoberturaSeg]=useState<tipoDataEstado | null>(null);
    const [idMunicipioOrigenCoberturaSeg,setIdMunicipioOrigenCoberturaSeg]=useState(seguroConToEdit?.idMunicipioOrigenCoberturaSeg || null);  
    const [municipioOrigenCoberturaSeg,setMunicipioOrigenCoberturaSeg]=useState<tipoDataMunicipio | null>(null);  
    const [idMunicipioDestinoCoberturaSeg,setIdMunicipioDestinoCoberturaSeg]=useState(seguroConToEdit?.idMunicipioDestinoCoberturaSeg || null);  
    const [municipioDestinoCoberturaSeg,setMunicipioDestinoCoberturaSeg]=useState<tipoDataMunicipio | null>(null);  
    const [idClienteSeg,setIdClienteSeg]=useState(seguroConToEdit?.idClienteSeg || -1);  
    const [idDomicilioClienteSeg,setIdDomicilioClienteSeg]=useState(seguroConToEdit?.idDomicilioClienteSeg || -1);  
    const [observacionSeg,setObservacionSeg]=useState(seguroConToEdit?.observacionSeg || '');  
    const idTipoSeguroSeg=2;  
    const [errorMessages, setErrorMessages] = useState(errorMessage);
    //EXTRAS
    const [aceptoModeloSeg,setAceptoModeloSeg]=useState(true);  
    const [remolqueFullSeg,setRemolqueFullSeg]=useState(-1);
    const [cargaSobredimensionadaSeg,setCargaSobredimensionadaSeg]=useState(2);
    const [aseguraContenedorSeg,setAseguraContenedorSeg]=useState(-1);
    const [idLineaTransporteSeg,setIdLineaTransporteSeg]=useState(-1);
    const [idVehiculoSeg,setIdVehiculoSeg]=useState(-1);
    const [idTransporteSeg,setIdTransporteSeg]=useState(-1);
    const [idEmbarqueSeg,setIdEmbarqueSeg]=useState(-1);
    const [tieneGpsSeg,setTieneGpsSeg]=useState(true);
    const [idTrasladoSeg,setIdTrasladoSeg]=useState(-1);
    const [idPaisOrigenSeg,setIdPaisOrigenSeg]=useState(-1);
    const [idPaisOrigenCoberturaSeg,setIdPaisOrigenCoberturaSeg]=useState(-1);
    const [idPaisDestinoCoberturaSeg,setIdPaisDestinoCoberturaSeg]=useState(-1);
    const [idMercanciaSeg,setIdMercanciaSeg]=useState(-1);  
    const [idEmpaqueSeg,setIdEmpaqueSeg]=useState(-1);
    const [idMonedaSeg,setIdMonedaSeg]=useState(-1);  
    const [costoEmbarqueSeg,setCostoEmbarqueSeg]=useState(0);
    const [estadoEmbarqueSeg,setEstadoEmbarqueSeg]=useState(-1);  
    const [seguroContratadoSeg,setSeguroContratadoSeg]=useState(2);    
    const [isModalOpenClientesBase,setIsModalOpenClientesBase]=useState(false);   
    const [isModalOpenBeneficiarios,setIsModalOpenBeneficiarios]=useState(false);
    const [isModalOpenClientes,setIsModalOpenClientes]=useState(false);
    const [isModalOpenDomiciliosClientes,setIsModalOpenDomiciliosClientes]=useState(false);
    const [queryidEstadoOrigenCobertura, setQueryidEstadoOrigenCobertura] = useState<string>("");
    const [queryidMunicipioOrigenCobertura, setQueryidMunicipioOrigenCobertura] = useState<string>("");
    const [queryidEstadoDestinoCobertura, setQueryidEstadoDestinoCobertura] = useState<string>("");
    const [queryidMunicipioDestinoCobertura, setQueryidMunicipioDestinoCobertura] = useState<string>("");
    const [estadoOrigenSeleccionado, setEstadoOrigenSeleccionado] = useState<tipoDataEstado[]>(estados?.filter((estado)=>(estado.idPaisE===142)));
    const [municipioOrigenSeleccionado, setMunicipioOrigenSeleccionado] = useState<tipoDataMunicipio[]>(sinMunicipio);
    const [estadoDestinoSeleccionado, setEstadoDestinoSeleccionado] = useState<tipoDataEstado[]>(estados?.filter((estado)=>(estado.idPaisE===142)));
    const [municipioDestinoSeleccionado, setMunicipioDestinoSeleccionado] = useState<tipoDataMunicipio[]>(sinMunicipio);
    const {user}=useSessionStore();
    const userNew=JSON.parse(user);
    /* NUEVO */
    const [inputsNumContenedor, setInputsNumContenedor] = useState([{ id: 1, numContenedorSeg: '', numGuiaSeg: '', idContenedorSeg: '' }]);
    const [nextId, setNextId] = useState(2);
    const today = new Date().toLocaleDateString('en-CA');

    // Función para duplicar el último input
    const duplicarInput = () => {
        const ultimoInput = inputsNumContenedor[inputsNumContenedor.length - 1];
        setInputsNumContenedor([...inputsNumContenedor, { id: nextId, numContenedorSeg: ultimoInput.numContenedorSeg,numGuiaSeg:ultimoInput.numGuiaSeg,idContenedorSeg:ultimoInput.idContenedorSeg }]);
        setNextId(nextId + 1);
    };

    const handleChangeForm = (id: number,e:any) => {
        const { name, value } = e.target;
        setInputsNumContenedor(inputsNumContenedor.map(item => item.id === id ? ({ ...item, [name]: value.toUpperCase() }) : item));
    };

    // Opcional: eliminar un input (excepto el primero)
    const eliminarInput = (id: number) => {
        if (inputsNumContenedor.length === 1) return; // siempre dejar al menos uno
        setInputsNumContenedor(inputsNumContenedor.filter(item => item.id !== id));
    };
    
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
            numGuiaSegErr: "",
            numContenedorSegErr: "",
            idContenedorSegErr: "",
            fechaCoberturaSegErr: "",
            horaCoberturaSegErr: "",
            fechaLlegadaSegErr: "",
            medidaSeguridadSegErr: "",
            idEstadoOrigenCoberturaSegErr: "",
            idMunicipioOrigenCoberturaSegErr: "",
            idEstadoDestinoCoberturaSegErr: "",
            idMunicipioDestinoCoberturaSegErr: "",
            idClienteSegErr: "",
            idDomicilioClienteSegErr: "",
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
                    numGuiaSegErr: "",
                    numContenedorSegErr: "",
                    idContenedorSegErr: "",
                    fechaCoberturaSegErr: "",
                    horaCoberturaSegErr: "",
                    fechaLlegadaSegErr: "",
                    medidaSeguridadSegErr: "",
                    idEstadoOrigenCoberturaSegErr: "",
                    idMunicipioOrigenCoberturaSegErr: "",
                    idEstadoDestinoCoberturaSegErr: "",
                    idMunicipioDestinoCoberturaSegErr: "",
                    idClienteSegErr: "",
                    idDomicilioClienteSegErr: "",
                }; 
                setErrorMessages(sinError); 
                return true;
            }
            
        } else{

            const sinError: ErrorMessage = {
                idClienteBaseSegErr:"",
                idBeneficiarioSegErr: "",
                nomBeneficiarioDosSegErr: "",
                numGuiaSegErr: "",
                numContenedorSegErr: "",
                idContenedorSegErr: "",
                fechaCoberturaSegErr: "",
                horaCoberturaSegErr: "",
                fechaLlegadaSegErr: "",
                medidaSeguridadSegErr: "",
                idEstadoOrigenCoberturaSegErr: "",
                idMunicipioOrigenCoberturaSegErr: "",
                idEstadoDestinoCoberturaSegErr: "",
                idMunicipioDestinoCoberturaSegErr: "",
                idClienteSegErr: "",
                idDomicilioClienteSegErr: "",
            }; 
            setErrorMessages(sinError); 
            return true;

        }
    };

    const filteridEstadoOrigenCobertura = useMemo(() => {
        if (!queryidEstadoOrigenCobertura) return estadoOrigenSeleccionado;
        if (queryidEstadoOrigenCobertura.length>2){
            return estadoOrigenSeleccionado.filter(p =>
                p.nomEstado?.toUpperCase().includes(queryidEstadoOrigenCobertura.toUpperCase())
            );
        }else{
            return sinEstado;
        }
    }, [queryidEstadoOrigenCobertura, estadoOrigenSeleccionado]);

    const selectidEstadoOrigenCobertura = (valor:any) => {
        if(valor){
            setEstadoOrigenCoberturaSeg(valor);
            setIdEstadoOrigenCoberturaSeg(valor.idEstado);
            const municipiosNew = municipios?.filter((municipio)=>(municipio.idEstadoM===valor.idEstado));
            setMunicipioOrigenSeleccionado(municipiosNew)
        }
    }; 

    const filteridMunicipioOrigenCobertura = useMemo(() => {
        if (!queryidMunicipioOrigenCobertura) return municipioOrigenSeleccionado;
        if(queryidMunicipioOrigenCobertura.length>2){
            return municipioOrigenSeleccionado.filter(p =>
                p.nomMunicipio?.toUpperCase().includes(queryidMunicipioOrigenCobertura.toUpperCase())
            );
        }else{
            return sinMunicipio;
        }
    }, [queryidMunicipioOrigenCobertura, municipioOrigenSeleccionado]);

    const selectidMunicipioOrigenCobertura = (valor:any) => {
        if(valor){
            setMunicipioOrigenCoberturaSeg(valor);
            setIdMunicipioOrigenCoberturaSeg(valor.idMunicipio);
        }
    }; 

    const filteridEstadoDestinoCobertura = useMemo(() => {
        if (!queryidEstadoDestinoCobertura) return estadoDestinoSeleccionado;
        if (queryidEstadoDestinoCobertura.length>2){
            return estadoDestinoSeleccionado.filter(p =>
                p.nomEstado?.toUpperCase().includes(queryidEstadoDestinoCobertura.toUpperCase())
            );
        }else{
            return sinEstado;
        }
    }, [queryidEstadoDestinoCobertura, estadoDestinoSeleccionado]);

    const selectidEstadoDestinoCobertura = (valor:any) => {
        if(valor){
            setEstadoDestinoCoberturaSeg(valor);
            setIdEstadoDestinoCoberturaSeg(valor);
            const municipiosNew = municipios?.filter((municipio)=>(municipio.idEstadoM===valor.idEstado));
            setMunicipioDestinoSeleccionado(municipiosNew)
        }
    };  

    const filteridMunicipioDestinoCobertura = useMemo(() => {
        if (!queryidMunicipioDestinoCobertura) return municipioDestinoSeleccionado;
        if(queryidMunicipioDestinoCobertura.length>2){
            return municipioDestinoSeleccionado.filter(p =>
                p.nomMunicipio?.toUpperCase().includes(queryidMunicipioDestinoCobertura.toUpperCase())
            );
        }else{
            return sinMunicipio;
        }
    }, [queryidMunicipioDestinoCobertura, municipioDestinoSeleccionado]);

    const selectidMunicipioDestinoCobertura = (valor:any) => {
        if(valor){
            setMunicipioDestinoCoberturaSeg(valor);
            setIdMunicipioDestinoCoberturaSeg(valor.idMunicipio);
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
            getBeneficiariosClienteBase(idClienteBaseSeg);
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

        const error: ErrorMessage = {
            idClienteBaseSegErr:"",
            idBeneficiarioSegErr: "",
            nomBeneficiarioDosSegErr: "",
            numGuiaSegErr: "",
            numContenedorSegErr: "",
            idContenedorSegErr: "",
            fechaCoberturaSegErr: "",
            horaCoberturaSegErr: "",
            fechaLlegadaSegErr: "",
            medidaSeguridadSegErr: "",
            idEstadoOrigenCoberturaSegErr: "",
            idMunicipioOrigenCoberturaSegErr: "",
            idEstadoDestinoCoberturaSegErr: "",
            idMunicipioDestinoCoberturaSegErr: "",
            idClienteSegErr: "",
            idDomicilioClienteSegErr: "",
        };

        if (idClienteSeg==-1){
            error.idClienteSegErr = "Campo obligatorio";
            setErrorMessages(error);
        } else{
            const sinError: ErrorMessage = {
                idClienteBaseSegErr:"",
                idBeneficiarioSegErr: "",
                nomBeneficiarioDosSegErr: "",
                numGuiaSegErr: "",
                numContenedorSegErr: "",
                idContenedorSegErr: "",
                fechaCoberturaSegErr: "",
                horaCoberturaSegErr: "",
                fechaLlegadaSegErr: "",
                medidaSeguridadSegErr: "",
                idEstadoOrigenCoberturaSegErr: "",
                idMunicipioOrigenCoberturaSegErr: "",
                idEstadoDestinoCoberturaSegErr: "",
                idMunicipioDestinoCoberturaSegErr: "",
                idClienteSegErr: "",
                idDomicilioClienteSegErr: "",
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

    //VERIFICA EL ARRAY DE NUM DE CONTENEDORES AL DAR GUARDAR
    const verifyNumContenedorArray = (inputsNumContenedor:any) => {

        for (const input of inputsNumContenedor) {
            const validateNumContenedor=validarNumeroContenedor(input.numContenedorSeg);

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

    //VERIFICA EL ARRAY DE NUM DE CONTENEDORES AL DAR GUARDAR
    const verifyIdContenedorArray = (inputsIdContenedor:any) => {

        for (const input of inputsIdContenedor) {

            if (!input.idContenedorSeg){
                document.getElementById(`spamIdContenedor-${input.id}`)?.classList.remove('hidden');
                return true
            }else{
                document.getElementById(`spamIdContenedor-${input.id}`)?.classList.add('hidden');
            }
        }

        return false;
    };

    //VERIFICA POR INPUT INDIVIDUAL AL SALIR DEL MISMO EN AGREGAR
    const verifyNumContenedorIndividual = (id:number,numContenedor:string) => {
        const validateNumContenedor=validarNumeroContenedor(numContenedor);

        if (validateNumContenedor==false){
            document.getElementById(`spamNumContenedor-${id}`)?.classList.remove('hidden');
        }else{
            document.getElementById(`spamNumContenedor-${id}`)?.classList.add('hidden');

            verifyNumContenedorContenedor(numContenedor);
        }
    };

    //VERIFICA POR INPUT INDIVIDUAL AL SALIR DEL MISMO EN EDITAR
    const verifyNumContenedorIndEdit = (numContenedor:string) => {
        const validateNumContenedor=validarNumeroContenedor(numContenedor);

        const error: ErrorMessage = {
            idClienteBaseSegErr:"",
            idBeneficiarioSegErr: "",
            nomBeneficiarioDosSegErr: "",
            numGuiaSegErr: "",
            numContenedorSegErr: "",
            idContenedorSegErr: "",
            fechaCoberturaSegErr: "",
            horaCoberturaSegErr: "",
            fechaLlegadaSegErr: "",
            medidaSeguridadSegErr: "",
            idEstadoOrigenCoberturaSegErr: "",
            idMunicipioOrigenCoberturaSegErr: "",
            idEstadoDestinoCoberturaSegErr: "",
            idMunicipioDestinoCoberturaSegErr: "",
            idClienteSegErr: "",
            idDomicilioClienteSegErr: "",
        }; 

        if (validateNumContenedor==false){
            error.numContenedorSegErr = "Número de contenedor incorrecto";
            setErrorMessages(error); 
        }else{
            const sinError: ErrorMessage = {
                idClienteBaseSegErr:"",
                idBeneficiarioSegErr: "",
                nomBeneficiarioDosSegErr: "",
                numGuiaSegErr: "",
                numContenedorSegErr: "",
                idContenedorSegErr: "",
                fechaCoberturaSegErr: "",
                horaCoberturaSegErr: "",
                fechaLlegadaSegErr: "",
                medidaSeguridadSegErr: "",
                idEstadoOrigenCoberturaSegErr: "",
                idMunicipioOrigenCoberturaSegErr: "",
                idEstadoDestinoCoberturaSegErr: "",
                idMunicipioDestinoCoberturaSegErr: "",
                idClienteSegErr: "",
                idDomicilioClienteSegErr: "",
            };

            setErrorMessages(sinError);

            verifyNumContenedorContenedor(numContenedor);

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

    const tieneAlgunCampoVacio = (valores:any[]): boolean => {
        return valores.some(valor => 
            Object.values(valor).some(valor => {
            if (valor === '' || valor === null || valor === undefined || valor === -1) return true;
            if (Array.isArray(valor) && valor.length === 0) return true;
            return false;
            })
        );
    };

  const handleSubmit = async (e: { preventDefault: () => void }) => {
    e.preventDefault();

    const error: ErrorMessage = {
        idClienteBaseSegErr:"",
        idBeneficiarioSegErr: "",
        nomBeneficiarioDosSegErr: "",
        numGuiaSegErr: "",
        numContenedorSegErr: "",
        idContenedorSegErr: "",
        fechaCoberturaSegErr: "",
        horaCoberturaSegErr: "",
        fechaLlegadaSegErr: "",
        medidaSeguridadSegErr: "",
        idEstadoOrigenCoberturaSegErr: "",
        idMunicipioOrigenCoberturaSegErr: "",
        idEstadoDestinoCoberturaSegErr: "",
        idMunicipioDestinoCoberturaSegErr: "",
        idClienteSegErr: "",
        idDomicilioClienteSegErr: "",
    };

    if (idClienteBaseSeg==-1 && userNew.idPerfilU!==3) {
        error.idClienteBaseSegErr = "Campo obligatorio";
        setErrorMessages(error);
    } else if (idBeneficiarioSeg==-1) {
        error.idBeneficiarioSegErr = "Campo obligatorio";
        setErrorMessages(error);
    } else if (!numGuiaSeg && seguroConToEdit?.idSeguro) {
        error.numGuiaSegErr = "Campo obligatorio";
        setErrorMessages(error);
    } else if (!numContenedorSeg && seguroConToEdit?.idSeguro){
        error.numContenedorSegErr = "Campo obligatorio";
        setErrorMessages(error);
    } else if (idContenedorSeg==-1 && seguroConToEdit?.idSeguro){
        error.idContenedorSegErr = "Faltan caracteres";
        setErrorMessages(error);
    } else if (verifyNumGuiaArray(inputsNumContenedor)  && !seguroConToEdit?.idSeguro){

    } else if (verifyNumContenedorArray(inputsNumContenedor)  && !seguroConToEdit?.idSeguro){

    } else if (verifyIdContenedorArray(inputsNumContenedor)  && !seguroConToEdit?.idSeguro){

    } else if (!fechaCoberturaSeg){
        error.fechaCoberturaSegErr = "Campo obligatorio";
        setErrorMessages(error);
    } else if (verificarTiempoTranscurrido(horaCoberturaSeg)===false){
        
    } else if (!fechaLlegadaSeg){
        error.fechaLlegadaSegErr = "Campo obligatorio";
        setErrorMessages(error);
    } else if (!idEstadoOrigenCoberturaSeg){
        error.idEstadoOrigenCoberturaSegErr = "Campo obligatorio";
        setErrorMessages(error);
    } else if (!idEstadoDestinoCoberturaSeg){
        error.idEstadoDestinoCoberturaSegErr = "Campo obligatorio";
        setErrorMessages(error);
    } else if (!idMunicipioOrigenCoberturaSeg){
        error.idMunicipioOrigenCoberturaSegErr = "Campo obligatorio";
        setErrorMessages(error);
    } else if (!idMunicipioDestinoCoberturaSeg){
        error.idMunicipioDestinoCoberturaSegErr = "Campo obligatorio";
        setErrorMessages(error);
    } else if (medidaSeguridadSeg==-1){
        error.medidaSeguridadSegErr = "Campo obligatorio";
        setErrorMessages(error);
    } else if (idClienteSeg==-1){
        error.idClienteSegErr = "Campo obligatorio";
        setErrorMessages(error);
    } else if (idDomicilioClienteSeg==-1){
        error.idDomicilioClienteSegErr = "Campo obligatorio";
        setErrorMessages(error);
    } else{

        const sinError: ErrorMessage = {
            idClienteBaseSegErr: "",
            idBeneficiarioSegErr: "",
            nomBeneficiarioDosSegErr: "",
            numGuiaSegErr: "",
            numContenedorSegErr: "",
            idContenedorSegErr: "",
            fechaCoberturaSegErr: "",
            horaCoberturaSegErr: "",
            fechaLlegadaSegErr: "",
            medidaSeguridadSegErr: "",
            idEstadoOrigenCoberturaSegErr: "",
            idMunicipioOrigenCoberturaSegErr: "",
            idEstadoDestinoCoberturaSegErr: "",
            idMunicipioDestinoCoberturaSegErr: "",
            idClienteSegErr: "",
            idDomicilioClienteSegErr: "",
        };
        
        setErrorMessages(sinError);
      
        if(seguroConToEdit?.idSeguro){
            const formSeguroCon = {idClienteBaseSeg,idBeneficiarioSeg,nomBeneficiarioDosSeg,numGuiaSeg,numContenedorSeg,idContenedorSeg,fechaCoberturaSeg,horaCoberturaSeg,fechaLlegadaSeg,idEstadoOrigenCoberturaSeg,idEstadoDestinoCoberturaSeg,idMunicipioOrigenCoberturaSeg,idMunicipioDestinoCoberturaSeg,medidaSeguridadSeg,idClienteSeg,idDomicilioClienteSeg,idTipoSeguroSeg,remolqueFullSeg,cargaSobredimensionadaSeg,aseguraContenedorSeg,idLineaTransporteSeg,idVehiculoSeg,idTransporteSeg,idEmbarqueSeg,tieneGpsSeg,idTrasladoSeg,idPaisOrigenSeg,idPaisOrigenCoberturaSeg,idPaisDestinoCoberturaSeg,idMercanciaSeg,idEmpaqueSeg,idMonedaSeg,costoEmbarqueSeg,estadoEmbarqueSeg,seguroContratadoSeg,aceptoModeloSeg}

            await updateSeguro(seguroConToEdit.idSeguro,formSeguroCon);
        }else{
            const formSeguroCon = {idClienteBaseSeg,idBeneficiarioSeg,nomBeneficiarioDosSeg,numGuiaSeg,idContenedorSeg,fechaCoberturaSeg,horaCoberturaSeg,fechaLlegadaSeg,idEstadoOrigenCoberturaSeg,idEstadoDestinoCoberturaSeg,idMunicipioOrigenCoberturaSeg,idMunicipioDestinoCoberturaSeg,medidaSeguridadSeg,idClienteSeg,idDomicilioClienteSeg,idTipoSeguroSeg,remolqueFullSeg,aseguraContenedorSeg,idLineaTransporteSeg,idVehiculoSeg,idTransporteSeg,idEmbarqueSeg,tieneGpsSeg,idTrasladoSeg,idPaisOrigenSeg,idPaisOrigenCoberturaSeg,idPaisDestinoCoberturaSeg,idMercanciaSeg,idEmpaqueSeg,idMonedaSeg,costoEmbarqueSeg,estadoEmbarqueSeg,aceptoModeloSeg,seguroContratadoSeg}

            await addSeguro(inputsNumContenedor,formSeguroCon);
        }
        onClose();
    }
  };

    useEffect(() => {
        //CARGAMOS LA LISTA DE REGISTROS 
        getClientesBase();
        getEstadosContenedor();
        getMunicipios();

        if(userNew.idPerfilU===3){
            getBeneficiarios(Number(userNew.idUsuario));
            getClientes(Number(userNew.idUsuario));
        }
    }, [getBeneficiarios,getClientesBase,getEstadosContenedor,getMunicipios,getClientes]);

    useEffect(() => {
    
            if(seguroConToEdit?.idEstadoOrigenCoberturaSeg){
                const estadosNew = estados?.find((estado)=>(estado.idEstado===seguroConToEdit?.idEstadoOrigenCoberturaSeg));
                setEstadoOrigenCoberturaSeg(estadosNew || null);
            }
    
            if(seguroConToEdit?.idEstadoDestinoCoberturaSeg){
                const estadosNew = estados?.find((estado)=>(estado.idEstado===seguroConToEdit?.idEstadoDestinoCoberturaSeg));
                setEstadoDestinoCoberturaSeg(estadosNew || null);
            }
    
            if(seguroConToEdit?.idMunicipioOrigenCoberturaSeg){
                const municipiosNew = municipios?.find((municipio)=>(municipio.idMunicipio===seguroConToEdit?.idMunicipioOrigenCoberturaSeg));
                setMunicipioOrigenCoberturaSeg(municipiosNew || null);
            }
    
            if(seguroConToEdit?.idMunicipioDestinoCoberturaSeg){
                const municipiosNew = municipios?.find((municipio)=>(municipio.idMunicipio===seguroConToEdit?.idMunicipioDestinoCoberturaSeg));
                setMunicipioDestinoCoberturaSeg(municipiosNew || null);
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

/* useEffect(()=>{
    //CARGAMOS LA LISTA DE REGISTROS
    getClientesBase();
    getEstadosContenedor();
    getMunicipios();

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
},[getClientesBase,getBeneficiarios,getClientes,alert,clearAlert]) */

  return (
    <>
      <div>
        <form onSubmit={handleSubmit}>
                        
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

                {!seguroConToEdit?.idSeguro
                    ? <div >

                        {inputsNumContenedor.map((item, index) => ( 
                            <div key={`${item.id}`} className="grid grid-cols-12 gap-6 pt-5">

                                <div key={`guia-${item.id}`} className="md:col-span-3 col-span-12">
                                    <label htmlFor="" className="mb-2 block capitalize text-black">
                                        <span className="text-red-500">*</span>No. de Guia / BL / Pedimento {index + 1}:
                                    </label>
                                    <TextInput
                                        name="numGuiaSeg"
                                        id={`numGuia-${item.id}`}
                                        className="form-control"
                                        type="text"
                                        onChange={(e) => handleChangeForm(item.id, e)}
                                        value={item.numGuiaSeg}
                                        maxLength={60}
                                        required
                                    />
                                    <span id={`spamNumGuia-${item.id}`} className="text-red-500">{errorMessages.numGuiaSegErr}</span>
                                </div>

                                <div key={`cont-${item.id}`} className="md:col-span-3 col-span-12">
                                {/* <div key={item.id} className="relative"> */}
                                    <label /* htmlFor={`label-${item.id}`} */ className="block mb-2 text-sm font-medium text-gray-900">
                                    <span className="text-red-500">*</span> Número de contenedor {index + 1}:
                                    </label>
                                    <TextInput
                                        name="numContenedorSeg"
                                        type="text"
                                        id={`numContenedor-${item.id}`}
                                        className="form-control"
                                        value={item.numContenedorSeg}
                                        onChange={(e) => handleChangeForm(item.id, e)}
                                        onBlur={(e)=>verifyNumContenedorIndividual(item.id,e.target.value.toUpperCase())}
                                        maxLength={60}
                                        required
                                    />
                                    <span id={`spamNumContenedor-${item.id}`} className="text-red-500 hidden">Número de contenedor incorrecto</span>
                                {/* </div> */}
                                </div>

                                <div key={`${item.id}-idCon`} className="md:col-span-4 col-span-12">

                                    <label htmlFor="" className="mb-2 block capitalize text-black">
                                        <span className="text-red-500">*</span>Tipo {index + 1}:
                                    </label>
                                    <Select
                                        id={`idContenedor-${item.id}`}
                                        className="select-md"
                                        name="idContenedorSeg"
                                        onChange={(e) => handleChangeForm(item.id, e)}
                                        value={item.idContenedorSeg}
                                    >
                                        <option value="-1">-Selecciona tipo de contenedor-</option>
                                        {contenedores.map((item) => [
                                            <option key={item.idContenedor} value={item.idContenedor}>{item.nomContenedor}</option>
                                        ])}
                                    </Select>
                                    <span id={`spamIdContenedor-${item.id}`} className="text-red-500">{errorMessages.idContenedorSegErr}</span>

                                </div>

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
                        ))}

                        

                    </div>
                        
                    : (
                        <div className="grid grid-cols-12 gap-6 pt-5">

                            <div className="md:col-span-4 col-span-12">
                                <label htmlFor="" className="mb-2 block capitalize text-black">
                                    <span className="text-red-500">*</span>No. de Guia / BL / Pedimento:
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

                            <div className="md:col-span-4 col-span-12">
                                <label htmlFor="" className="mb-2 block capitalize text-black">
                                    <span className="text-red-500">*</span>Número de contenedor:
                                </label>
                                <TextInput
                                    name="numContenedorSeg"
                                    className="form-control"
                                    type="text"
                                    onChange={(e)=>setNumContenedorSeg(e.target.value.toUpperCase())}
                                    onBlur={(e)=>verifyNumContenedorIndEdit(e.target.value)}
                                    value={numContenedorSeg}
                                    maxLength={60}
                                    required
                                />
                                <span className="text-red-500">{errorMessages.numContenedorSegErr}</span>
                            </div>

                            <div className="md:col-span-4 col-span-12">
                                <label htmlFor="" className="mb-2 block capitalize text-black">
                                    <span className="text-red-500">*</span>Tipo:
                                </label>
                                <Select
                                    id="idContenedorSeg"
                                    className="select-md"
                                    name="idContenedorSeg"
                                    onChange={(e)=>setIdContenedorSeg(Number(e.target.value))}
                                    value={idContenedorSeg}
                                >
                                    <option value="-1">-Selecciona tipo de contenedor-</option>
                                    {contenedores.map((item) => [
                                        <option key={item.idContenedor} value={item.idContenedor}>{item.nomContenedor}</option>
                                    ])}
                                </Select>
                                <span className="text-red-500">{errorMessages.idContenedorSegErr}</span>
                            </div>

                        </div>    
                    )
                }

            <div className="grid grid-cols-12 gap-6 pt-5">

                <div className="md:col-span-6 col-span-12">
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

                <div className="md:col-span-6 col-span-12">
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

                <div className="md:col-span-6 col-span-12">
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

                <div className="md:col-span-6 col-span-12">
                    <label htmlFor="" className="mb-2 block capitalize text-black">
                        <span className="text-red-500">*</span>Medidas de seguridad:
                    </label>
                    <Select
                        id="medidaSeguridadSeg"
                        className="select-md"
                        name="medidaSeguridadSeg"
                        onChange={(e)=>setMedidaSeguridadSeg(Number(e.target.value))}
                        value={medidaSeguridadSeg}
                    >
                        <option value="-1">-Selecciona medida de seguridad-</option>
                        {carreteras.map((item) => [
                            <option key={item.idCarretera} value={item.idCarretera}>{item.nomCarretera}</option>
                        ])}
                    </Select>
                    <span className="text-red-500">{errorMessages.medidaSeguridadSegErr}</span>
                </div>

                <div className="md:col-span-6 col-span-12">
                    <Card className="w-full">
                        <CardHeader className="flex flex-row justify-between w-full items-center">
                            <div>
                            <CardTitle>Origen de cobertura</CardTitle>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="md:col-span-6 col-span-12">
                                <label htmlFor="" className="mb-2 block capitalize text-black">
                                    <span className="text-red-500">*</span>Estado:
                                </label>
                                <Combobox
                                value={estadoOrigenCoberturaSeg}
                                onChange={(value) => selectidEstadoOrigenCobertura(value)}
                                onClose={() => setQueryidEstadoOrigenCobertura("")}
                                >
                                    <div className="relative">
                                        <ComboboxInput
                                        className={clsx(
                                            "w-full ui-form-control rounded-md p-2 text-black",
                                            "focus:outline-none focus:dark:ring-2 focus:dark:ring-white/25"
                                        )}
                                        displayValue={(estadoOrigenCobertura: any) => estadoOrigenCobertura?.nomEstado}
                                        onChange={(event) => setQueryidEstadoOrigenCobertura(event.target.value)}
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
                                        {filteridEstadoOrigenCobertura.map((estadoOrigenCobertura) => (
                                        <ComboboxOption
                                            key={estadoOrigenCobertura.idEstado}
                                            value={estadoOrigenCobertura}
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
                                <span className="text-red-500">{errorMessages.idEstadoOrigenCoberturaSegErr}</span>
                            </div>

                            <div className="md:col-span-6 col-span-12">
                                <label htmlFor="" className="mb-2 block capitalize text-black">
                                    <span className="text-red-500">*</span>Población, municipio o delegación:
                                </label>

                                <Combobox
                                    value={municipioOrigenCoberturaSeg}
                                    onChange={(value) => selectidMunicipioOrigenCobertura(value)}
                                    onClose={() => setQueryidMunicipioOrigenCobertura("")} 
                                    >
                                        <div className="relative">
                                            <ComboboxInput
                                            className={clsx(
                                                "w-full ui-form-control rounded-md p-2 text-black",
                                                "focus:outline-none focus:dark:ring-2 focus:dark:ring-white/25"
                                            )}
                                            displayValue={(municipioOrigenCobertura: any) => municipioOrigenCobertura?.nomMunicipio}
                                            onChange={(event) => setQueryidMunicipioOrigenCobertura(event.target.value)}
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
                                            {filteridMunicipioOrigenCobertura.map((municipioOrigenCobertura) => (
                                            <ComboboxOption
                                                key={municipioOrigenCobertura.idMunicipio}
                                                value={municipioOrigenCobertura}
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
                                <span className="text-red-500">{errorMessages.idMunicipioOrigenCoberturaSegErr}</span>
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
                            <div className="md:col-span-6 col-span-12">
                                <label htmlFor="" className="mb-2 block capitalize text-black">
                                    <span className="text-red-500">*</span>Estado:
                                </label>

                                <Combobox
                                    value={estadoDestinoCoberturaSeg}
                                    onChange={(value) => selectidEstadoDestinoCobertura(value)}
                                    onClose={() => setQueryidEstadoDestinoCobertura("")}
                                    >
                                        <div className="relative">
                                            <ComboboxInput
                                            className={clsx(
                                                "w-full ui-form-control rounded-md p-2 text-black",
                                                "focus:outline-none focus:dark:ring-2 focus:dark:ring-white/25"
                                            )}
                                            displayValue={(estadoDestinoCobertura: any) => estadoDestinoCobertura?.nomEstado}
                                            onChange={(event) => setQueryidEstadoDestinoCobertura(event.target.value)}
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
                                            {filteridEstadoDestinoCobertura.map((estadoDestinoCobertura) => (
                                            <ComboboxOption
                                                key={estadoDestinoCobertura.idEstado}
                                                value={estadoDestinoCobertura}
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
                                <span className="text-red-500">{errorMessages.idEstadoDestinoCoberturaSegErr}</span>
                            </div>

                            <div className="md:col-span-6 col-span-12">
                                <label htmlFor="" className="mb-2 block capitalize text-black">
                                    <span className="text-red-500">*</span>Población, municipio o delegación:
                                </label>

                                <Combobox
                                    value={municipioDestinoCoberturaSeg}
                                    onChange={(value) => selectidMunicipioDestinoCobertura(value)}
                                    onClose={() => setQueryidMunicipioDestinoCobertura("")} 
                                    >
                                        <div className="relative">
                                            <ComboboxInput
                                            className={clsx(
                                                "w-full ui-form-control rounded-md p-2 text-black",
                                                "focus:outline-none focus:dark:ring-2 focus:dark:ring-white/25"
                                            )}
                                            displayValue={(municipioDestinoCobertura: any) => municipioDestinoCobertura?.nomMunicipio}
                                            onChange={(event) => setQueryidMunicipioDestinoCobertura(event.target.value)}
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
                                            {filteridMunicipioDestinoCobertura.map((municipioDestinoCobertura) => (
                                            <ComboboxOption
                                                key={municipioDestinoCobertura.idMunicipio}
                                                value={municipioDestinoCobertura}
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
                                <span className="text-red-500">{errorMessages.idMunicipioDestinoCoberturaSegErr}</span>
                            </div>
                        </CardContent>
                    </Card>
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
export default FormSeguroCon;