"use client";
import { useShallow } from 'zustand/react/shallow';
import React, { useEffect, useState } from "react";
import { Button, Modal } from "flowbite-react";
import { useSeguroStore } from "../../context";
import { Icon } from "@/lib/iconos";
import { redirect, usePathname } from "next/navigation";
import { formatearComoPesos, formatToDate } from "@/app/api/globalFetcher";
import FormCertificadoMercanciaSafe from "../../components/form-certificado-mercancia-safe";
import FormCertificadoContenedorSafe from "../../components/form-certificado-contenedor-safe";
import FormFactura from "../../components/form-factura";
import LoadingModal from "@/app/components/modal-loading/modal-loading";
import { useHomeStore } from "@/app/(DashboardLayout)/home/context";
import GlobalAlert from "@/hooks/globalAlert";
import ModalHeader from "@/app/components/modal-header/modal-header";

const statusOptions: { [key: number]: string } = {
    0: "CANCELADO",
    1: "PENDIENTE",
    2: "CERTIFICADO",
    3: "FACTURA PENDIENTE",
    4: "FACTURADO",
    5: "PAGADO",
};

const statusColorMapping: { [key: number]: string } = {
    0: "error",
    1: "warning",
    2: "primary",
    3: "primary",
    4: "success",
    5: "success",
};

function page() {
    const pathName = usePathname();
    const idString = pathName.split("/").pop();
    const idSeguroDet = Number(idString);

    const { seguroDetalle, getClienteDetalle, getSeguroDetalle, descargarFacturaZip } = useSeguroStore(useShallow((s) => ({ seguroDetalle: s.seguroDetalle, getClienteDetalle: s.getClienteDetalle, getSeguroDetalle: s.getSeguroDetalle, descargarFacturaZip: s.descargarFacturaZip })));

    const { loading, empresa } = useHomeStore(useShallow((s) => ({ loading: s.loading, empresa: s.empresa })));

    const [isModalOpenCertificadoMercancia, setIsModalOpenCertificadoMercancia] = useState(false);
    const [isModalOpenCertificadoContenedor, setIsModalOpenCertificadoContenedor] = useState(false);
    const [isFacturarModalOpen, setIsFacturarModalOpen] = useState(false);

    /* ABRIMOS LA VENTANA MODAL DE UPDATE */
    const returnSeguro = () => {
        redirect(`/seguros`);
    };

    /* ABRIMOS LA VENTANA MODAL DE CERTIFICADO PARA MERCANCIA*/
    const openAddModalCertificadoMercancia = () => {
        setIsModalOpenCertificadoMercancia(true)
    };

    /* CERRAMOS LA VENTANA MODAL DE CERTIFICADO PARA MERCANCIA */
    const closeModalCertificadoMercancia = () => {
        setIsModalOpenCertificadoMercancia(false);
    }

    /* ABRIMOS LA VENTANA MODAL DE CERTIFICADO PARA CONTENEDOR*/
    const openAddModalCertificadoContenedor = () => {
        setIsModalOpenCertificadoContenedor(true)
    };

    /* CERRAMOS LA VENTANA MODAL DE CERTIFICADO PARA CONTENEDOR */
    const closeModalCertificadoContenedor = () => {
        setIsModalOpenCertificadoContenedor(false);
    }

    /* ABRIMOS LA VENTANA MODAL DE FACTURAR */
    const openModalFacturar = async () => {
        setIsFacturarModalOpen(true);
    };

    /* CERRAMOS LA VENTANA MODAL DE FACTURAR */
    const closeModalFacturar = () => {
        setIsFacturarModalOpen(false);
    };

    useEffect(() => {
        getSeguroDetalle(idSeguroDet)
        //MEM-02: AL SALIR SE CANCELA LA CONSULTA PENDIENTE
        return () => useSeguroStore.getState().cancelarSeguroDetalle();
    }, []);

    useEffect(() => {
        if (!seguroDetalle) return;

        getClienteDetalle(Number(seguroDetalle.idClienteSeg));

    }, [seguroDetalle]);

    
    if (!seguroDetalle) return;

    //MONITOREO SATELITAL (SOLO CARGA): ANTES DE CALCULAR SE MUESTRA EL COSTO VIGENTE DE LA EMPRESA;
    //YA CALCULADO, EL COSTO QUE SE GUARDO (INCLUIDO EN EL SUBTOTAL DEL CLIENTE)
    const llevaMonitoreoSatelital = Boolean(Number(seguroDetalle?.isMonitoreoSatelitalSeg)) && [17980, 18013].includes(Number(seguroDetalle?.idTipoSolicitudSeg));
    const estaCalculado = Number(seguroDetalle?.idEstatusSeg) >= 3;
    const costoMonitoreoSatelital = estaCalculado
        ? Number(seguroDetalle?.costoMonitoreoSatelitalSeg ?? 0)
        : Number(empresa?.costoMonitoreoSatelitalE ?? 0);
    const subtotalCliente = Number(seguroDetalle?.subtotalClienteSeg) || 0;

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
                            onClick={returnSeguro}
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
                            Información del seguro
                        </h2>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                            Consulta y gestión de la información de la póliza
                        </p>
                    </div>

                    {/* Botones de acciones - pegados a la derecha */}
                    <div className="flex flex-wrap items-center justify-end gap-2">

                        {/* Calcular */}
                        <Button
                            color="primary"
                            className="flex items-center gap-2 rounded-lg"
                            onClick={
                                (Number(seguroDetalle?.idEstatusSeg) === 2 || Number(seguroDetalle?.idEstatusSeg) === 3) && Number(seguroDetalle?.idFacturaSeg) === 0
                                ? seguroDetalle?.idTipoSolicitudSeg === 18018
                                    ? openAddModalCertificadoContenedor
                                    : openAddModalCertificadoMercancia
                                : undefined
                            }
                            title="Calcular"
                        >
                            <Icon
                                icon="material-symbols:calculate-outline"
                                width={20}
                            />
                            <span className="hidden lg:inline">
                                Calcular
                            </span>
                        </Button>

                        {/* Facturar */}
                        <Button
                            color="success"
                            className="flex items-center gap-2 rounded-lg"
                            onClick={
                                Number(seguroDetalle?.idEstatusSeg) === 3 && Number(seguroDetalle?.idFacturaSeg) === 0
                                    ? () => openModalFacturar()
                                    : undefined
                            }
                            title="Facturar"
                        >
                            <Icon
                                icon="fluent:arrow-sync-checkmark-24-regular"
                                width={20}
                            />
                            <span className="hidden lg:inline">
                                Facturar
                            </span>
                        </Button>

                        {/* Descargar factura: ZIP con el XML y el PDF */}
                        <Button
                            color="warning"
                            className="flex items-center gap-2 rounded-lg"
                            disabled={Number(seguroDetalle?.idEstatusSeg) <= 3}
                            onClick={
                                Number(seguroDetalle?.idEstatusSeg) > 3
                                    ? () => descargarFacturaZip(Number(seguroDetalle?.idFacturaSeg))
                                    : undefined
                            }
                            title="Descargar factura (XML y PDF)"
                        >
                            <Icon
                                icon="mdi:folder-zip-outline"
                                width={20}
                            />
                            <span className="hidden lg:inline">
                                Factura
                            </span>
                        </Button>

                    </div>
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
                                    Información del seguro
                                </h3>
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    Datos generales de la operación y certificado
                                </p>
                            </div>
                        </div>

                        <div className="grid grid-cols-12 gap-5">

                            {/* Beneficiario */}
                            <div className="col-span-12 md:col-span-5">
                                <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">
                                    Beneficiario
                                </label>

                                <div className="rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm text-gray-800 dark:border-gray-600 dark:bg-gray-700 dark:text-white">
                                    {seguroDetalle?.nomBeneficiario}
                                </div>
                            </div>

                            {/* Beneficiario */}
                            <div className="col-span-12 md:col-span-3">
                                <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">
                                    Asegurado
                                </label>

                                <div className="rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm text-gray-800 dark:border-gray-600 dark:bg-gray-700 dark:text-white">
                                    {seguroDetalle?.nomAsegurado}
                                </div>
                            </div>

                            {/* Fecha */}
                            <div className="col-span-12 md:col-span-2">
                                <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">
                                    Fecha
                                </label>

                                <div className="rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm text-gray-800 dark:border-gray-600 dark:bg-gray-700 dark:text-white">
                                    {formatToDate(seguroDetalle?.fechaAltaSeg)}
                                </div>
                            </div>

                            <div className="col-span-12 md:col-span-2">
                                <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">
                                    Factura
                                </label>

                                <div className="rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm text-gray-800 dark:border-gray-600 dark:bg-gray-700 dark:text-white">
                                    {
                                        seguroDetalle?.idFacturaSeg === 0
                                        ? 'PENDIENTE'
                                        : seguroDetalle?.serieLocalF
                                            ? seguroDetalle?.serieLocalF + '-' + seguroDetalle?.folioLocalF
                                            : 'PENDIENTE'
                                    }
                                </div>
                            </div>

                            {/* Fecha */}
                            <div className="col-span-12 md:col-span-3">
                                <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">
                                    Tipo de solicitud
                                </label>

                                <div className="rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm text-gray-800 dark:border-gray-600 dark:bg-gray-700 dark:text-white">
                                    {
                                        seguroDetalle?.idTipoSolicitudSeg === 18018
                                            ? 'DE CONTENEDOR'
                                            : seguroDetalle?.idTipoSolicitudSeg === 18013
                                                ? 'DE CARGA DEDUCIBLE 0'
                                                : 'DE CARGA ESTANDAR'
                                    }
                                </div>
                            </div>

                            {/* Suma asegurada */}
                            <div className="col-span-12 md:col-span-2">
                                <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">
                                    Suma asegurada
                                </label>

                                <div className="rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm font-semibold text-gray-800 dark:border-gray-600 dark:bg-gray-700 dark:text-white">
                                    {
                                        seguroDetalle?.idTipoSolicitudSeg === 18018
                                            ? formatearComoPesos(Number(seguroDetalle?.sumaAseguradaContenedorUnoSeg))
                                            : formatearComoPesos(Number(seguroDetalle?.costoMercanciaMxnSeg))
                                    }
                                </div>
                            </div>

                            {/* Número de certificado */}
                            <div className="col-span-12 md:col-span-2">
                                <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">
                                    No. de certificado
                                </label>

                                <div className="rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm text-gray-800 dark:border-gray-600 dark:bg-gray-700 dark:text-white">
                                    {seguroDetalle?.numOperacionSafelinkSeg}
                                </div>
                            </div>

                            {/* Número de operación */}
                            <div className="col-span-12 md:col-span-3">
                                <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">
                                    No. de operación
                                </label>

                                <div className="rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm text-gray-800 dark:border-gray-600 dark:bg-gray-700 dark:text-white">
                                    {seguroDetalle?.numSeguridadSafelinkSeg}
                                </div>
                            </div>

                            {/* Número de operación */}
                            <div className="col-span-12 md:col-span-2">
                                <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">
                                    Estatus
                                </label>

                                <div className="flex h-[42px] items-center">
                                    <span className={`rounded-full bg-${statusColorMapping[Number(seguroDetalle?.idEstatusSeg)]} px-3 py-1 text-sm font-medium text-white`}>
                                        {
                                            statusOptions[Number(seguroDetalle?.idEstatusSeg)]
                                        }
                                    </span>
                                </div>
                            </div>

                        </div>
                    </div>
                </div>


                {/* INFORMACIÓN DEL PROVEEDOR */}
                <div className="col-span-12 lg:col-span-6">
                    <div className="h-full rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800">

                        <div className="mb-5 flex items-center gap-3 border-b border-gray-200 pb-4 dark:border-gray-700">

                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-amber-100">
                                    <Icon
                                        icon={'mdi:office-building-outline'}
                                        className="text-[26px] text-[rgb(244,114,36)] "
                                    />
                                </div>
                            </div>

                            <div>
                                <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
                                    Información del proveedor
                                </h3>
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    Importes correspondientes al proveedor
                                </p>
                            </div>
                        </div>

                        <div className="space-y-3">

                            {/* Subtotal proveedor */}
                            <div className="flex items-center justify-between rounded-lg bg-gray-50 px-4 py-2 dark:bg-gray-700/50">
                                <span className="text-sm text-gray-600 dark:text-gray-300">
                                    Subtotal
                                </span>

                                <span className="font-semibold text-gray-800 dark:text-white">
                                    {formatearComoPesos(Number(seguroDetalle?.subtotalProveedorSeg))}
                                </span>
                            </div>

                            {/* IVA proveedor */}
                            <div className="flex items-center justify-between rounded-lg bg-gray-50 px-4 py-2 dark:bg-gray-700/50">
                                <span className="text-sm text-gray-600 dark:text-gray-300">
                                    IVA
                                </span>

                                <span className="font-semibold text-gray-800 dark:text-white">
                                    {formatearComoPesos(Number(seguroDetalle?.ivaTotalProveedorSeg))}
                                </span>
                            </div>

                            {/* Total proveedor */}
                            <div className="flex items-center justify-between rounded-lg bg-blue-50 px-4 py-4 dark:bg-blue-900/20">
                                <span className="font-semibold text-blue-700 dark:text-blue-300">
                                    Total proveedor
                                </span>

                                <span className="text-lg font-bold text-blue-700 dark:text-blue-300">
                                    {formatearComoPesos(Number(seguroDetalle?.totalProveedorSeg))}
                                </span>
                            </div>

                        </div>
                    </div>
                </div>


                {/* INFORMACIÓN DEL CLIENTE */}
                <div className="col-span-12 lg:col-span-6">
                    <div className="h-full rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800">

                        <div className="mb-5 flex items-center gap-3 border-b border-gray-200 pb-4 dark:border-gray-700">
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-amber-100">
                                    <Icon
                                        icon={'mdi:account-outline'}
                                        className="text-[26px] text-[rgb(244,114,36)] "
                                    />
                                </div>
                            </div>

                            <div>
                                <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
                                    Información del cliente
                                </h3>
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    Importes y datos de facturación
                                </p>
                            </div>
                        </div>

                        <div className="space-y-3">

                            {/* Prima del seguro y monitoreo satelital como concepto adicional */}
                            {llevaMonitoreoSatelital && (
                                <>
                                    <div className="flex items-center justify-between rounded-lg bg-gray-50 px-4 py-2 dark:bg-gray-700/50">
                                        <span className="text-sm text-gray-600 dark:text-gray-300">
                                            Seguro
                                        </span>

                                        <span className="font-semibold text-gray-800 dark:text-white">
                                            {formatearComoPesos(estaCalculado ? subtotalCliente - costoMonitoreoSatelital : 0)}
                                        </span>
                                    </div>

                                    <div className="flex items-center justify-between rounded-lg border border-amber-200 bg-amber-50 px-4 py-2 dark:border-amber-700 dark:bg-amber-900/20">
                                        <span className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-200">
                                            <Icon icon="mdi:satellite-variant" width={18} className="text-[rgb(244,114,36)]" />
                                            Monitoreo satelital (más IVA)
                                            {!estaCalculado && (
                                                <span className="text-xs text-gray-500">· se suma al calcular</span>
                                            )}
                                        </span>

                                        <span className="font-semibold text-gray-800 dark:text-white">
                                            {formatearComoPesos(costoMonitoreoSatelital)}
                                        </span>
                                    </div>
                                </>
                            )}

                            {/* Subtotal cliente */}
                            <div className="flex items-center justify-between rounded-lg bg-gray-50 px-4 py-2 dark:bg-gray-700/50">
                                <span className="text-sm text-gray-600 dark:text-gray-300">
                                    Subtotal
                                </span>

                                <span className="font-semibold text-gray-800 dark:text-white">
                                    {formatearComoPesos(subtotalCliente)}
                                </span>
                            </div>

                            {/* IVA cliente */}
                            <div className="flex items-center justify-between rounded-lg bg-gray-50 px-4 py-2 dark:bg-gray-700/50">
                                <span className="text-sm text-gray-600 dark:text-gray-300">
                                    IVA
                                </span>

                                <span className="font-semibold text-gray-800 dark:text-white">
                                    {formatearComoPesos(Number(seguroDetalle?.ivaTotalClienteSeg) || 0)}
                                </span>
                            </div>

                            {/* Total cliente */}
                            <div className="flex items-center justify-between rounded-lg bg-green-50 px-4 py-4 dark:bg-green-900/20">
                                <span className="font-semibold text-green-700 dark:text-green-300">
                                    Total cliente
                                </span>

                                <span className="text-lg font-bold text-green-700 dark:text-green-300">
                                    {formatearComoPesos(Number(seguroDetalle?.totalClienteSeg) || 0)}
                                </span>
                            </div>

                        </div>
                    </div>
                </div>

            </div>

            {/* MODAL PARA AGREGAR EL CERTIFICADO EN MERCANCIA */}
            <Modal show={isModalOpenCertificadoMercancia} size="6xl" onClose={closeModalCertificadoMercancia} >
                <ModalHeader
                    icon="solar:documents-outline"
                    title='Costos del seguro'
                    description="Genera los costos del seguro."
                />
                <Modal.Body>
                    <FormCertificadoMercanciaSafe seguroDetalles={seguroDetalle} onClose={closeModalCertificadoMercancia} />
                </Modal.Body>
            </Modal>

            {/* MODAL PARA AGREGAR EL CERTIFICADO EN CONTENEDOR */}
            <Modal show={isModalOpenCertificadoContenedor} size="6xl" onClose={closeModalCertificadoContenedor} >
                <ModalHeader
                    icon="solar:documents-outline"
                    title='Costos del seguro'
                    description="Genera los costos del seguro."
                />
                <Modal.Body>
                    <FormCertificadoContenedorSafe onClose={closeModalCertificadoContenedor} />
                </Modal.Body>
            </Modal>

            {/* MODAL PARA GENERAR FACTURA*/}
            <Modal show={isFacturarModalOpen} size={'4xl'} onClose={closeModalFacturar} >
                <ModalHeader
                    icon="solar:documents-outline"
                    title='Generar factura'
                    description="Genera la factura para la solicitud."
                />
                <Modal.Body>
                    <FormFactura onCloseFactura={closeModalFacturar} />
                </Modal.Body>
            </Modal>

            {/* ALERTAS DE ACCION */}
            <GlobalAlert />

            {/* MODAL LOADING */}
            <LoadingModal loading={loading} />
        </>
    );
}

export default page;