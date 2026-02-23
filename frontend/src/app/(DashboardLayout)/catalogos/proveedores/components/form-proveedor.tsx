"use client";
import React, { useEffect, useState } from "react";
import {
  Modal,
  Button,
  TextInput,
  Label,
  Select,
} from "flowbite-react";
import {
  Combobox,
  ComboboxButton,
  ComboboxInput,
  ComboboxOption,
  ComboboxOptions,
  RadioGroup
} from "@headlessui/react";
import { useProveedorStore } from "../context"; 
import { tipoDataProveedor } from "../type/type-proveedor";
import { tipoDataCodigoPostal } from "@/app/(DashboardLayout)/types/codigo-postal/type-codigo-postal";
import { Icon } from "@iconify/react/dist/iconify.js";
import clsx from "clsx";

interface ProveedorFormProp{
    proveedorToEdit?:Omit<tipoDataProveedor,'acciones'> | null;
    onClose:()=>void;
}

interface ErrorMessage {
    nomProveedorErr: string;
    rfcPErr: string;
    idRegimenFiscalPErr: string;
    idFormaPagoPErr: string;
    correoPErr: string;
    codigoPostalPErr: string;
    paisPErr: string;
    estadoPErr: string;
    municipioPErr: string;
    coloniaPErr: string;
    callePErr: string;
    numExteriorPErr: string;
}
const errorMessage: ErrorMessage = {
    nomProveedorErr: "",
    rfcPErr: "",
    idRegimenFiscalPErr: "",
    idFormaPagoPErr: "",
    correoPErr: "",
    codigoPostalPErr: "",
    paisPErr: "",
    estadoPErr: "",
    municipioPErr: "",
    coloniaPErr: "",
    callePErr: "",
    numExteriorPErr: "",
};

const FormProveedor:React.FC<ProveedorFormProp> = ({onClose,proveedorToEdit}) => {
    const {proveedores,addProveedor,updateProveedor,regimenesFiscal,formasPago,paises,estados,municipios,codigosPostal,getRegimenesFiscal,getFormasPago,getPaises,getEstados,getMunicipios,getCodigosPostal}=useProveedorStore();
    const [nomProveedor,setNomProveedor]=useState(proveedorToEdit?.nomProveedor || '');
    const [rfcP,setRfcP]=useState(proveedorToEdit?.rfcP || '');
    const [correoP,setCorreoP]=useState(proveedorToEdit?.correoP || '');
    const [coloniaP,setColoniaP]=useState(proveedorToEdit?.coloniaP || '');
    const [calleP,setCalleP]=useState(proveedorToEdit?.calleP || '');
    const [numExteriorP,setNumExteriorP]=useState(proveedorToEdit?.numExteriorP || '');
    const [numInteriorP,setNumInteriorP]=useState(proveedorToEdit?.numInteriorP || '');
    const [idRegimenFiscalP,setIdRegimenFiscalP]=useState(proveedorToEdit?.idRegimenFiscalP || -1);
    const [idFormaPagoP,setIdFormaPagoP]=useState(proveedorToEdit?.idFormaPagoP || -1);
    const [codigoPostalP,setCodigoPostalP]=useState(proveedorToEdit?.codigoPostalP || '');
    const [queryCodigoPostalP, setQueryCodigoPostalP] = useState<string>(proveedorToEdit?.codigoPostalP || '');
    const [paisP,setPaisP]=useState(proveedorToEdit?.paisP || '');
    const [estadoP,setEstadoP]=useState(proveedorToEdit?.estadoP || '');
    const [municipioP,setMunicipioP]=useState(proveedorToEdit?.municipioP || '');
    const [queryPaisP, setQueryPaisP] = useState<string>("");
    const [queryEstadoP, setQueryEstadoP] = useState<string>("");
    const [queryMunicipioP, setQueryMunicipioP] = useState<string>("");
    const [errorMessages, setErrorMessages] = useState(errorMessage);

    const filterPaisP =
        queryPaisP === ""
            ? paises
            : paises.filter((PaisCobertura:any) => {
                return PaisCobertura.nomPais.toUpperCase().includes(queryPaisP.toUpperCase());
            });

    const selectPaisP = (valor:any) => {
        setPaisP(valor);
        setQueryPaisP(valor);
    }; 

    const filterEstadoP =
        queryEstadoP === ""
            ? estados
            : estados.filter((estadoCobertura:any) => {
                return estadoCobertura.nomEstado.toUpperCase().includes(queryEstadoP.toUpperCase());
            });

    const selectEstadoP = (valor:any) => {
        setEstadoP(valor);
        setQueryEstadoP(valor);
    }; 

    const filterMunicipioP =
        queryMunicipioP === ""
            ? municipios
            : municipios.filter((municipioCobertura:any) => {
                return municipioCobertura.nomMunicipio.toUpperCase().includes(queryMunicipioP.toUpperCase());
            });

    const selectMunicipioP = (valor:any) => {
        setMunicipioP(valor);
        setQueryMunicipioP(valor);
    };

    const filterCodigoPostalP =
        queryCodigoPostalP.length<3
            ? ''
            : codigosPostal.filter((codigoPostal:any) => {
                return codigoPostal.nomCodigoPostal.toUpperCase().includes(queryCodigoPostalP.toUpperCase());
            });     

    //SE EJECUTA AL ESCRIBIR EN LA BUSQUEDA
    const searchCodigoPostalP = (valor:any) => {
        setCodigoPostalP(valor);
        setQueryCodigoPostalP(valor);
    };

    //AL SELECCIONAR UNA OPCION DEL CODIGO POSTAL SE INSERTA A LOS CAMPOS
    const selectCodigoPostalP = (valor:any) => {
            setCodigoPostalP(valor.nomCodigoPostal);
            setQueryCodigoPostalP(valor.nomCodigoPostal);
            setEstadoP(valor.estadoCP);
            setMunicipioP(valor.municipioCP);
            setColoniaP(valor.coloniaCP);
    };

    //VERIFICAMOS SI EL RFC DEL PROVEEDOR YA SE AGREGO
    const verificarRfcProveedor = (rfcProveedor:any) => {
        if(proveedorToEdit?.idProveedor){
            const foundProveedor:any=proveedores.find((proveedor)=>(proveedor.rfcP===rfcProveedor && proveedor.idProveedor!==proveedorToEdit?.idProveedor));
            if(foundProveedor){
                return true 
            } else{
                return false
            }
        }else{
            const foundProveedor:any=proveedores.find((proveedor)=>(proveedor.rfcP===rfcProveedor));
            if(foundProveedor){
                return true 
            } else{
                return false
            }
        }
        
    };

    //VERIFICAMOS SI EL EMAIL DEL PROVEEDOR YA SE AGREGO
    const verificarEmailProveedor = (correoProveedor:any) => {
        if(proveedorToEdit?.idProveedor){
            const foundProveedor:any=proveedores.find((proveedor)=>(proveedor.correoP===correoProveedor && proveedor.idProveedor!==proveedorToEdit?.idProveedor));
            if(foundProveedor){
                return true;
            } else{
                return false;
            }
        }else{
            const foundProveedor:any=proveedores.find((proveedor)=>(proveedor.correoP===correoProveedor));
            if(foundProveedor){
                return true;
            } else{
                return false;
            }
        }
    };  

  const handleSubmit = async (e: { preventDefault: () => void }) => {
    e.preventDefault();

    const error: ErrorMessage = {
        nomProveedorErr: "",
        rfcPErr: "",
        idRegimenFiscalPErr: "",
        idFormaPagoPErr: "",
        correoPErr: "",
        codigoPostalPErr: "",
        paisPErr: "",
        estadoPErr: "",
        municipioPErr: "",
        coloniaPErr: "",
        callePErr: "",
        numExteriorPErr: "",
    };

    if (!nomProveedor.trim()) {
        error.nomProveedorErr = "Campo obligatorio";
        setErrorMessages(error);
    } else if (!rfcP.trim()){
        error.rfcPErr = "Campo obligatorio";
        setErrorMessages(error);
    } else if (rfcP.length < 12){
        error.rfcPErr = "Faltan caracteres";
        setErrorMessages(error);
    } else if (verificarRfcProveedor(rfcP)){
        error.rfcPErr = "Ya existe este RFC en otro proveedor";
        setErrorMessages(error);
    } else if (idRegimenFiscalP==-1){
        error.idRegimenFiscalPErr = "Campo obligatorio";
        setErrorMessages(error);
    } else if (idFormaPagoP==-1){
        error.idFormaPagoPErr = "Campo obligatorio";
        setErrorMessages(error);
    } else if (!correoP.trim()){
        error.correoPErr = "Campo obligatorio";
        setErrorMessages(error);
    } else if (verificarEmailProveedor(correoP)){
        error.correoPErr = "El correo ya esta asignado a otro proveedor";
        setErrorMessages(error);
    } else if (!codigoPostalP.trim()){
        error.codigoPostalPErr = "Campo obligatorio";
        setErrorMessages(error);
    } else if (codigoPostalP.length < 5){
        error.codigoPostalPErr = "Faltan números";
        setErrorMessages(error);
    } else if (!paisP.trim()){
        error.paisPErr = "Campo obligatorio";
        setErrorMessages(error);
    } else if (!estadoP.trim()){
        error.estadoPErr = "Campo obligatorio";
        setErrorMessages(error);
    } else if (!municipioP.trim()){
        error.municipioPErr = "Campo obligatorio";
        setErrorMessages(error);
    } else if (!coloniaP.trim()){
        error.coloniaPErr = "Campo obligatorio";
        setErrorMessages(error);
    } else if (!calleP.trim()){
        error.callePErr = "Campo obligatorio";
        setErrorMessages(error);
    } else if (!numExteriorP.trim()){
        error.numExteriorPErr = "Campo obligatorio";
        setErrorMessages(error);
    } else{
        const sinError: ErrorMessage = {
            nomProveedorErr: "",
            rfcPErr: "",
            idRegimenFiscalPErr: "",
            idFormaPagoPErr: "",
            correoPErr: "",
            codigoPostalPErr: "",
            paisPErr: "",
            estadoPErr: "",
            municipioPErr: "",
            coloniaPErr: "",
            callePErr: "",
            numExteriorPErr: "",
        };

        setErrorMessages(sinError);

        const formProveedor = {nomProveedor,rfcP,idRegimenFiscalP,idFormaPagoP,correoP,codigoPostalP,paisP,estadoP,municipioP,coloniaP,calleP,numExteriorP,numInteriorP}
    
        if(proveedorToEdit?.idProveedor){
        await updateProveedor(proveedorToEdit.idProveedor,formProveedor);
        }else{
        await addProveedor(formProveedor);
        }
        onClose();
    }

  };

  useEffect(()=>{
      /* CARGAMOS LA LISTA DE REGISTROS */
      getRegimenesFiscal();
      getFormasPago();
      getPaises();
      getEstados();
      getMunicipios();
      getCodigosPostal();
    },[getRegimenesFiscal,getFormasPago,getPaises,getEstados,getMunicipios,getCodigosPostal]);

  return (
    <>
      <div>
        <form onSubmit={handleSubmit}>

            <div className="grid grid-cols-12 gap-6">

                <div className="md:col-span-12 col-span-12">
                    <label htmlFor="" className="mb-2 block capitalize text-black">
                        <span className="text-red-500">*</span>Razón social:
                    </label>
                    <TextInput
                        name="nomProveedor"
                        className="form-control"
                        type="text"
                        onChange={(e)=>setNomProveedor(e.target.value.toUpperCase())}
                        value={nomProveedor}
                        maxLength={60}
                        required
                    />
                    <span className="text-red-500">{errorMessages.nomProveedorErr}</span>
                </div>

                <div className="md:col-span-4 col-span-12">
                    <label htmlFor="" className="mb-2 block capitalize text-black">
                        <span className="text-red-500">*</span>RFC:
                    </label>
                    <TextInput
                        name="rfcProveedor"
                        className="form-control"
                        type="text"
                        onChange={(e)=>setRfcP(e.target.value.toUpperCase())}
                        value={rfcP}
                        maxLength={13}
                        required
                    />
                    <span className="text-red-500">{errorMessages.rfcPErr}</span>
                </div>

                <div className="md:col-span-8 col-span-12">
                    <label htmlFor="" className="mb-2 block capitalize text-black">
                        <span className="text-red-500">*</span>Régimen fiscal:
                    </label>
                    <Select
                        id="idRegimenFiscalC"
                        className="select-md"
                        name="idRegimenFiscalC"
                        onChange={(e)=>setIdRegimenFiscalP(Number(e.target.value))}
                        value={idRegimenFiscalP}
                    >
                        <option value="-1">-Selecciona regimen fiscal-</option>
                        {regimenesFiscal.map((item) => [
                            <option key={item.idRegimenFiscal} value={item.idRegimenFiscal}>{item.nomRegimenFiscal}</option>
                        ])}
                    </Select>
                    <span className="text-red-500">{errorMessages.idRegimenFiscalPErr}</span>
                </div>

                <div className="md:col-span-6 col-span-12">
                    <label htmlFor="" className="mb-2 block capitalize text-black">
                        <span className="text-red-500">*</span>Forma de pago:
                    </label>
                    <Select
                        id="idFormaPagoC"
                        className="select-md"
                        name="idFormaPagoC"
                        onChange={(e)=>setIdFormaPagoP(Number(e.target.value))}
                        value={idFormaPagoP}
                    >
                        <option value="-1">-Selecciona forma de pago-</option>
                        {formasPago.map((item) => [
                            <option key={item.idFormaPago} value={item.idFormaPago}>{item.nomFormaPago}</option>
                        ])}
                    </Select>
                    <span className="text-red-500">{errorMessages.idFormaPagoPErr}</span>
                </div>          

                <div className="md:col-span-6 col-span-12">
                    <label htmlFor="" className="mb-2 block capitalize text-black">
                        <span className="text-red-500">*</span>Correo electrónico:
                    </label>
                    <TextInput
                        name="correoC"
                        className="form-control"
                        type="email"
                        onChange={(e)=>setCorreoP(e.target.value.toLowerCase())}
                        value={correoP}
                        maxLength={50}
                        required
                    />
                    <span className="text-red-500">{errorMessages.correoPErr}</span>
                </div>

                <div className="md:col-span-5 col-span-12">
                    <label htmlFor="" className="mb-2 block capitalize text-black">
                        <span className="text-red-500">*</span>Código postal:
                    </label>
                    <Combobox
                        value={codigoPostalP}
                        /* onChange={(value) => setCodigoPostalP(value || '')} */
                        onChange={(value) => selectCodigoPostalP(value)}
                        /* onClose={() => setQueryPaisDestinoCobertura("")} */
                        >
                            <div className="relative">
                                <ComboboxInput
                                className={clsx(
                                    "w-full ui-form-control rounded-md p-2 text-black",
                                    "focus:outline-none focus:dark:ring-2 focus:dark:ring-white/25"
                                )}
                                displayValue={(codigoPostalP: any) => codigoPostalP.nomCodigoPostal || queryCodigoPostalP}
                                onChange={(event) => searchCodigoPostalP(event.target.value.toUpperCase())}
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
                                    filterCodigoPostalP
                                        ?
                                        filterCodigoPostalP.map((codigoPostalP) => (
                                        <ComboboxOption
                                            key={codigoPostalP.idCodigoPostal}
                                            value={codigoPostalP}
                                            className="group flex cursor-pointer ui-dropdown-item bg-hover dark:bg-hover hover:text-primary text-black"
                                        >
                                            <div className="">
                                                <div className="flex">
                                                    <h6 className="text-[13px] pr-2">{codigoPostalP.nomCodigoPostal}</h6> - 
                                                    <p className="text-[13px] pl-2">{codigoPostalP.estadoCP}</p>
                                                </div>

                                                <div className="flex">
                                                    <p className="text-[13px] pr-2">{codigoPostalP.municipioCP}</p> - 
                                                    <p className="text-[13px] pl-2">{codigoPostalP.coloniaCP}</p>
                                                </div>
                                                
                                            </div>
                                        </ComboboxOption>
                                        ))
                                        :''
                                }
                            </ComboboxOptions>
                    </Combobox>
                    <span className="text-red-500">{errorMessages.codigoPostalPErr}</span>
                </div>

                <div className="md:col-span-3 col-span-12">
                    <label htmlFor="" className="mb-2 block capitalize text-black">
                        <span className="text-red-500">*</span>Pais:
                    </label>
                    <Combobox
                        value={paisP}
                        onChange={(value) => setPaisP(value || '')}
                        /* onClose={() => setQueryPaisDestinoCobertura("")} */
                        >
                            <div className="relative">
                                <ComboboxInput
                                className={clsx(
                                    "w-full ui-form-control rounded-md p-2 text-black",
                                    "focus:outline-none focus:dark:ring-2 focus:dark:ring-white/25"
                                )}
                                displayValue={(paisP: any) => paisP || queryPaisP}
                                onChange={(event) => selectPaisP(event.target.value.toUpperCase())}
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
                                {filterPaisP.map((paisP) => (
                                <ComboboxOption
                                    key={paisP.idPais}
                                    value={paisP.nomPais}
                                    className="group flex cursor-pointer ui-dropdown-item bg-hover dark:bg-hover hover:text-primary text-primary dark:text-primary data-[focus]:bg-hover data-[focus]:text-primary"
                                >
                                    <Icon
                                    icon="solar:check-read-linear"
                                    className="invisible  group-data-[paisP]:visible"
                                    height={20}
                                    />
                                    <div className="text-sm text-ld hover:text-primary data-[focus]:text-primary">
                                    {paisP.nomPais}
                                    </div>
                                </ComboboxOption>
                                ))}
                            </ComboboxOptions>
                    </Combobox>
                    <span className="text-red-500">{errorMessages.paisPErr}</span>
                </div> 

                <div className="md:col-span-4 col-span-12">
                    <label htmlFor="" className="mb-2 block capitalize text-black">
                        <span className="text-red-500">*</span>Estado:
                    </label>
                    <Combobox
                        value={estadoP}
                        onChange={(value) => setEstadoP(value || '')}
                        /* onClose={() => setQueryPaisOrigenCobertura("")} */
                        >
                            <div className="relative">
                                <ComboboxInput
                                className={clsx(
                                    "w-full ui-form-control rounded-md p-2 text-black",
                                    "focus:outline-none focus:dark:ring-2 focus:dark:ring-white/25"
                                )}
                                displayValue={(estadoP: any) => estadoP || queryEstadoP}
                                onChange={(event) => selectEstadoP(event.target.value.toUpperCase())}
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
                                {filterEstadoP.map((estadoP) => (
                                <ComboboxOption
                                    key={estadoP.idEstado}
                                    value={estadoP.nomEstado}
                                    className="group flex cursor-pointer ui-dropdown-item bg-hover dark:bg-hover hover:text-primary text-primary dark:text-primary data-[focus]:bg-hover data-[focus]:text-primary"
                                >
                                    <Icon
                                    icon="solar:check-read-linear"
                                    className="invisible  group-data-[estadoP]:visible"
                                    height={20}
                                    />
                                    <div className="text-sm text-ld hover:text-primary data-[focus]:text-primary">
                                    {estadoP.nomEstado}
                                    </div>
                                </ComboboxOption>
                                ))}
                            </ComboboxOptions>
                    </Combobox>
                    <span className="text-red-500">{errorMessages.estadoPErr}</span>
                </div>  

                <div className="md:col-span-6 col-span-12">
                    <label htmlFor="" className="mb-2 block capitalize text-black">
                        <span className="text-red-500">*</span>Municipio:
                    </label>
                    <Combobox
                        value={municipioP}
                        onChange={(value) => setMunicipioP(value || '')}
                        /* onClose={() => setQueryPaisOrigenCobertura("")} */
                        >
                            <div className="relative">
                                <ComboboxInput
                                className={clsx(
                                    "w-full ui-form-control rounded-md p-2 text-black",
                                    "focus:outline-none focus:dark:ring-2 focus:dark:ring-white/25"
                                )}
                                displayValue={(municipioP: any) => municipioP || queryMunicipioP}
                                onChange={(event) => selectMunicipioP(event.target.value.toUpperCase())}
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
                                {filterMunicipioP.map((municipioP) => (
                                <ComboboxOption
                                    key={municipioP.idMunicipio}
                                    value={municipioP.nomMunicipio}
                                    className="group flex cursor-pointer ui-dropdown-item bg-hover dark:bg-hover hover:text-primary text-primary dark:text-primary data-[focus]:bg-hover data-[focus]:text-primary"
                                >
                                    <Icon
                                    icon="solar:check-read-linear"
                                    className="invisible  group-data-[municipioP]:visible"
                                    height={20}
                                    />
                                    <div className="text-sm text-ld hover:text-primary data-[focus]:text-primary">
                                    {municipioP.nomMunicipio}
                                    </div>
                                </ComboboxOption>
                                ))}
                            </ComboboxOptions>
                    </Combobox>
                    <span className="text-red-500">{errorMessages.municipioPErr}</span>
                </div>        

                <div className="md:col-span-6 col-span-12">
                    <label htmlFor="" className="mb-2 block capitalize text-black">
                        <span className="text-red-500">*</span>Colonia:
                    </label>
                    <TextInput
                        name="coloniaC"
                        className="form-control"
                        type="text"
                        onChange={(e)=>setColoniaP(e.target.value.toUpperCase())}
                        value={coloniaP}
                        maxLength={60}
                        required
                    />
                    <span className="text-red-500">{errorMessages.coloniaPErr}</span>
                </div>            

                <div className="md:col-span-6 col-span-12">
                    <label htmlFor="" className="mb-2 block capitalize text-black">
                        <span className="text-red-500">*</span>Calle:
                    </label>
                    <TextInput
                        name="calleC"
                        className="form-control"
                        type="text"
                        onChange={(e)=>setCalleP(e.target.value.toUpperCase())}
                        value={calleP}
                        maxLength={60}
                        required
                    />
                    <span className="text-red-500">{errorMessages.callePErr}</span>
                </div>     

                <div className="md:col-span-3 col-span-12">
                    <label htmlFor="" className="mb-2 block capitalize text-black">
                        <span className="text-red-500">*</span>Número exterior:
                    </label>
                    <TextInput
                        name="numExteriorC"
                        className="form-control"
                        type="text"
                        onChange={(e)=>setNumExteriorP(e.target.value.toUpperCase())}
                        value={numExteriorP}
                        maxLength={50}
                        required
                    />
                    <span className="text-red-500">{errorMessages.numExteriorPErr}</span>
                </div>          
                  
                <div className="md:col-span-3 col-span-12">
                    <label htmlFor="" className="mb-2 block capitalize text-black">
                        Número interior:
                    </label>
                    <TextInput
                        name="numInteriorC"
                        className="form-control"
                        type="text"
                        onChange={(e)=>setNumInteriorP(e.target.value.toUpperCase())}
                        value={numInteriorP}
                        maxLength={50}
                    />
                </div>

            </div>

            <div className="md:col-span-6 col-span-12 pt-3">
            Nota: Los campos señalados con el <span className="text-red-500">*</span> son obligatorios.
            </div>
            <Modal.Footer className="p-0 pt-6">
            <Button color={"primary"} className="bg-primary" type="submit">
                <Icon icon='ic:baseline-save' className="text-base me-1" width={24} /> {proveedorToEdit ? 'Actualizar' : 'Agregar'}
            </Button>
            <Button color="error" onClick={onClose}>
                <Icon icon='ic:baseline-cancel' className="text-base me-1" width={24} /> Cancelar
            </Button>
            </Modal.Footer>
        </form>
      </div>
    </>
  );
};
export default FormProveedor;