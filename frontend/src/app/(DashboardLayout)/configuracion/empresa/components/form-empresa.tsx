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
import { useEmpresaStore } from "../context"; 
import { tipoDataEmpresa } from "../type/type-empresa";
import { Icon } from "@iconify/react/dist/iconify.js";
import { useSessionStore } from "@/app/auth/context";
import clsx from "clsx";

interface ClienteFormProp{
    clienteToEdit?:Omit<tipoDataEmpresa,'acciones'> | null;
    onClose:()=>void;
}

interface ErrorMessage {
    razonSocialEErr:string;
    rfcEErr:string;
    codigoPostalEErr:string;
    estadoEErr:string;
    municipioEErr:string;
    coloniaEErr:string;
    calleEErr:string;
    numeroExtEErr:string;
    numeroIntEErr:string;
    imgLogoEErr:string;
    cuotaMinimaBasicaSacEErr:string;
    cuotaMinimaTodoRiesgoSacEErr:string;
    cuotaContenedorSecoUnoSacEErr:string;
    cuotaContenedorSecoDosSacEErr:string;
    cuotaContenedorRefrigeradoSacEErr:string;
    costoContenedorSecoSafeSacEErr:string;
    costoContenedorRefrigeradoSafeSacEErr:string;
    costoContenedorIsotanqueSafeSacEErr:string;
    costoMinimoCargaSafeSacEErr:string;
    cuotaIvaEErr:string;
    serieEErr:string;
    folioEErr:string;
}

const errorMessage: ErrorMessage = {
    razonSocialEErr:"",
    rfcEErr:"",
    codigoPostalEErr:"",
    estadoEErr:"",
    municipioEErr:"",
    coloniaEErr:"",
    calleEErr:"",
    numeroExtEErr:"",
    numeroIntEErr:"",
    imgLogoEErr:"",
    cuotaMinimaBasicaSacEErr:"",
    cuotaMinimaTodoRiesgoSacEErr:"",
    cuotaContenedorSecoUnoSacEErr:"",
    cuotaContenedorSecoDosSacEErr:"",
    cuotaContenedorRefrigeradoSacEErr:"",
    costoContenedorSecoSafeSacEErr:"",
    costoContenedorRefrigeradoSafeSacEErr:"",
    costoContenedorIsotanqueSafeSacEErr:"",
    costoMinimoCargaSafeSacEErr:"",
    cuotaIvaEErr:"",
    serieEErr:"",
    folioEErr:"",
};

const FormEmpresa:React.FC<ClienteFormProp> = ({onClose,clienteToEdit}) => {
    const {empresas,codigosPostal,getCodigosPostal,updateEmpresa,alert}=useEmpresaStore();
    const [razonSocialE,setRazonSocialE]=useState(empresas?.razonSocialE || '');
    const [rfcE,setRfcE]=useState(empresas?.rfcE || '');
    const [coloniaE,setColoniaE]=useState(empresas?.coloniaE || '');
    const [calleE,setCalleE]=useState(empresas?.calleE || '');
    const [numeroExtE,setNumeroExtE]=useState(empresas?.numeroExtE || '');
    const [numeroIntE,setNumeroIntE]=useState(empresas?.numeroIntE || '');
    const [cuotaMinimaBasicaSacE,setCuotaMinimaBasicaSacE]=useState(empresas?.cuotaMinimaBasicaSacE || 0);
    const [cuotaMinimaTodoRiesgoSacE,setCuotaMinimaTodoRiesgoSacE]=useState(empresas?.cuotaMinimaTodoRiesgoSacE || 0);
    const [cuotaContenedorSecoUnoSacE,setCuotaContenedorSecoUnoSacE]=useState(empresas?.cuotaContenedorSecoUnoSacE || 0);
    const [cuotaContenedorSecoDosSacE,setCuotaContenedorSecoDosSacE]=useState(empresas?.cuotaContenedorSecoDosSacE || 0);
    const [cuotaContenedorRefrigeradoSacE,setCuotaContenedorRefrigeradoSacE]=useState(empresas?.cuotaContenedorRefrigeradoSacE || 0);
    const [costoContenedorSecoSafeSacE,setCostoContenedorSecoSafeSacE]=useState(empresas?.costoContenedorSecoSafeSacE || 0);
    const [costoContenedorRefrigeradoSafeSacE,setCostoContenedorRefrigeradoSafeSacE]=useState(empresas?.costoContenedorRefrigeradoSafeSacE || 0);
    const [costoContenedorIsotanqueSafeSacE,setCostoContenedorIsotanqueSafeSacE]=useState(empresas?.costoContenedorIsotanqueSafeSacE || 0);
    const [costoMinimoCargaSafeSacE,setCostoMinimoCargaSafeSacE]=useState(empresas?.costoMinimoCargaSafeSacE || 0);
    const [cuotaIvaE,setCuotaIvaE]=useState(empresas?.cuotaIvaE || 0);
    const [codigoPostalE,setCodigoPostalE]=useState(empresas?.codigoPostalE || '');
    const [queryCodigoPostalE, setQueryCodigoPostalE] = useState<string>(empresas?.codigoPostalE || '');
    const [estadoE,setEstadoE]=useState(empresas?.estadoE || '');
    const [municipioE,setMunicipioE]=useState(empresas?.municipioE || '');
    const [serieE,setSerieE]=useState(empresas?.serieE || '');
    const [folioE,setFolioE]=useState(empresas?.folioE || '');
    const [errorMessages, setErrorMessages] = useState(errorMessage);  
    const {user}=useSessionStore();
    const userNew=JSON.parse(user);

    const filterCodigoPostalE =
        queryCodigoPostalE.length<3
            ? ''
            : codigosPostal.filter((codigoPostal:any) => {
                return codigoPostal.nomCodigoPostal.toUpperCase().includes(queryCodigoPostalE.toUpperCase());
            });     

    //SE EJECUTA AL ESCRIBIR EN LA BUSQUEDA
    const searchCodigoPostalE = (valor:any) => {
        setCodigoPostalE(valor);
        setQueryCodigoPostalE(valor);
    };

    //AL SELECCIONAR UNA OPCION DEL CODIGO POSTAL SE INSERTA A LOS CAMPOS
    const selectCodigoPostalE = (valor:any) => {
        setCodigoPostalE(valor.nomCodigoPostal);
        setQueryCodigoPostalE(valor.nomCodigoPostal);
        setEstadoE(valor.estadoCP);
        setMunicipioE(valor.municipioCP);
        setColoniaE(valor.coloniaCP);
    };

    const handleSubmit = async (e: { preventDefault: () => void }) => {
        e.preventDefault();

        const error: ErrorMessage = {
            razonSocialEErr:"",
            rfcEErr:"",
            codigoPostalEErr:"",
            estadoEErr:"",
            municipioEErr:"",
            coloniaEErr:"",
            calleEErr:"",
            numeroExtEErr:"",
            numeroIntEErr:"",
            imgLogoEErr:"",
            cuotaMinimaBasicaSacEErr:"",
            cuotaMinimaTodoRiesgoSacEErr:"",
            cuotaContenedorSecoUnoSacEErr:"",
            cuotaContenedorSecoDosSacEErr:"",
            cuotaContenedorRefrigeradoSacEErr:"",
            costoContenedorSecoSafeSacEErr:"",
            costoContenedorRefrigeradoSafeSacEErr:"",
            costoContenedorIsotanqueSafeSacEErr:"",
            costoMinimoCargaSafeSacEErr:"",
            cuotaIvaEErr:"",
            serieEErr:"",
            folioEErr:"",
        };

        if (!razonSocialE.trim()){
            error.razonSocialEErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!rfcE.trim()){
            error.rfcEErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (rfcE.length<12){
            error.rfcEErr = "Faltan caracteres";
            setErrorMessages(error);
        } else if (!codigoPostalE.trim()){
            error.codigoPostalEErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (codigoPostalE.length<5){
            error.codigoPostalEErr = "Faltan números";
            setErrorMessages(error);
        } else if (!estadoE.trim()){
            error.estadoEErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!municipioE.trim()){
            error.municipioEErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!coloniaE.trim()){
            error.coloniaEErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!calleE.trim()){
            error.calleEErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!numeroExtE.trim()){
            error.numeroExtEErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (String(cuotaMinimaBasicaSacE).length<1){
            error.cuotaMinimaBasicaSacEErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(cuotaMinimaBasicaSacE)<0){
            error.cuotaMinimaBasicaSacEErr = "No puede ser menor a 0";
            setErrorMessages(error);
        } else if (String(cuotaMinimaTodoRiesgoSacE).length<1){
            error.cuotaMinimaTodoRiesgoSacEErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(cuotaMinimaTodoRiesgoSacE)<0){
            error.cuotaMinimaTodoRiesgoSacEErr = "No puede ser menor a 0";
            setErrorMessages(error);
        } else if (String(cuotaContenedorSecoUnoSacE).length<1){
            error.cuotaContenedorSecoUnoSacEErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(cuotaContenedorSecoUnoSacE)<0){
            error.cuotaContenedorSecoUnoSacEErr = "No puede ser menor a 0";
            setErrorMessages(error);
        } else if (String(cuotaContenedorSecoDosSacE).length<1){
            error.cuotaContenedorSecoDosSacEErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(cuotaContenedorSecoDosSacE)<0){
            error.cuotaContenedorSecoDosSacEErr = "No puede ser menor a 0";
            setErrorMessages(error);
        } else if (String(cuotaContenedorRefrigeradoSacE).length<1){
            error.cuotaContenedorRefrigeradoSacEErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(cuotaContenedorRefrigeradoSacE)<0){
            error.cuotaContenedorRefrigeradoSacEErr = "No puede ser menor a 0";
            setErrorMessages(error);
        } else if (String(costoContenedorSecoSafeSacE).length<1){
            error.costoContenedorSecoSafeSacEErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(costoContenedorSecoSafeSacE)<0){
            error.costoContenedorSecoSafeSacEErr = "No puede ser menor a 0";
            setErrorMessages(error);
        } else if (String(costoContenedorRefrigeradoSafeSacE).length<1){
            error.costoContenedorRefrigeradoSafeSacEErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(costoContenedorRefrigeradoSafeSacE)<0){
            error.costoContenedorRefrigeradoSafeSacEErr = "No puede ser menor a 0";
            setErrorMessages(error);
        } else if (String(costoContenedorIsotanqueSafeSacE).length<1){
            error.costoContenedorIsotanqueSafeSacEErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(costoContenedorIsotanqueSafeSacE)<0){
            error.costoContenedorIsotanqueSafeSacEErr = "No puede ser menor a 0";
            setErrorMessages(error);
        } else if (String(costoMinimoCargaSafeSacE).length<1){
            error.costoMinimoCargaSafeSacEErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(costoMinimoCargaSafeSacE)<0){
            error.costoMinimoCargaSafeSacEErr = "No puede ser menor a 0";
            setErrorMessages(error);
        } else if (String(cuotaIvaE).length<1){
            error.cuotaIvaEErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(cuotaIvaE)<0){
            error.cuotaIvaEErr = "No puede ser menor a 0";
            setErrorMessages(error);
        } else if (!serieE.trim()){
            error.serieEErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (String(folioE).length<1){
            error.folioEErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(folioE)<0){
            error.folioEErr = "No puede ser menor a 0";
            setErrorMessages(error);
        } else{

            const sinError: ErrorMessage = {
                razonSocialEErr:"",
                rfcEErr:"",
                codigoPostalEErr:"",
                estadoEErr:"",
                municipioEErr:"",
                coloniaEErr:"",
                calleEErr:"",
                numeroExtEErr:"",
                numeroIntEErr:"",
                imgLogoEErr:"",
                cuotaMinimaBasicaSacEErr:"",
                cuotaMinimaTodoRiesgoSacEErr:"",
                cuotaContenedorSecoUnoSacEErr:"",
                cuotaContenedorSecoDosSacEErr:"",
                cuotaContenedorRefrigeradoSacEErr:"",
                costoContenedorSecoSafeSacEErr:"",
                costoContenedorRefrigeradoSafeSacEErr:"",
                costoContenedorIsotanqueSafeSacEErr:"",
                costoMinimoCargaSafeSacEErr:"",
                cuotaIvaEErr:"",
                serieEErr:"",
                folioEErr:"",
            };

            setErrorMessages(sinError);
            
            const formEmpresa = {razonSocialE,rfcE,codigoPostalE,estadoE,municipioE,coloniaE,calleE,numeroExtE,numeroIntE,cuotaMinimaBasicaSacE,cuotaMinimaTodoRiesgoSacE,cuotaContenedorSecoUnoSacE,cuotaContenedorSecoDosSacE,cuotaContenedorRefrigeradoSacE,costoContenedorSecoSafeSacE,costoContenedorRefrigeradoSafeSacE,costoContenedorIsotanqueSafeSacE,costoMinimoCargaSafeSacE,cuotaIvaE,serieE,folioE}
        
            await updateEmpresa(Number(empresas.idEmpresa),formEmpresa);
            
            onClose();
        }

    };

    useEffect(()=>{
        /* CARGAMOS LA LISTA DE REGISTROS */
        getCodigosPostal();
    },[getCodigosPostal]);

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
                            name="razonSocialE"
                            className="form-control"
                            type="text"
                            onChange={(e)=>setRazonSocialE(e.target.value.toUpperCase())}
                            value={razonSocialE}
                            maxLength={60}
                            required
                        />
                        <span className="text-red-500">{errorMessages.razonSocialEErr}</span>
                    </div>

                    <div className="md:col-span-3 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>RFC:
                        </label>
                        <TextInput
                            name="rfcEmpresa"
                            className="form-control"
                            type="text"
                            onChange={(e)=>setRfcE(e.target.value.toUpperCase())}
                            value={rfcE}
                            maxLength={13}
                            required
                        />
                        <span className="text-red-500">{errorMessages.rfcEErr}</span>
                    </div>
                
                    <div className="md:col-span-5 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Código postal:
                        </label>

                        <Combobox
                            value={codigoPostalE}
                            /* onChange={(value) => setCodigoPostalE(value || '')} */
                            onChange={(value) => selectCodigoPostalE(value)}
                            /* onClose={() => setQueryPaisDestinoCobertura("")} */
                            >
                                <div className="relative">
                                    <ComboboxInput
                                    className={clsx(
                                        "w-full ui-form-control rounded-md p-2 text-black",
                                        "focus:outline-none focus:dark:ring-2 focus:dark:ring-white/25"
                                    )}
                                    displayValue={(codigoPostalE: any) => codigoPostalE.nomCodigoPostal || queryCodigoPostalE}
                                    onChange={(event) => searchCodigoPostalE(event.target.value.toUpperCase())}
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
                                        filterCodigoPostalE
                                            ?
                                            filterCodigoPostalE.map((codigoPostalE) => (
                                            <ComboboxOption
                                                key={codigoPostalE.idCodigoPostal}
                                                value={codigoPostalE}
                                                className="group flex cursor-pointer ui-dropdown-item bg-hover dark:bg-hover hover:text-primary text-black"
                                            >
                                                <div className="">
                                                    <div className="flex">
                                                        <h6 className="text-[13px] pr-2">{codigoPostalE.nomCodigoPostal}</h6> - 
                                                        <p className="text-[13px] pl-2">{codigoPostalE.estadoCP}</p>
                                                    </div>

                                                    <div className="flex">
                                                        <p className="text-[13px] pr-2">{codigoPostalE.municipioCP}</p> - 
                                                        <p className="text-[13px] pl-2">{codigoPostalE.coloniaCP}</p>
                                                    </div>
                                                    
                                                </div>
                                            </ComboboxOption>
                                            ))
                                            :''
                                    }
                                </ComboboxOptions>
                        </Combobox>
                        <span className="text-red-500">{errorMessages.codigoPostalEErr}</span>
                    </div>

                    <div className="md:col-span-4 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Estado:
                        </label>
                        <TextInput
                            name="estadoE"
                            className="form-control"
                            type="text"
                            onChange={(e)=>setEstadoE(e.target.value.toUpperCase())}
                            value={estadoE}
                            maxLength={200}
                            required
                        />
                        <span className="text-red-500">{errorMessages.estadoEErr}</span>
                    </div>  

                    <div className="md:col-span-6 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Municipio:
                        </label>
                        <TextInput
                            name="municipioE"
                            className="form-control"
                            type="text"
                            onChange={(e)=>setMunicipioE(e.target.value.toUpperCase())}
                            value={municipioE}
                            maxLength={13}
                            required
                        />
                        <span className="text-red-500">{errorMessages.municipioEErr}</span>
                    </div>       

                    <div className="md:col-span-6 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Colonia:
                        </label>
                        <TextInput
                            name="coloniaE"
                            className="form-control"
                            type="text"
                            onChange={(e)=>setColoniaE(e.target.value.toUpperCase())}
                            value={coloniaE}
                            maxLength={60}
                            required
                        />
                        <span className="text-red-500">{errorMessages.coloniaEErr}</span>
                    </div>     

                    <div className="md:col-span-6 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Calle:
                        </label>
                        <TextInput
                            name="calleE"
                            className="form-control"
                            type="text"
                            onChange={(e)=>setCalleE(e.target.value.toUpperCase())}
                            value={calleE}
                            maxLength={60}
                            required
                        />
                        <span className="text-red-500">{errorMessages.calleEErr}</span>
                    </div>  

                    <div className="md:col-span-3 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Número exterior:
                        </label>
                        <TextInput
                            name="numeroExtE"
                            className="form-control"
                            type="text"
                            onChange={(e)=>setNumeroExtE(e.target.value.toUpperCase())}
                            value={numeroExtE}
                            maxLength={50}
                            required
                        />
                        <span className="text-red-500">{errorMessages.numeroExtEErr}</span>
                    </div>       

                    <div className="md:col-span-3 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            Número interior:
                        </label>
                        <TextInput
                            name="numeroIntE"
                            className="form-control"
                            type="text"
                            onChange={(e)=>setNumeroIntE(e.target.value.toUpperCase())}
                            value={numeroIntE}
                            maxLength={50}
                        />
                    </div>
                </div>

                <div className="grid grid-cols-12 gap-6 pt-5">

                    <div className="md:col-span-4 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            Cuota minima básica:
                        </label>
                        <TextInput
                            name="cuotaMinimaBasicaSacE"
                            className="form-control"
                            onChange={(e)=>setCuotaMinimaBasicaSacE(Number(e.target.value))}
                            value={cuotaMinimaBasicaSacE}
                        />
                        <span className="text-red-500">{errorMessages.cuotaMinimaBasicaSacEErr}</span>
                    </div>

                    <div className="md:col-span-4 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            Cuota minima todo riesgo:
                        </label>
                        <TextInput
                            name="cuotaMinimaTodoRiesgoSacE"
                            className="form-control"
                            onChange={(e)=>setCuotaMinimaTodoRiesgoSacE(Number(e.target.value))}
                            value={cuotaMinimaTodoRiesgoSacE}
                        />
                        <span className="text-red-500">{errorMessages.cuotaMinimaTodoRiesgoSacEErr}</span>
                    </div>

                    <div className="md:col-span-4 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            Cuota contenedor seco uno:
                        </label>
                        <TextInput
                            name="cuotaContenedorSecoUnoSacE"
                            className="form-control"
                            onChange={(e)=>setCuotaContenedorSecoUnoSacE(Number(e.target.value))}
                            value={cuotaContenedorSecoUnoSacE}
                        />
                        <span className="text-red-500">{errorMessages.cuotaContenedorSecoUnoSacEErr}</span>
                    </div>

                    <div className="md:col-span-4 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            Cuota contenedor seco dos:
                        </label>
                        <TextInput
                            name="cuotaContenedorSecoDosSacE"
                            className="form-control"
                            onChange={(e)=>setCuotaContenedorSecoDosSacE(Number(e.target.value))}
                            value={cuotaContenedorSecoDosSacE}
                        />
                        <span className="text-red-500">{errorMessages.cuotaContenedorSecoDosSacEErr}</span>
                    </div>

                    <div className="md:col-span-4 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            Cuota contenedor refrigerado:
                        </label>
                        <TextInput
                            name="cuotaContenedorRefrigeradoSacE"
                            className="form-control"
                            onChange={(e)=>setCuotaContenedorRefrigeradoSacE(Number(e.target.value))}
                            value={cuotaContenedorRefrigeradoSacE}
                        />
                        <span className="text-red-500">{errorMessages.cuotaContenedorRefrigeradoSacEErr}</span>
                    </div>

                    <div className="md:col-span-4 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            Costo contenedor seco safeLink:
                        </label>
                        <TextInput
                            name="costoContenedorSecoSafeSacE"
                            className="form-control"
                            onChange={(e)=>setCostoContenedorSecoSafeSacE(Number(e.target.value))}
                            value={costoContenedorSecoSafeSacE}
                        />
                        <span className="text-red-500">{errorMessages.costoContenedorSecoSafeSacEErr}</span>
                    </div>

                    <div className="md:col-span-4 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            Costo contenedor Refrigerado safeLink:
                        </label>
                        <TextInput
                            name="costoContenedorRefrigeradoSafeSacE"
                            className="form-control"
                            onChange={(e)=>setCostoContenedorRefrigeradoSafeSacE(Number(e.target.value))}
                            value={costoContenedorRefrigeradoSafeSacE}
                        />
                        <span className="text-red-500">{errorMessages.costoContenedorRefrigeradoSafeSacEErr}</span>
                    </div>

                    <div className="md:col-span-4 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            Costo contenedor isotanque safeLink:
                        </label>
                        <TextInput
                            name="costoContenedorIsotanqueSafeSacE"
                            className="form-control"
                            onChange={(e)=>setCostoContenedorIsotanqueSafeSacE(Number(e.target.value))}
                            value={costoContenedorIsotanqueSafeSacE}
                        />
                        <span className="text-red-500">{errorMessages.costoContenedorIsotanqueSafeSacEErr}</span>
                    </div>

                    <div className="md:col-span-4 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            Costo minimo de seguro de carga safeLink:
                        </label>
                        <TextInput
                            name="costoMinimoCargaSafeSacE"
                            className="form-control"
                            onChange={(e)=>setCostoMinimoCargaSafeSacE(Number(e.target.value))}
                            value={costoMinimoCargaSafeSacE}
                        />
                        <span className="text-red-500">{errorMessages.costoMinimoCargaSafeSacEErr}</span>
                    </div>

                    <div className="md:col-span-2 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            IVA:
                        </label>
                        <TextInput
                            name="cuotaIvaE"
                            className="form-control"
                            onChange={(e)=>setCuotaIvaE(Number(e.target.value))}
                            value={cuotaIvaE}
                        />
                        <span className="text-red-500">{errorMessages.cuotaIvaEErr}</span>
                    </div>                   

                    <div className="md:col-span-3 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Serie:
                        </label>
                        <TextInput
                            name="serieE"
                            className="form-control"
                            type="text"
                            onChange={(e)=>setSerieE(e.target.value.toUpperCase())}
                            value={serieE}
                            maxLength={80}
                            required
                        />
                        <span className="text-red-500">{errorMessages.serieEErr}</span>
                    </div>  

                    <div className="md:col-span-3 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            Folio:
                        </label>
                        <TextInput
                            name="folioE"
                            type="text"
                            className="form-control"
                            onChange={(e)=>setFolioE(e.target.value)}
                            value={folioE}
                        />
                        <span className="text-red-500">{errorMessages.folioEErr}</span>
                    </div>  

                </div>

                <div className="md:col-span-6 col-span-12 pt-3">
                Nota: Los campos señalados con el <span className="text-red-500">*</span> son obligatorios.
                </div>
                <Modal.Footer className="p-0 pt-6">
                <Button color={"primary"} className="bg-primary" type="submit">
                    <Icon icon='ic:baseline-save' className="text-base me-1" width={24} /> {empresas ? 'Actualizar' : 'Agregar'}
                </Button>
                <Button color="error" onClick={onClose}>
                    <Icon icon='ic:baseline-cancel' className="text-base me-1" width={24} /> Cancelar
                </Button>
                </Modal.Footer>
            </form>
        </div>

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
export default FormEmpresa;