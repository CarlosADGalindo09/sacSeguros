"use client";
import React, { useEffect, useMemo, useState } from "react";
import {
  Modal,
  Button,
  TextInput,
  Checkbox,
} from "flowbite-react";
import {
  Combobox,
  ComboboxButton,
  ComboboxInput,
  ComboboxOption,
  ComboboxOptions,
} from "@headlessui/react";
import { useClienteStore } from "../context"; 
import { tipoDataDomicilioCliente } from "@/app/(DashboardLayout)/types/domicilio-cliente/type-domicilio-cliente";
import { Icon } from "@iconify/react/dist/iconify.js";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import { tipoDataEstado } from "@/app/(DashboardLayout)/types/estado/type-estado";
import { tipoDataPais } from "@/app/(DashboardLayout)/types/pais/type-pais";
import { useHomeStore } from "@/app/(DashboardLayout)/home/context";
import GlobalAlert from "@/hooks/globalAlert";
import ModalFooterActions from "@/app/components/modal-footer-button/modal-footer-button";

interface DomicilioClienteFormProp{
    domicilioClienteToEdit?:Omit<tipoDataDomicilioCliente,'acciones'> | null;
    idClienteDCSeguro?:number | null;
    onClose:()=>void;
}

interface ErrorMessage {
    codigoPostalDCErr: string;
    idPaisDCErr: string;
    idEstadoDCErr: string;
    municipioDCErr: string;
    coloniaDCErr: string;
    calleDCErr: string;
    numExteriorDCErr: string;
    numInteriorDCErr: string;
    diasVencimientoDCErr: string;
}

const errorMessage: ErrorMessage = {
    codigoPostalDCErr: "",
    idPaisDCErr: "",
    idEstadoDCErr: "",
    municipioDCErr: "",
    coloniaDCErr: "",
    calleDCErr: "",
    numExteriorDCErr: "",
    numInteriorDCErr: "",
    diasVencimientoDCErr: "",
};

const sinEstado:tipoDataEstado[] = [{
    idEstado:-1,
    idPaisE:-1,
    claveEstado:'SE',
    nomEstado:'No hay datos'
}];

const FormDomicilioCliente:React.FC<DomicilioClienteFormProp> = ({onClose,idClienteDCSeguro,domicilioClienteToEdit}) => {
    const pathName = usePathname();
    const idString = pathName.split("/").pop();
    const idClienteDC:number=idClienteDCSeguro ?? Number(idString);

    const {updateDomicilioClienteC,addDomicilioClienteC,codigosPostal,getCodigosPostal,getEstados,estados}=useClienteStore();

    const {paises} = useHomeStore()

    const [codigoPostalDC,setCodigoPostalDC]=useState(domicilioClienteToEdit?.codigoPostalDC || '');
    const [queryCodigoPostalDC, setQueryCodigoPostalDC] = useState<string>(domicilioClienteToEdit?.codigoPostalDC || '');
    const [idPaisDC,setIdPaisDC]=useState(domicilioClienteToEdit?.idPaisDC || null);
    const [paisInfo, setPaisInfo] = useState<tipoDataPais | null>(null);
    const [idEstadoDC,setIdEstadoDC]=useState(domicilioClienteToEdit?.idEstadoDC || null);
    const [estadoInfo, setEstadoInfo] = useState<tipoDataEstado | null>(null);
    const [estadoSeleccionado, setEstadoSeleccionado] = useState<tipoDataEstado[]>(sinEstado);
    const [municipioDC,setMunicipioDC]=useState(domicilioClienteToEdit?.municipioDC || '');
    const [queryIdPaisDC, setQueryIdPaisDC] = useState<string>("");
    const [queryIdEstadoDC, setQueryIdEstadoDC] = useState<string>("");
    const [coloniaDC,setColoniaDC]=useState(domicilioClienteToEdit?.coloniaDC || '');
    const [calleDC,setCalleDC]=useState(domicilioClienteToEdit?.calleDC || '');
    const [numExteriorDC,setNumExteriorDC]=useState(domicilioClienteToEdit?.numExteriorDC || '');
    const [numInteriorDC,setNumInteriorDC]=useState(domicilioClienteToEdit?.numInteriorDC || '');
    const [diasVencimientoDC,setDiasVencimientoDC]=useState(domicilioClienteToEdit?.diasVencimientoDC || '');
    const [isDefaultDC,setIsDefaultDC]=useState(domicilioClienteToEdit?.isDefaultDC || false);
    const [errorMessages, setErrorMessages] = useState(errorMessage);

    const filterIdPaisDC = useMemo(() => {
        if (!queryIdPaisDC) return paises;
        return paises.filter(p =>
            p.nomPais?.toUpperCase().includes(queryIdPaisDC.toUpperCase())
        );
    }, [queryIdPaisDC, paises]);

    const selectIdPaisDC = async (valor:any) => {
        if(valor){
            setPaisInfo(valor);
            setIdPaisDC(valor.idPais);

            setEstadoInfo(null);
            setIdEstadoDC(null);
            await getEstados(valor.idPais);
        }
    }; 

    useEffect(() => {
        setEstadoSeleccionado(estados);   
    }, [estados]);

    const filterIdEstadoDC = useMemo(() => {
        if (!queryIdEstadoDC) return estadoSeleccionado;
        if (queryIdEstadoDC.length>2){
            return estadoSeleccionado.filter(p =>
                p.nomEstado?.toUpperCase().includes(queryIdEstadoDC.toUpperCase())
            );
        }else{
            return sinEstado;
        }
        
    }, [queryIdEstadoDC, estadoSeleccionado]);

    const selectIdEstadoDC = (valor:any) => {
        if(valor){
            setEstadoInfo(valor);
            setIdEstadoDC(valor.idEstado);
        }
    }; 
  
    const filterCodigoPostalDC =
        queryCodigoPostalDC.length<3
            ? ''
            : codigosPostal.filter((codigoPostal:any) => {
                return codigoPostal.nomCodigoPostal.toUpperCase().includes(queryCodigoPostalDC.toUpperCase());
            });     

    //SE EJECUTA AL ESCRIBIR EN LA BUSQUEDA
    const searchCodigoPostalDC = (valor:any) => {
        if (valor){
            setCodigoPostalDC(valor);
            setQueryCodigoPostalDC(valor);
        } else {
            setCodigoPostalDC('')
            setQueryCodigoPostalDC('')
        }
    };

    //AL SELECCIONAR UNA OPCION DEL CODIGO POSTAL SE INSERTA A LOS CAMPOS
    const selectCodigoPostalDC = (valor:any) => {
        if (valor){
            setCodigoPostalDC(valor.nomCodigoPostal);
            setQueryCodigoPostalDC(valor.nomCodigoPostal);
            setMunicipioDC(valor.municipioCP);
            setColoniaDC(valor.coloniaCP);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        e.stopPropagation();

        const error: ErrorMessage = {
            codigoPostalDCErr: "",
            idPaisDCErr: "",
            idEstadoDCErr: "",
            municipioDCErr: "",
            coloniaDCErr: "",
            calleDCErr: "",
            numExteriorDCErr: "",
            numInteriorDCErr: "",
            diasVencimientoDCErr: "",
        };

        if (!codigoPostalDC.trim()) {
            error.codigoPostalDCErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (codigoPostalDC.length<5){
            error.codigoPostalDCErr = "Faltan números";
            setErrorMessages(error);
        } else if (!idPaisDC){
            error.idPaisDCErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!idEstadoDC || idEstadoDC===-1){
            error.idEstadoDCErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!municipioDC.trim()){
            error.municipioDCErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!coloniaDC.trim()){
            error.coloniaDCErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!calleDC.trim()){
            error.calleDCErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!numExteriorDC.trim()){
            error.numExteriorDCErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!diasVencimientoDC){
            error.diasVencimientoDCErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(diasVencimientoDC)<1){
            error.diasVencimientoDCErr = "No puede ser menor a 1";
            setErrorMessages(error);
        } else{
            const sinError: ErrorMessage = {
                codigoPostalDCErr: "",
                idPaisDCErr: "",
                idEstadoDCErr: "",
                municipioDCErr: "",
                coloniaDCErr: "",
                calleDCErr: "",
                numExteriorDCErr: "",
                numInteriorDCErr: "",
                diasVencimientoDCErr: "",
            };

            setErrorMessages(sinError);

            const formDomicilioCliente = {idClienteDC,codigoPostalDC,idPaisDC,idEstadoDC,municipioDC,coloniaDC,calleDC,numExteriorDC,numInteriorDC,diasVencimientoDC,isDefaultDC}

            let result = false;
        
            if(domicilioClienteToEdit?.idDomicilioCliente){
                result = await updateDomicilioClienteC(domicilioClienteToEdit.idDomicilioCliente,formDomicilioCliente);
            }else{
                result = await addDomicilioClienteC(formDomicilioCliente);
            }

            if(result===false){
                //await getDomicilioClienteC(idClienteDC);

                onClose();
            }
            
        }    
    };

    useEffect(()=>{
        /* CARGAMOS LA LISTA DE REGISTROS */
        getCodigosPostal();
    },[]);

    //SE BUSCA EL PAIS Y EL ESTADO SI SE VA A EDITAR
    useEffect(() => {

        if(domicilioClienteToEdit?.idPaisDC){
            const paisesNew = paises?.find((pais)=>(pais.idPais===domicilioClienteToEdit?.idPaisDC));

            setPaisInfo(paisesNew || null);
            getEstados(domicilioClienteToEdit?.idPaisDC);
        }
        
    }, []); 

    useEffect(() => {
        
        if(domicilioClienteToEdit?.idEstadoDC){
            //getEstadoEdit(domicilioClienteToEdit?.idEstadoDC);
            const estadoNew = estados?.find((estado)=>(estado.idEstado===domicilioClienteToEdit?.idEstadoDC));
            setEstadoInfo(estadoNew || null);
        } 
        
    }, [estados]); 

    useEffect(() => {
        const errorFields = [
            { error: errorMessages.idPaisDCErr, field: 'idPaisDC' },
            { error: errorMessages.idEstadoDCErr, field: 'idEstadoDC' },
            { error: errorMessages.codigoPostalDCErr, field: 'codigoPostalDC' },
            { error: errorMessages.municipioDCErr, field: 'municipioDC' },
            { error: errorMessages.coloniaDCErr, field: 'coloniaDC' },
            { error: errorMessages.calleDCErr, field: 'calleDC' },
            { error: errorMessages.numExteriorDCErr, field: 'numExteriorDC' },
            { error: errorMessages.diasVencimientoDCErr, field: 'diasVencimientoDC' },
        ];

        const firstError = errorFields.find((item) => item.error);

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


  return (
    <>
      <div>
        <form onSubmit={handleSubmit} className="space-y-6">

            {/* =========================================================
                DOMICILIO
            ========================================================= */}
            <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

                <div className="flex items-center gap-3 border-b border-gray-200 bg-gray-50 px-6 py-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                        <Icon
                            icon="solar:map-point-outline"
                            className="text-primary"
                            width={24}
                        />
                    </div>

                    <div>
                        <h5 className="text-lg font-semibold text-gray-800">
                            Domicilio
                        </h5>

                        <p className="text-sm text-gray-500">
                            Información de ubicación y domicilio del cliente
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-12 gap-6 p-6">

                    {/* PAÍS */}
                    <div className="col-span-12 md:col-span-3">
                        <label
                            htmlFor=""
                            className="mb-2 block text-sm font-medium text-gray-700"
                        >
                            <span className="text-red-500">*</span>
                            {' '}País:
                        </label>

                        <Combobox
                            value={paisInfo}
                            onChange={(value) => selectIdPaisDC(value)}
                            onClose={() => setQueryIdPaisDC("")}
                        >
                            <div className="relative">

                                <ComboboxInput
                                    id="idPaisDC"
                                    className={clsx(
                                        "w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm text-gray-900",
                                        "focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                                    )}
                                    displayValue={(pais: any) =>
                                        pais?.nomPais
                                    }
                                    onChange={(event) =>
                                        setQueryIdPaisDC(event.target.value)
                                    }
                                />

                                <ComboboxButton className="group absolute inset-y-0 right-0 z-50 px-3">
                                    <Icon
                                        icon="solar:alt-arrow-down-outline"
                                        height={20}
                                        className="text-gray-500 group-hover:text-primary"
                                    />
                                </ComboboxButton>

                            </div>

                            <ComboboxOptions
                                anchor="bottom"
                                transition
                                className={clsx(
                                    "absolute z-50 mt-1 max-h-60 w-[var(--input-width)] overflow-auto rounded-lg bg-white py-1 shadow-lg ring-1 ring-gray-200 focus:outline-none",
                                    "transition duration-100 ease-in data-[leave]:data-[closed]:opacity-0"
                                )}
                            >
                                {filterIdPaisDC.map((pais) => (
                                    <ComboboxOption
                                        key={pais.idPais}
                                        value={pais}
                                        className="group flex cursor-pointer gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 data-[focus]:bg-gray-50 data-[focus]:text-primary"
                                    >
                                        <b>{pais.clavePais}</b>

                                        <span>
                                            {pais.nomPais}
                                        </span>
                                    </ComboboxOption>
                                ))}
                            </ComboboxOptions>
                        </Combobox>

                        <span className="text-sm text-red-500">
                            {errorMessages.idPaisDCErr}
                        </span>
                    </div>


                    {/* ESTADO */}
                    <div className="col-span-12 md:col-span-4">
                        <label
                            htmlFor=""
                            className="mb-2 block text-sm font-medium text-gray-700"
                        >
                            <span className="text-red-500">*</span>
                            {' '}Estado:
                        </label>

                        <Combobox
                            value={estadoInfo}
                            onChange={(value) => selectIdEstadoDC(value)}
                            onClose={() => setQueryIdEstadoDC("")}
                        >
                            <div className="relative">

                                <ComboboxInput
                                    id="idEstadoDC"
                                    className={clsx(
                                        "w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm text-gray-900",
                                        "focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                                    )}
                                    displayValue={(estado: any) =>
                                        estado?.nomEstado
                                    }
                                    onChange={(event) =>
                                        setQueryIdEstadoDC(event.target.value)
                                    }
                                />

                                <ComboboxButton className="group absolute inset-y-0 right-0 px-3">
                                    <Icon
                                        icon="solar:alt-arrow-down-outline"
                                        height={20}
                                        className="text-gray-500"
                                    />
                                </ComboboxButton>

                            </div>

                            <ComboboxOptions
                                anchor="bottom"
                                transition
                                className={clsx(
                                    "absolute z-50 mt-1 max-h-60 w-[var(--input-width)] overflow-auto rounded-lg bg-white py-1 shadow-lg ring-1 ring-gray-200 focus:outline-none",
                                    "transition duration-100 ease-in data-[leave]:data-[closed]:opacity-0"
                                )}
                            >
                                {filterIdEstadoDC.map((estado: any) => (
                                    <ComboboxOption
                                        key={estado.idEstado}
                                        value={estado}
                                        className="group flex cursor-pointer gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 data-[focus]:bg-gray-50 data-[focus]:text-primary"
                                    >
                                        <b>{estado.claveEstado}</b>

                                        <span>
                                            {estado.nomEstado}
                                        </span>
                                    </ComboboxOption>
                                ))}
                            </ComboboxOptions>
                        </Combobox>

                        <span className="text-sm text-red-500">
                            {errorMessages.idEstadoDCErr}
                        </span>
                    </div>


                    {/* CÓDIGO POSTAL */}
                    <div className="col-span-12 md:col-span-5">
                        <label
                            htmlFor=""
                            className="mb-2 block text-sm font-medium text-gray-700"
                        >
                            <span className="text-red-500">*</span>
                            {' '}Código postal:
                        </label>

                        <Combobox
                            value={codigoPostalDC}
                            onChange={(value) => selectCodigoPostalDC(value)}
                        >
                            <div className="relative">
                                <ComboboxInput
                                    name="codigoPostalDC"
                                    className={clsx(
                                        "w-full ui-form-control rounded-lg p-2.5 text-black",
                                        "focus:outline-none focus:ring-2 focus:ring-primary/20"
                                    )}
                                    displayValue={(codigoPostalDC: any) =>
                                        codigoPostalDC.nomCodigoPostal ||
                                        queryCodigoPostalDC
                                    }
                                    onChange={(event) =>
                                        searchCodigoPostalDC(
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
                                {filterCodigoPostalDC
                                    ? filterCodigoPostalDC.map((codigoPostalDC) => (
                                        <ComboboxOption
                                            key={codigoPostalDC.idCodigoPostal}
                                            value={codigoPostalDC}
                                            className="group flex cursor-pointer gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 data-[focus]:bg-gray-50 data-[focus]:text-primary"
                                        >
                                            <div>
                                                <div className="flex">
                                                    <p className="pr-2 text-[13px] font-bold">
                                                        {codigoPostalDC.nomCodigoPostal}
                                                    </p>
                                                    -
                                                    <p className="pl-2 text-[13px]">
                                                        {codigoPostalDC.estadoCP}
                                                    </p>
                                                </div>

                                                <div className="flex">
                                                    <p className="pr-2 text-[13px]">
                                                        {codigoPostalDC.municipioCP}
                                                    </p>
                                                    -
                                                    <p className="pl-2 text-[13px]">
                                                        {codigoPostalDC.coloniaCP}
                                                    </p>
                                                </div>
                                            </div>
                                        </ComboboxOption>
                                    ))
                                    : ''
                                }
                            </ComboboxOptions>
                        </Combobox>

                        <span className="text-sm text-red-500">
                            {errorMessages.codigoPostalDCErr}
                        </span>
                    </div>


                    {/* MUNICIPIO */}
                    <div className="col-span-12 md:col-span-4">
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            <span className="text-red-500">*</span>
                            {' '}Municipio:
                        </label>

                        <TextInput
                            name="municipioDC"
                            className="form-control"
                            type="text"
                            onChange={(e) =>
                                setMunicipioDC(e.target.value.toUpperCase())
                            }
                            value={municipioDC}
                            maxLength={200}
                        />

                        <span className="text-sm text-red-500">
                            {errorMessages.municipioDCErr}
                        </span>
                    </div>


                    {/* COLONIA */}
                    <div className="col-span-12 md:col-span-4">
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            <span className="text-red-500">*</span>
                            {' '}Colonia:
                        </label>

                        <TextInput
                            name="coloniaDC"
                            className="form-control"
                            type="text"
                            onChange={(e) =>
                                setColoniaDC(e.target.value.toUpperCase())
                            }
                            value={coloniaDC}
                            maxLength={60}
                            required
                        />

                        <span className="text-sm text-red-500">
                            {errorMessages.coloniaDCErr}
                        </span>
                    </div>


                    {/* CALLE */}
                    <div className="col-span-12 md:col-span-4">
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            <span className="text-red-500">*</span>
                            {' '}Calle:
                        </label>

                        <TextInput
                            name="calleDC"
                            className="form-control"
                            type="text"
                            onChange={(e) =>
                                setCalleDC(e.target.value.toUpperCase())
                            }
                            value={calleDC}
                            maxLength={60}
                            required
                        />

                        <span className="text-sm text-red-500">
                            {errorMessages.calleDCErr}
                        </span>
                    </div>


                    {/* NÚMERO EXTERIOR */}
                    <div className="col-span-12 md:col-span-3">
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            <span className="text-red-500">*</span>
                            {' '}Número exterior:
                        </label>

                        <TextInput
                            name="numExteriorDC"
                            className="form-control"
                            type="text"
                            onChange={(e) =>
                                setNumExteriorDC(e.target.value.toUpperCase())
                            }
                            value={numExteriorDC}
                            maxLength={50}
                            required
                        />

                        <span className="text-sm text-red-500">
                            {errorMessages.numExteriorDCErr}
                        </span>
                    </div>


                    {/* NÚMERO INTERIOR */}
                    <div className="col-span-12 md:col-span-3">
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            Número interior:
                        </label>

                        <TextInput
                            name="numInteriorDC"
                            className="form-control"
                            type="text"
                            onChange={(e) =>
                                setNumInteriorDC(e.target.value.toUpperCase())
                            }
                            value={numInteriorDC}
                            maxLength={50}
                        />
                    </div>

                </div>
            </div>


            {/* =========================================================
                CONFIGURACIÓN
            ========================================================= */}
            <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

                <div className="flex items-center gap-3 border-b border-gray-200 bg-gray-50 px-6 py-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                        <Icon
                            icon="solar:settings-outline"
                            className="text-primary"
                            width={24}
                        />
                    </div>

                    <div>
                        <h5 className="text-lg font-semibold text-gray-800">
                            Configuración
                        </h5>

                        <p className="text-sm text-gray-500">
                            Parámetros de vigencia y configuración del domicilio
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-12 gap-6 p-6">

                    {/* DÍAS DE VENCIMIENTO */}
                    <div className="col-span-12 md:col-span-3">
                        <label
                            htmlFor=""
                            className="mb-2 block text-sm font-medium text-gray-700"
                        >
                            <span className="text-red-500">*</span>
                            {' '}Días de vencimiento:
                        </label>

                        <TextInput
                            name="diasVencimientoDC"
                            className="form-control"
                            type="number"
                            onChange={(e) =>
                                setDiasVencimientoDC(e.target.value)
                            }
                            value={diasVencimientoDC}
                            maxLength={7}
                            required
                        />

                        <span className="text-sm text-red-500">
                            {errorMessages.diasVencimientoDCErr}
                        </span>
                    </div>


                    {/* PREDETERMINADO */}
                    <div className="md:col-span-4 col-span-12">

                        <div className="flex h-full items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3">

                            <Checkbox
                                id="isDefaultDC"
                                onChange={(e) =>
                                    setIsDefaultDC(e.target.checked)
                                }
                                checked={isDefaultDC}
                            />

                            <label
                                htmlFor="isDefaultDC"
                                className="cursor-pointer text-sm font-medium text-gray-700"
                            >
                                Predeterminado
                            </label>

                        </div>

                    </div>

                </div>
            </div>

            {/* =========================================================
                NOTA Y FOOTER
            ========================================================= */}
            <ModalFooterActions
                onClose={onClose}
                isEdit={!!false}
            />

        </form>

      </div>
                                                
    {/* ALERTAS DE ACCION */}
    <GlobalAlert />
    
    </>
  );
};
export default FormDomicilioCliente;