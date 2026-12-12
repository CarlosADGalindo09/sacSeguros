"use client";
import { useShallow } from 'zustand/react/shallow';
import React, { useEffect } from "react";
import { Button } from "flowbite-react";
import { Icon } from "@/lib/iconos";
import { redirect, usePathname } from "next/navigation";
import { formatearComoPesos, formatToDate } from "@/app/api/globalFetcher";
import LoadingModal from "@/app/components/modal-loading/modal-loading";
import { useHomeStore } from "@/app/(DashboardLayout)/home/context";
import GlobalAlert from "@/hooks/globalAlert";
import { useFacturaStore } from "../../context";
import TableSolicitudes from "../../components/table-solicitudes";
import TableFacturas from "../../components/table-factura";
import TableFacturaPagos from "../../components/table-pagos";
import TableConceptos from "../../components/table-conceptos";

function page() {
    const pathName = usePathname();
    const idString = pathName.split("/").pop();
    const idFacturaDet = Number(idString);

    const { getFacturaDetalles, facturaDetalles, listaFacturasSolicitudes, listarFacturaPagos, getConceptosFactura, conceptosFactura } = useFacturaStore(useShallow((s) => ({ getFacturaDetalles: s.getFacturaDetalles, facturaDetalles: s.facturaDetalles, listaFacturasSolicitudes: s.listaFacturasSolicitudes, listarFacturaPagos: s.listarFacturaPagos, getConceptosFactura: s.getConceptosFactura, conceptosFactura: s.conceptosFactura })));

    const esLibre = facturaDetalles?.idTipoF === 1 && facturaDetalles?.origenF === 'LIBRE';

    const loading = useHomeStore((s) => s.loading);

    /* ABRIMOS LA VENTANA MODAL DE UPDATE */
    const returnFactura = () => {
        redirect(`/facturas`);
    };

    useEffect(() => {
        getFacturaDetalles(idFacturaDet)
        //MEM-02: AL SALIR SE CANCELA LA CONSULTA PENDIENTE
        return () => useFacturaStore.getState().cancelarFacturaDetalles();
    }, []);

    useEffect(() => {
        if(!facturaDetalles) return;

        //LAS FACTURAS DE CONCEPTOS LIBRES MUESTRAN SUS RENGLONES EN LUGAR DE LOS SEGUROS
        if (facturaDetalles.idTipoF === 1 && facturaDetalles.origenF === 'LIBRE') {
            getConceptosFactura(facturaDetalles.idFactura);
        } else {
            listaFacturasSolicitudes(facturaDetalles.idFactura);
        }

        if(facturaDetalles.metodoPagoF==='PPD'){
            listarFacturaPagos(facturaDetalles.idFactura);
        }

    }, [facturaDetalles]);
    
    if (!facturaDetalles) return;

    return (
        <>
            {/* CABECERA */}
            <div className="mb-6 flex flex-col gap-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800">
                <div className="flex flex-col gap-4 md:flex-row md:items-center">

                    {/* Botón regresar */}
                    <div className="flex-shrink-0">
                        <Button
                            className="flex h-10 w-10 items-center justify-center rounded-lg"
                            color="primary"
                            onClick={returnFactura}
                            title="Regresar"
                        >
                            <Icon
                                icon="ic:outline-arrow-back-ios"
                                width={22}
                            />
                        </Button>
                    </div>

                    {/* Título */}
                    <div className="flex-1">
                        <h2 className="text-xl font-semibold text-gray-800 dark:text-white">
                            Información de la factura
                        </h2>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                            Consulta y gestión de la información de la factura
                        </p>
                    </div>

                    {/* Botones de acciones - pegados a la derecha */}
                    {/* <div className="flex flex-wrap items-center justify-end gap-2">

                    </div> */}
                </div>
            </div>


            {/* CONTENIDO */}
            <div className="grid grid-cols-12 gap-6">

                {/* INFORMACIÓN DEL SEGURO */}
                <div className="col-span-12">
                    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800">

                        <div className="mb-5 flex items-center gap-3 border-b border-gray-200 pb-4 dark:border-gray-700">

                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-amber-100">
                                    <Icon
                                        icon={'mdi:shield-check-outline'}
                                        className="text-[26px] text-[rgb(244,114,36)] "
                                    />
                                </div>
                            </div>

                            <div>
                                <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
                                    Información de la factura
                                </h3>
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    Datos generales de la operación y facturación
                                </p>
                            </div>
                        </div>

                        <div className="grid grid-cols-12 gap-5">
                            
                            {/* Beneficiario */}
                            <div className="col-span-12 md:col-span-6">
                                <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">
                                    Cliente
                                </label>

                                <div className="rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm text-gray-800 dark:border-gray-600 dark:bg-gray-700 dark:text-white">
                                    {facturaDetalles.nomCliente}
                                </div>
                            </div>

                            {/* Beneficiario */}
                            <div className="col-span-12 md:col-span-3">
                                <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">
                                    RFC
                                </label>

                                <div className="rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm text-gray-800 dark:border-gray-600 dark:bg-gray-700 dark:text-white">
                                    {facturaDetalles.rfcC}
                                </div>
                            </div>

                            {/* Fecha */}
                            <div className="col-span-12 md:col-span-3">
                                <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">
                                    Tipo
                                </label>

                                <div className="rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm text-gray-800 dark:border-gray-600 dark:bg-gray-700 dark:text-white">
                                    {
                                        facturaDetalles?.idTipoF === 1
                                            ? 'FACTURA'
                                            : 'COMPLEMENTO DE PAGO'
                                    }
                                </div>
                            </div>

                            <div className="col-span-12 md:col-span-2">
                                <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">
                                    Factura
                                </label>

                                <div className="rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm text-gray-800 dark:border-gray-600 dark:bg-gray-700 dark:text-white">
                                    {facturaDetalles?.serieLocalF + '-' + facturaDetalles?.folioLocalF}
                                </div>
                            </div>

                            {/* Fecha */}
                            <div className="col-span-12 md:col-span-2">
                                <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">
                                    Fecha factura
                                </label>

                                <div className="rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm text-gray-800 dark:border-gray-600 dark:bg-gray-700 dark:text-white">
                                    {formatToDate(facturaDetalles.fechaFacturaF)}
                                </div>
                            </div>

                            {/* Fecha */}
                            <div className="col-span-12 md:col-span-2">
                                <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">
                                    Metodo
                                </label>

                                <div className="rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm text-gray-800 dark:border-gray-600 dark:bg-gray-700 dark:text-white">
                                    {
                                        facturaDetalles?.metodoPagoF
                                    }
                                </div>
                            </div>

                            {/* Suma asegurada */}
                            <div className="col-span-12 md:col-span-2">
                                <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">
                                    Total
                                </label>

                                <div className="rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm font-semibold text-gray-800 dark:border-gray-600 dark:bg-gray-700 dark:text-white">
                                    {
                                        formatearComoPesos(Number(facturaDetalles?.totalF))
                                    }
                                </div>
                            </div>

                            {
                                Number(facturaDetalles.idTipoF) === 1
                                ? <>

                                <div className="col-span-12 md:col-span-2">
                                    <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">
                                        abonado
                                    </label>

                                    <div className="rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm font-semibold text-gray-800 dark:border-gray-600 dark:bg-gray-700 dark:text-white">
                                        {
                                            formatearComoPesos(Number(facturaDetalles?.abonadoF))
                                        }
                                    </div>
                                </div>

                                <div className="col-span-12 md:col-span-2">
                                    <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">
                                        Resta
                                    </label>

                                    <div className="rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm font-semibold text-gray-800 dark:border-gray-600 dark:bg-gray-700 dark:text-white">
                                        {
                                            formatearComoPesos(Number(facturaDetalles?.restaF))
                                        }
                                    </div>
                                </div>

                                </>
                                : null
                            }

                        </div>
                    </div>
                </div>


                {/* INFORMACIÓN DEL PROVEEDOR */}
                <div className="col-span-12 lg:col-span-12">
                    <div className="h-full rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800">

                        <div className="mb-5 flex items-center gap-3 border-b border-gray-200 pb-4 dark:border-gray-700">

                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-amber-100">
                                    <Icon
                                        icon={'solar:documents-minimalistic-linear'}
                                        className="text-[26px] text-[rgb(244,114,36)] "
                                    />
                                </div>
                            </div>

                            <div>
                                <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
                                    {esLibre ? 'Conceptos de la factura' : 'Enlistamos las facturas o certificados'}
                                </h3>
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    Listado correspondiente a esta factura
                                </p>
                            </div>
                        </div>

                        <div className="space-y-3">

                            {
                                esLibre
                                ? <>
                                    <TableConceptos conceptos={conceptosFactura} />
                                    {facturaDetalles.mensajePdfF && (
                                        <p className="rounded-lg bg-gray-50 px-4 py-3 text-sm text-gray-700">
                                            <span className="font-medium">Mensaje en el PDF: </span>{facturaDetalles.mensajePdfF}
                                        </p>
                                    )}
                                </>
                                : facturaDetalles.idTipoF===1
                                    ? <TableSolicitudes />
                                    : <TableFacturas />
                            }
                            

                        </div>

                        {
                            facturaDetalles.metodoPagoF === 'PPD'
                            ? 
                            <div className="space-y-3 mt-6">
                                <TableFacturaPagos />
                            </div>
                            : null
                        }

                    </div>
                </div>

            </div>


            {/* ALERTAS DE ACCION */}
            <GlobalAlert />

            {/* MODAL LOADING */}
            <LoadingModal loading={loading} />
        </>
    );
}

export default page;