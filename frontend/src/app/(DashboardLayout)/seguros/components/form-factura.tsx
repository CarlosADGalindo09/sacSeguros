"use client";
import { useShallow } from 'zustand/react/shallow';
import React, { useEffect, useMemo, useState } from "react";
import {
    Select,
} from "flowbite-react";
import {
    Combobox,
    ComboboxButton,
    ComboboxInput,
    ComboboxOption,
    ComboboxOptions,
} from "@headlessui/react";
import clsx from "clsx";
import { useSeguroStore } from "../context";
import { tipoDataFormaPago } from "../../types/forma-pago/type-forma-pago";
import { useHomeStore } from "../../home/context";
import GlobalAlert from "@/hooks/globalAlert";
import ModalFooterActions from "@/app/components/modal-footer-button/modal-footer-button";
import { tipoDataUsoCfdi } from "../../types/uso-cfdi/type-uso-cfdi";
import { Icon } from "@/lib/iconos";
import { useEnfocarError } from "@/hooks/useEnfocarError";

interface FacturaFormProp {
    onCloseFactura: () => void;
}

interface ErrorMessage {
    metodoPagoFErr: string;
    idClaveConceptoFErr: string;
    idUsoCfdiFErr: string;
    idFormaPagoFErr: string;
}

const errorMessage: ErrorMessage = {
    metodoPagoFErr: "",
    idClaveConceptoFErr: "",
    idUsoCfdiFErr: "",
    idFormaPagoFErr: ""
};

const FormFactura: React.FC<FacturaFormProp> = ({onCloseFactura }) => {
    const { seguroDetalle, facturarSeguro, getSeguroDetalle, getClienteDetalle, clienteDetalle } = useSeguroStore(useShallow((s) => ({ seguroDetalle: s.seguroDetalle, facturarSeguro: s.facturarSeguro, getSeguroDetalle: s.getSeguroDetalle, getClienteDetalle: s.getClienteDetalle, clienteDetalle: s.clienteDetalle })));

    const { formasPago, usoCfdi, clavesServicios } = useHomeStore(useShallow((s) => ({ formasPago: s.formasPago, usoCfdi: s.usoCfdi, clavesServicios: s.clavesServicios })));

    const [metodoPagoF, setMetodoPagoF] = useState('-1');
    const [idUsoCfdiF, setIdUsoCfdiF] = useState(-1);
    const [usoCfdiF, setUsoCfdiF] = useState<tipoDataUsoCfdi | null>(null);
    const [idClaveConceptoF, setIdClaveConceptoF] = useState(-1);
    const [idFormaPagoF, setIdFormaPagoF] = useState(-1);
    const [formasPagoVar, setFormasPagoVar] = useState<tipoDataFormaPago[] | null>(null);
    const [errorMessages, setErrorMessages] = useState(errorMessage);
    //AL HABER UN ERROR SE ENFOCA EL CAMPO PARA CORREGIRLO
    useEnfocarError(errorMessages);
    const idClienteSeg = Number(seguroDetalle?.idClienteSeg)
    const idSeguro = Number(seguroDetalle?.idSeguro)

    const [queryIdUsoCfdiF, setQueryIdUsoCfdiF] = useState<string>("");
        
    const filterIdUsoCfdiF = useMemo(() => {
        if (!queryIdUsoCfdiF) return usoCfdi;
        return usoCfdi.filter(p =>
            p.conceptoCfdi?.toUpperCase().includes(queryIdUsoCfdiF.toUpperCase())
        );
    }, [queryIdUsoCfdiF, usoCfdi]);

    const selectIdUsoCfdiF = async (valor: any) => {
        if (valor) {
            setUsoCfdiF(valor);
            setIdUsoCfdiF(valor.idUsoCfdi);
        }
    };

    const handleMetodoPago = (valor: string) => {
        setMetodoPagoF(valor)

        if (valor == '-1') {
            setFormasPagoVar(null)
        } else if (valor == 'PUE') {
            const formasPagoArray = formasPago.filter(
                (item) => item.claveFormaPago !== '99'
            )

            setFormasPagoVar(formasPagoArray)
        } else if (valor == 'PPD') {
            const formasPagoArray = formasPago.filter(
                (item) => item.claveFormaPago === '99'
            )

            setFormasPagoVar(formasPagoArray)
        }
    }

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.stopPropagation();
        e.preventDefault();

        const error: ErrorMessage = {
            metodoPagoFErr: "",
            idClaveConceptoFErr: "",
            idUsoCfdiFErr: "",
            idFormaPagoFErr: ""
        };

        if (metodoPagoF == '-1') {
            error.metodoPagoFErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (idFormaPagoF == -1) {
            error.idFormaPagoFErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (idClaveConceptoF == -1) {
            error.idClaveConceptoFErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (idUsoCfdiF == -1) {
            error.idUsoCfdiFErr = "Campo obligatorio";
            setErrorMessages(error);
        } else {

            const sinError: ErrorMessage = {
                metodoPagoFErr: "",
                idClaveConceptoFErr: "",
                idUsoCfdiFErr: "",
                idFormaPagoFErr: ""
            };

            setErrorMessages(sinError);

            const formFactura = {
                metodoPagoF,
                idFormaPagoF,
                idClaveConceptoF,
                idUsoCfdiF,
                idSeguro,
                idClienteSeg,
            }

            let result = false;

            result = await facturarSeguro(formFactura);

            await getSeguroDetalle(idSeguro);

            if(result===false) onCloseFactura();

        }
    };

    useEffect(() => {
        if(!seguroDetalle) return;

        getClienteDetalle(Number(seguroDetalle.idClienteSeg))
    }, [seguroDetalle]);

    if(!clienteDetalle) return;

    return (
        <>
            <div>
                <form onSubmit={handleSubmit}>

                    {/* INFORMACIÓN DEL SEGURO */}
                    <div className="col-span-12">
                        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800">

                            {/* Cabecera */}
                            <div className="flex items-center gap-3 border-b border-amber-400 bg-amber-100 px-5 py-4">

                                <div>
                                    <h3 className="text-lg font-semibold text-gray-900">
                                        Información del cliente
                                    </h3>

                                    <p className="text-sm text-gray-700">
                                        Datos básicos del cliente
                                    </p>
                                </div>

                            </div>

                            {/* Contenido */}
                            <div className="p-5">
                                <div className="grid grid-cols-12 gap-5">

                                    {/* Cliente */}
                                    <div className="col-span-12 md:col-span-8">
                                        <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">
                                            Cliente
                                        </label>

                                        <div className="rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm text-gray-800 dark:border-gray-600 dark:bg-gray-700 dark:text-white">
                                            {clienteDetalle?.nomCliente}
                                        </div>
                                    </div>

                                    {/* RFC */}
                                    <div className="col-span-12 md:col-span-4">
                                        <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">
                                            RFC
                                        </label>

                                        <div className="rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm text-gray-800 dark:border-gray-600 dark:bg-gray-700 dark:text-white">
                                            {clienteDetalle?.rfcC}
                                        </div>
                                    </div>

                                    {/* Régimen fiscal */}
                                    <div className="col-span-12 md:col-span-6">
                                        <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">
                                            Régimen fiscal
                                        </label>

                                        <div className="rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm text-gray-800 dark:border-gray-600 dark:bg-gray-700 dark:text-white">
                                            {clienteDetalle?.nomRegimenFiscal}
                                        </div>
                                    </div>

                                    {/* Forma de pago */}
                                    <div className="col-span-12 md:col-span-6">
                                        <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">
                                            Forma de pago
                                        </label>

                                        <div className="rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm text-gray-800 dark:border-gray-600 dark:bg-gray-700 dark:text-white">
                                            {clienteDetalle?.nomFormaPago}
                                        </div>
                                    </div>

                                </div>
                            </div>

                        </div>
                    </div>

                    <div className="grid grid-cols-12 gap-6 mt-4 mb-4">

                        <div className="col-span-12 md:col-span-12">
                            <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">
                                DATOS A CAPTURAR
                            </label>
                        </div>

                        <div className="md:col-span-6 col-span-12">
                            <label htmlFor="" className="mb-2 block capitalize text-black">
                                <span className="text-red-500">*</span>Metodo de pago:
                            </label>
                            <Select
                                id="metodoPagoF"
                                className="select-md"
                                name="metodoPagoF"
                                onChange={(e) => handleMetodoPago(e.target.value)}
                                value={metodoPagoF}
                            >
                                <option value="-1">-Selecciona metodo de pago-</option>
                                <option value="PUE">(PUE) PAGO EN UNA SOLA EXIBICION</option>
                                <option value="PPD">(PPD) PAGO EN PARCIALIDADES O DIFERIDO</option>
                            </Select>
                            <span className="text-red-500">{errorMessages.metodoPagoFErr}</span>
                        </div>

                        <div className="md:col-span-6 col-span-12">
                            <label htmlFor="" className="mb-2 block capitalize text-black">
                                <span className="text-red-500">*</span>Forma de pago:
                            </label>
                            <Select
                                id="idFormaPagoF"
                                className="select-md"
                                name="idFormaPagoF"
                                onChange={(e) => setIdFormaPagoF(Number(e.target.value))}
                                value={idFormaPagoF}
                            >
                                <option value="-1">-Selecciona una forma de pago-</option>
                                {formasPagoVar?.map((item) => [
                                    <option key={item.idFormaPago} value={item.idFormaPago}>{item.claveFormaPago + ` - ` + item.nomFormaPago}</option>
                                ])}
                            </Select>
                            <span className="text-red-500">{errorMessages.idFormaPagoFErr}</span>
                        </div>

                        <div className="md:col-span-6 col-span-12">
                            <label htmlFor="" className="mb-2 block capitalize text-black">
                                <span className="text-red-500">*</span>Concepto:
                            </label>
                            <Select
                                id="idClaveConceptoF"
                                className="select-md"
                                name="idClaveConceptoF"
                                onChange={(e) => setIdClaveConceptoF(Number(e.target.value))}
                                value={idClaveConceptoF}
                            >
                                <option value="-1">-Selecciona un concepto-</option>
                                {clavesServicios.map((item) => [
                                    <option key={item.idClaveProductoSat} value={item.idClaveProductoSat}>{item.claveCPS + ` - ` + item.descripcionCPS}</option>
                                ])}
                            </Select>
                            <span className="text-red-500">{errorMessages.idClaveConceptoFErr}</span>
                        </div>

                        <div className="md:col-span-6 col-span-12">
                            <label htmlFor="" className="mb-2 block capitalize text-black">
                                <span className="text-red-500">*</span>Uso del CFDI:
                            </label>
                            <Combobox
                                value={usoCfdiF}
                                onChange={(value) => selectIdUsoCfdiF(value)}
                                onClose={() => setQueryIdUsoCfdiF("")}
                            >
                                <div className="relative">
    
                                    <ComboboxInput
                                        id="idUsoCfdiF"
                                        className={clsx(
                                            "w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm text-gray-900",
                                            "focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                                        )}
                                        displayValue={(usoCfdi: any) =>
                                            usoCfdi?.conceptoCfdi
                                        }
                                        onChange={(event) =>
                                            setQueryIdUsoCfdiF(event.target.value)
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
                                    {filterIdUsoCfdiF.map((usoCfdi) => (
                                        <ComboboxOption
                                            key={usoCfdi.idUsoCfdi}
                                            value={usoCfdi}
                                            className="group flex cursor-pointer gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 data-[focus]:bg-gray-50 data-[focus]:text-primary"
                                        >
                                            <b>
                                                {usoCfdi.claveCfdi}
                                            </b>
                                            <span>
                                                {usoCfdi.conceptoCfdi}
                                            </span>
                                        </ComboboxOption>
                                    ))}
                                </ComboboxOptions>
                            </Combobox>
                            <span className="text-red-500">{errorMessages.idUsoCfdiFErr}</span>
                        </div>

                    </div>

                    {/* =========================================================
                        NOTA Y FOOTER
                    ========================================================= */}
                    <ModalFooterActions
                        onClose={onCloseFactura}
                        isEdit={!!false}
                        createText="Generar"
                    />
                </form>
            </div>
                                                      
            {/* ALERTAS DE ACCION */}
            <GlobalAlert />

        </>
    );
};
export default FormFactura;
