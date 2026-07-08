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
import { formatearComoPesos, formatToTime } from "@/app/api/globalFetcher";
import { tipoDataEstado } from "../../types/estado/type-estado";
import { tipoDataClienteBase } from "../../catalogos/cliente-base/type/type-cliente-base";

interface SeguroConFormProp{
    seguroConToEdit?:Omit<tipoDataSeguro,'acciones'> | null;
    onClose:()=>void;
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
};

const sinEstado:tipoDataEstado[] = [{
    idEstado:-1,
    idPaisE:-1,
    claveEstado:'SE',
    nomEstado:'No hay datos'
}];

const FormSeguroCon:React.FC<SeguroConFormProp> = ({onClose,seguroConToEdit}) => {
    const {addSeguroContenedorApar,updateSeguro,clientesBase,getClientesBase,beneficiarios,getBeneficiarios,getBeneficiariosClienteBase,clientes,getClientes,getClientesClienteBase,domiciliosClientes,getDomiciliosClientes,estadosContenedor,getEstados,contenedoresApar,getContenedores,carreteras,getCarreteras,cantidadContenedor,getCantidadContenedorApar,alert,clearAlert,verifyNumContenedor,loading}=useSeguroStore();

    const [idClienteBaseSeg,setIdClienteBaseSeg]=useState(seguroConToEdit?.idClienteBaseSeg || null);
    const [clienteBaseSeg,setClienteBaseSeg]=useState<tipoDataClienteBase | null>(null);
    const [idBeneficiarioSeg,setIdBeneficiarioSeg]=useState(seguroConToEdit?.idBeneficiarioSeg || -1);
    const [nomBeneficiarioDosSeg,setNomBeneficiarioDosSeg]=useState(seguroConToEdit?.nomBeneficiarioDosSeg || '');
    const [fechaLlegadaSeg,setFechaLlegadaSeg]=useState(seguroConToEdit?.fechaLlegadaSeg || '');  
    const [numGuiaSeg,setNumGuiaSeg]=useState(seguroConToEdit?.numGuiaSeg || '');
    const [numContenedorUnoSeg,setNumContenedorUnoSeg]=useState(seguroConToEdit?.numContenedorUnoSeg || '');
    const [idTipoContenedorUnoSeg,setIdTipoContenedorUnoSeg]=useState(seguroConToEdit?.idTipoContenedorUnoSeg || -1);
    const [calcularContenedorUnoSeg,setCalcularContenedorUnoSeg]=useState(seguroConToEdit?.calcularContenedorUnoSeg || -1);
    const [fechaCoberturaSeg,setFechaCoberturaSeg]=useState(seguroConToEdit?.fechaCoberturaSeg || '');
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

    //ABRIR VENTANAS MODALES DE CAPTURA
    const [isModalOpenClientesBase,setIsModalOpenClientesBase]=useState(false);   
    const [isModalOpenBeneficiarios,setIsModalOpenBeneficiarios]=useState(false);
    const [isModalOpenClientes,setIsModalOpenClientes]=useState(false);
    const [isModalOpenDomiciliosClientes,setIsModalOpenDomiciliosClientes]=useState(false);

    //BUSQUEDA PARA LOS COMBOBOX
    const [queryIdClienteBase, setQueryIdClienteBase] = useState<string>("");
    const [queryIdEstadoOrigenCobertura, setQueryIdEstadoOrigenCobertura] = useState<string>("");
    const [queryIdEstadoDestinoCobertura, setQueryIdEstadoDestinoCobertura] = useState<string>("");

    //DATO SELECCIONADO DEL COMBOBOX
    const [estadoOrigenSeleccionado, setEstadoOrigenSeleccionado] = useState<tipoDataEstado[]>(sinEstado);
    const [estadoDestinoSeleccionado, setEstadoDestinoSeleccionado] = useState<tipoDataEstado[]>(sinEstado);

    //VARIABLE PARA SABER CUANTOS CONTENEDORES SE AGREGARAN
    const [inputsNumContenedor, setInputsNumContenedor] = useState([{ id: 1, numContenedorUnoSeg: '', numGuiaSeg: '', idTipoContenedorUnoSeg: 0, calcularContenedorUnoSeg: -1, arraySumas:[{}], arrayTamano:contenedoresApar,isVisibleSuma:false}]);
    const [nextId, setNextId] = useState(2);

    //ESTADO DE ERRORES
    const [errorMessages, setErrorMessages] = useState(errorMessage);

    //DATOS EXTRA
    const {user}=useSessionStore();
    const userNew=JSON.parse(user);
    const today = new Date().toLocaleDateString('en-CA');

    // Función para duplicar el último input
    const duplicarInput = () => {
        const ultimoInput = inputsNumContenedor[inputsNumContenedor.length - 1];
        setInputsNumContenedor([...inputsNumContenedor, { id: nextId, numContenedorUnoSeg: '',numGuiaSeg:'',idTipoContenedorUnoSeg:-1, calcularContenedorUnoSeg:-1,arraySumas:[{}], arrayTamano:ultimoInput.arrayTamano,isVisibleSuma:false}]);
        setNextId(nextId + 1);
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

                if (name === 'idTipoContenedorUnoSeg') {

                    const contenedorFound: any = contenedoresApar.find(
                        contenedor => contenedor.idContenedor === Number(value)
                    );

                    if (contenedorFound) {

                        updatedItem.arraySumas = cantidadContenedor.filter(
                            item =>
                                item.idTipoContenedorCC ===
                                Number(contenedorFound.idTipoContenedorC)
                        );

                        updatedItem.isVisibleSuma =
                            Number(contenedorFound.idTipoContenedorC) === 1;

                        if (Number(contenedorFound.idTipoContenedorC) !== 1) {
                            updatedItem.calcularContenedorUnoSeg = '15';
                        }

                        console.log(contenedorFound.idTipoContenedorC)
                    }
                }
                console.log(updatedItem)
                return updatedItem;
            })
        );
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
            }; 
            setErrorMessages(sinError); 
            return true;

        }
    };
        
    const filterIdClienteBase = useMemo(() => {
        if (!queryIdClienteBase) return clientesBase;
        return clientesBase.filter(p =>
            p.nomClienteBase?.toUpperCase().includes(queryIdClienteBase.toUpperCase())
        );
    }, [queryIdClienteBase, clientesBase]);

    const selectIdClienteBase = (valor:any) => {
        if(valor){
            setClienteBaseSeg(valor);
            setIdClienteBaseSeg(valor.idClienteBase);
            getBeneficiariosClienteBase(Number(valor.idClienteBase));
            getClientesClienteBase(Number(valor.idClienteBase));
        }
    }; 

    const filterIdEstadoOrigenCobertura = useMemo(() => {
        if (!queryIdEstadoOrigenCobertura) return estadoOrigenSeleccionado;
        if (queryIdEstadoOrigenCobertura.length>2){
            return estadoOrigenSeleccionado.filter(p =>
                p.nomEstado?.toUpperCase().includes(queryIdEstadoOrigenCobertura.toUpperCase())
            );
        }else{
            return sinEstado;
        }
        
    }, [queryIdEstadoOrigenCobertura, estadoOrigenSeleccionado]); 


    const selectIdEstadoOrigenCobertura = (valor:any) => {
        if(valor){
            setEstadoOrigenCoberturaSeg(valor);
            setIdEstadoOrigenCoberturaSeg(valor.idEstado);
        }
    }; 

    const filterIdEstadoDestinoCobertura = useMemo(() => {
        if (!queryIdEstadoDestinoCobertura) return estadoDestinoSeleccionado;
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
            getBeneficiariosClienteBase(Number(idClienteBaseSeg));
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

    //VERIFICA POR INPUT INDIVIDUAL AL SALIR DEL MISMO EN AGREGAR
    const verifyNumContenedorIndividual = (id:number,numContenedor:string) => {
        const validateNumContenedor=validarNumeroContenedor(numContenedor);

        if (validateNumContenedor==false){
            document.getElementById(`spamNumContenedor-${id}`)?.classList.remove('hidden');
        }else{
            document.getElementById(`spamNumContenedor-${id}`)?.classList.add('hidden');

            verifyNumContenedor(numContenedor);
        }
    };

    //VERIFICA POR INPUT INDIVIDUAL AL SALIR DEL MISMO EN EDITAR
    const verifyNumContenedorIndEdit = (numContenedor:string) => {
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
    };

    const handleCliente = (idCliente:number) => {
        setIdClienteSeg(idCliente);
        getDomiciliosClientes(idCliente);
    };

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

        if (!idClienteBaseSeg && userNew.idPerfilU!==3)
            error.idClienteBaseSegErr = "Campo obligatorio";

        else if (idBeneficiarioSeg==-1)
            error.idBeneficiarioSegErr = "Campo obligatorio";

        else if (!numGuiaSeg && seguroConToEdit?.idSeguro)
            error.numGuiaSegErr = "Campo obligatorio";

        else if (!numContenedorUnoSeg && seguroConToEdit?.idSeguro)
            error.numContenedorUnoSegErr = "Campo obligatorio";

        else if (idTipoContenedorUnoSeg==-1 && seguroConToEdit?.idSeguro)
            error.idTipoContenedorUnoSegErr = "Campo obligatorio";

        else if (idTipoContenedorUnoSeg==-1 && seguroConToEdit?.idSeguro)
            error.idTipoContenedorUnoSegErr = "Campo obligatorio";

        else if (verifyNumGuiaArray(inputsNumContenedor)  && !seguroConToEdit?.idSeguro)
            return;

        else if (verifyNumContenedorArray(inputsNumContenedor)  && !seguroConToEdit?.idSeguro)
            return;

        else if (verifyIdTipoContenedorUnoSegArray(inputsNumContenedor)  && !seguroConToEdit?.idSeguro)
            return;

        /* else if (verifySumaAsegurada(inputsNumContenedor)  && !seguroConToEdit?.idSeguro)
            return */

        else if (!fechaCoberturaSeg)
            error.fechaCoberturaSegErr = "Campo obligatorio";

        else if (verificarTiempoTranscurrido(horaCoberturaSeg)==false)
            return;
            
        else if (!fechaLlegadaSeg)
            error.fechaLlegadaSegErr = "Campo obligatorio";

        else if (!idEstadoOrigenCoberturaSeg)
            error.idEstadoOrigenCoberturaSegErr = "Campo obligatorio";

        else if (!idEstadoDestinoCoberturaSeg)
            error.idEstadoDestinoCoberturaSegErr = "Campo obligatorio";

        else if (!municipioOrigenCoberturaSeg.trim())
            error.idMunicipioOrigenCoberturaSegErr = "Campo obligatorio";

        else if (!municipioDestinoCoberturaSeg.trim())
            error.idMunicipioDestinoCoberturaSegErr = "Campo obligatorio";

        else if (idCarreteraSeg==-1)
            error.idCarreteraSegErr = "Campo obligatorio";

        else if (idClienteSeg==-1)
            error.idClienteSegErr = "Campo obligatorio";

        else if (idDomicilioClienteSeg==-1)
            error.idDomicilioClienteSegErr = "Campo obligatorio";

        // SET SOLO UNA VEZ
        setErrorMessages(error);

        // SI HAY ERROR TERMINA
        const hasError = Object.values(error).some(v=>v!=="")

        if (hasError) return;

        const sinError: ErrorMessage = {
            idClienteBaseSegErr: "",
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

        try {

            if(seguroConToEdit?.idSeguro){
                const formSeguroCon = {idClienteBaseSeg,idBeneficiarioSeg,nomBeneficiarioDosSeg,numGuiaSeg,numContenedorUnoSeg,idTipoContenedorUnoSeg,fechaCoberturaSeg,horaCoberturaSeg,fechaLlegadaSeg,idEstadoOrigenCoberturaSeg,idEstadoDestinoCoberturaSeg,municipioOrigenCoberturaSeg,municipioDestinoCoberturaSeg,idCarreteraSeg,idClienteSeg,idDomicilioClienteSeg}

                //await updateSeguro(seguroConToEdit.idSeguro,formSeguroCon,tokenSafeLink);
            }else{
                const formSeguroCon = {idClienteBaseSeg,idBeneficiarioSeg,nomBeneficiarioDosSeg,fechaCoberturaSeg,horaCoberturaSeg,fechaLlegadaSeg,idCarreteraSeg,idEstadoOrigenCoberturaSeg,idEstadoDestinoCoberturaSeg,municipioOrigenCoberturaSeg,municipioDestinoCoberturaSeg,observacionSeg,idClienteSeg,idDomicilioClienteSeg}

                await addSeguroContenedorApar(inputsNumContenedor,formSeguroCon);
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
        //APAR
        getContenedores(2)
        getCarreteras()
        getCantidadContenedorApar()
        getEstados(92,6)
        getBeneficiariosClienteBase(0)
    }, []);

    useEffect(() => {
    
        setEstadoOrigenSeleccionado(estadosContenedor);
        setEstadoDestinoSeleccionado(estadosContenedor);

    }, [estadosContenedor]);
    
    useEffect(() => {
        if(seguroConToEdit?.idClienteBaseSeg){
            const ClienteBaseNew = clientesBase?.find((clienteBase)=>(clienteBase.idClienteBase===seguroConToEdit?.idClienteBaseSeg));
            setClienteBaseSeg(ClienteBaseNew || null);
        }
    
        if(seguroConToEdit?.idEstadoOrigenCoberturaSeg){
            const estadosNew = estadosContenedor?.find((estado)=>(estado.idEstado===seguroConToEdit?.idEstadoOrigenCoberturaSeg));
            setEstadoOrigenCoberturaSeg(estadosNew || null);
        }

        if(seguroConToEdit?.idEstadoDestinoCoberturaSeg){
            const estadosNew = estadosContenedor?.find((estado)=>(estado.idEstado===seguroConToEdit?.idEstadoDestinoCoberturaSeg));
            setEstadoDestinoCoberturaSeg(estadosNew || null);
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

            {/* {idTipoSeguroSeg!==2
                ? <div className="grid grid-cols-12 gap-6">
                    <div className="md:col-span-10 col-span-12">

                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Moneda:
                        </label>
                        <Select
                            id="idMonedaSeg"
                            className="select-md"
                            name="idMonedaSeg"
                            onChange={(e)=>handleSumaAseguradaMoneda(Number(e.target.value))}
                            value={idMonedaSeg}
                        >
                            <option value="-1">-Selecciona un moneda-</option>
                            {monedas.map((item) => [
                                <option key={item.idMoneda} value={item.idMoneda}>{item.nomMoneda}</option>
                            ])}
                        </Select>
                        <span className="text-red-500">{errorMessages.idMonedaSegErr}</span>

                    </div>
                </div>

                :''
            } */}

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
                                    <span id={`spamNumGuia-${item.id}`} className="text-red-500 hidden">Campo obligatorio</span>
                                </div>

                                <div key={`cont-${item.id}`} className={'md:col-span-2 col-span-12'}>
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
                                    <span id={`spamIdTipoContenedorUnoSeg-${item.id}`} className="text-red-500 hidden">Campo obligatorio</span>

                                </div>

                                {/* SUMA ASEGURADA */}
                                <div key={`${item.id}-sumaAse`} className={item.isVisibleSuma ? 'md:col-span-2 col-span-12' : 'md:col-span-2 col-span-12 hidden'}>

                                    <label htmlFor="" className="mb-2 block capitalize text-black">
                                        <span className="text-red-500">*</span>Suma asegurada: {index + 1}:
                                    </label>
                                    <Select
                                        id={`calcularContenedorUnoSeg-${item.id}`}
                                        className="select-md"
                                        name="calcularContenedorUnoSeg"
                                        onChange={(e) => handleChangeForm(item.id, e)}
                                        value={item.calcularContenedorUnoSeg}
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
                        ))}

                    </div>
                    //CUANDO ESTA EN EDITAR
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
                                    name="numContenedorUnoSeg"
                                    className="form-control"
                                    type="text"
                                    onChange={(e)=>setNumContenedorUnoSeg(e.target.value.toUpperCase())}
                                    onBlur={(e)=>verifyNumContenedorIndEdit(e.target.value)}
                                    value={numContenedorUnoSeg}
                                    maxLength={15}
                                    required
                                />
                                <span className="text-red-500">{errorMessages.numContenedorUnoSegErr}</span>
                            </div>

                            <div className="md:col-span-4 col-span-12">
                                <label htmlFor="" className="mb-2 block capitalize text-black">
                                    <span className="text-red-500">*</span>Tipo:
                                </label>
                                <Select
                                    id="idTipoContenedorUnoSeg"
                                    className="select-md"
                                    name="idTipoContenedorUnoSeg"
                                    onChange={(e)=>setIdTipoContenedorUnoSeg(Number(e.target.value))}
                                    value={idTipoContenedorUnoSeg}
                                >
                                    <option value="-1">-Selecciona el tamaño-</option>
                                    {contenedoresApar.map((item) => [
                                        <option key={item.idTipoContenedorC} value={item.idTipoContenedorC}>{item.nomContenedor}</option>
                                    ])}
                                </Select>
                                <span className="text-red-500">{errorMessages.idTipoContenedorUnoSegErr}</span>
                            </div>                            

                            <div className="md:col-span-4 col-span-12">
                                <label htmlFor="" className="mb-2 block capitalize text-black">
                                    <span className="text-red-500">*</span>Suma asegurada:
                                </label>
                                <Select
                                    id="calcularContenedorUnoSeg"
                                    className="select-md"
                                    name="calcularContenedorUnoSeg"
                                    onChange={(e)=>setCalcularContenedorUnoSeg(Number(e.target.value))}
                                    value={calcularContenedorUnoSeg}
                                >
                                    <option value="-1">-Selecciona la suma-</option>
                                    {cantidadContenedor.map((item) => [
                                        <option key={item.idCantidadContenedor} value={item.idCantidadContenedor}>{item.sumaAseguradaCC}</option>
                                    ])}
                                </Select>
                                <span className="text-red-500">{errorMessages.calcularContenedorUnoSegErr}</span>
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

                            <div className="md:col-span-6 col-span-12">
                                <label htmlFor="" className="mb-2 block capitalize text-black">
                                    <span className="text-red-500">*</span>Población, municipio o delegación:
                                </label>

                                <TextInput
                                    name="municipioOrigenCoberturaSeg"
                                    className="form-control"
                                    type="text"
                                    onChange={(e)=>setMunicipioOrigenCoberturaSeg(e.target.value.toUpperCase())}
                                    value={municipioOrigenCoberturaSeg}
                                    maxLength={200}
                                />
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

                            <div className="md:col-span-6 col-span-12">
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
export default FormSeguroCon;