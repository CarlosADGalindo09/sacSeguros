"use client";
import React, { useEffect, useState } from "react";
import {
  Modal,
  Button,
  TextInput,
  Label,
  Select,
  Alert,
  Checkbox,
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
    paisCErr: string;
    estadoCErr: string;
    municipioCErr: string;
    coloniaCErr: string;
    calleCErr: string;
    numExteriorCErr: string;
    numInteriorCErr: string;
    diasVencimientoCErr: string;
    cuotaBasicaNormalCErr: string;
    cuotaBasicaVariosCErr: string;
    cuotaBasicaMotoCErr: string;
    cuotaBasicaVidrioCErr: string;
    cuotaBasicaMineralesCErr: string;
    cuotaTodoRiesgoNormalCErr: string;
    cuotaTodoRiesgoVariosCErr: string;
    cuotaTodoRiesgoMotoCErr: string;
    cuotaTodoRiesgoVidrioCErr: string;
    cuotaTodoRiesgoMineralesCErr: string;
    cuotaContenedorSecoUnoCErr: string;
    cuotaContenedorSecoDosCErr: string;
    cuotaContenedorRefrigeradoCErr: string;
    cuotaContenedorUnoCErr: string;
    cuotaContenedorDosCErr: string;
    calculoCuotaBasicaErr: string;
}

const errorMessage: ErrorMessage = {
    idClienteBaseCErr: "",
    nomClienteErr: "",
    rfcCErr: "",
    idRegimenFiscalCErr: "",
    idFormaPagoCErr: "",
    correoCErr: "",
    codigoPostalCErr: "",
    paisCErr: "",
    estadoCErr: "",
    municipioCErr: "",
    coloniaCErr: "",
    calleCErr: "",
    numExteriorCErr: "",
    numInteriorCErr: "",
    diasVencimientoCErr: "",
    cuotaBasicaNormalCErr: "",
    cuotaBasicaVariosCErr: "",
    cuotaBasicaMotoCErr: "",
    cuotaBasicaVidrioCErr: "",
    cuotaBasicaMineralesCErr: "",
    cuotaTodoRiesgoNormalCErr: "",
    cuotaTodoRiesgoVariosCErr: "",
    cuotaTodoRiesgoMotoCErr: "",
    cuotaTodoRiesgoVidrioCErr: "",
    cuotaTodoRiesgoMineralesCErr: "",
    cuotaContenedorSecoUnoCErr: "",
    cuotaContenedorSecoDosCErr: "",
    cuotaContenedorRefrigeradoCErr: "",
    cuotaContenedorUnoCErr: "",
    cuotaContenedorDosCErr: "",
    calculoCuotaBasicaErr: "",
};

const FormCliente:React.FC<ClienteFormProp> = ({onClose,clienteToEdit}) => {
    const {clientes,addCliente,updateCliente,clientesBase,regimenesFiscal,formasPago,paises,estados,municipios,codigosPostal,getClientesBase,getRegimenesFiscal,getFormasPago,getPaises,getEstados,getMunicipios,getCodigosPostal,alert}=useClienteStore();
    const [nomCliente,setNomCliente]=useState(clienteToEdit?.nomCliente || '');
    const [rfcC,setRfcC]=useState(clienteToEdit?.rfcC || '');
    const [isDisabledRfc,setIsDisabledRfc]=useState(clienteToEdit?.rfcC ? true : false);
    const [correoC,setCorreoC]=useState(clienteToEdit?.correoC || '');
    const [isDisabledCorreo,setIsDisabledCorreo]=useState(clienteToEdit?.correoC ? true : false);
    const [coloniaC,setColoniaC]=useState(clienteToEdit?.coloniaC || '');
    const [calleC,setCalleC]=useState(clienteToEdit?.calleC || '');
    const [numExteriorC,setNumExteriorC]=useState(clienteToEdit?.numExteriorC || '');
    const [numInteriorC,setNumInteriorC]=useState(clienteToEdit?.numInteriorC || '');
    const [diasVencimientoC,setDiasVencimientoC]=useState(clienteToEdit?.diasVencimientoC || '');
    const [cuotaBasicaNormalC,setCuotaBasicaNormalC]=useState(clienteToEdit?.cuotaBasicaNormalC || 0);
    const [cuotaBasicaVariosC,setCuotaBasicaVariosC]=useState(clienteToEdit?.cuotaBasicaVariosC || 0);
    const [cuotaBasicaMotoC,setCuotaBasicaMotoC]=useState(clienteToEdit?.cuotaBasicaMotoC || 0);
    const [cuotaBasicaVidrioC,setCuotaBasicaVidrioC]=useState(clienteToEdit?.cuotaBasicaVidrioC || 0);
    const [cuotaBasicaMineralesC,setCuotaBasicaMineralesC]=useState(clienteToEdit?.cuotaBasicaMineralesC || 0);
    const [cuotaTodoRiesgoNormalC,setCuotaTodoRiesgoNormalC]=useState(clienteToEdit?.cuotaTodoRiesgoNormalC || 0);
    const [cuotaTodoRiesgoVariosC,setCuotaTodoRiesgoVariosC]=useState(clienteToEdit?.cuotaTodoRiesgoVariosC || 0);
    const [cuotaTodoRiesgoMotoC,setCuotaTodoRiesgoMotoC]=useState(clienteToEdit?.cuotaTodoRiesgoMotoC || 0);
    const [cuotaTodoRiesgoVidrioC,setCuotaTodoRiesgoVidrioC]=useState(clienteToEdit?.cuotaTodoRiesgoVidrioC || 0);
    const [cuotaTodoRiesgoMineralesC,setCuotaTodoRiesgoMineralesC]=useState(clienteToEdit?.cuotaTodoRiesgoMineralesC || 0);
    const [cuotaContenedorSecoUnoC,setCuotaContenedorSecoUnoC]=useState(clienteToEdit?.cuotaContenedorSecoUnoC || 0);
    const [cuotaContenedorSecoDosC,setCuotaContenedorSecoDosC]=useState(clienteToEdit?.cuotaContenedorSecoDosC || 0);
    const [cuotaContenedorRefrigeradoC,setCuotaContenedorRefrigeradoC]=useState(clienteToEdit?.cuotaContenedorRefrigeradoC || 0);
    const [cuotaContenedorUnoC,setCuotaContenedorUnoC]=useState(clienteToEdit?.cuotaContenedorUnoC || 0);
    const [cuotaContenedorDosC,setCuotaContenedorDosC]=useState(clienteToEdit?.cuotaContenedorDosC || 0);
    const [calculoCuotaBasica,setCalculoCuotaBasica]=useState(clienteToEdit?.calculoCuotaBasica || false);
    const [idClienteBaseC,setIdClienteBaseC]=useState(clienteToEdit?.idClienteBaseC || -1);
    const [idRegimenFiscalC,setIdRegimenFiscalC]=useState(clienteToEdit?.idRegimenFiscalC || -1);
    const [idFormaPagoC,setIdFormaPagoC]=useState(clienteToEdit?.idFormaPagoC || -1);
    const [codigoPostalC,setCodigoPostalC]=useState(clienteToEdit?.codigoPostalC || '');
    const [queryCodigoPostalC, setQueryCodigoPostalC] = useState<string>(clienteToEdit?.codigoPostalC || '');
    const [paisC,setPaisC]=useState(clienteToEdit?.paisC || '');
    const [estadoC,setEstadoC]=useState(clienteToEdit?.estadoC || '');
    const [municipioC,setMunicipioC]=useState(clienteToEdit?.municipioC || '');
    const [queryPaisC, setQueryPaisC] = useState<string>("");
    const [queryEstadoC, setQueryEstadoC] = useState<string>("");
    const [queryMunicipioC, setQueryMunicipioC] = useState<string>("");
    const [errorMessages, setErrorMessages] = useState(errorMessage);
    const [isModalOpenClienteBase,setIsModalOpenClienteBase]=useState(false);
    const [editingClienteBase,setEditingClienteBase]=useState<null>(null);    
    const {user}=useSessionStore();
    const userNew=JSON.parse(user);

    const filterPaisC =
        queryPaisC === ""
            ? paises
            : paises.filter((PaisCobertura:any) => {
                return PaisCobertura.nomPais.toUpperCase().includes(queryPaisC.toUpperCase());
            });

    const selectPaisC = (valor:any) => {
        setPaisC(valor);
        setQueryPaisC(valor);
    }; 

    const filterEstadoC =
        queryEstadoC === ""
            ? estados
            : estados.filter((estadoCobertura:any) => {
                return estadoCobertura.nomEstado.toUpperCase().includes(queryEstadoC.toUpperCase());
            });

    const selectEstadoC = (valor:any) => {
        setEstadoC(valor);
        setQueryEstadoC(valor);
    }; 

    const filterMunicipioC =
        queryMunicipioC === ""
            ? municipios
            : municipios.filter((municipioCobertura:any) => {
                return municipioCobertura.nomMunicipio.toUpperCase().includes(queryMunicipioC.toUpperCase());
            });

    const selectMunicipioC = (valor:any) => {
        setMunicipioC(valor);
        setQueryMunicipioC(valor);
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
        setCodigoPostalC(valor);
        setQueryCodigoPostalC(valor);
    };

    //AL SELECCIONAR UNA OPCION DEL CODIGO POSTAL SE INSERTA A LOS CAMPOS
    const selectCodigoPostalC = (valor:any) => {
            setCodigoPostalC(valor.nomCodigoPostal);
            setQueryCodigoPostalC(valor.nomCodigoPostal);
            setEstadoC(valor.estadoCP);
            setMunicipioC(valor.municipioCP);
            setColoniaC(valor.coloniaCP);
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
    const verificarEmailCliente = (correoCliente:any) => {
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
        
    };  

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
            paisCErr: "",
            estadoCErr: "",
            municipioCErr: "",
            coloniaCErr: "",
            calleCErr: "",
            numExteriorCErr: "",
            numInteriorCErr: "",
            diasVencimientoCErr: "",
            cuotaBasicaNormalCErr: "",
            cuotaBasicaVariosCErr: "",
            cuotaBasicaMotoCErr: "",
            cuotaBasicaVidrioCErr: "",
            cuotaBasicaMineralesCErr: "",
            cuotaTodoRiesgoNormalCErr: "",
            cuotaTodoRiesgoVariosCErr: "",
            cuotaTodoRiesgoMotoCErr: "",
            cuotaTodoRiesgoVidrioCErr: "",
            cuotaTodoRiesgoMineralesCErr: "",
            cuotaContenedorSecoUnoCErr: "",
            cuotaContenedorSecoDosCErr: "",
            cuotaContenedorRefrigeradoCErr: "",
            cuotaContenedorUnoCErr: "",
            cuotaContenedorDosCErr: "",
            calculoCuotaBasicaErr: "",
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
        } else if (rfcC.length<13){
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
        } else if (verificarEmailCliente(correoC)){
            error.correoCErr = "El correo ya se asigno a otro cliente";
            setErrorMessages(error);
        } else if (!codigoPostalC.trim()){
            error.codigoPostalCErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (codigoPostalC.length<5){
            error.codigoPostalCErr = "Faltan números";
            setErrorMessages(error);
        } else if (!paisC.trim()){
            error.paisCErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!estadoC.trim()){
            error.estadoCErr = "Campo obligatorio";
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
        } else if (String(cuotaBasicaVariosC).length<1){
            error.cuotaBasicaVariosCErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(cuotaBasicaVariosC)<0){
            error.cuotaBasicaVariosCErr = "No puede ser menor a 0";
            setErrorMessages(error);
        } else if (String(cuotaBasicaMotoC).length<1){
            error.cuotaBasicaMotoCErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(cuotaBasicaMotoC)<0){
            error.cuotaBasicaMotoCErr = "No puede ser menor a 0";
            setErrorMessages(error);
        } else if (String(cuotaBasicaVidrioC).length<1){
            error.cuotaBasicaVidrioCErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(cuotaBasicaVidrioC)<0){
            error.cuotaBasicaVidrioCErr = "No puede ser menor a 0";
            setErrorMessages(error);
        } else if (String(cuotaBasicaMineralesC).length<1){
            error.cuotaBasicaMineralesCErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(cuotaBasicaMineralesC)<0){
            error.cuotaBasicaMineralesCErr = "No puede ser menor a 0";
            setErrorMessages(error);
        } else if (String(cuotaTodoRiesgoNormalC).length<1){
            error.cuotaTodoRiesgoNormalCErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(cuotaTodoRiesgoNormalC)<0){
            error.cuotaTodoRiesgoNormalCErr = "No puede ser menor a 0";
            setErrorMessages(error);
        } else if (String(cuotaTodoRiesgoVariosC).length<1){
            error.cuotaTodoRiesgoVariosCErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(cuotaTodoRiesgoVariosC)<0){
            error.cuotaTodoRiesgoVariosCErr = "No puede ser menor a 0";
            setErrorMessages(error);
        } else if (String(cuotaTodoRiesgoMotoC).length<1){
            error.cuotaTodoRiesgoMotoCErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(cuotaTodoRiesgoMotoC)<0){
            error.cuotaTodoRiesgoMotoCErr = "No puede ser menor a 0";
            setErrorMessages(error);
        } else if (String(cuotaTodoRiesgoVidrioC).length<1){
            error.cuotaTodoRiesgoVidrioCErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(cuotaTodoRiesgoVidrioC)<0){
            error.cuotaTodoRiesgoVidrioCErr = "No puede ser menor a 0";
            setErrorMessages(error);
        } else if (String(cuotaTodoRiesgoMineralesC).length<1){
            error.cuotaTodoRiesgoMineralesCErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(cuotaTodoRiesgoMineralesC)<0){
            error.cuotaTodoRiesgoMineralesCErr = "No puede ser menor a 0";
            setErrorMessages(error);
        } else if (String(cuotaContenedorSecoUnoC).length<1){
            error.cuotaContenedorSecoUnoCErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(cuotaContenedorSecoUnoC)<0){
            error.cuotaContenedorSecoUnoCErr = "No puede ser menor a 0";
            setErrorMessages(error);
        } else if (String(cuotaContenedorSecoDosC).length<1){
            error.cuotaContenedorSecoDosCErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(cuotaContenedorSecoDosC)<0){
            error.cuotaContenedorSecoDosCErr = "No puede ser menor a 0";
            setErrorMessages(error);
        } else if (String(cuotaContenedorRefrigeradoC).length<1){
            error.cuotaContenedorRefrigeradoCErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(cuotaContenedorRefrigeradoC)<0){
            error.cuotaContenedorRefrigeradoCErr = "No puede ser menor a 0";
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
        } else{

            const sinError: ErrorMessage = {
                idClienteBaseCErr: "",
                nomClienteErr: "",
                rfcCErr: "",
                idRegimenFiscalCErr: "",
                idFormaPagoCErr: "",
                correoCErr: "",
                codigoPostalCErr: "",
                paisCErr: "",
                estadoCErr: "",
                municipioCErr: "",
                coloniaCErr: "",
                calleCErr: "",
                numExteriorCErr: "",
                numInteriorCErr: "",
                diasVencimientoCErr: "",
                cuotaBasicaNormalCErr: "",
                cuotaBasicaVariosCErr: "",
                cuotaBasicaMotoCErr: "",
                cuotaBasicaVidrioCErr: "",
                cuotaBasicaMineralesCErr: "",
                cuotaTodoRiesgoNormalCErr: "",
                cuotaTodoRiesgoVariosCErr: "",
                cuotaTodoRiesgoMotoCErr: "",
                cuotaTodoRiesgoVidrioCErr: "",
                cuotaTodoRiesgoMineralesCErr: "",
                cuotaContenedorSecoUnoCErr: "",
                cuotaContenedorSecoDosCErr: "",
                cuotaContenedorRefrigeradoCErr: "",
                cuotaContenedorUnoCErr: "",
                cuotaContenedorDosCErr: "",
                calculoCuotaBasicaErr: "",
            };

            setErrorMessages(sinError);
            
            const formCliente = {idClienteBaseC,nomCliente,rfcC,idRegimenFiscalC,idFormaPagoC,correoC,codigoPostalC,paisC,estadoC,municipioC,coloniaC,calleC,numExteriorC,numInteriorC,diasVencimientoC,cuotaBasicaNormalC,cuotaBasicaVariosC,cuotaBasicaMotoC,cuotaBasicaVidrioC,cuotaBasicaMineralesC,cuotaTodoRiesgoNormalC,cuotaTodoRiesgoVariosC,cuotaTodoRiesgoMotoC,cuotaTodoRiesgoVidrioC,cuotaTodoRiesgoMineralesC,cuotaContenedorSecoUnoC,cuotaContenedorSecoDosC,cuotaContenedorRefrigeradoC,cuotaContenedorUnoC,cuotaContenedorDosC,calculoCuotaBasica}
        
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
        getRegimenesFiscal();
        getFormasPago();
        getPaises();
        getEstados();
        getMunicipios();
        getCodigosPostal();
    },[getClientesBase,getRegimenesFiscal,getFormasPago,getPaises,getEstados,getMunicipios,getCodigosPostal]);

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
                                        value={paisC}
                                        onChange={(value) => setPaisC(value || '')}
                                        /* onClose={() => setQueryPaisDestinoCobertura("")} */
                                        >
                                            <div className="relative">
                                                <ComboboxInput
                                                className={clsx(
                                                    "w-full ui-form-control rounded-md p-2 text-black",
                                                    "focus:outline-none focus:dark:ring-2 focus:dark:ring-white/25"
                                                )}
                                                displayValue={(paisC: any) => paisC || queryPaisC}
                                                onChange={(event) => selectPaisC(event.target.value.toUpperCase())}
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
                                                {filterPaisC.map((paisC) => (
                                                <ComboboxOption
                                                    key={paisC.idPais}
                                                    value={paisC.nomPais}
                                                    className="group flex cursor-pointer ui-dropdown-item bg-hover dark:bg-hover hover:text-primary text-primary dark:text-primary data-[focus]:bg-hover data-[focus]:text-primary"
                                                >
                                                    <Icon
                                                    icon="solar:check-read-linear"
                                                    className="invisible  group-data-[paisC]:visible"
                                                    height={20}
                                                    />
                                                    <div className="text-sm text-ld hover:text-primary data-[focus]:text-primary">
                                                    {paisC.nomPais}
                                                    </div>
                                                </ComboboxOption>
                                                ))}
                                            </ComboboxOptions>
                                    </Combobox>
                                    <span className="text-red-500">{errorMessages.paisCErr}</span>
                                </div> 

                                <div className="md:col-span-4 col-span-12">
                                    <label htmlFor="" className="mb-2 block capitalize text-black">
                                        <span className="text-red-500">*</span>Estado:
                                    </label>
                                    <Combobox
                                        value={estadoC}
                                        onChange={(value) => setEstadoC(value || '')}
                                        /* onClose={() => setQueryPaisOrigenCobertura("")} */
                                        >
                                            <div className="relative">
                                                <ComboboxInput
                                                className={clsx(
                                                    "w-full ui-form-control rounded-md p-2 text-black",
                                                    "focus:outline-none focus:dark:ring-2 focus:dark:ring-white/25"
                                                )}
                                                displayValue={(estadoC: any) => estadoC || queryEstadoC}
                                                onChange={(event) => selectEstadoC(event.target.value.toUpperCase())}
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
                                                {filterEstadoC.map((estadoC) => (
                                                <ComboboxOption
                                                    key={estadoC.idEstado}
                                                    value={estadoC.nomEstado}
                                                    className="group flex cursor-pointer ui-dropdown-item bg-hover dark:bg-hover hover:text-primary text-primary dark:text-primary data-[focus]:bg-hover data-[focus]:text-primary"
                                                >
                                                    <Icon
                                                    icon="solar:check-read-linear"
                                                    className="invisible  group-data-[estadoC]:visible"
                                                    height={20}
                                                    />
                                                    <div className="text-sm text-ld hover:text-primary data-[focus]:text-primary">
                                                    {estadoC.nomEstado}
                                                    </div>
                                                </ComboboxOption>
                                                ))}
                                            </ComboboxOptions>
                                    </Combobox>
                                    <span className="text-red-500">{errorMessages.estadoCErr}</span>
                                </div>  

                                <div className="md:col-span-6 col-span-12">
                                    <label htmlFor="" className="mb-2 block capitalize text-black">
                                        <span className="text-red-500">*</span>Municipio:
                                    </label>
                                    <Combobox
                                        value={municipioC}
                                        onChange={(value) => setMunicipioC(value || '')}
                                        /* onClose={() => setQueryPaisOrigenCobertura("")} */
                                        >
                                            <div className="relative">
                                                <ComboboxInput
                                                className={clsx(
                                                    "w-full ui-form-control rounded-md p-2 text-black",
                                                    "focus:outline-none focus:dark:ring-2 focus:dark:ring-white/25"
                                                )}
                                                displayValue={(municipioC: any) => municipioC || queryMunicipioC}
                                                onChange={(event) => selectMunicipioC(event.target.value.toUpperCase())}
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
                                                {filterMunicipioC.map((municipioC) => (
                                                <ComboboxOption
                                                    key={municipioC.idMunicipio}
                                                    value={municipioC.nomMunicipio}
                                                    className="group flex cursor-pointer ui-dropdown-item bg-hover dark:bg-hover hover:text-primary text-primary dark:text-primary data-[focus]:bg-hover data-[focus]:text-primary"
                                                >
                                                    <Icon
                                                    icon="solar:check-read-linear"
                                                    className="invisible  group-data-[municipioC]:visible"
                                                    height={20}
                                                    />
                                                    <div className="text-sm text-ld hover:text-primary data-[focus]:text-primary">
                                                    {municipioC.nomMunicipio}
                                                    </div>
                                                </ComboboxOption>
                                                ))}
                                            </ComboboxOptions>
                                    </Combobox>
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
                                        maxLength={10}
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
                                        maxLength={10}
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
                            <span className="text-red-500">*</span>Cuota básica especial:
                        </label>
                        <TextInput
                            name="cuotaBasicaVariosC"
                            className="form-control"
                            type="number"
                            onChange={(e)=>setCuotaBasicaVariosC(e.target.value)}
                            value={cuotaBasicaVariosC}
                            maxLength={7}
                            required
                        />
                        <span className="text-red-500">{errorMessages.cuotaBasicaVariosCErr}</span>
                    </div>

                    <div className="md:col-span-3 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Cuota básica especial motos:
                        </label>
                        <TextInput
                            name="cuotaBasicaMotoC"
                            className="form-control"
                            type="number"
                            onChange={(e)=>setCuotaBasicaMotoC(e.target.value)}
                            value={cuotaBasicaMotoC}
                            maxLength={7}
                            required
                        />
                        <span className="text-red-500">{errorMessages.cuotaBasicaMotoCErr}</span>
                    </div>

                    <div className="md:col-span-3 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Cuota básica especial vidrio:
                        </label>
                        <TextInput
                            name="cuotaBasicaVidrioC"
                            className="form-control"
                            type="number"
                            onChange={(e)=>setCuotaBasicaVidrioC(e.target.value)}
                            value={cuotaBasicaVidrioC}
                            maxLength={7}
                            required
                        />
                        <span className="text-red-500">{errorMessages.cuotaBasicaVidrioCErr}</span>
                    </div>

                    <div className="md:col-span-3 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Cuota básica especial minerales:
                        </label>
                        <TextInput
                            name="cuotaBasicaMineralesC"
                            className="form-control"
                            type="number"
                            onChange={(e)=>setCuotaBasicaMineralesC(e.target.value)}
                            value={cuotaBasicaMineralesC}
                            maxLength={7}
                            required
                        />
                        <span className="text-red-500">{errorMessages.cuotaBasicaMineralesCErr}</span>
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

                    <div className="md:col-span-4 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Cuota todo riesgo especial:
                        </label>
                        <TextInput
                            name="cuotaTodoRiesgoVariosC"
                            className="form-control"
                            type="number"
                            onChange={(e)=>setCuotaTodoRiesgoVariosC(e.target.value)}
                            value={cuotaTodoRiesgoVariosC}
                            maxLength={7}
                            required
                        />
                        <span className="text-red-500">{errorMessages.cuotaTodoRiesgoVariosCErr}</span>
                    </div>

                    <div className="md:col-span-4 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Cuota todo riesgo especial motos:
                        </label>
                        <TextInput
                            name="cuotaTodoRiesgoMotoC"
                            className="form-control"
                            type="number"
                            onChange={(e)=>setCuotaTodoRiesgoMotoC(e.target.value)}
                            value={cuotaTodoRiesgoMotoC}
                            maxLength={7}
                            required
                        />
                        <span className="text-red-500">{errorMessages.cuotaTodoRiesgoMotoCErr}</span>
                    </div>

                    <div className="md:col-span-4 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Cuota todo riesgo especial vidrio:
                        </label>
                        <TextInput
                            name="cuotaTodoRiesgoVidrioC"
                            className="form-control"
                            type="number"
                            onChange={(e)=>setCuotaTodoRiesgoVidrioC(e.target.value)}
                            value={cuotaTodoRiesgoVidrioC}
                            maxLength={7}
                            required
                        />
                        <span className="text-red-500">{errorMessages.cuotaTodoRiesgoVidrioCErr}</span>
                    </div>

                    <div className="md:col-span-4 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Cuota todo riesgo especial minerales:
                        </label>
                        <TextInput
                            name="cuotaTodoRiesgoMineralesC"
                            className="form-control"
                            type="number"
                            onChange={(e)=>setCuotaTodoRiesgoMineralesC(e.target.value)}
                            value={cuotaTodoRiesgoMineralesC}
                            maxLength={7}
                            required
                        />
                        <span className="text-red-500">{errorMessages.cuotaTodoRiesgoMineralesCErr}</span>
                    </div>

                    <div className="md:col-span-4 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Cuota contenedor seco 100K:
                        </label>
                        <TextInput
                            name="cuotaContenedorSecoUnoC"
                            className="form-control"
                            type="number"
                            onChange={(e)=>setCuotaContenedorSecoUnoC(e.target.value)}
                            value={cuotaContenedorSecoUnoC}
                            maxLength={7}
                            required
                        />
                        <span className="text-red-500">{errorMessages.cuotaContenedorSecoUnoCErr}</span>
                    </div>

                    <div className="md:col-span-4 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Cuota contenedor seco 150K:
                        </label>
                        <TextInput
                            name="cuotaContenedorSecoDosC"
                            className="form-control"
                            type="number"
                            onChange={(e)=>setCuotaContenedorSecoDosC(e.target.value)}
                            value={cuotaContenedorSecoDosC}
                            maxLength={7}
                            required
                        />
                        <span className="text-red-500">{errorMessages.cuotaContenedorSecoDosCErr}</span>
                    </div>

                    <div className="md:col-span-3 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Cuota contenedor refrigerado:
                        </label>
                        <TextInput
                            name="cuotaContenedorRefrigeradoC"
                            className="form-control"
                            type="number"
                            onChange={(e)=>setCuotaContenedorRefrigeradoC(e.target.value)}
                            value={cuotaContenedorRefrigeradoC}
                            maxLength={7}
                            required
                        />
                        <span className="text-red-500">{errorMessages.cuotaContenedorRefrigeradoCErr}</span>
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