"use client";
import { useShallow } from 'zustand/react/shallow';
import React, { useEffect, useState } from "react";
import {
    TextInput,
} from "flowbite-react";
import { useFacturaStore } from "../context";
import GlobalAlert from "@/hooks/globalAlert";
import { formatearComoPesos, formatToDate } from "@/app/api/globalFetcher";
import ModalFooterActions from "@/app/components/modal-footer-button/modal-footer-button";
import { Icon } from "@/lib/iconos";
import { useEnfocarError } from "@/hooks/useEnfocarError";

interface FacturaFormProp {
    idFacturas: number[];
    onCloseComplementoPago: () => void;
}

interface Factura {
    idFactura: number;
    folioLocalF: string;
    fechaAltaF: number;
    totalF: number;
    abonadoF: number;
    restaF: number;
    nomClienteBase: number;
    nomCliente: number;
    rfcC: number;
    numOperacionSafeLinkSeg: number;
    numSeguridadSafeLinkSeg: number;
    abonoNew?: number;
}

interface ErrorMessage {
    abonoFErr: string;
}

const errorMessage: ErrorMessage = {
    abonoFErr: "",
};

const FormComplementoPago: React.FC<FacturaFormProp> = ({ idFacturas, onCloseComplementoPago }) => {
    const { getFacturasParaComplementosPago, facturasParaComplementosPago, procesarComplementoPago, facturarSeguro, getClienteParaFacturar, dataCliente } = useFacturaStore(useShallow((s) => ({ getFacturasParaComplementosPago: s.getFacturasParaComplementosPago, facturasParaComplementosPago: s.facturasParaComplementosPago, procesarComplementoPago: s.procesarComplementoPago, facturarSeguro: s.facturarSeguro, getClienteParaFacturar: s.getClienteParaFacturar, dataCliente: s.dataCliente })));

    const [arrayFacturas, setArrayFacturas] = useState<Factura[] | null>([]);
    const [errorMessages, setErrorMessages] = useState(errorMessage);
    //FACTURA CUYO ABONO TIENE ERROR (CADA ABONO TIENE SU PROPIO id)
    const [idFacturaErr, setIdFacturaErr] = useState<number | null>(null);
    //AL HABER UN ERROR SE ENFOCA EL CAMPO PARA CORREGIRLO
    useEnfocarError(errorMessages, { abonoFErr: `abonoNew-${idFacturaErr}` });
    const [sumaTotal, setsumaTotal] = useState(0);

    const handleChangeForm = (id: number, e: any) => {

        const { name, value } = e.target;

        setArrayFacturas(prev =>
            prev!.map(item => {

                if (item.idFactura !== id) return item;

                const updatedItem: any = {
                    ...item,
                    [name]: value,
                };

                return updatedItem;
            })
        );

    };

    //EL ABONO ES OBLIGATORIO, MAYOR A 0 Y NO PUEDE PASAR DE LO QUE RESTA
    const abonoValido = (factura: Factura) =>
        !!factura.abonoNew && Number(factura.abonoNew) > 0 && Number(factura.abonoNew) <= Number(factura.restaF);

    const handleSumatoria = () => {
        if (arrayFacturas) {

            let suma: number = 0;
            for (const factura of arrayFacturas) {

                if (abonoValido(factura)) {
                    suma += Number(factura.abonoNew);
                    document.getElementById(`spamAbonoNew-${factura.idFactura}`)?.classList.add('hidden');
                } else {
                    document.getElementById(`spamAbonoNew-${factura.idFactura}`)?.classList.remove('hidden');
                }
            }

            setsumaTotal(suma)

        }

    };

    //VERIFICA EL ARRAY DE ABONOS, REGRESA LA PRIMERA FACTURA CON EL ABONO MAL CAPTURADO
    const verifyAbonosNew = (facturas: Factura[]) => {

        let facturaErr: Factura | null = null;

        for (const factura of facturas) {

            if (!abonoValido(factura)) {
                document.getElementById(`spamAbonoNew-${factura.idFactura}`)?.classList.remove('hidden');
                facturaErr ??= factura;
            } else {
                document.getElementById(`spamAbonoNew-${factura.idFactura}`)?.classList.add('hidden');
            }
        }

        return facturaErr;
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.stopPropagation();
        e.preventDefault();

        if (arrayFacturas === null) return;

        const facturaErr = verifyAbonosNew(arrayFacturas);

        if (facturaErr) {
            setIdFacturaErr(facturaErr.idFactura);
            setErrorMessages({ abonoFErr: "Campo mal capturado" });
            return
        } else {

            setErrorMessages({ abonoFErr: "" });

            let result = false;

            result = await procesarComplementoPago(arrayFacturas);

            if (result === false) onCloseComplementoPago();

        }
    };

    useEffect(() => {
        getFacturasParaComplementosPago(idFacturas)
    }, []);

    useEffect(() => {
        setArrayFacturas(facturasParaComplementosPago)
    }, [facturasParaComplementosPago]);

    useEffect(() => {
        getClienteParaFacturar(idFacturas[0])
    }, []);

    if (!dataCliente) return;

    return (
        <>
            <div>
                <form onSubmit={handleSubmit}>

                    {/* <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800">

                        <div className="border-b border-amber-400 bg-amber-100 px-5 py-4">

                            <div className="grid grid-cols-12 gap-6">
                                <div className="md:col-span-6 col-span-12">
                                    <p className="text-sm text-gray-700">
                                        Cliente
                                    </p>
                                    <h1 className="text-md font-semibold text-gray-900">
                                        {dataCliente.nomCliente}
                                    </h1> 
                                </div>
                                
                                <div className="md:col-span-3 col-span-12">
                                    <p className="text-sm text-gray-700">
                                        RFC
                                    </p>
                                    <h1 className="text-md font-semibold text-gray-900">
                                        {dataCliente.rfcC}
                                    </h1> 
                                </div>

                                <div className="text-center md:col-span-3 col-span-12">
                                    <p className="text-sm text-gray-700">
                                        Suma total
                                    </p>
                                    <h1 className="text-md font-semibold text-gray-900">
                                        {formatearComoPesos(sumaTotal)}
                                    </h1> 
                                </div>
                            </div>


                        </div>

                        {arrayFacturas?.map((item) => (
                            <div className="p-5">
                                <div className="grid grid-cols-12 gap-2">
                                    <div className="col-span-12 md:col-span-1">
                                        <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-gray-500">
                                            Folio
                                        </p>
                                        <p className="text-sm font-medium text-gray-800">
                                            {item.folioLocalF}
                                        </p>
                                    </div>

                                    <div className="col-span-12 md:col-span-2">
                                        <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-gray-500">
                                            Fecha
                                        </p>
                                        <p className="text-sm font-medium text-gray-800">
                                            {formatToDate(item.fechaAltaF)}
                                        </p>
                                    </div>

                                    <div className="col-span-12 md:col-span-2">
                                        <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-gray-500">
                                            Total
                                        </p>
                                        <p className="text-sm font-medium text-gray-800">
                                            {formatearComoPesos(item.totalF)}
                                        </p>
                                    </div>

                                    <div className="col-span-12 md:col-span-2">
                                        <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-gray-500">
                                            Abonado
                                        </p>
                                        <p className="text-sm font-medium text-gray-800">
                                            {formatearComoPesos(item.abonadoF)}
                                        </p>
                                    </div>

                                    <div className="col-span-12 md:col-span-2">
                                        <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-gray-500">
                                            Resta
                                        </p>
                                        <p className="text-sm font-medium text-gray-800">
                                            {formatearComoPesos(item.restaF)}
                                        </p>
                                    </div>

                                    <div className="col-span-12 md:col-span-3">
                                        <label
                                            htmlFor={`abonoNew-${item.idFactura}`}
                                            className="mb-1 block text-xs font-semibold uppercase tracking-wide text-gray-700"
                                        >
                                            <span className="mr-1 text-red-500">*</span>
                                            Nuevo abono
                                        </label>

                                        <TextInput
                                            id={`abonoNew-${item.idFactura}`}
                                            name="abonoNew"
                                            className="form-control"
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            onChange={(e) => handleChangeForm(item.idFactura, e)
                                            }
                                            onBlur={(e) => handleSumatoria()}
                                            value={item.abonoNew}
                                        />

                                        <span
                                            id={`spamAbonoNew-${item.idFactura}`}
                                            className="hidden text-sm text-red-500"
                                        >
                                            Campo mal capturado
                                        </span>
                                    </div>

                                </div>
                            </div>
                        ))}


                    </div> */}


                    <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-md dark:border-gray-700 dark:bg-gray-800">

                        {/* Cabecera */}
                        <div className="border-b border-amber-400 bg-amber-100 px-5 py-5 sm:px-6">

                            <div className="grid grid-cols-12 items-center gap-x-6 gap-y-4">

                                {/* Cliente */}
                                <div className="col-span-12 md:col-span-6">
                                    <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-gray-600">
                                        Cliente
                                    </p>

                                    <h2 className="text-lg font-bold leading-snug text-gray-900">
                                        {dataCliente.nomCliente}
                                    </h2>
                                </div>

                                {/* RFC */}
                                <div className="col-span-12 sm:col-span-3">
                                    <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-gray-600">
                                        RFC
                                    </p>

                                    <p className="break-words text-sm font-semibold text-gray-900">
                                        {dataCliente.rfcC}
                                    </p>
                                </div>

                                {/* Suma total */}
                                <div className="col-span-12 sm:col-span-3">
                                    <div className="rounded-xl border border-amber-300 bg-white/70 px-4 py-3 md:text-right">
                                        <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-gray-600">
                                            Suma total
                                        </p>

                                        <p className="text-xl font-bold tabular-nums text-gray-900">
                                            {formatearComoPesos(sumaTotal)}
                                        </p>
                                    </div>
                                </div>

                            </div>

                        </div>

                        {/* Contenido de facturas */}
                        <div className="divide-y divide-gray-200 dark:divide-gray-700">

                            {/* Contenedor de facturas con scroll */}
                            <div className="max-h-[55vh] overflow-auto ">

                                {/* Encabezado de columnas */}
                                <div className="sticky top-0 z-10 grid min-w-[1050px] grid-cols-[1.25fr_1fr_1fr_1fr_1fr_1.3fr] items-center gap-4 border-b border-gray-200 bg-gray-50 px-5 py-3 dark:border-gray-700 dark:bg-gray-800">

                                    <span className="text-xs font-bold uppercase tracking-wide text-gray-500">
                                        Factura
                                    </span>

                                    <span className="text-xs font-bold uppercase tracking-wide text-gray-500">
                                        Fecha
                                    </span>

                                    <span className="text-xs font-bold uppercase tracking-wide text-gray-500">
                                        Total factura
                                    </span>

                                    <span className="text-xs font-bold uppercase tracking-wide text-green-700 dark:text-green-400">
                                        Abonado
                                    </span>

                                    <span className="text-xs font-bold uppercase tracking-wide text-orange-700 dark:text-orange-400">
                                        Saldo pendiente
                                    </span>

                                    <span className="text-xs font-bold uppercase tracking-wide text-amber-700 dark:text-amber-400">
                                        Nuevo abono
                                    </span>

                                </div>

                                {/* Facturas */}
                                {arrayFacturas?.map((item) => (
                                    <div
                                        key={item.idFactura}
                                        className="grid min-w-[1050px] grid-cols-[1.25fr_1fr_1fr_1fr_1fr_1.3fr] items-center gap-4 border-b border-gray-100 px-5 py-4 transition-colors duration-200 last:border-b-0 hover:bg-amber-50/40 dark:border-gray-700 dark:hover:bg-gray-700/40"
                                    >

                                        {/* Folio de factura */}
                                        <div className="flex min-w-0 items-center gap-2">
                                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-amber-200 bg-amber-50 text-[rgb(244,114,36)]">
                                                <Icon
                                                    icon="solar:document-text-bold"
                                                    width={20}
                                                />
                                            </div>

                                            <div className="min-w-0">
                                                <p className="text-[10px] font-medium uppercase tracking-wide text-gray-500">
                                                    Folio
                                                </p>

                                                <h3 className="truncate text-sm font-bold text-gray-900 dark:text-gray-100">
                                                    {item.folioLocalF}
                                                </h3>
                                            </div>
                                        </div>

                                        {/* Fecha */}
                                        <div>
                                            <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                                {formatToDate(item.fechaAltaF)}
                                            </p>
                                        </div>

                                        {/* Total factura */}
                                        <div>
                                            <p className="text-sm font-bold tabular-nums text-gray-900 dark:text-gray-100">
                                                {formatearComoPesos(item.totalF)}
                                            </p>
                                        </div>

                                        {/* Abonado */}
                                        <div>
                                            <p className="text-sm font-bold tabular-nums text-green-700 dark:text-green-400">
                                                {formatearComoPesos(item.abonadoF)}
                                            </p>
                                        </div>

                                        {/* Saldo pendiente */}
                                        <div>
                                            <p className="text-sm font-bold tabular-nums text-orange-700 dark:text-orange-400">
                                                {formatearComoPesos(item.restaF)}
                                            </p>
                                        </div>

                                        {/* Nuevo abono */}
                                        <div className="min-w-0">
                                            <div className="mb-1 flex items-center gap-1.5">
                                                <Icon
                                                    icon="solar:card-recive-linear"
                                                    width={17}
                                                    className="shrink-0 text-amber-700"
                                                />

                                                <label
                                                    htmlFor={`abonoNew-${item.idFactura}`}
                                                    className="text-xs font-bold text-gray-700 dark:text-gray-200"
                                                >
                                                    Nuevo abono
                                                    <span className="ml-1 text-red-500">*</span>
                                                </label>
                                            </div>

                                            <TextInput
                                                id={`abonoNew-${item.idFactura}`}
                                                name="abonoNew"
                                                className="form-control w-full"
                                                type="number"
                                                min="0"
                                                step="0.01"
                                                onChange={(e) =>
                                                    handleChangeForm(item.idFactura, e)
                                                }
                                                onBlur={() => handleSumatoria()}
                                                value={item.abonoNew ?? ''}
                                            />

                                            <span
                                                id={`spamAbonoNew-${item.idFactura}`}
                                                className="mt-1 hidden text-xs text-red-500"
                                            >
                                                Campo mal capturado
                                            </span>
                                        </div>

                                    </div>
                                ))}

                            </div>

                            {/* Sin facturas */}
                            {(!arrayFacturas || arrayFacturas.length === 0) && (
                                <div className="px-5 py-12 text-center">
                                    <Icon
                                        icon="solar:bill-list-linear"
                                        width={42}
                                        className="mx-auto mb-3 text-gray-400"
                                    />

                                    <p className="text-sm font-semibold text-gray-700 dark:text-gray-200">
                                        No hay facturas disponibles
                                    </p>

                                    <p className="mt-1 text-xs text-gray-500">
                                        No se encontraron facturas para este cliente.
                                    </p>
                                </div>
                            )}

                        </div>

                    </div>


                    {/* =========================================================
                        NOTA Y FOOTER
                    ========================================================= */}
                    <ModalFooterActions
                        onClose={onCloseComplementoPago}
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
export default FormComplementoPago;