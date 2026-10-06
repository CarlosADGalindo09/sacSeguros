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
import clsx from "clsx";
import GlobalAlert from "@/hooks/globalAlert";
import ModalFooterActions from "@/app/components/modal-footer-button/modal-footer-button";

interface ClienteFormProp {
    clienteToEdit?: Omit<tipoDataEmpresa, 'acciones'> | null;
    onClose: () => void;
}

interface ErrorMessage {
    razonSocialEErr: string;
    rfcEErr: string;
    codigoPostalEErr: string;
    estadoEErr: string;
    municipioEErr: string;
    coloniaEErr: string;
    calleEErr: string;
    numeroExtEErr: string;
    numeroIntEErr: string;
    imgLogoEErr: string;
    cuotaMinimaBasicaSacEErr: string;
    cuotaMinimaTodoRiesgoSacEErr: string;
    cuotaContenedorSecoUnoSacEErr: string;
    cuotaContenedorSecoDosSacEErr: string;
    cuotaContenedorRefrigeradoSacEErr: string;
    costoContenedorSecoSafeSacEErr: string;
    costoContenedorRefrigeradoSafeSacEErr: string;
    costoContenedorIsotanqueSafeSacEErr: string;
    costoMinimoCargaSafeSacEErr: string;
    cuotaIvaEErr: string;
    serieEErr: string;
    folioEErr: string;
}

const errorMessage: ErrorMessage = {
    razonSocialEErr: "",
    rfcEErr: "",
    codigoPostalEErr: "",
    estadoEErr: "",
    municipioEErr: "",
    coloniaEErr: "",
    calleEErr: "",
    numeroExtEErr: "",
    numeroIntEErr: "",
    imgLogoEErr: "",
    cuotaMinimaBasicaSacEErr: "",
    cuotaMinimaTodoRiesgoSacEErr: "",
    cuotaContenedorSecoUnoSacEErr: "",
    cuotaContenedorSecoDosSacEErr: "",
    cuotaContenedorRefrigeradoSacEErr: "",
    costoContenedorSecoSafeSacEErr: "",
    costoContenedorRefrigeradoSafeSacEErr: "",
    costoContenedorIsotanqueSafeSacEErr: "",
    costoMinimoCargaSafeSacEErr: "",
    cuotaIvaEErr: "",
    serieEErr: "",
    folioEErr: "",
};

const FormEmpresa: React.FC<ClienteFormProp> = ({ onClose, clienteToEdit }) => {
    const { empresas, codigosPostal, getCodigosPostal, updateEmpresa } = useEmpresaStore();

    const [razonSocialE, setRazonSocialE] = useState(empresas?.razonSocialE || '');
    const [rfcE, setRfcE] = useState(empresas?.rfcE || '');
    const [coloniaE, setColoniaE] = useState(empresas?.coloniaE || '');
    const [calleE, setCalleE] = useState(empresas?.calleE || '');
    const [numeroExtE, setNumeroExtE] = useState(empresas?.numeroExtE || '');
    const [numeroIntE, setNumeroIntE] = useState(empresas?.numeroIntE || '');
    const [cuotaMinimaBasicaSacE, setCuotaMinimaBasicaSacE] = useState(empresas?.cuotaMinimaBasicaSacE || 0);
    const [cuotaMinimaTodoRiesgoSacE, setCuotaMinimaTodoRiesgoSacE] = useState(empresas?.cuotaMinimaTodoRiesgoSacE || 0);
    const [cuotaContenedorSecoUnoSacE, setCuotaContenedorSecoUnoSacE] = useState(empresas?.cuotaContenedorSecoUnoSacE || 0);
    const [cuotaContenedorSecoDosSacE, setCuotaContenedorSecoDosSacE] = useState(empresas?.cuotaContenedorSecoDosSacE || 0);
    const [cuotaContenedorRefrigeradoSacE, setCuotaContenedorRefrigeradoSacE] = useState(empresas?.cuotaContenedorRefrigeradoSacE || 0);
    const [costoContenedorSecoSafeSacE, setCostoContenedorSecoSafeSacE] = useState(empresas?.costoContenedorSecoSafeSacE || 0);
    const [costoContenedorRefrigeradoSafeSacE, setCostoContenedorRefrigeradoSafeSacE] = useState(empresas?.costoContenedorRefrigeradoSafeSacE || 0);
    const [costoContenedorIsotanqueSafeSacE, setCostoContenedorIsotanqueSafeSacE] = useState(empresas?.costoContenedorIsotanqueSafeSacE || 0);
    const [costoMinimoCargaSafeSacE, setCostoMinimoCargaSafeSacE] = useState(empresas?.costoMinimoCargaSafeSacE || 0);
    const [cuotaIvaE, setCuotaIvaE] = useState(empresas?.cuotaIvaE || 0);
    const [codigoPostalE, setCodigoPostalE] = useState(empresas?.codigoPostalE || '');
    const [queryCodigoPostalE, setQueryCodigoPostalE] = useState<string>(empresas?.codigoPostalE || '');
    const [estadoE, setEstadoE] = useState(empresas?.estadoE || '');
    const [municipioE, setMunicipioE] = useState(empresas?.municipioE || '');
    const [serieE, setSerieE] = useState(empresas?.serieE || '');
    const [errorMessages, setErrorMessages] = useState(errorMessage);

    const filterCodigoPostalE =
        queryCodigoPostalE.length < 3
            ? ''
            : codigosPostal.filter((codigoPostal: any) => {
                return codigoPostal.nomCodigoPostal.toUpperCase().includes(queryCodigoPostalE.toUpperCase());
            });

    //SE EJECUTA AL ESCRIBIR EN LA BUSQUEDA
    const searchCodigoPostalE = (valor: any) => {
        if (valor){
            setCodigoPostalE(valor);
            setQueryCodigoPostalE(valor);
        }else{
            setCodigoPostalE('')
            setQueryCodigoPostalE('')
        }
    };

    //AL SELECCIONAR UNA OPCION DEL CODIGO POSTAL SE INSERTA A LOS CAMPOS
    const selectCodigoPostalE = (valor: any) => {
        if (valor){
            setCodigoPostalE(valor.nomCodigoPostal);
            setQueryCodigoPostalE(valor.nomCodigoPostal);
            setEstadoE(valor.estadoCP);
            setMunicipioE(valor.municipioCP);
            setColoniaE(valor.coloniaCP);
        }
    };

    const handleSubmit = async (e: { preventDefault: () => void }) => {
        e.preventDefault();

        const error: ErrorMessage = {
            razonSocialEErr: "",
            rfcEErr: "",
            codigoPostalEErr: "",
            estadoEErr: "",
            municipioEErr: "",
            coloniaEErr: "",
            calleEErr: "",
            numeroExtEErr: "",
            numeroIntEErr: "",
            imgLogoEErr: "",
            cuotaMinimaBasicaSacEErr: "",
            cuotaMinimaTodoRiesgoSacEErr: "",
            cuotaContenedorSecoUnoSacEErr: "",
            cuotaContenedorSecoDosSacEErr: "",
            cuotaContenedorRefrigeradoSacEErr: "",
            costoContenedorSecoSafeSacEErr: "",
            costoContenedorRefrigeradoSafeSacEErr: "",
            costoContenedorIsotanqueSafeSacEErr: "",
            costoMinimoCargaSafeSacEErr: "",
            cuotaIvaEErr: "",
            serieEErr: "",
            folioEErr: "",
        };

        if (!razonSocialE.trim()) {
            error.razonSocialEErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!rfcE.trim()) {
            error.rfcEErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (rfcE.length < 12) {
            error.rfcEErr = "Faltan caracteres";
            setErrorMessages(error);
        } else if (!codigoPostalE.trim()) {
            error.codigoPostalEErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (codigoPostalE.length < 5) {
            error.codigoPostalEErr = "Faltan números";
            setErrorMessages(error);
        } else if (!estadoE.trim()) {
            error.estadoEErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!municipioE.trim()) {
            error.municipioEErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!coloniaE.trim()) {
            error.coloniaEErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!calleE.trim()) {
            error.calleEErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!numeroExtE.trim()) {
            error.numeroExtEErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (String(cuotaMinimaBasicaSacE).length < 1) {
            error.cuotaMinimaBasicaSacEErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(cuotaMinimaBasicaSacE) < 0) {
            error.cuotaMinimaBasicaSacEErr = "No puede ser menor a 0";
            setErrorMessages(error);
        } else if (String(cuotaMinimaTodoRiesgoSacE).length < 1) {
            error.cuotaMinimaTodoRiesgoSacEErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(cuotaMinimaTodoRiesgoSacE) < 0) {
            error.cuotaMinimaTodoRiesgoSacEErr = "No puede ser menor a 0";
            setErrorMessages(error);
        } else if (String(cuotaContenedorSecoUnoSacE).length < 1) {
            error.cuotaContenedorSecoUnoSacEErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(cuotaContenedorSecoUnoSacE) < 0) {
            error.cuotaContenedorSecoUnoSacEErr = "No puede ser menor a 0";
            setErrorMessages(error);
        } else if (String(cuotaContenedorSecoDosSacE).length < 1) {
            error.cuotaContenedorSecoDosSacEErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(cuotaContenedorSecoDosSacE) < 0) {
            error.cuotaContenedorSecoDosSacEErr = "No puede ser menor a 0";
            setErrorMessages(error);
        } else if (String(cuotaContenedorRefrigeradoSacE).length < 1) {
            error.cuotaContenedorRefrigeradoSacEErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(cuotaContenedorRefrigeradoSacE) < 0) {
            error.cuotaContenedorRefrigeradoSacEErr = "No puede ser menor a 0";
            setErrorMessages(error);
        } else if (String(costoContenedorSecoSafeSacE).length < 1) {
            error.costoContenedorSecoSafeSacEErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(costoContenedorSecoSafeSacE) < 0) {
            error.costoContenedorSecoSafeSacEErr = "No puede ser menor a 0";
            setErrorMessages(error);
        } else if (String(costoContenedorRefrigeradoSafeSacE).length < 1) {
            error.costoContenedorRefrigeradoSafeSacEErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(costoContenedorRefrigeradoSafeSacE) < 0) {
            error.costoContenedorRefrigeradoSafeSacEErr = "No puede ser menor a 0";
            setErrorMessages(error);
        } else if (String(costoContenedorIsotanqueSafeSacE).length < 1) {
            error.costoContenedorIsotanqueSafeSacEErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(costoContenedorIsotanqueSafeSacE) < 0) {
            error.costoContenedorIsotanqueSafeSacEErr = "No puede ser menor a 0";
            setErrorMessages(error);
        } else if (String(costoMinimoCargaSafeSacE).length < 1) {
            error.costoMinimoCargaSafeSacEErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(costoMinimoCargaSafeSacE) < 0) {
            error.costoMinimoCargaSafeSacEErr = "No puede ser menor a 0";
            setErrorMessages(error);
        } else if (String(cuotaIvaE).length < 1) {
            error.cuotaIvaEErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(cuotaIvaE) < 0) {
            error.cuotaIvaEErr = "No puede ser menor a 0";
            setErrorMessages(error);
        } else if (!serieE.trim()) {
            error.serieEErr = "Campo obligatorio";
            setErrorMessages(error);
        } else {

            const sinError: ErrorMessage = {
                razonSocialEErr: "",
                rfcEErr: "",
                codigoPostalEErr: "",
                estadoEErr: "",
                municipioEErr: "",
                coloniaEErr: "",
                calleEErr: "",
                numeroExtEErr: "",
                numeroIntEErr: "",
                imgLogoEErr: "",
                cuotaMinimaBasicaSacEErr: "",
                cuotaMinimaTodoRiesgoSacEErr: "",
                cuotaContenedorSecoUnoSacEErr: "",
                cuotaContenedorSecoDosSacEErr: "",
                cuotaContenedorRefrigeradoSacEErr: "",
                costoContenedorSecoSafeSacEErr: "",
                costoContenedorRefrigeradoSafeSacEErr: "",
                costoContenedorIsotanqueSafeSacEErr: "",
                costoMinimoCargaSafeSacEErr: "",
                cuotaIvaEErr: "",
                serieEErr: "",
                folioEErr: "",
            };

            setErrorMessages(sinError);

            const formEmpresa = { razonSocialE, rfcE, codigoPostalE, estadoE, municipioE, coloniaE, calleE, numeroExtE, numeroIntE, cuotaMinimaBasicaSacE, cuotaMinimaTodoRiesgoSacE, cuotaContenedorSecoUnoSacE, cuotaContenedorSecoDosSacE, cuotaContenedorRefrigeradoSacE, costoContenedorSecoSafeSacE, costoContenedorRefrigeradoSafeSacE, costoContenedorIsotanqueSafeSacE, costoMinimoCargaSafeSacE, cuotaIvaE, serieE }

            let result = false;
            result = await updateEmpresa(Number(empresas.idEmpresa), formEmpresa);

            if (result === false) onClose();
        }

    };

    useEffect(() => {

        const hasErrors = Object.values(errorMessages).some(
            (error) => error
        );

        if (!hasErrors) return;

        const errorFields = [
            { error: errorMessages.razonSocialEErr, field: 'razonSocialE' },
            { error: errorMessages.rfcEErr, field: 'rfcEmpresa' },
            { error: errorMessages.codigoPostalEErr, field: 'codigoPostalE' },
            { error: errorMessages.estadoEErr, field: 'estadoE' },
            { error: errorMessages.municipioEErr, field: 'municipioE' },
            { error: errorMessages.coloniaEErr, field: 'coloniaE' },
            { error: errorMessages.calleEErr, field: 'calleE' },
            { error: errorMessages.numeroExtEErr, field: 'numeroExtE' },
            { error: errorMessages.cuotaMinimaBasicaSacEErr, field: 'cuotaMinimaBasicaSacE' },
            { error: errorMessages.cuotaMinimaTodoRiesgoSacEErr, field: 'cuotaMinimaTodoRiesgoSacE' },
            { error: errorMessages.cuotaContenedorSecoUnoSacEErr, field: 'cuotaContenedorSecoUnoSacE' },
            { error: errorMessages.cuotaContenedorSecoDosSacEErr, field: 'cuotaContenedorSecoDosSacE' },
            { error: errorMessages.cuotaContenedorRefrigeradoSacEErr, field: 'cuotaContenedorRefrigeradoSacE' },
            { error: errorMessages.costoContenedorSecoSafeSacEErr, field: 'costoContenedorSecoSafeSacE' },
            { error: errorMessages.costoContenedorRefrigeradoSafeSacEErr, field: 'costoContenedorRefrigeradoSafeSacE' },
            { error: errorMessages.costoContenedorIsotanqueSafeSacEErr, field: 'costoContenedorIsotanqueSafeSacE' },
            { error: errorMessages.costoMinimoCargaSafeSacEErr, field: 'costoMinimoCargaSafeSacE' },
            { error: errorMessages.cuotaIvaEErr, field: 'cuotaIvaE' },
            { error: errorMessages.serieEErr, field: 'serieE' },
        ];

        const firstError = errorFields.find(
            (item) => item.error
        );

        if (!firstError) return;

        const element = document.querySelector(
            `[name="${firstError.field}"]`
        ) as HTMLElement | null;

        if (element) {

            element.scrollIntoView({
                behavior: 'smooth',
                block: 'center',
            });

            setTimeout(() => {
                element.focus();
            }, 400);
        
            element.classList.add('ring-2', 'ring-red-400');

            setTimeout(() => {
                element.classList.remove('ring-2', 'ring-red-400');
            }, 3000);
            
        }

    }, [errorMessages]);

    useEffect(() => {
        /* CARGAMOS LA LISTA DE REGISTROS */
        getCodigosPostal();
    }, []);

    return (
        <>
            <div>
                <form onSubmit={handleSubmit}>

                    <div className="space-y-6">

                        {/* ========================================================= */}
                        {/* DATOS FISCALES */}
                        {/* ========================================================= */}
                        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

                            {/* Header sección */}
                            <div className="flex items-center gap-3 border-b border-gray-200 bg-gray-50 px-5 py-4">
                                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
                                    <Icon
                                        icon="solar:buildings-2-outline"
                                        className="text-primary"
                                        width={21}
                                    />
                                </div>

                                <div>
                                    <h5 className="text-base font-semibold text-gray-800">
                                        Datos fiscales
                                    </h5>
                                    <p className="text-xs text-gray-500">
                                        Información fiscal principal de la empresa
                                    </p>
                                </div>
                            </div>

                            <div className="grid grid-cols-12 gap-x-5 gap-y-5 p-5">

                                {/* Razón social */}
                                <div className="col-span-12">
                                    <label
                                        htmlFor="razonSocialE"
                                        className="mb-2 block text-sm font-medium text-gray-700"
                                    >
                                        <span className="text-red-500">*</span> Razón social
                                    </label>

                                    <TextInput
                                        name="razonSocialE"
                                        className="form-control"
                                        type="text"
                                        onChange={(e) => setRazonSocialE(e.target.value.toUpperCase())}
                                        value={razonSocialE}
                                        maxLength={60}
                                        required
                                    />

                                    <span className="mt-1 block text-xs text-red-500">
                                        {errorMessages.razonSocialEErr}
                                    </span>
                                </div>

                                {/* RFC */}
                                <div className="md:col-span-4 col-span-12">
                                    <label
                                        htmlFor="rfcEmpresa"
                                        className="mb-2 block text-sm font-medium text-gray-700"
                                    >
                                        <span className="text-red-500">*</span> RFC
                                    </label>

                                    <TextInput
                                        name="rfcEmpresa"
                                        className="form-control"
                                        type="text"
                                        onChange={(e) => setRfcE(e.target.value.toUpperCase())}
                                        value={rfcE}
                                        maxLength={13}
                                        required
                                    />

                                    <span className="mt-1 block text-xs text-red-500">
                                        {errorMessages.rfcEErr}
                                    </span>
                                </div>

                                {/* Código postal */}
                                <div className="md:col-span-8 col-span-12">
                                    <label
                                        htmlFor=""
                                        className="mb-2 block text-sm font-medium text-gray-700"
                                    >
                                        <span className="text-red-500">*</span> Código postal
                                    </label>

                                    <Combobox
                                        value={codigoPostalE}
                                        onChange={(value) => selectCodigoPostalE(value)}
                                    >
                                        <div className="relative">
                                            <ComboboxInput
                                                name="codigoPostalE"
                                                className={clsx(
                                                    "w-full ui-form-control rounded-lg border-gray-300 p-2.5 text-black",
                                                    "focus:border-primary focus:ring-primary"
                                                )}
                                                displayValue={(codigoPostalE: any) =>
                                                    codigoPostalE.nomCodigoPostal ||
                                                    queryCodigoPostalE
                                                }
                                                onChange={(event) =>
                                                    searchCodigoPostalE(
                                                        event.target.value.toUpperCase()
                                                    )
                                                }
                                            />

                                            <ComboboxButton className="group absolute inset-y-0 right-0 z-50 px-3">
                                                <Icon
                                                    icon="solar:alt-arrow-down-outline"
                                                    height={20}
                                                />
                                            </ComboboxButton>
                                        </div>

                                        <ComboboxOptions
                                            anchor="bottom"
                                            transition
                                            className={clsx(
                                                "absolute z-50 mt-1 max-h-60 w-[var(--input-width)] overflow-auto rounded-lg bg-white py-1 text-base shadow-lg ring-1 ring-border ring-opacity-5 focus:outline-none sm:text-sm",
                                                "transition duration-100 ease-in data-[leave]:data-[closed]:opacity-0"
                                            )}
                                        >
                                            {filterCodigoPostalE
                                                ? filterCodigoPostalE.map((codigoPostalE) => (
                                                    <ComboboxOption
                                                        key={codigoPostalE.idCodigoPostal}
                                                        value={codigoPostalE}
                                                        className="group flex cursor-pointer gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 data-[focus]:bg-gray-50 data-[focus]:text-primary"
                                                    >
                                                        <div>
                                                            <div className="flex">
                                                                <p className="pr-2 text-[13px] font-bold">
                                                                    {codigoPostalE.nomCodigoPostal}
                                                                </p>
                                                                -
                                                                <p className="pl-2 text-[13px]">
                                                                    {codigoPostalE.estadoCP}
                                                                </p>
                                                            </div>

                                                            <div className="flex">
                                                                <p className="pr-2 text-[13px]">
                                                                    {codigoPostalE.municipioCP}
                                                                </p>
                                                                -
                                                                <p className="pl-2 text-[13px]">
                                                                    {codigoPostalE.coloniaCP}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </ComboboxOption>
                                                ))
                                                : ''
                                            }
                                        </ComboboxOptions>
                                    </Combobox>

                                    <span className="mt-1 block text-xs text-red-500">
                                        {errorMessages.codigoPostalEErr}
                                    </span>
                                </div>

                            </div>
                        </div>


                        {/* ========================================================= */}
                        {/* DOMICILIO */}
                        {/* ========================================================= */}
                        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

                            <div className="flex items-center gap-3 border-b border-gray-200 bg-gray-50 px-5 py-4">

                                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
                                    <Icon
                                        icon="solar:map-point-outline"
                                        className="text-primary"
                                        width={21}
                                    />
                                </div>

                                <div>
                                    <h5 className="text-base font-semibold text-gray-800">
                                        Domicilio fiscal
                                    </h5>

                                    <p className="text-xs text-gray-500">
                                        Ubicación registrada de la empresa
                                    </p>
                                </div>

                            </div>

                            <div className="grid grid-cols-12 gap-x-5 gap-y-5 p-5">

                                {/* Estado */}
                                <div className="md:col-span-4 col-span-12">

                                    <label
                                        htmlFor="estadoE"
                                        className="mb-2 block text-sm font-medium text-gray-700"
                                    >
                                        <span className="text-red-500">*</span> Estado
                                    </label>

                                    <TextInput
                                        name="estadoE"
                                        className="form-control"
                                        type="text"
                                        onChange={(e) => setEstadoE(e.target.value.toUpperCase())}
                                        value={estadoE}
                                        maxLength={200}
                                        required
                                    />

                                    <span className="mt-1 block text-xs text-red-500">
                                        {errorMessages.estadoEErr}
                                    </span>

                                </div>


                                {/* Municipio */}
                                <div className="md:col-span-4 col-span-12">

                                    <label
                                        htmlFor="municipioE"
                                        className="mb-2 block text-sm font-medium text-gray-700"
                                    >
                                        <span className="text-red-500">*</span> Municipio
                                    </label>

                                    <TextInput
                                        name="municipioE"
                                        className="form-control"
                                        type="text"
                                        onChange={(e) => setMunicipioE(e.target.value.toUpperCase())}
                                        value={municipioE}
                                        maxLength={13}
                                        required
                                    />

                                    <span className="mt-1 block text-xs text-red-500">
                                        {errorMessages.municipioEErr}
                                    </span>

                                </div>


                                {/* Colonia */}
                                <div className="md:col-span-4 col-span-12">

                                    <label
                                        htmlFor="coloniaE"
                                        className="mb-2 block text-sm font-medium text-gray-700"
                                    >
                                        <span className="text-red-500">*</span> Colonia
                                    </label>

                                    <TextInput
                                        name="coloniaE"
                                        className="form-control"
                                        type="text"
                                        onChange={(e) => setColoniaE(e.target.value.toUpperCase())}
                                        value={coloniaE}
                                        maxLength={60}
                                        required
                                    />

                                    <span className="mt-1 block text-xs text-red-500">
                                        {errorMessages.coloniaEErr}
                                    </span>

                                </div>


                                {/* Calle */}
                                <div className="md:col-span-8 col-span-12">

                                    <label
                                        htmlFor="calleE"
                                        className="mb-2 block text-sm font-medium text-gray-700"
                                    >
                                        <span className="text-red-500">*</span> Calle
                                    </label>

                                    <TextInput
                                        name="calleE"
                                        className="form-control"
                                        type="text"
                                        onChange={(e) => setCalleE(e.target.value.toUpperCase())}
                                        value={calleE}
                                        maxLength={60}
                                        required
                                    />

                                    <span className="mt-1 block text-xs text-red-500">
                                        {errorMessages.calleEErr}
                                    </span>

                                </div>


                                {/* Número exterior */}
                                <div className="md:col-span-2 col-span-12">

                                    <label
                                        htmlFor="numeroExtE"
                                        className="mb-2 block text-sm font-medium text-gray-700"
                                    >
                                        <span className="text-red-500">*</span> No. exterior
                                    </label>

                                    <TextInput
                                        name="numeroExtE"
                                        className="form-control"
                                        type="text"
                                        onChange={(e) => setNumeroExtE(e.target.value.toUpperCase())}
                                        value={numeroExtE}
                                        maxLength={50}
                                        required
                                    />

                                    <span className="mt-1 block text-xs text-red-500">
                                        {errorMessages.numeroExtEErr}
                                    </span>

                                </div>


                                {/* Número interior */}
                                <div className="md:col-span-2 col-span-12">

                                    <label
                                        htmlFor="numeroIntE"
                                        className="mb-2 block text-sm font-medium text-gray-700"
                                    >
                                        No. interior
                                    </label>

                                    <TextInput
                                        name="numeroIntE"
                                        className="form-control"
                                        type="text"
                                        onChange={(e) => setNumeroIntE(e.target.value.toUpperCase())}
                                        value={numeroIntE}
                                        maxLength={50}
                                    />

                                </div>

                            </div>
                        </div>


                        {/* ========================================================= */}
                        {/* TARIFAS */}
                        {/* ========================================================= */}
                        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

                            <div className="flex items-center gap-3 border-b border-gray-200 bg-gray-50 px-5 py-4">

                                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
                                    <Icon
                                        icon="solar:wallet-money-outline"
                                        className="text-primary"
                                        width={21}
                                    />
                                </div>

                                <div>
                                    <h5 className="text-base font-semibold text-gray-800">
                                        Configuración de tarifas
                                    </h5>

                                    <p className="text-xs text-gray-500">
                                        Cuotas y costos utilizados para el cálculo de servicios
                                    </p>
                                </div>

                            </div>


                            <div className="grid grid-cols-12 gap-5 p-5">

                                {/* Cuota mínima básica */}
                                <div className="md:col-span-4 col-span-12">

                                    <label className="mb-2 block text-sm font-medium text-gray-700">
                                        Cuota mínima básica
                                    </label>

                                    <div className="relative">
                                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                                            $
                                        </span>

                                        <TextInput
                                            name="cuotaMinimaBasicaSacE"
                                            className="form-control pl-7"
                                            onChange={(e) => setCuotaMinimaBasicaSacE(Number(e.target.value))}
                                            value={cuotaMinimaBasicaSacE}
                                        />
                                    </div>

                                    <span className="mt-1 block text-xs text-red-500">
                                        {errorMessages.cuotaMinimaBasicaSacEErr}
                                    </span>

                                </div>


                                {/* Cuota mínima todo riesgo */}
                                <div className="md:col-span-4 col-span-12">

                                    <label className="mb-2 block text-sm font-medium text-gray-700">
                                        Cuota mínima todo riesgo
                                    </label>

                                    <div className="relative">
                                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                                            $
                                        </span>

                                        <TextInput
                                            name="cuotaMinimaTodoRiesgoSacE"
                                            className="form-control pl-7"
                                            onChange={(e) => setCuotaMinimaTodoRiesgoSacE(Number(e.target.value))}
                                            value={cuotaMinimaTodoRiesgoSacE}
                                        />
                                    </div>

                                    <span className="mt-1 block text-xs text-red-500">
                                        {errorMessages.cuotaMinimaTodoRiesgoSacEErr}
                                    </span>

                                </div>


                                {/* Contenedor seco uno */}
                                <div className="md:col-span-4 col-span-12">

                                    <label className="mb-2 block text-sm font-medium text-gray-700">
                                        Contenedor seco 1
                                    </label>

                                    <div className="relative">
                                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                                            $
                                        </span>

                                        <TextInput
                                            name="cuotaContenedorSecoUnoSacE"
                                            className="form-control pl-7"
                                            onChange={(e) => setCuotaContenedorSecoUnoSacE(Number(e.target.value))}
                                            value={cuotaContenedorSecoUnoSacE}
                                        />
                                    </div>

                                    <span className="mt-1 block text-xs text-red-500">
                                        {errorMessages.cuotaContenedorSecoUnoSacEErr}
                                    </span>

                                </div>


                                {/* Contenedor seco dos */}
                                <div className="md:col-span-4 col-span-12">

                                    <label className="mb-2 block text-sm font-medium text-gray-700">
                                        Contenedor seco 2
                                    </label>

                                    <div className="relative">
                                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                                            $
                                        </span>

                                        <TextInput
                                            name="cuotaContenedorSecoDosSacE"
                                            className="form-control pl-7"
                                            onChange={(e) => setCuotaContenedorSecoDosSacE(Number(e.target.value))}
                                            value={cuotaContenedorSecoDosSacE}
                                        />
                                    </div>

                                    <span className="mt-1 block text-xs text-red-500">
                                        {errorMessages.cuotaContenedorSecoDosSacEErr}
                                    </span>

                                </div>


                                {/* Refrigerado */}
                                <div className="md:col-span-4 col-span-12">

                                    <label className="mb-2 block text-sm font-medium text-gray-700">
                                        Contenedor refrigerado
                                    </label>

                                    <div className="relative">
                                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                                            $
                                        </span>

                                        <TextInput
                                            name="cuotaContenedorRefrigeradoSacE"
                                            className="form-control pl-7"
                                            onChange={(e) => setCuotaContenedorRefrigeradoSacE(Number(e.target.value))}
                                            value={cuotaContenedorRefrigeradoSacE}
                                        />
                                    </div>

                                    <span className="mt-1 block text-xs text-red-500">
                                        {errorMessages.cuotaContenedorRefrigeradoSacEErr}
                                    </span>

                                </div>


                                {/* SafeLink seco */}
                                <div className="md:col-span-4 col-span-12">

                                    <label className="mb-2 block text-sm font-medium text-gray-700">
                                        Costo contenedor seco SafeLink
                                    </label>

                                    <div className="relative">
                                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                                            $
                                        </span>

                                        <TextInput
                                            name="costoContenedorSecoSafeSacE"
                                            className="form-control pl-7"
                                            onChange={(e) => setCostoContenedorSecoSafeSacE(Number(e.target.value))}
                                            value={costoContenedorSecoSafeSacE}
                                        />
                                    </div>

                                    <span className="mt-1 block text-xs text-red-500">
                                        {errorMessages.costoContenedorSecoSafeSacEErr}
                                    </span>

                                </div>


                                {/* SafeLink refrigerado */}
                                <div className="md:col-span-4 col-span-12">

                                    <label className="mb-2 block text-sm font-medium text-gray-700">
                                        Costo contenedor refrigerado SafeLink
                                    </label>

                                    <div className="relative">
                                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                                            $
                                        </span>

                                        <TextInput
                                            name="costoContenedorRefrigeradoSafeSacE"
                                            className="form-control pl-7"
                                            onChange={(e) => setCostoContenedorRefrigeradoSafeSacE(Number(e.target.value))}
                                            value={costoContenedorRefrigeradoSafeSacE}
                                        />
                                    </div>

                                    <span className="mt-1 block text-xs text-red-500">
                                        {errorMessages.costoContenedorRefrigeradoSafeSacEErr}
                                    </span>

                                </div>


                                {/* SafeLink isotanque */}
                                <div className="md:col-span-4 col-span-12">

                                    <label className="mb-2 block text-sm font-medium text-gray-700">
                                        Costo contenedor isotanque SafeLink
                                    </label>

                                    <div className="relative">
                                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                                            $
                                        </span>

                                        <TextInput
                                            name="costoContenedorIsotanqueSafeSacE"
                                            className="form-control pl-7"
                                            onChange={(e) => setCostoContenedorIsotanqueSafeSacE(Number(e.target.value))}
                                            value={costoContenedorIsotanqueSafeSacE}
                                        />
                                    </div>

                                    <span className="mt-1 block text-xs text-red-500">
                                        {errorMessages.costoContenedorIsotanqueSafeSacEErr}
                                    </span>

                                </div>


                                {/* Costo mínimo carga */}
                                <div className="md:col-span-8 col-span-12">

                                    <label className="mb-2 block text-sm font-medium text-gray-700">
                                        Costo mínimo de seguro de carga SafeLink
                                    </label>

                                    <div className="relative">
                                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                                            $
                                        </span>

                                        <TextInput
                                            name="costoMinimoCargaSafeSacE"
                                            className="form-control pl-7"
                                            onChange={(e) => setCostoMinimoCargaSafeSacE(Number(e.target.value))}
                                            value={costoMinimoCargaSafeSacE}
                                        />
                                    </div>

                                    <span className="mt-1 block text-xs text-red-500">
                                        {errorMessages.costoMinimoCargaSafeSacEErr}
                                    </span>

                                </div>

                            </div>
                        </div>


                        {/* ========================================================= */}
                        {/* CONFIGURACIÓN DEL CERTIFICADO */}
                        {/* ========================================================= */}
                        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

                            <div className="flex items-center gap-3 border-b border-gray-200 bg-gray-50 px-5 py-4">

                                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
                                    <Icon
                                        icon="solar:document-text-outline"
                                        className="text-primary"
                                        width={21}
                                    />
                                </div>

                                <div>
                                    <h5 className="text-base font-semibold text-gray-800">
                                        Configuración del certificado
                                    </h5>

                                    <p className="text-xs text-gray-500">
                                        Parámetros utilizados para la generación de certificados
                                    </p>
                                </div>

                            </div>


                            <div className="grid grid-cols-12 gap-x-5 gap-y-5 p-5">

                                {/* IVA */}
                                <div className="md:col-span-4 col-span-12">

                                    <label className="mb-2 block text-sm font-medium text-gray-700">
                                        IVA
                                    </label>

                                    <div className="relative">

                                        <TextInput
                                            name="cuotaIvaE"
                                            className="form-control pr-10"
                                            onChange={(e) => setCuotaIvaE(Number(e.target.value))}
                                            value={cuotaIvaE}
                                        />

                                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-gray-400">
                                            %
                                        </span>

                                    </div>

                                    <span className="mt-1 block text-xs text-red-500">
                                        {errorMessages.cuotaIvaEErr}
                                    </span>

                                </div>


                                {/* Serie */}
                                <div className="md:col-span-8 col-span-12">

                                    <label
                                        htmlFor="serieE"
                                        className="mb-2 block text-sm font-medium text-gray-700"
                                    >
                                        <span className="text-red-500">*</span> Serie
                                    </label>

                                    <TextInput
                                        name="serieE"
                                        className="form-control"
                                        type="text"
                                        onChange={(e) => setSerieE(e.target.value.toUpperCase())}
                                        value={serieE}
                                        maxLength={80}
                                        required
                                    />

                                    <span className="mt-1 block text-xs text-red-500">
                                        {errorMessages.serieEErr}
                                    </span>

                                </div>

                            </div>
                        </div>


                        {/* =========================================================
                            NOTA Y FOOTER
                        ========================================================= */}
                        <ModalFooterActions
                            onClose={onClose}
                            isEdit={!!empresas}
                        />

                    </div>
                </form>
            </div>

            {/* ALERTAS DE ACCION */}
            <GlobalAlert />

        </>
    );
};
export default FormEmpresa;