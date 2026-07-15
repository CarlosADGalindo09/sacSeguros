"use client";
import React, { useEffect, useMemo, useState } from "react";
import {
  Modal,
  Button,
  TextInput,
  Label,
  Select,
  Alert,
} from "flowbite-react";
import {
  Combobox,
  ComboboxButton,
  ComboboxInput,
  ComboboxOption,
  ComboboxOptions,
  RadioGroup
} from "@headlessui/react";
import { useBeneficiarioStore } from "../context"; 
import { tipoDataBeneficiario } from "../type/type-beneficiario";
import { tipoDataCodigoPostal } from "@/app/(DashboardLayout)/types/codigo-postal/type-codigo-postal";
import { Icon } from '@iconify/react/dist/iconify.js';
import { useSessionStore } from "@/app/auth/context";
import FormClienteBase from "./form-cliente-base-b";
import clsx from "clsx";
import { tipoDataPais } from "@/app/(DashboardLayout)/types/pais/type-pais";
import { tipoDataEstado } from "@/app/(DashboardLayout)/types/estado/type-estado";

interface BeneficiarioFormProp{
    beneficiarioToEdit?:Omit<tipoDataBeneficiario,'acciones'> | null;
    onClose:()=>void;
}

interface ErrorMessage {
    idClienteBaseBErr: string;
    nomBeneficiarioErr: string;
    rfcBErr: string;
    correoBErr: string;
    codigoPostalBErr: string;
    idPaisBErr: string;
    idEstadoBErr: string;
    municipioBErr: string;
    coloniaBErr: string;
    calleBErr: string;
    numExteriorBErr: string;
}

const errorMessage: ErrorMessage = {
    idClienteBaseBErr: "",
    nomBeneficiarioErr: "",
    rfcBErr: "",
    correoBErr: "",
    codigoPostalBErr: "",
    idPaisBErr: "",
    idEstadoBErr: "",
    municipioBErr: "",
    coloniaBErr: "",
    calleBErr: "",
    numExteriorBErr: "",
};

const sinEstado:tipoDataEstado[] = [{
    idEstado:-1,
    idPaisE:-1,
    claveEstado:'SE',
    nomEstado:'No hay datos'
}];

const FormBeneficiario:React.FC<BeneficiarioFormProp> = ({onClose,beneficiarioToEdit}) => {
    const {beneficiarios,addBeneficiario,updateBeneficiario,paises,estados,codigosPostal,getPaises,getEstados,getCodigosPostal,getClientesBase,clientesBase,alert,tokenSafeLink}=useBeneficiarioStore();
    const [nomBeneficiario,setNomBeneficiario]=useState(beneficiarioToEdit?.nomBeneficiario || '');
    const [isDisabledNomBeneficiario,setIsDisabledNomBeneficiario]=useState(beneficiarioToEdit?.nomBeneficiario ? true : false);
    const [rfcB,setRfcB]=useState(beneficiarioToEdit?.rfcB || '');
    const [isDisabledRfcB,setIsDisabledRfcB]=useState(beneficiarioToEdit?.rfcB ? true : false);
    const [correoB,setCorreoB]=useState(beneficiarioToEdit?.correoB || '');
    const [coloniaB,setColoniaB]=useState(beneficiarioToEdit?.coloniaB || '');
    const [calleB,setCalleB]=useState(beneficiarioToEdit?.calleB || '');
    const [numExteriorB,setNumExteriorB]=useState(beneficiarioToEdit?.numExteriorB || '');
    const [numInteriorB,setNumInteriorB]=useState(beneficiarioToEdit?.numInteriorB || '');
    const [codigoPostalB,setCodigoPostalB]=useState(beneficiarioToEdit?.codigoPostalB || '');
    const [idPaisB,setIdPaisB]=useState(beneficiarioToEdit?.idPaisB || null);
    const [isDisabledIdPaisB,setIsDisabledIdPaisB]=useState(beneficiarioToEdit?.idPaisB ? true : false);
    const [clavePaisB,setClavePaisB]=useState<string | null>(null);
    const [nomPaisB,setNomPaisB]=useState<string | null>(null);
    const [paisInfo,setPaisInfo]=useState<tipoDataPais | null>(null);
    const [idEstadoB,setIdEstadoB]=useState(beneficiarioToEdit?.idEstadoB || null);
    const [estadoInfo,setEstadoInfo]=useState<tipoDataEstado | null>(null);
    const [municipioB,setMunicipioB]=useState(beneficiarioToEdit?.municipioB || '');
    const [queryIdPaisB, setQueryIdPaisB] = useState<string>("");
    const [queryCodigoPostalB, setQueryCodigoPostalB] = useState<string>(beneficiarioToEdit?.codigoPostalB || '');
    const [queryIdEstadoB, setQueryIdEstadoB] = useState<string>("");
    const [estadoSeleccionado, setEstadoSeleccionado] = useState<tipoDataEstado[]>(sinEstado);
    const [idClienteBaseB,setIdClienteBaseB]=useState(beneficiarioToEdit?.idClienteBaseB || -1);
    const [isModalOpenClienteBase,setIsModalOpenClienteBase]=useState(false);
    const [editingClienteBase,setEditingClienteBase]=useState<null>(null);
    const [errorMessages, setErrorMessages] = useState(errorMessage);

    const {user}=useSessionStore();
    const userNew=JSON.parse(user);

    const filterIdPaisB = useMemo(() => {
        if (!queryIdPaisB) return paises;
        return paises.filter(p =>
            p.nomPais?.toUpperCase().includes(queryIdPaisB.toUpperCase())
        );
        
    }, [queryIdPaisB, paises]);

    const selectIdPaisB = async (valor:any) => {
        if(valor){
            setPaisInfo(valor);
            setIdPaisB(valor.idPais);
            setClavePaisB(valor.clavePais);
            setNomPaisB(valor.nomPais);

            setEstadoInfo(null);
            setIdEstadoB(null);
            await getEstados(valor.idPais);
        }
    }; 

    useEffect(() => {
        setEstadoSeleccionado(estados);   
    }, [estados]);

    const filterIdEstadoB = useMemo(() => {
        if (!queryIdEstadoB) return estadoSeleccionado;
        if (queryIdEstadoB.length>2){
            return estadoSeleccionado.filter(p =>
                p.nomEstado?.toUpperCase().includes(queryIdEstadoB.toUpperCase())
            );
        }else{
            return sinEstado;
        }
        
    }, [queryIdEstadoB, estadoSeleccionado]);

    const selectIdEstadoB = (valor:any) => {
        if(valor){
            setEstadoInfo(valor);
            setIdEstadoB(valor.idEstado);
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

    const filterCodigoPostalB =
        queryCodigoPostalB.length<3
            ? ''
            : codigosPostal.filter((codigoPostal:any) => {
                return codigoPostal.nomCodigoPostal.toUpperCase().includes(queryCodigoPostalB.toUpperCase());
            });     

    //SE EJECUTA AL ESCRIBIR EN LA BUSQUEDA
    const searchCodigoPostalB = (valor:any) => {
        if(valor){
            setCodigoPostalB(valor);
            setQueryCodigoPostalB(valor);
        }else{
            setQueryCodigoPostalB('');
        }
        
    };

    //AL SELECCIONAR UNA OPCION DEL CODIGO POSTAL SE INSERTA A LOS CAMPOS
    const selectCodigoPostalB = (valor:any) => {
        if(valor){
            setCodigoPostalB(valor.nomCodigoPostal);
            setQueryCodigoPostalB(valor.nomCodigoPostal);
            setMunicipioB(valor.municipioCP);
            setColoniaB(valor.coloniaCP);
        }
    };

    //VERIFICAMOS SI EL RFC DEL BENEFICIARIO YA SE AGREGO
    const verificarRfcBeneficiario = (rfcBeneficiario:any) => {
        if(beneficiarioToEdit?.idBeneficiario){
            const foundBeneficiario:any=beneficiarios.find((beneficiario)=>(beneficiario.rfcB===rfcBeneficiario && beneficiario.idBeneficiario!==beneficiarioToEdit.idBeneficiario));
            if(foundBeneficiario){
                return true 
            } else{
                return false
            }
        }else{
            const foundBeneficiario:any=beneficiarios.find((beneficiario)=>(beneficiario.rfcB===rfcBeneficiario));
            if(foundBeneficiario){
                return true 
            } else{
                return false
            }
        }
        
    };

    //VERIFICAMOS SI EL EMAIL DEL BENEFICIARIO YA SE AGREGO
    /* const verificarEmailBeneficiario = (correoBeneficiario:any) => {
        if(beneficiarioToEdit?.idBeneficiario){
            const foundBeneficiario:any=beneficiarios.find((beneficiario)=>(beneficiario.correoB===correoBeneficiario && beneficiario.idBeneficiario!==beneficiarioToEdit?.idBeneficiario));
            if(foundBeneficiario){
                return true;
            } else{
                return false;
            }
        }else{
            const foundBeneficiario:any=beneficiarios.find((beneficiario)=>(beneficiario.correoB===correoBeneficiario));
            if(foundBeneficiario){
                return true;
            } else{
                return false;
            }
        }
    };  */ 

    const handleSubmit = async (e: { preventDefault: () => void }) => {
        e.preventDefault();

        const error: ErrorMessage = {
            idClienteBaseBErr: "",
            nomBeneficiarioErr: "",
            rfcBErr: "",
            correoBErr: "",
            codigoPostalBErr: "",
            idPaisBErr: "",
            idEstadoBErr: "",
            municipioBErr: "",
            coloniaBErr: "",
            calleBErr: "",
            numExteriorBErr: "",
        };

        if (idClienteBaseB==-1 && userNew.idPerfilU!==3) {
            error.idClienteBaseBErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!nomBeneficiario.trim()) {
            error.nomBeneficiarioErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!rfcB.trim()){
            error.rfcBErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (rfcB.length < 12){
            error.rfcBErr = "Faltan caracteres";
            setErrorMessages(error);
        } else if (verificarRfcBeneficiario(rfcB)){
            error.rfcBErr = "Ya existe este RFC en otro beneficiario";
            setErrorMessages(error);
        } else if (!correoB.trim()){
            error.correoBErr = "Campo obligatorio";
            setErrorMessages(error);
        /* } else if (verificarEmailBeneficiario(correoB)){
            error.correoBErr = "El correo ya esta asignado a otro beneficiario";
            setErrorMessages(error); */
        } else if (!codigoPostalB.trim()){
            error.codigoPostalBErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (codigoPostalB.length < 5){
            error.codigoPostalBErr = "Faltan números";
            setErrorMessages(error);
        } else if (!idPaisB){
            error.idPaisBErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!idEstadoB){
            error.idEstadoBErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!municipioB.trim()){
            error.municipioBErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!coloniaB.trim()){
            error.coloniaBErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!calleB.trim()){
            error.calleBErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!numExteriorB.trim()){
            error.numExteriorBErr = "Campo obligatorio";
            setErrorMessages(error);
        } else{

            const sinError: ErrorMessage = {
                idClienteBaseBErr: "",
                nomBeneficiarioErr: "",
                rfcBErr: "",
                correoBErr: "",
                codigoPostalBErr: "",
                idPaisBErr: "",
                idEstadoBErr: "",
                municipioBErr: "",
                coloniaBErr: "",
                calleBErr: "",
                numExteriorBErr: "",
            };

            setErrorMessages(sinError);

            const formBeneficiario = {idClienteBaseB,nomBeneficiario,rfcB,correoB,codigoPostalB,idPaisB,clavePaisB,nomPaisB,idEstadoB,municipioB,coloniaB,calleB,numExteriorB,numInteriorB}
        
            if(beneficiarioToEdit?.idBeneficiario){
            await updateBeneficiario(beneficiarioToEdit.idBeneficiario,beneficiarioToEdit.idBeneficiarioSafeLink,formBeneficiario,userNew.idUsuario);
            }else{
            await addBeneficiario(formBeneficiario,userNew.idUsuario);
            }
            onClose();

        }
    };

    useEffect(()=>{
        /* CARGAMOS LA LISTA DE REGISTROS */
        getPaises();
        getCodigosPostal();
    },[]);

    //SE BUSCA EL PAIS Y EL ESTADO SI SE VA A EDITAR
    useEffect(() => {

        if(beneficiarioToEdit?.idPaisB){
            const paisesNew = paises?.find((pais)=>(pais.idPais===beneficiarioToEdit?.idPaisB));

            setPaisInfo(paisesNew || null);
            getEstados(beneficiarioToEdit?.idPaisB);
        }
        
        if(beneficiarioToEdit?.idEstadoB){
            //getEstadoEdit(beneficiarioToEdit?.idEstadoB);
            const estadoNew = estados?.find((estado)=>(estado.idEstado===beneficiarioToEdit?.idEstadoB));
            setEstadoInfo(estadoNew || null);
        } 
        
    }, []);

    useEffect(()=>{
        /* CARGAMOS LA LISTA DE REGISTROS */
        getClientesBase()
    },[alert]);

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
                                    id="idClienteBaseB"
                                    className="select-md"
                                    name="idClienteBaseB"
                                    onChange={(e)=>setIdClienteBaseB(Number(e.target.value))}
                                    value={idClienteBaseB}
                                >
                                    <option value="-1">-Selecciona cliente base-</option>
                                    {clientesBase.map((item) => [
                                        <option key={item.idClienteBase} value={item.idClienteBase}>{item.nomClienteBase}</option>
                                    ])}
                                </Select>
                                <span className="text-red-500">{errorMessages.idClienteBaseBErr}</span>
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

                    <div className="md:col-span-9 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Razón social:
                        </label>
                        <TextInput
                            name="nomBeneficiario"
                            className="form-control"
                            type="text"
                            onChange={(e)=>setNomBeneficiario(e.target.value.toUpperCase())}
                            value={nomBeneficiario}
                            maxLength={60}
                            disabled={isDisabledNomBeneficiario}
                            required
                        />
                        <span className="text-red-500">{errorMessages.nomBeneficiarioErr}</span>
                    </div>

                    <div className="md:col-span-3 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>RFC:
                        </label>
                        <TextInput
                            name="rfcB"
                            className="form-control"
                            type="text"
                            onChange={(e)=>setRfcB(e.target.value.toUpperCase())}
                            value={rfcB}
                            maxLength={13}
                            disabled={isDisabledRfcB}
                            required
                        />
                        <span className="text-red-500">{errorMessages.rfcBErr}</span>
                    </div> 
                    
                    <div className="md:col-span-6 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Correo electrónico:
                        </label>
                        <TextInput
                            name="correoB"
                            className="form-control"
                            type="email"
                            onChange={(e)=>setCorreoB(e.target.value.toLowerCase())}
                            value={correoB}
                            maxLength={50}
                            required
                        />
                        <span className="text-red-500">{errorMessages.correoBErr}</span>
                    </div>

                    <div className="md:col-span-6 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Código postal:
                        </label>

                        <Combobox
                            value={codigoPostalB}
                            onChange={(value) => selectCodigoPostalB(value)}
                            >
                                <div className="relative">
                                    <ComboboxInput
                                    className={clsx(
                                        "w-full ui-form-control rounded-md p-2 text-black",
                                        "focus:outline-none focus:dark:ring-2 focus:dark:ring-white/25"
                                    )}
                                    displayValue={(codigoPostalB: any) => codigoPostalB.nomCodigoPostal || queryCodigoPostalB}
                                    onChange={(event) => searchCodigoPostalB(event.target.value.toUpperCase())}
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
                                        filterCodigoPostalB
                                            ?
                                            filterCodigoPostalB.map((codigoPostalB) => (
                                            <ComboboxOption
                                                key={codigoPostalB.idCodigoPostal}
                                                value={codigoPostalB}
                                                className="group flex cursor-pointer ui-dropdown-item bg-hover dark:bg-hover hover:text-primary text-black"
                                            >
                                                <div className="">
                                                    <div className="flex">
                                                        <h6 className="text-[13px] pr-2">{codigoPostalB.nomCodigoPostal}</h6> - 
                                                        <p className="text-[13px] pl-2">{codigoPostalB.estadoCP}</p>
                                                    </div>

                                                    <div className="flex">
                                                        <p className="text-[13px] pr-2">{codigoPostalB.municipioCP}</p> - 
                                                        <p className="text-[13px] pl-2">{codigoPostalB.coloniaCP}</p>
                                                    </div>
                                                    
                                                </div>
                                            </ComboboxOption>
                                            ))
                                            :''
                                    }
                                </ComboboxOptions>
                        </Combobox>

                        <span className="text-red-500">{errorMessages.codigoPostalBErr}</span>
                    </div>

                    <div className="md:col-span-6 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Pais:
                        </label>
                        <Combobox
                        value={paisInfo}
                        onChange={(value) => selectIdPaisB(value)}
                        onClose={() => setQueryIdPaisB("")}
                        disabled={isDisabledIdPaisB}
                        >
                            <div className="relative">
                                <ComboboxInput
                                className={clsx(
                                    "w-full ui-form-control rounded-md p-2 text-black",
                                    "focus:outline-none focus:dark:ring-2 focus:dark:ring-white/25"
                                )}
                                displayValue={(pais: any) => pais?.nomPais}
                                onChange={(event) => setQueryIdPaisB(event.target.value)}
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
                                {filterIdPaisB.map((pais) => (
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

                        <span className="text-red-500">{errorMessages.idPaisBErr}</span>
                        
                    </div> 

                    <div className="md:col-span-6 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Estado:
                        </label>
                        <Combobox
                        value={estadoInfo}
                        onChange={(value) => selectIdEstadoB(value)}
                        onClose={() => setQueryIdEstadoB("")} 
                        >
                            <div className="relative">
                                <ComboboxInput
                                className={clsx(
                                    "w-full ui-form-control rounded-md p-2 text-black",
                                    "focus:outline-none focus:dark:ring-2 focus:dark:ring-white/25"
                                )}
                                displayValue={(estado: any) => estado?.nomEstado}
                                onChange={(event) => setQueryIdEstadoB(event.target.value)}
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
                                {filterIdEstadoB.map((estado:any) => (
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
                        <span className="text-red-500">{errorMessages.idEstadoBErr}</span>
                    </div>  

                    <div className="md:col-span-6 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Município:
                        </label>
                        <TextInput
                            name="municipioB"
                            className="form-control"
                            type="text"
                            onChange={(e)=>setMunicipioB(e.target.value.toUpperCase())}
                            value={municipioB}
                            maxLength={200}
                        />
                        <span className="text-red-500">{errorMessages.municipioBErr}</span>
                    </div>  

                    <div className="md:col-span-6 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Colonia:
                        </label>
                        <TextInput
                            name="coloniaB"
                            className="form-control"
                            type="text"
                            onChange={(e)=>setColoniaB(e.target.value.toUpperCase())}
                            value={coloniaB}
                            maxLength={60}
                            required
                        />
                        <span className="text-red-500">{errorMessages.coloniaBErr}</span>
                    </div>    

                    <div className="md:col-span-6 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Calle:
                        </label>
                        <TextInput
                            name="calleB"
                            className="form-control"
                            type="text"
                            onChange={(e)=>setCalleB(e.target.value.toUpperCase())}
                            value={calleB}
                            maxLength={60}
                            required
                        />
                        <span className="text-red-500">{errorMessages.calleBErr}</span>
                    </div>    

                    <div className="md:col-span-3 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Número exterior:
                        </label>
                        <TextInput
                            name="numExteriorB"
                            className="form-control"
                            type="text"
                            onChange={(e)=>setNumExteriorB(e.target.value.toUpperCase())}
                            value={numExteriorB}
                            maxLength={50}
                            required
                        />
                        <span className="text-red-500">{errorMessages.numExteriorBErr}</span>
                    </div>    
                            
                    <div className="md:col-span-3 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            Número interior:
                        </label>
                        <TextInput
                            name="numInteriorB"
                            className="form-control"
                            type="text"
                            onChange={(e)=>setNumInteriorB(e.target.value.toUpperCase())}
                            value={numInteriorB}
                            maxLength={50}
                        />
                    </div>

                </div>

                <div className="md:col-span-6 col-span-12 pt-3">
                Nota: Los campos señalados con el <span className="text-red-500">*</span> son obligatorios.
                </div>
                <Modal.Footer className="p-0 pt-6">
                <Button color={"primary"} className="bg-primary" type="submit">
                    <Icon icon='ic:baseline-save' className="text-base me-1" width={24} /> {beneficiarioToEdit ? 'Actualizar' : 'Agregar'}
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
export default FormBeneficiario;