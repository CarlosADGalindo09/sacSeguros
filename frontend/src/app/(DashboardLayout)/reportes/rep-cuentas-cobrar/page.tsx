"use client";
import { useShallow } from 'zustand/react/shallow';
import React, { useEffect, useMemo, useState } from "react";
import {
  createColumnHelper,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { Badge, Modal } from "flowbite-react";
import { Icon } from "@/lib/iconos";
import SectionCard from "@/app/components/section-card-page/section-card";
import { BusquedaRapidaSac, ColumnaFiltro, FiltrosSac, coincideBusqueda } from "@/app/components/tabla-sac/filtro-sac";
import { PaginacionSac, TablaSac } from "@/app/components/tabla-sac/tabla-sac";
import ModalHeader from "@/app/components/modal-header/modal-header";
import LoadingModal from "@/app/components/modal-loading/modal-loading";
import GlobalAlert from "@/hooks/globalAlert";
import { formatearComoPesos } from "@/app/api/globalFetcher";
import { useHomeStore } from "../../home/context";
import { useCuentaCobrarStore } from "./context";
import { tipoDataCuentaCobrar } from "./type/type-cuenta-cobrar";
import TablaFacturasPendientes from "./components/tabla-facturas-pendientes";
import FormEnviarEstadoCuenta from "./components/form-enviar-estado-cuenta";

const columnasCuentas = createColumnHelper<tipoDataCuentaCobrar>();

function CuentasCobrarPage() {
  const { cuentas, facturasCliente, getCuentas, getFacturasCliente } = useCuentaCobrarStore(useShallow((s) => ({ cuentas: s.cuentas, facturasCliente: s.facturasCliente, getCuentas: s.getCuentas, getFacturasCliente: s.getFacturasCliente })));
  const loading = useHomeStore((s) => s.loading);

  const [busquedaRapida, setBusquedaRapida] = useState("");
  const [cuentaFacturas, setCuentaFacturas] = useState<tipoDataCuentaCobrar | null>(null);
  const [cuentaCorreo, setCuentaCorreo] = useState<tipoDataCuentaCobrar | null>(null);

  useEffect(() => {
    getCuentas();
  }, [getCuentas]);

  const abrirFacturas = async (cuenta: tipoDataCuentaCobrar) => {
    if (await getFacturasCliente(cuenta.idCliente)) {
      setCuentaFacturas(cuenta);
    }
  };

  const columns = useMemo(() => [
    columnasCuentas.accessor("nomCliente", {
      cell: (info) => (
        <div className="min-w-[180px]">
          <h6 className="text-[12px] font-semibold">{info.getValue()}</h6>
          <p className="text-[11px] text-gray-500">{info.row.original.rfcC}</p>
        </div>
      ),
      header: () => <div className="min-w-[150px] text-[13px]">Cliente / RFC</div>,
    }),
    columnasCuentas.accessor("nomClienteBase", {
      cell: (info) => (
        <div className="min-w-[180px]">
          <h6 className="text-[12px]">{info.getValue() || "—"}</h6>
          <p className="text-[11px] text-gray-500">{info.row.original.correoC || "Sin correo"}</p>
        </div>
      ),
      header: () => <div className="min-w-[150px] text-[13px]">Cliente base / Correo</div>,
    }),
    columnasCuentas.accessor("facturasPendientes", {
      cell: (info) => (
        <div className="flex min-w-[120px] flex-col items-center gap-1">
          <span className="text-sm font-semibold">{info.getValue()}</span>
          {info.row.original.facturasVencidas > 0 && (
            <Badge color="lighterror">{info.row.original.facturasVencidas} vencida{info.row.original.facturasVencidas === 1 ? "" : "s"}</Badge>
          )}
        </div>
      ),
      header: () => <div className="min-w-[120px] text-center text-[13px]">Facturas pendientes</div>,
    }),
    columnasCuentas.accessor("montoPendiente", {
      cell: (info) => <p className="min-w-[140px] text-right text-sm font-semibold">{formatearComoPesos(info.getValue())}</p>,
      header: () => <div className="min-w-[140px] text-right text-[13px]">Pendiente (con IVA)</div>,
    }),
    columnasCuentas.accessor("idCliente", {
      cell: (info) => (
        <div className="flex w-[110px] items-center justify-center gap-1">
          <button onClick={() => abrirFacturas(info.row.original)} className="hover:text-primary mr-2" title="Ver facturas pendientes">
            <Icon icon="solar:document-text-bold" className="text-base me-1" width={24} />
          </button>
          <button onClick={() => setCuentaCorreo(info.row.original)} className="hover:text-primary" title="Enviar estado de cuenta por correo">
            <Icon icon="ic:baseline-email" className="text-base me-1" width={24} />
          </button>
        </div>
      ),
      header: () => <div className="w-[110px] text-center text-[13px]">Acciones</div>,
      enableSorting: false,
    }),
  ], []);

  //BUSQUEDA RAPIDA EN CLIENTE, RFC, CORREO Y CLIENTE BASE
  const filteredData = useMemo(
    () => cuentas.filter((cuenta) => coincideBusqueda(busquedaRapida, [cuenta.nomCliente, cuenta.rfcC, cuenta.correoC, cuenta.nomClienteBase])),
    [cuentas, busquedaRapida],
  );

  const totalPendiente = useMemo(() => filteredData.reduce((total, cuenta) => total + cuenta.montoPendiente, 0), [filteredData]);

  const table = useReactTable({
    data: filteredData,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  return (
    <>
      <SectionCard
        title="Cuentas por cobrar"
        description="Clientes con facturas pendientes de pago."
        icon="solar:wallet-money-outline"
        actions={
          <div className="text-right">
            <p className="text-[11px] uppercase tracking-wide text-gray-500">Total por cobrar</p>
            <p className="text-base font-bold text-[rgb(244,114,36)]">{formatearComoPesos(totalPendiente)}</p>
          </div>
        }
      >
        <FiltrosSac>
          <ColumnaFiltro>
            <BusquedaRapidaSac
              value={busquedaRapida}
              onChange={setBusquedaRapida}
              placeholder="Buscar por cliente, RFC, correo o cliente base"
            />
          </ColumnaFiltro>
        </FiltrosSac>

        <TablaSac table={table} columnaAcciones="idCliente" mensajeVacio="No hay clientes con facturas pendientes de pago." />
        <PaginacionSac table={table} onRefresh={() => getCuentas()} />
      </SectionCard>

      {/* MODAL DE FACTURAS PENDIENTES DEL CLIENTE */}
      <Modal show={!!cuentaFacturas} size="5xl" onClose={() => setCuentaFacturas(null)}>
        <ModalHeader
          icon="solar:document-text-outline"
          title={`Facturas pendientes · ${cuentaFacturas?.nomCliente ?? ""}`}
          description="Facturas pendientes de pago con su saldo y fecha de vencimiento."
        />
        <Modal.Body>
          <TablaFacturasPendientes facturas={facturasCliente} />
        </Modal.Body>
      </Modal>

      {/* MODAL PARA ENVIAR EL ESTADO DE CUENTA POR CORREO */}
      <Modal show={!!cuentaCorreo} size="2xl" onClose={() => setCuentaCorreo(null)}>
        <ModalHeader
          icon="solar:letter-outline"
          title="Enviar estado de cuenta"
          description="Se envía al correo del cliente y a los correos que agregues."
        />
        <Modal.Body>
          {cuentaCorreo && (
            //key: REINICIA LOS CORREOS AGREGADOS AL CAMBIAR DE CLIENTE
            <FormEnviarEstadoCuenta key={cuentaCorreo.idCliente} cuenta={cuentaCorreo} onClose={() => setCuentaCorreo(null)} />
          )}
        </Modal.Body>
      </Modal>

      <GlobalAlert />
      <LoadingModal loading={loading} />
    </>
  );
}

export default CuentasCobrarPage;
