"use client";
import React, { useEffect, useState } from "react";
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

interface BeneficiarioFormProp{
    beneficiarioToEdit?:Omit<tipoDataBeneficiario,'acciones'> | null;
    onClose:()=>void;
}

interface ErrorMessage {
    idClienteBaseBErr: string;
    nomBeneficiarioErr: string;
    rfcBErr: string;
    codigoPostalBErr: string;
    paisBErr: string;
    estadoBErr: string;
    municipioBErr: string;
    coloniaBErr: string;
    calleBErr: string;
    numExteriorBErr: string;
}

const errorMessage: ErrorMessage = {
    idClienteBaseBErr: "",
    nomBeneficiarioErr: "",
    rfcBErr: "",
    codigoPostalBErr: "",
    paisBErr: "",
    estadoBErr: "",
    municipioBErr: "",
    coloniaBErr: "",
    calleBErr: "",
    numExteriorBErr: "",
};

const FormBeneficiario:React.FC<BeneficiarioFormProp> = ({onClose,beneficiarioToEdit}) => {
    const {beneficiarios,addBeneficiario,updateBeneficiario,paises,estados,municipios,codigosPostal,getPaises,getEstados,getMunicipios,getCodigosPostal,getClientesBase,clientesBase,alert}=useBeneficiarioStore();
    const [nomBeneficiario,setNomBeneficiario]=useState(beneficiarioToEdit?.nomBeneficiario || '');
    const [rfcB,setRfcB]=useState(beneficiarioToEdit?.rfcB || '');
    const [coloniaB,setColoniaB]=useState(beneficiarioToEdit?.coloniaB || '');
    const [calleB,setCalleB]=useState(beneficiarioToEdit?.calleB || '');
    const [numExteriorB,setNumExteriorB]=useState(beneficiarioToEdit?.numExteriorB || '');
    const [numInteriorB,setNumInteriorB]=useState(beneficiarioToEdit?.numInteriorB || '');
    const [codigoPostalB,setCodigoPostalB]=useState(beneficiarioToEdit?.codigoPostalB || '');
    const [paisB,setPaisB]=useState(beneficiarioToEdit?.paisB || '');
    const [estadoB,setEstadoB]=useState(beneficiarioToEdit?.estadoB || '');
    const [municipioB,setMunicipioB]=useState(beneficiarioToEdit?.municipioB || '');
    const [queryPaisB, setQueryPaisB] = useState<string>("");
    const [queryCodigoPostalB, setQueryCodigoPostalB] = useState<string>(beneficiarioToEdit?.codigoPostalB || '');
    const [queryEstadoB, setQueryEstadoB] = useState<string>("");
    const [queryMunicipioB, setQueryMunicipioB] = useState<string>("");
    const [idClienteBaseB,setIdClienteBaseB]=useState(beneficiarioToEdit?.idClienteBaseB || -1);
    const [isModalOpenClienteBase,setIsModalOpenClienteBase]=useState(false);
    const [editingClienteBase,setEditingClienteBase]=useState<null>(null);
    const [errorMessages, setErrorMessages] = useState(errorMessage);
    const {user}=useSessionStore();
    const userNew=JSON.parse(user);

    const filterPaisB =
        queryPaisB === ""
            ? paises
            : paises.filter((PaisCobertura:any) => {
                return PaisCobertura.nomPais.toUpperCase().includes(queryPaisB.toUpperCase());
            });

    const selectPaisB = (valor:any) => {
        setPaisB(valor);
        setQueryPaisB(valor);
    }; 

    const filterEstadoB =
        queryEstadoB === ""
            ? estados
            : estados.filter((estadoCobertura:any) => {
                return estadoCobertura.nomEstado.toUpperCase().includes(queryEstadoB.toUpperCase());
            });

    const selectEstadoB = (valor:any) => {
        setEstadoB(valor);
        setQueryEstadoB(valor);
    }; 

    const filterMunicipioB =
        queryMunicipioB === ""
            ? municipios
            : municipios.filter((municipioCobertura:any) => {
                return municipioCobertura.nomMunicipio.toUpperCase().includes(queryMunicipioB.toUpperCase());
            });

    const selectMunicipioB = (valor:any) => {
        setMunicipioB(valor);
        setQueryMunicipioB(valor);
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
        setCodigoPostalB(valor);
        setQueryCodigoPostalB(valor);
    };

    //AL SELECCIONAR UNA OPCION DEL CODIGO POSTAL SE INSERTA A LOS CAMPOS
    const selectCodigoPostalB = (valor:any) => {
            setCodigoPostalB(valor.nomCodigoPostal);
            setQueryCodigoPostalB(valor.nomCodigoPostal);
            setEstadoB(valor.estadoCP);
            setMunicipioB(valor.municipioCP);
            setColoniaB(valor.coloniaCP);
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

    const handleSubmit = async (e: { preventDefault: () => void }) => {
        e.preventDefault();

        const error: ErrorMessage = {
            idClienteBaseBErr: "",
            nomBeneficiarioErr: "",
            rfcBErr: "",
            codigoPostalBErr: "",
            paisBErr: "",
            estadoBErr: "",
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
        } else if (rfcB.length < 13){
            error.rfcBErr = "Faltan caracteres";
            setErrorMessages(error);
        } else if (verificarRfcBeneficiario(rfcB)){
            error.rfcBErr = "Ya existe este RFC en otro beneficiario";
            setErrorMessages(error);
        } else if (!codigoPostalB.trim()){
            error.codigoPostalBErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (codigoPostalB.length < 5){
            error.codigoPostalBErr = "Faltan números";
            setErrorMessages(error);
        } else if (!paisB.trim()){
            error.paisBErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!estadoB.trim()){
            error.estadoBErr = "Campo obligatorio";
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
                codigoPostalBErr: "",
                paisBErr: "",
                estadoBErr: "",
                municipioBErr: "",
                coloniaBErr: "",
                calleBErr: "",
                numExteriorBErr: "",
            };

            setErrorMessages(sinError);

            const formBeneficiario = {idClienteBaseB,nomBeneficiario,rfcB,codigoPostalB,paisB,estadoB,municipioB,coloniaB,calleB,numExteriorB,numInteriorB}
        
            if(beneficiarioToEdit?.idBeneficiario){
            await updateBeneficiario(beneficiarioToEdit.idBeneficiario,formBeneficiario);
            }else{
            await addBeneficiario(formBeneficiario);
            }
            onClose();

        }
    };

    useEffect(()=>{
        /* CARGAMOS LA LISTA DE REGISTROS */
        getPaises();
        getEstados();
        getMunicipios();
        getCodigosPostal();
        getClientesBase();
      },[getPaises,getEstados,getMunicipios,getCodigosPostal,getClientesBase]);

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
                            required
                        />
                        <span className="text-red-500">{errorMessages.rfcBErr}</span>
                    </div>

                    <div className="md:col-span-6 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Código postal:
                        </label>

                        <Combobox
                            value={codigoPostalB}
                            /* onChange={(value) => setCodigoPostalB(value || '')} */
                            onChange={(value) => selectCodigoPostalB(value)}
                            /* onClose={() => setQueryPaisDestinoCobertura("")} */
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
                            value={paisB}
                            onChange={(value) => setPaisB(value || '')}
                            /* onClose={() => setQueryPaisDestinoCobertura("")} */
                            >
                                <div className="relative">
                                    <ComboboxInput
                                    className={clsx(
                                        "w-full ui-form-control rounded-md p-2 text-black",
                                        "focus:outline-none focus:dark:ring-2 focus:dark:ring-white/25"
                                    )}
                                    displayValue={(paisB: any) => paisB || queryPaisB}
                                    onChange={(event) => selectPaisB(event.target.value.toUpperCase())}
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
                                    {filterPaisB.map((paisB) => (
                                    <ComboboxOption
                                        key={paisB.idPais}
                                        value={paisB.nomPais}
                                        className="group flex cursor-pointer ui-dropdown-item bg-hover dark:bg-hover hover:text-primary text-primary dark:text-primary data-[focus]:bg-hover data-[focus]:text-primary"
                                    >
                                        <Icon
                                        icon="solar:check-read-linear"
                                        className="invisible  group-data-[select]:visible"
                                        height={20}
                                        />
                                        <div className="text-sm text-ld hover:text-primary data-[focus]:text-primary">
                                        {paisB.nomPais}
                                        </div>
                                    </ComboboxOption>
                                    ))}
                                </ComboboxOptions>
                        </Combobox>
                        <span className="text-red-500">{errorMessages.paisBErr}</span>
                        
                    </div> 

                    <div className="md:col-span-6 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Estado:
                        </label>
                        <Combobox
                            value={estadoB}
                            onChange={(value) => setEstadoB(value || '')}
                            /* onClose={() => setQueryPaisOrigenCobertura("")} */
                            >
                                <div className="relative">
                                    <ComboboxInput
                                    className={clsx(
                                        "w-full ui-form-control rounded-md p-2 text-black",
                                        "focus:outline-none focus:dark:ring-2 focus:dark:ring-white/25"
                                    )}
                                    displayValue={(estadoB: any) => estadoB || queryEstadoB}
                                    onChange={(event) => selectEstadoB(event.target.value.toUpperCase())}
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
                                    {filterEstadoB.map((estadoB) => (
                                    <ComboboxOption
                                        key={estadoB.idEstado}
                                        value={estadoB.nomEstado}
                                        className="group flex cursor-pointer ui-dropdown-item bg-hover dark:bg-hover hover:text-primary text-primary dark:text-primary data-[focus]:bg-hover data-[focus]:text-primary"
                                    >
                                        <Icon
                                        icon="solar:check-read-linear"
                                        className="invisible  group-data-[estadoB]:visible"
                                        height={20}
                                        />
                                        <div className="text-sm text-ld hover:text-primary data-[focus]:text-primary">
                                        {estadoB.nomEstado}
                                        </div>
                                    </ComboboxOption>
                                    ))}
                                </ComboboxOptions>
                        </Combobox>
                        <span className="text-red-500">{errorMessages.estadoBErr}</span>
                    </div>  

                    <div className="md:col-span-6 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Município:
                        </label>
                        <Combobox
                            value={municipioB}
                            onChange={(value) => setMunicipioB(value || '')}
                            /* onClose={() => setQueryPaisOrigenCobertura("")} */
                            >
                                <div className="relative">
                                    <ComboboxInput
                                    className={clsx(
                                        "w-full ui-form-control rounded-md p-2 text-black",
                                        "focus:outline-none focus:dark:ring-2 focus:dark:ring-white/25"
                                    )}
                                    displayValue={(municipioB: any) => municipioB || queryMunicipioB}
                                    onChange={(event) => selectMunicipioB(event.target.value.toUpperCase())}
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
                                    {filterMunicipioB.map((municipioB) => (
                                    <ComboboxOption
                                        key={municipioB.idMunicipio}
                                        value={municipioB.nomMunicipio}
                                        className="group flex cursor-pointer ui-dropdown-item bg-hover dark:bg-hover hover:text-primary text-primary dark:text-primary data-[focus]:bg-hover data-[focus]:text-primary"
                                    >
                                        <Icon
                                        icon="solar:check-read-linear"
                                        className="invisible  group-data-[municipioB]:visible"
                                        height={20}
                                        />
                                        <div className="text-sm text-ld hover:text-primary data-[focus]:text-primary">
                                        {municipioB.nomMunicipio}
                                        </div>
                                    </ComboboxOption>
                                    ))}
                                </ComboboxOptions>
                        </Combobox>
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

                    <div className="md:col-span-6 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Número exterior:
                        </label>
                        <TextInput
                            name="numExteriorB"
                            className="form-control"
                            type="text"
                            onChange={(e)=>setNumExteriorB(e.target.value.toUpperCase())}
                            value={numExteriorB}
                            maxLength={10}
                            required
                        />
                        <span className="text-red-500">{errorMessages.numExteriorBErr}</span>
                    </div>    
                            
                    <div className="md:col-span-6 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            Número interior:
                        </label>
                        <TextInput
                            name="numInteriorB"
                            className="form-control"
                            type="text"
                            onChange={(e)=>setNumInteriorB(e.target.value.toUpperCase())}
                            value={numInteriorB}
                            maxLength={10}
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