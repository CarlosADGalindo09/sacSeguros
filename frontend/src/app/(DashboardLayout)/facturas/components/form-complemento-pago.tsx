"use client";
import React, { useEffect, useState } from "react";
import {
    TextInput,
} from "flowbite-react";
import { useFacturaStore } from "../context";
import GlobalAlert from "@/hooks/globalAlert";
import { formatearComoPesos, formatToDate } from "@/app/api/globalFetcher";
import ModalFooterActions from "@/app/components/modal-footer-button/modal-footer-button";

interface FacturaFormProp {
    idFacturas: number[];
    onCloseComplementoPago: () => void;
}

interface Factura {
    idFactura:number;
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
    const { getFacturasParaComplementosPago,facturasParaComplementosPago,procesarComplementoPago } = useFacturaStore();

    const [arrayFacturas, setArrayFacturas] = useState<Factura[] | null>([]);
    const [errorMessages, setErrorMessages] = useState(errorMessage);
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

    const handleSumatoria = () => {
        if(arrayFacturas){

            let suma:number=0;
            for (const factura of arrayFacturas) {

                if (factura.abonoNew && Number(factura.abonoNew)<Number(factura.restaF) && Number(factura.abonoNew)<0) {
                    suma+=Number(factura.abonoNew);
                    document.getElementById(`spamAbonoNew-${factura.idFactura}`)?.classList.add('hidden');
                }else{
                    document.getElementById(`spamAbonoNew-${factura.idFactura}`)?.classList.remove('hidden');
                }
            }

            setsumaTotal(suma)

        }

    };

    //VERIFICA EL ARRAY DE ABONOS 
    const verifyAbonosNew = (facturas: any) => {

        for (const factura of facturas) {

            if (!factura.abonoNew && Number(factura.abonoNew)<Number(factura.restaF) && Number(factura.abonoNew)<0) {
                document.getElementById(`spamAbonoNew-${factura.idFactura}`)?.classList.remove('hidden');
                return true
            } else {
                document.getElementById(`spamAbonoNew-${factura.idFactura}`)?.classList.add('hidden');
            }
        }

        return false;
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.stopPropagation();
        e.preventDefault();

        if(arrayFacturas===null) return;

        const error: ErrorMessage = {
            abonoFErr: "",
        };

        if (verifyAbonosNew(arrayFacturas)) {
            return
        } else {

            let result = false;

            result = await procesarComplementoPago(arrayFacturas);

            if(result===false) onCloseComplementoPago();

        }
    };

    useEffect(() => {
        getFacturasParaComplementosPago(idFacturas)
    }, []);

    useEffect(() => {
        setArrayFacturas(facturasParaComplementosPago)
    }, [facturasParaComplementosPago]);

    return (
        <>
            <div>
                <form onSubmit={handleSubmit}>

                    {arrayFacturas?.map((item) => (
                        <div
                            key={`factura-${item.idFactura}`}
                            className="mb-5 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm"
                        >
                            <div className="p-5">
                                {/* Fecha y Folio */}
                                <div className="grid grid-cols-12 gap-5">
                                    <div className="col-span-12 md:col-span-3">
                                        <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-gray-500">
                                            Folio
                                        </p>
                                        <p className="text-sm font-medium text-gray-800">
                                            {item.folioLocalF}
                                        </p>
                                    </div>

                                    <div className="col-span-12 md:col-span-3">
                                        <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-gray-500">
                                            Fecha
                                        </p>
                                        <p className="text-sm font-medium text-gray-800">
                                            {formatToDate(item.fechaAltaF)}
                                        </p>
                                    </div>

                                    <div className="col-span-12 md:col-span-3">
                                        <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-gray-500">
                                            Núm. Operación
                                        </p>
                                        <p className="text-sm font-medium text-gray-800">
                                            {item.numOperacionSafeLinkSeg}
                                        </p>
                                    </div>

                                    <div className="col-span-12 md:col-span-3">
                                        <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-gray-500">
                                            Núm. Seguridad
                                        </p>
                                        <p className="text-sm font-medium text-gray-800">
                                            {item.numSeguridadSafeLinkSeg}
                                        </p>
                                    </div>
                                </div>

                                {/* Cliente */}
                                <div className="my-5 border-t border-gray-100 pt-5">
                                    <h4 className="mb-4 text-sm font-semibold text-gray-700">
                                        Información del cliente
                                    </h4>

                                    <div className="grid grid-cols-12 gap-5">
                                        <div className="col-span-12 md:col-span-5">
                                            <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-gray-500">
                                                Cliente base
                                            </p>
                                            <p className="text-sm font-medium text-gray-800">
                                                {item.nomClienteBase}
                                            </p>
                                        </div>

                                        <div className="col-span-12 md:col-span-5">
                                            <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-gray-500">
                                                Cliente
                                            </p>
                                            <p className="text-sm font-medium text-gray-800">
                                                {item.nomCliente}
                                            </p>
                                        </div>

                                        <div className="col-span-12 md:col-span-2">
                                            <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-gray-500">
                                                RFC
                                            </p>
                                            <p className="text-sm font-medium text-gray-800">
                                                {item.rfcC}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* Importes */}
                                <div className="my-5 border-t border-gray-100 pt-5">
                                    <h4 className="mb-4 text-sm font-semibold text-gray-700">
                                        Información de pago
                                    </h4>

                                    <div className="grid grid-cols-12 gap-5">
                                        <div className="col-span-12 md:col-span-3">
                                            <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-gray-500">
                                                Total
                                            </p>
                                            <p className="text-base font-semibold text-gray-800">
                                                {formatearComoPesos(item.totalF)}
                                            </p>
                                        </div>

                                        <div className="col-span-12 md:col-span-3">
                                            <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-gray-500">
                                                Abonado
                                            </p>
                                            <p className="text-base font-semibold text-gray-800">
                                                {formatearComoPesos(item.abonadoF)}
                                            </p>
                                        </div>

                                        <div className="col-span-12 md:col-span-3">
                                            <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-gray-500">
                                                Resta
                                            </p>
                                            <p className="text-base font-semibold text-red-600">
                                                {formatearComoPesos(item.restaF)}
                                            </p>
                                        </div>

                                        {/* Nuevo abono */}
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
                                                required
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
                            </div>
                        </div>
                    ))}

                    <div className="grid grid-cols-12 gap-6 pt-3">

                        <div className="md:col-span-6 col-span-12">
                        </div>
                        <div className="md:col-span-6 col-span-12">
                            SUMA TOTAL: {formatearComoPesos(sumaTotal)}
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