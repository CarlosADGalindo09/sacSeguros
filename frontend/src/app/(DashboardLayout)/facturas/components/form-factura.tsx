"use client";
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
import { useFacturaStore } from "../context";
import { Icon } from "@iconify/react/dist/iconify.js";
import { tipoDataFormaPago } from "../../types/forma-pago/type-forma-pago";
import { useHomeStore } from "../../home/context";
import GlobalAlert from "@/hooks/globalAlert";
import { tipoDataCliente } from "../../catalogos/clientes/type/type-cliente";
import ModalFooterActions from "@/app/components/modal-footer-button/modal-footer-button";

interface FacturaFormProp {
    idFactura: number;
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

const FormFactura: React.FC<FacturaFormProp> = ({ idFactura, onCloseFactura }) => {
    const { facturarSeguro,getClienteParaFacturar,dataCliente } = useFacturaStore();

    const { formasPago, usoCfdi, clavesServicios } = useHomeStore();

    const [metodoPagoF, setMetodoPagoF] = useState('-1');
    const [idUsoCfdiF, setIdUsoCfdiF] = useState(-1);
    const [idClaveConceptoF, setIdClaveConceptoF] = useState(-1);
    const [idFormaPagoF, setIdFormaPagoF] = useState(-1);
    const [formaPagoF, setFormaPagoF] = useState<tipoDataFormaPago | null>(null);
    const [datosCliente, setDatosCliente] = useState<tipoDataCliente | null>(null);
    const [formasPagoVar, setFormasPagoVar] = useState<tipoDataFormaPago[] | null>(null);
    const [errorMessages, setErrorMessages] = useState(errorMessage);

    
    const [queryIdFormaPagoF, setQueryIdFormaPagoF] = useState<string>("");
    
    const filterIdFormaPagoF = useMemo(() => {
        if (!queryIdFormaPagoF) return formasPago;
        return formasPago.filter(p =>
            p.nomFormaPago?.toUpperCase().includes(queryIdFormaPagoF.toUpperCase())
        );
    }, [queryIdFormaPagoF, formasPago]);

    const selectIdFormaPagoF = async (valor: any) => {
        if (valor) {
            setFormaPagoF(valor);
            setIdFormaPagoF(valor.idFormaPago);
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
                idFactura,
            }

            let result = false;

            result = await facturarSeguro(formFactura);

            if(result===false) onCloseFactura();

        }
    };

    useEffect(() => {
        getClienteParaFacturar(idFactura)
    }, []);

    useEffect(() => {
        setDatosCliente(dataCliente)
    }, [dataCliente]);

    return (
        <>
            <div>
                <form onSubmit={handleSubmit}>

                    <div
                        className="mb-5 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm"
                    >
                        <div className="p-5">
                            {/* Cliente */}
                            <div className="my-5 border-t border-gray-100 pt-5">
                                <h4 className="mb-4 text-sm font-semibold text-gray-700">
                                    Información del cliente
                                </h4>

                                <div className="grid grid-cols-12 gap-5">

                                    <div className="col-span-6 md:col-span-5">
                                        <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-gray-500">
                                            Cliente
                                        </p>
                                        <p className="text-sm font-medium text-gray-800">
                                            {datosCliente?.nomCliente}
                                        </p>
                                    </div>

                                    <div className="col-span-6 md:col-span-2">
                                        <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-gray-500">
                                            Regimen fiscal
                                        </p>
                                        <p className="text-sm font-medium text-gray-800">
                                            {datosCliente?.nomRegimenFiscal}
                                        </p>
                                    </div>

                                    <div className="col-span-4 md:col-span-2">
                                        <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-gray-500">
                                            RFC
                                        </p>
                                        <p className="text-sm font-medium text-gray-800">
                                            {datosCliente?.rfcC}
                                        </p>
                                    </div>

                                    <div className="col-span-4 md:col-span-2">
                                        <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-gray-500">
                                            Correo
                                        </p>
                                        <p className="text-sm font-medium text-gray-800">
                                            {datosCliente?.correoC}
                                        </p>
                                    </div>

                                    <div className="col-span-4 md:col-span-2">
                                        <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-gray-500">
                                            Forma de pago
                                        </p>
                                        <p className="text-sm font-medium text-gray-800">
                                            {datosCliente?.nomFormaPago}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-12 gap-6 mt-4 mb-4">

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
                            <Combobox
                                value={formaPagoF}
                                onChange={(value) => selectIdFormaPagoF(value)}
                                onClose={() => setQueryIdFormaPagoF("")}
                            >
                                <div className="relative">

                                    <ComboboxInput
                                        id="idFormaPagoF"
                                        className={clsx(
                                            "w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm text-gray-900",
                                            "focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                                        )}
                                        displayValue={(formaPago: any) =>
                                            formaPago?.nomFormaPago
                                        }
                                        onChange={(event) =>
                                            setQueryIdFormaPagoF(event.target.value)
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
                                    {filterIdFormaPagoF.map((formaPago) => (
                                        <ComboboxOption
                                            key={formaPago.idFormaPago}
                                            value={formaPago}
                                            className="group flex cursor-pointer gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 data-[focus]:bg-gray-50 data-[focus]:text-primary"
                                        >
                                            <span>
                                                {formaPago.nomFormaPago}
                                            </span>
                                        </ComboboxOption>
                                    ))}
                                </ComboboxOptions>
                            </Combobox>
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
                                    <option key={item.idClaveProductoSat} value={item.idClaveProductoSat}>{item.claveCPS + ` - ` + item.servicioCPS}</option>
                                ])}
                            </Select>
                            <span className="text-red-500">{errorMessages.idClaveConceptoFErr}</span>
                        </div>

                        <div className="md:col-span-6 col-span-12">
                            <label htmlFor="" className="mb-2 block capitalize text-black">
                                <span className="text-red-500">*</span>Uso del CFDI:
                            </label>
                            <Select
                                id="idUsoCfdiF"
                                className="select-md"
                                name="idUsoCfdiF"
                                onChange={(e) => setIdUsoCfdiF(Number(e.target.value))}
                                value={idUsoCfdiF}
                            >
                                <option value="-1">-Selecciona uso del CFDI-</option>
                                {usoCfdi.map((item) => [
                                    <option key={item.idUsoCfdi} value={item.idUsoCfdi}>{item.claveCfdi + ` - ` + item.conceptoCfdi}</option>
                                ])}
                            </Select>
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
