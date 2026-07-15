"use client";
import React, { useEffect, useMemo, useState } from "react";
import {
  Modal,
  Button,
  TextInput,
  Label,
  Select,
  Alert,
  Checkbox,
  Radio,
} from "flowbite-react";
import {
  Combobox,
  ComboboxButton,
  ComboboxInput,
  ComboboxOption,
  ComboboxOptions,
  RadioGroup
} from "@headlessui/react";
import { useClienteStore } from "../context"; 
import { tipoDataCliente } from "../type/type-cliente";
import { Icon } from "@iconify/react/dist/iconify.js";
import FormClienteBase from "./form-cliente-base-c";
import { useSessionStore } from "@/app/auth/context";
import clsx from "clsx";
import { tipoDataEstado } from "@/app/(DashboardLayout)/types/estado/type-estado";
import { tipoDataPais } from "@/app/(DashboardLayout)/types/pais/type-pais";
import { formatearComoPesos } from "@/app/api/globalFetcher";

interface ClienteFormProp{
    clienteToEdit?:Omit<tipoDataCliente,'acciones'> | null;
    onClose:()=>void;
}

interface ErrorMessage {
    idClienteBaseCErr: string;
    nomClienteErr: string;
    rfcCErr: string;
    idRegimenFiscalCErr: string;
    idFormaPagoCErr: string;
    correoCErr: string;
    codigoPostalCErr: string;
    idPaisCErr: string;
    idEstadoCErr: string;
    municipioCErr: string;
    coloniaCErr: string;
    calleCErr: string;
    numExteriorCErr: string;
    numInteriorCErr: string;
    diasVencimientoCErr: string;
    cuotaBasicaNormalCErr: string;
    cuotaTodoRiesgoNormalCErr: string;
    cuotaContenedorUnoCErr: string;
    cuotaContenedorDosCErr: string;
    calculoCuotaBasicaErr: string;
    calcularContenedorSecoCErr: string;
}

const errorMessage: ErrorMessage = {
    idClienteBaseCErr: "",
    nomClienteErr: "",
    rfcCErr: "",
    idRegimenFiscalCErr: "",
    idFormaPagoCErr: "",
    correoCErr: "",
    codigoPostalCErr: "",
    idPaisCErr: "",
    idEstadoCErr: "",
    municipioCErr: "",
    coloniaCErr: "",
    calleCErr: "",
    numExteriorCErr: "",
    numInteriorCErr: "",
    diasVencimientoCErr: "",
    cuotaBasicaNormalCErr: "",
    cuotaTodoRiesgoNormalCErr: "",
    cuotaContenedorUnoCErr: "",
    cuotaContenedorDosCErr: "",
    calculoCuotaBasicaErr: "",
    calcularContenedorSecoCErr: ""
};

const sinEstado:tipoDataEstado[] = [{
    idEstado:-1,
    idPaisE:-1,
    claveEstado:'SE',
    nomEstado:'No hay datos'
}];

const FormCliente:React.FC<ClienteFormProp> = ({onClose,clienteToEdit}) => {
    const {clientes,addCliente,updateCliente,clientesBase,regimenesFiscal,formasPago,paises,estados,codigosPostal,getClientesBase,getRegimenesFiscal,getFormasPago,getPaises,getEstados,getCodigosPostal,alert,getCantidadContenedor,cantidadContenedor}=useClienteStore();
    const [nomCliente,setNomCliente]=useState(clienteToEdit?.nomCliente || '');
    const [rfcC,setRfcC]=useState(clienteToEdit?.rfcC || '');
    const [correoC,setCorreoC]=useState(clienteToEdit?.correoC || '');
    const [coloniaC,setColoniaC]=useState(clienteToEdit?.coloniaC || '');
    const [calleC,setCalleC]=useState(clienteToEdit?.calleC || '');
    const [numExteriorC,setNumExteriorC]=useState(clienteToEdit?.numExteriorC || '');
    const [numInteriorC,setNumInteriorC]=useState(clienteToEdit?.numInteriorC || '');
    const [diasVencimientoC,setDiasVencimientoC]=useState(clienteToEdit?.diasVencimientoC || '');
    const [cuotaBasicaNormalC,setCuotaBasicaNormalC]=useState(clienteToEdit?.cuotaBasicaNormalC || 0);
    const [cuotaTodoRiesgoNormalC,setCuotaTodoRiesgoNormalC]=useState(clienteToEdit?.cuotaTodoRiesgoNormalC || 0);
    const [cuotaContenedorUnoC,setCuotaContenedorUnoC]=useState(clienteToEdit?.cuotaContenedorUnoC || 0);
    const [cuotaContenedorDosC,setCuotaContenedorDosC]=useState(clienteToEdit?.cuotaContenedorDosC || 0);const [calcularContenedorSecoC,setCalcularContenedorSecoC]=useState(clienteToEdit?.calcularContenedorSecoC || -1);
    const [calculoCuotaBasica,setCalculoCuotaBasica]=useState(clienteToEdit?.calculoCuotaBasica || false);

    const [costoContenedorSecoSafeC,setCostoContenedorSecoSafeC]=useState(clienteToEdit?.costoContenedorSecoSafeC || '');
    const [costoContenedorRefrigeradoSafeC,setCostoContenedorRefrigeradoSafeC]=useState(clienteToEdit?.costoContenedorRefrigeradoSafeC || '');
    const [costoContenedorIsotanqueSafeC,setCostoContenedorIsotanqueSafeC]=useState(clienteToEdit?.costoContenedorIsotanqueSafeC || '');
    const [costoMinimoSafeLinkC,setCostoMinimoSafeLinkC]=useState(clienteToEdit?.costoMinimoSafeLinkC || '');


    const [idClienteBaseC,setIdClienteBaseC]=useState(clienteToEdit?.idClienteBaseC || -1);
    const [idRegimenFiscalC,setIdRegimenFiscalC]=useState(clienteToEdit?.idRegimenFiscalC || -1);
    const [idFormaPagoC,setIdFormaPagoC]=useState(clienteToEdit?.idFormaPagoC || -1);
    const [codigoPostalC,setCodigoPostalC]=useState(clienteToEdit?.codigoPostalC || '');
    const [queryCodigoPostalC, setQueryCodigoPostalC] = useState<string>(clienteToEdit?.codigoPostalC || '');
    const [idPaisC,setIdPaisC]=useState(clienteToEdit?.idPaisC || null);
    const [paisInfo,setPaisInfo]=useState<tipoDataPais | null>(null);
    const [idEstadoC,setIdEstadoC]=useState(clienteToEdit?.idEstadoC || null);
    const [estadoInfo,setEstadoInfo]=useState<tipoDataEstado | null>(null);
    const [municipioC,setMunicipioC]=useState(clienteToEdit?.municipioC || '');
    const [queryIdPaisC, setQueryIdPaisC] = useState<string>("");
    const [queryIdEstadoC, setQueryIdEstadoC] = useState<string>("");
    const [estadoSeleccionado, setEstadoSeleccionado] = useState<tipoDataEstado[]>(sinEstado);
    const [errorMessages, setErrorMessages] = useState(errorMessage);
    const [isModalOpenClienteBase,setIsModalOpenClienteBase]=useState(false);
    const [editingClienteBase,setEditingClienteBase]=useState<null>(null);    
    const {user}=useSessionStore();
    const userNew=JSON.parse(user);

    const filterIdPaisC = useMemo(() => {
        if (!queryIdPaisC) return paises;
        return paises.filter(p =>
            p.nomPais?.toUpperCase().includes(queryIdPaisC.toUpperCase())
        );
    }, [queryIdPaisC, paises]);

    const selectIdPaisC = async (valor:any) => {
        if(valor){
            setPaisInfo(valor);
            setIdPaisC(valor.idPais);

            setEstadoInfo(null);
            setIdEstadoC(null);
            await getEstados(valor.idPais);
        }
    }; 

    useEffect(() => {
        setEstadoSeleccionado(estados);   
    }, [estados]);

    const filterIdEstadoC = useMemo(() => {
        if (!queryIdEstadoC) return estadoSeleccionado;
        if (queryIdEstadoC.length>2){
            return estadoSeleccionado.filter(p =>
                p.nomEstado?.toUpperCase().includes(queryIdEstadoC.toUpperCase())
            );
        }else{
            return sinEstado;
        }
        
    }, [queryIdEstadoC, estadoSeleccionado]);

    const selectIdEstadoC = (valor:any) => {
        if(valor){
            setEstadoInfo(valor);
            setIdEstadoC(valor.idEstado);
        }
    }; 

    /* CERRAMOS LA VENTANA MODAL DE MONEDA */
    const closeModal=()=>{
        setIsModalOpenClienteBase(false);
        getClientesBase();
    }
  
    /* CERRAMOS LA VENTANA MODAL DE ADD */
    const openAddModalClienteBase = (e:React.FormEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsModalOpenClienteBase(true);
    };

    const filterCodigoPostalC =
        queryCodigoPostalC.length<3
            ? ''
            : codigosPostal.filter((codigoPostal:any) => {
                return codigoPostal.nomCodigoPostal.toUpperCase().includes(queryCodigoPostalC.toUpperCase());
            });     

    //SE EJECUTA AL ESCRIBIR EN LA BUSQUEDA
    const searchCodigoPostalC = (valor:any) => {
        if(valor){
            setCodigoPostalC(valor);
            setQueryCodigoPostalC(valor);
        } 
    };

    //AL SELECCIONAR UNA OPCION DEL CODIGO POSTAL SE INSERTA A LOS CAMPOS
    const selectCodigoPostalC = (valor:any) => {
        if(valor){
            setCodigoPostalC(valor.nomCodigoPostal);
            setQueryCodigoPostalC(valor.nomCodigoPostal);
            setMunicipioC(valor.municipioCP);
            setColoniaC(valor.coloniaCP);
        }
    };

    //VERIFICAMOS SI EL RFC DEL CLIENTE YA SE AGREGO
    const verificarRfcCliente = (rfcCliente:any) => {
        if(clienteToEdit?.idCliente){
            const foundCliente:any=clientes.find((cliente)=>(cliente.rfcC===rfcCliente && cliente.idCliente!==clienteToEdit.idCliente));
            if(foundCliente){
                return true 
            } else{
                return false
            }
        }else{
            const foundCliente:any=clientes.find((cliente)=>(cliente.rfcC===rfcCliente));
            if(foundCliente){
                return true 
            } else{
                return false
            }
        }
        
    };

    //VERIFICAMOS SI EL EMAIL DEL CLIENTE YA SE AGREGO
    /* const verificarEmailCliente = (correoCliente:any) => {
        if(clienteToEdit?.idCliente){
            const foundCliente:any=clientes.find((cliente)=>(cliente.correoC===correoCliente && cliente.idCliente!==clienteToEdit.idCliente));
            if(foundCliente){
                return true 
            } else{
                return false
            }
        }else{
            const foundCliente:any=clientes.find((cliente)=>(cliente.correoC===correoCliente));
            if(foundCliente){
                return true 
            } else{
                return false
            }
        }
        
    };   */

    const handleSubmit = async (e: { preventDefault: () => void }) => {
        e.preventDefault();

        const error: ErrorMessage = {
            idClienteBaseCErr: "",
            nomClienteErr: "",
            rfcCErr: "",
            idRegimenFiscalCErr: "",
            idFormaPagoCErr: "",
            correoCErr: "",
            codigoPostalCErr: "",
            idPaisCErr: "",
            idEstadoCErr: "",
            municipioCErr: "",
            coloniaCErr: "",
            calleCErr: "",
            numExteriorCErr: "",
            numInteriorCErr: "",
            diasVencimientoCErr: "",
            cuotaBasicaNormalCErr: "",
            cuotaTodoRiesgoNormalCErr: "",
            cuotaContenedorUnoCErr: "",
            cuotaContenedorDosCErr: "",
            calculoCuotaBasicaErr: "",
            calcularContenedorSecoCErr: ""
        };

        if (idClienteBaseC==-1 && userNew.idPerfilU!==3) {
            error.idClienteBaseCErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!nomCliente.trim()){
            error.nomClienteErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!rfcC.trim()){
            error.rfcCErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (rfcC.length<12){
            error.rfcCErr = "Faltan caracteres";
            setErrorMessages(error);
        } else if (verificarRfcCliente(rfcC)){
            error.rfcCErr = "Ya existe este RFC en otro cliente";
            setErrorMessages(error);
        } else if (idRegimenFiscalC==-1){
            error.idRegimenFiscalCErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (idFormaPagoC==-1){
            error.idFormaPagoCErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!correoC.trim()){
            error.correoCErr = "Campo obligatorio";
            setErrorMessages(error);
        /* } else if (verificarEmailCliente(correoC)){
            error.correoCErr = "El correo ya se asigno a otro cliente";
            setErrorMessages(error); */
        } else if (!codigoPostalC.trim()){
            error.codigoPostalCErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (codigoPostalC.length<5){
            error.codigoPostalCErr = "Faltan números";
            setErrorMessages(error);
        } else if (!idPaisC){
            error.idPaisCErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!idEstadoC){
            error.idEstadoCErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!municipioC.trim()){
            error.municipioCErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!coloniaC.trim()){
            error.coloniaCErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!calleC.trim()){
            error.calleCErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!numExteriorC.trim()){
            error.numExteriorCErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(diasVencimientoC)<1){
            error.diasVencimientoCErr = "No puede ser menor a 1";
            setErrorMessages(error);
        } else if (String(cuotaBasicaNormalC).length<1){
            error.cuotaBasicaNormalCErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(cuotaBasicaNormalC)<0){
            error.cuotaBasicaNormalCErr = "No puede ser menor a 0";
            setErrorMessages(error);
        } else if (String(cuotaTodoRiesgoNormalC).length<1){
            error.cuotaTodoRiesgoNormalCErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(cuotaTodoRiesgoNormalC)<0){
            error.cuotaTodoRiesgoNormalCErr = "No puede ser menor a 0";
            setErrorMessages(error);
        } else if (String(cuotaContenedorUnoC).length<1){
            error.cuotaContenedorUnoCErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(cuotaContenedorUnoC)<0){
            error.cuotaContenedorUnoCErr = "No puede ser menor a 0";
            setErrorMessages(error);
        } else if (String(cuotaContenedorDosC).length<1){
            error.cuotaContenedorDosCErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(cuotaContenedorDosC)<0){
            error.cuotaContenedorDosCErr = "No puede ser menor a 0";
            setErrorMessages(error);
        } else if (Number(calcularContenedorSecoC)===-1){
            error.calcularContenedorSecoCErr = "Campo obligatorio";
            setErrorMessages(error);
        } else{

            const sinError: ErrorMessage = {
                idClienteBaseCErr: "",
                nomClienteErr: "",
                rfcCErr: "",
                idRegimenFiscalCErr: "",
                idFormaPagoCErr: "",
                correoCErr: "",
                codigoPostalCErr: "",
                idPaisCErr: "",
                idEstadoCErr: "",
                municipioCErr: "",
                coloniaCErr: "",
                calleCErr: "",
                numExteriorCErr: "",
                numInteriorCErr: "",
                diasVencimientoCErr: "",
                cuotaBasicaNormalCErr: "",
                cuotaTodoRiesgoNormalCErr: "",
                cuotaContenedorUnoCErr: "",
                cuotaContenedorDosCErr: "",
                calculoCuotaBasicaErr: "",
                calcularContenedorSecoCErr: ""
            };

            setErrorMessages(sinError);
            
            const formCliente = {idClienteBaseC,nomCliente,rfcC,idRegimenFiscalC,idFormaPagoC,correoC,codigoPostalC,idPaisC,idEstadoC,municipioC,coloniaC,calleC,numExteriorC,numInteriorC,diasVencimientoC,cuotaBasicaNormalC,cuotaTodoRiesgoNormalC,cuotaContenedorUnoC,cuotaContenedorDosC,calculoCuotaBasica,calcularContenedorSecoC,costoContenedorSecoSafeC,costoContenedorRefrigeradoSafeC,costoContenedorIsotanqueSafeC,costoMinimoSafeLinkC}
        
            if(clienteToEdit?.idCliente){
            await updateCliente(clienteToEdit.idCliente,formCliente);
            }else{
            await addCliente(formCliente);
            }
            onClose();
        }

    };

    useEffect(()=>{
        /* CARGAMOS LA LISTA DE REGISTROS */
        getClientesBase();
    },[getClientesBase]);

    useEffect(()=>{
        /* CARGAMOS LA LISTA DE REGISTROS */
        getRegimenesFiscal();
        getFormasPago();
        getPaises();
        getCodigosPostal();
        getCantidadContenedor()
    },[]);

    //SE BUSCA EL PAIS Y EL ESTADO SI SE VA A EDITAR
    useEffect(() => {

        if(clienteToEdit?.idPaisC){
            const paisesNew = paises?.find((pais)=>(pais.idPais===clienteToEdit?.idPaisC));

            setPaisInfo(paisesNew || null);
            getEstados(clienteToEdit?.idPaisC);
        }
        
        if(clienteToEdit?.idEstadoC){
            //getEstadoEdit(clienteToEdit?.idEstadoC);
            const estadoNew = estados?.find((estado)=>(estado.idEstado===clienteToEdit?.idEstadoC));
            setEstadoInfo(estadoNew || null);
        } 
        
    }, []);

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
                                    id="idClienteBaseCliente"
                                    className="select-md"
                                    name="idClienteBaseCliente"
                                    onChange={(e)=>setIdClienteBaseC(Number(e.target.value))}
                                    value={idClienteBaseC}
                                >
                                    <option value="-1">-Selecciona cliente base-</option>
                                    {clientesBase.map((item) => [
                                        <option key={item.idClienteBase} value={item.idClienteBase}>{item.nomClienteBase}</option>
                                    ])}
                                </Select>
                                <span className="text-red-500">{errorMessages.idClienteBaseCErr}</span>
                            </div>

                            <div className="sm:col-span-1 col-span-12">
                                <button title="Agregar cliente base" className="hover:text-primary pt-8"  onClick={openAddModalClienteBase}>
                                <Icon icon='ic:baseline-add-circle' className="text-base me-1" width={30} />
                                </button>
                            </div>

                        </div>
                    )
                }

                <div className="grid grid-cols-12 gap-6">

                    <div className="md:col-span-8 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Razón social:
                        </label>
                        <TextInput
                            name="nomCliente"
                            className="form-control"
                            type="text"
                            onChange={(e)=>setNomCliente(e.target.value.toUpperCase())}
                            value={nomCliente}
                            maxLength={60}
                            required
                        />
                        <span className="text-red-500">{errorMessages.nomClienteErr}</span>
                    </div>

                    <div className="md:col-span-4 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>RFC:
                        </label>
                        <TextInput
                            name="rfcCliente"
                            className="form-control"
                            type="text"
                            onChange={(e)=>setRfcC(e.target.value.toUpperCase())}
                            value={rfcC}
                            maxLength={13}
                            required
                        />
                        <span className="text-red-500">{errorMessages.rfcCErr}</span>
                    </div>

                    <div className="md:col-span-3 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Forma de pago:
                        </label>
                        <Select
                            id="idFormaPagoC"
                            className="select-md"
                            name="idFormaPagoC"
                            onChange={(e)=>setIdFormaPagoC(Number(e.target.value))}
                            value={idFormaPagoC}
                        >
                            <option value="-1">-Selecciona forma de pago-</option>
                            {formasPago.map((item) => [
                                <option key={item.idFormaPago} value={item.idFormaPago}>{item.nomFormaPago}</option>
                            ])}
                        </Select>
                        <span className="text-red-500">{errorMessages.idFormaPagoCErr}</span>
                    </div>   

                    <div className="md:col-span-5 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Régimen fiscal:
                        </label>
                        <Select
                            id="idRegimenFiscalC"
                            className="select-md"
                            name="idRegimenFiscalC"
                            onChange={(e)=>setIdRegimenFiscalC(Number(e.target.value))}
                            value={idRegimenFiscalC}
                        >
                            <option value="-1">-Selecciona regimen fiscal-</option>
                            {regimenesFiscal.map((item) => [
                                <option key={item.idRegimenFiscal} value={item.idRegimenFiscal}>{item.nomRegimenFiscal}</option>
                            ])}
                        </Select>
                        <span className="text-red-500">{errorMessages.idRegimenFiscalCErr}</span>
                    </div>

                    <div className="md:col-span-4 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Correo electrónico:
                        </label>
                        <TextInput
                            name="correoC"
                            className="form-control"
                            type="email"
                            onChange={(e)=>setCorreoC(e.target.value.toLowerCase())}
                            value={correoC}
                            maxLength={50}
                            required
                        />
                        <span className="text-red-500">{errorMessages.correoCErr}</span>
                    </div>
                
                </div>

                    {!clienteToEdit?.idCliente 
                    
                    ?   (
                            <div className="grid grid-cols-12 gap-6 pt-5">
                                <div className="md:col-span-5 col-span-12">
                                    <label htmlFor="" className="mb-2 block capitalize text-black">
                                        <span className="text-red-500">*</span>Código postal:
                                    </label>

                                    <Combobox
                                        value={codigoPostalC}
                                        /* onChange={(value) => setCodigoPostalC(value || '')} */
                                        onChange={(value) => selectCodigoPostalC(value)}
                                        /* onClose={() => setQueryPaisDestinoCobertura("")} */
                                        >
                                            <div className="relative">
                                                <ComboboxInput
                                                className={clsx(
                                                    "w-full ui-form-control rounded-md p-2 text-black",
                                                    "focus:outline-none focus:dark:ring-2 focus:dark:ring-white/25"
                                                )}
                                                displayValue={(codigoPostalC: any) => codigoPostalC.nomCodigoPostal || queryCodigoPostalC}
                                                onChange={(event) => searchCodigoPostalC(event.target.value.toUpperCase())}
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
                                                {
                                                    filterCodigoPostalC
                                                        ?
                                                        filterCodigoPostalC.map((codigoPostalC) => (
                                                        <ComboboxOption
                                                            key={codigoPostalC.idCodigoPostal}
                                                            value={codigoPostalC}
                                                            className="group flex cursor-pointer ui-dropdown-item bg-hover dark:bg-hover hover:text-primary text-black"
                                                        >
                                                            <div className="">
                                                                <div className="flex">
                                                                    <h6 className="text-[13px] pr-2">{codigoPostalC.nomCodigoPostal}</h6> - 
                                                                    <p className="text-[13px] pl-2">{codigoPostalC.estadoCP}</p>
                                                                </div>
            
                                                                <div className="flex">
                                                                    <p className="text-[13px] pr-2">{codigoPostalC.municipioCP}</p> - 
                                                                    <p className="text-[13px] pl-2">{codigoPostalC.coloniaCP}</p>
                                                                </div>
                                                                
                                                            </div>
                                                        </ComboboxOption>
                                                        ))
                                                        :''
                                                }
                                            </ComboboxOptions>
                                    </Combobox>
                                    <span className="text-red-500">{errorMessages.codigoPostalCErr}</span>
                                </div>

                                <div className="md:col-span-3 col-span-12">
                                    <label htmlFor="" className="mb-2 block capitalize text-black">
                                        <span className="text-red-500">*</span>Pais:
                                    </label>

                                    <Combobox
                                    value={paisInfo}
                                    onChange={(value) => selectIdPaisC(value)}
                                    onClose={() => setQueryIdPaisC("")}
                                    >
                                        <div className="relative">
                                            <ComboboxInput
                                            className={clsx(
                                                "w-full ui-form-control rounded-md p-2 text-black",
                                                "focus:outline-none focus:dark:ring-2 focus:dark:ring-white/25"
                                            )}
                                            displayValue={(pais: any) => pais?.nomPais}
                                            onChange={(event) => setQueryIdPaisC(event.target.value)}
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
                                            {filterIdPaisC.map((pais) => (
                                            <ComboboxOption
                                                key={pais.idPais}
                                                value={pais}
                                                className="group flex cursor-pointer ui-dropdown-item bg-hover dark:bg-hover hover:text-primary text-primary dark:text-primary data-[focus]:bg-hover data-[focus]:text-primary"
                                            >
                                                <div className="text-sm text-ld hover:text-primary data-[focus]:text-primary"><b>
                                                {pais.clavePais}
                                                </b>
                                                </div>
                                                <div className="text-sm text-ld hover:text-primary data-[focus]:text-primary">
                                                {pais.nomPais}
                                                </div>
                                            </ComboboxOption>
                                            ))}
                                        </ComboboxOptions>
                                    </Combobox>
                                    <span className="text-red-500">{errorMessages.idPaisCErr}</span>
                                </div> 

                                <div className="md:col-span-4 col-span-12">
                                    <label htmlFor="" className="mb-2 block capitalize text-black">
                                        <span className="text-red-500">*</span>Estado:
                                    </label>
                                    <Combobox
                                    value={estadoInfo}
                                    onChange={(value) => selectIdEstadoC(value)}
                                    onClose={() => setQueryIdEstadoC("")} 
                                    >
                                        <div className="relative">
                                            <ComboboxInput
                                            className={clsx(
                                                "w-full ui-form-control rounded-md p-2 text-black",
                                                "focus:outline-none focus:dark:ring-2 focus:dark:ring-white/25"
                                            )}
                                            displayValue={(estado: any) => estado?.nomEstado}
                                            onChange={(event) => setQueryIdEstadoC(event.target.value)}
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
                                            {filterIdEstadoC.map((estado:any) => (
                                            <ComboboxOption
                                                key={estado.idEstado}
                                                value={estado}
                                                className="group flex cursor-pointer ui-dropdown-item bg-hover dark:bg-hover hover:text-primary text-primary dark:text-primary data-[focus]:bg-hover data-[focus]:text-primary"
                                            >
                                                <div className="text-sm text-ld hover:text-primary data-[focus]:text-primary"><b>
                                                {estado.claveEstado}
                                                </b>
                                                </div>
                                                <div className="text-sm text-ld hover:text-primary data-[focus]:text-primary">
                                                {estado.nomEstado}
                                                </div>
                                            </ComboboxOption>
                                            ))}
                                        </ComboboxOptions>
                                    </Combobox>
                                    <span className="text-red-500">{errorMessages.idEstadoCErr}</span>
                                </div>  

                                <div className="md:col-span-6 col-span-12">
                                    <label htmlFor="" className="mb-2 block capitalize text-black">
                                        <span className="text-red-500">*</span>Municipio:
                                    </label>
                                    <TextInput
                                        name="municipioC"
                                        className="form-control"
                                        type="text"
                                        onChange={(e)=>setMunicipioC(e.target.value.toUpperCase())}
                                        value={municipioC}
                                        maxLength={200}
                                    />
                                    <span className="text-red-500">{errorMessages.municipioCErr}</span>
                                </div>       

                                <div className="md:col-span-6 col-span-12">
                                    <label htmlFor="" className="mb-2 block capitalize text-black">
                                        <span className="text-red-500">*</span>Colonia:
                                    </label>
                                    <TextInput
                                        name="coloniaC"
                                        className="form-control"
                                        type="text"
                                        onChange={(e)=>setColoniaC(e.target.value.toUpperCase())}
                                        value={coloniaC}
                                        maxLength={60}
                                        required
                                    />
                                    <span className="text-red-500">{errorMessages.coloniaCErr}</span>
                                </div>     

                                <div className="md:col-span-6 col-span-12">
                                    <label htmlFor="" className="mb-2 block capitalize text-black">
                                        <span className="text-red-500">*</span>Calle:
                                    </label>
                                    <TextInput
                                        name="calleC"
                                        className="form-control"
                                        type="text"
                                        onChange={(e)=>setCalleC(e.target.value.toUpperCase())}
                                        value={calleC}
                                        maxLength={60}
                                        required
                                    />
                                    <span className="text-red-500">{errorMessages.calleCErr}</span>
                                </div>  

                                <div className="md:col-span-3 col-span-12">
                                    <label htmlFor="" className="mb-2 block capitalize text-black">
                                        <span className="text-red-500">*</span>Número exterior:
                                    </label>
                                    <TextInput
                                        name="numExteriorC"
                                        className="form-control"
                                        type="text"
                                        onChange={(e)=>setNumExteriorC(e.target.value.toUpperCase())}
                                        value={numExteriorC}
                                        maxLength={50}
                                        required
                                    />
                                    <span className="text-red-500">{errorMessages.numExteriorCErr}</span>
                                </div>       

                                <div className="md:col-span-3 col-span-12">
                                    <label htmlFor="" className="mb-2 block capitalize text-black">
                                        Número interior:
                                    </label>
                                    <TextInput
                                        name="numInteriorC"
                                        className="form-control"
                                        type="text"
                                        onChange={(e)=>setNumInteriorC(e.target.value.toUpperCase())}
                                        value={numInteriorC}
                                        maxLength={50}
                                    />
                                </div>
                            </div>
                        )
                    : null}

                <div className="grid grid-cols-12 gap-6 pt-5">

                    {/* lo de mas */}
                    <div className="md:col-span-3 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Dias de vencimiento:
                        </label>
                        <TextInput
                            name="diasVencimientoC"
                            className="form-control"
                            type="number"
                            onChange={(e)=>setDiasVencimientoC(e.target.value)}
                            value={diasVencimientoC}
                            maxLength={7}
                            required
                        />
                        <span className="text-red-500">{errorMessages.diasVencimientoCErr}</span>
                    </div>

                    <div className="md:col-span-3 col-span-12">
                        <div className="flex items-center space-x-2 pt-9">
                            <Checkbox 
                                id="calculoCuotaBasica" 
                                onChange={(e)=>setCalculoCuotaBasica(e.target.checked)}
                                checked={calculoCuotaBasica}
                            />
                            <label htmlFor="calculoCuotaBasica" className="text-ld">
                            Calcular usando cuota básica
                            </label>
                        </div>
                    </div>

                    <div className="md:col-span-3 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Cuota básica normal:
                        </label>
                        <TextInput
                            name="cuotaBasicaNormalC"
                            className="form-control"
                            type="number"
                            onChange={(e)=>setCuotaBasicaNormalC(e.target.value)}
                            value={cuotaBasicaNormalC}
                            maxLength={7}
                            required
                        />
                        <span className="text-red-500">{errorMessages.cuotaBasicaNormalCErr}</span>
                    </div>

                    <div className="md:col-span-3 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Cuota todo riesgo normal:
                        </label>
                        <TextInput
                            name="cuotaTodoRiesgoNormalC"
                            className="form-control"
                            type="number"
                            onChange={(e)=>setCuotaTodoRiesgoNormalC(e.target.value)}
                            value={cuotaTodoRiesgoNormalC}
                            maxLength={7}
                            required
                        />
                        <span className="text-red-500">{errorMessages.cuotaTodoRiesgoNormalCErr}</span>
                    </div>

                    <div className="md:col-span-3 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Cuota final contenedor uno:
                        </label>
                        <TextInput
                            name="cuotaContenedorUnoC"
                            className="form-control"
                            type="number"
                            onChange={(e)=>setCuotaContenedorUnoC(e.target.value)}
                            value={cuotaContenedorUnoC}
                            maxLength={7}
                            required
                        />
                        <span className="text-red-500">{errorMessages.cuotaContenedorUnoCErr}</span>
                    </div>

                    <div className="md:col-span-3 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Cuota final contenedor dos:
                        </label>
                        <TextInput
                            name="cuotaContenedorDosC"
                            className="form-control"
                            type="number"
                            onChange={(e)=>setCuotaContenedorDosC(e.target.value)}
                            value={cuotaContenedorDosC}
                            maxLength={7}
                            required
                        />
                        <span className="text-red-500">{errorMessages.cuotaContenedorDosCErr}</span>
                    </div>

                    <div className="md:col-span-4 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Asegurar contenedor seco con?:
                        </label>
                        <Select
                            className="select-md"
                            name="aseguraContenedor"
                            onChange={(e) => setCalcularContenedorSecoC(Number(e.target.value))}
                            value={calcularContenedorSecoC}
                        >
                            <option value="-1">-Selecciona la suma-</option>
                            {cantidadContenedor.map((item:any) => [
                                <option key={`${item.idCantidadContenedor}-suma`} value={item.idCantidadContenedor}>{formatearComoPesos(item.sumaAseguradaCC)}</option>
                            ])}
                        </Select>
                        <span className="text-red-500">{errorMessages.calcularContenedorSecoCErr}</span>
                    </div>

                    <div className="md:col-span-3 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            Costo contenedor seco:
                        </label>
                        <TextInput
                            name="costoContenedorSecoSafeC"
                            className="form-control"
                            type="number"
                            onChange={(e)=>setCostoContenedorSecoSafeC(e.target.value)}
                            value={costoContenedorSecoSafeC}
                            maxLength={7}
                        />
                    </div>
                    
                    <div className="md:col-span-3 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            Costo contenedor refrigerado:
                        </label>
                        <TextInput
                            name="costoContenedorRefrigeradoSafeC"
                            className="form-control"
                            type="number"
                            onChange={(e)=>setCostoContenedorRefrigeradoSafeC(e.target.value)}
                            value={costoContenedorRefrigeradoSafeC}
                            maxLength={7}
                        />
                    </div>

                    <div className="md:col-span-3 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            Costo isotanque:
                        </label>
                        <TextInput
                            name="costoContenedorIsotanqueSafeC"
                            className="form-control"
                            type="number"
                            onChange={(e)=>setCostoContenedorIsotanqueSafeC(e.target.value)}
                            value={costoContenedorIsotanqueSafeC}
                            maxLength={7}
                        />
                    </div>

                    <div className="md:col-span-3 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            Costo minimo SafeLink:
                        </label>
                        <TextInput
                            name="costoMinimoSafeLinkC"
                            className="form-control"
                            type="number"
                            onChange={(e)=>setCostoMinimoSafeLinkC(e.target.value)}
                            value={costoMinimoSafeLinkC}
                            maxLength={7}
                        />
                    </div>

                </div>

                <div className="md:col-span-6 col-span-12 pt-3">
                Nota: Los campos señalados con el <span className="text-red-500">*</span> son obligatorios.
                </div>
                <Modal.Footer className="p-0 pt-6">
                <Button color={"primary"} className="bg-primary" type="submit">
                    <Icon icon='ic:baseline-save' className="text-base me-1" width={24} /> {clienteToEdit ? 'Actualizar' : 'Agregar'}
                </Button>
                <Button color="error" onClick={onClose}>
                    <Icon icon='ic:baseline-cancel' className="text-base me-1" width={24} /> Cancelar
                </Button>
                </Modal.Footer>
            </form>
        </div>

        {/* MODAL PARA AGREGAR O EDITAR */}
        <Modal show={isModalOpenClienteBase} size="4xl" onClose={closeModal} >
            <Modal.Header className="pb-0">{'Agregar un cliente base'}</Modal.Header>
            <Modal.Body>
            <FormClienteBase clienteBaseToEdit={editingClienteBase} onClose={closeModal} />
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
export default FormCliente;