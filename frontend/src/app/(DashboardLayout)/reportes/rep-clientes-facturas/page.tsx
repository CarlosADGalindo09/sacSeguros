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
import SectionCard from "@/app/components/section-card-page/section-card";
import { ColumnaFiltro, FiltrosSac, SelectFiltroSac } from "@/app/components/tabla-sac/filtro-sac";
import { RangoFechasSac } from "@/app/components/tabla-sac/rango-fechas-sac";
import { PaginacionSac, TablaSac } from "@/app/components/tabla-sac/tabla-sac";
import LoadingModal from "@/app/components/modal-loading/modal-loading";
import GlobalAlert from "@/hooks/globalAlert";
import { formatearComoPesos } from "@/app/api/globalFetcher";
import { useHomeStore } from "../../home/context";
import { useReporteClienteStore } from "./context";
import { tipoDataReporteCliente, tipoEstatusReporteCliente } from "./type/type-reporte-cliente";

const columnasReporte = createColumnHelper<tipoDataReporteCliente>();

const OPCIONES_ESTATUS: { valor: tipoEstatusReporteCliente; texto: string }[] = [
  { valor: "todas", texto: "Todas las facturas" },
  { valor: "pagadas", texto: "Pagadas" },
  { valor: "pendientes", texto: "No pagadas" },
];

//FECHA LOCAL EN AAAA-MM-DD (toISOString LA PASARIA A UTC Y PODRIA CAMBIAR EL DIA)
const aTextoFecha = (fecha: Date) =>
  `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, "0")}-${String(fecha.getDate()).padStart(2, "0")}`;

function ReporteClientesPage() {
  const { clientes, getReporteClientes } = useReporteClienteStore(useShallow((s) => ({ clientes: s.clientes, getReporteClientes: s.getReporteClientes })));
  const loading = useHomeStore((s) => s.loading);

  const [estatus, setEstatus] = useState<tipoEstatusReporteCliente>("todas");
  const [fechaDesde, setFechaDesde] = useState<Date | null>(null);
  const [fechaHasta, setFechaHasta] = useState<Date | null>(null);

  //SOLO SE CONSULTA CON EL RANGO COMPLETO O SIN RANGO (MIENTRAS SE ELIGE LA SEGUNDA FECHA NO)
  const rangoCompleto = (!fechaDesde && !fechaHasta) || (!!fechaDesde && !!fechaHasta);

  const consultar = () => {
    getReporteClientes({
      estatus,
      fechaDesde: fechaDesde ? aTextoFecha(fechaDesde) : undefined,
      fechaHasta: fechaHasta ? aTextoFecha(fechaHasta) : undefined,
    });
  };

  //AL ENTRAR SE CARGAN TODAS LAS FACTURAS (PAGADAS Y NO PAGADAS) DE CADA CLIENTE
  useEffect(() => {
    if (rangoCompleto) consultar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estatus, fechaDesde, fechaHasta]);

  const columns = useMemo(() => [
    columnasReporte.accessor("nomCliente", {
      cell: (info) => <p className="min-w-[200px] text-[12px] font-semibold">{info.getValue()}</p>,
      header: () => <div className="min-w-[200px] text-[13px]">Cliente</div>,
    }),
    columnasReporte.accessor("rfcC", {
      cell: (info) => <p className="min-w-[120px] text-[12px]">{info.getValue()}</p>,
      header: () => <div className="min-w-[120px] text-[13px]">RFC</div>,
    }),
    columnasReporte.accessor("cantidadFacturas", {
      cell: (info) => <p className="min-w-[110px] text-center text-sm font-semibold">{info.getValue()}</p>,
      header: () => <div className="min-w-[110px] text-center text-[13px]">Facturas</div>,
    }),
    columnasReporte.accessor("montoFacturado", {
      cell: (info) => <p className="min-w-[150px] text-right text-sm font-semibold">{formatearComoPesos(info.getValue())}</p>,
      header: () => <div className="min-w-[150px] text-right text-[13px]">Monto facturado (con IVA)</div>,
    }),
  ], []);

  const totales = useMemo(
    () => clientes.reduce((total, cliente) => ({ facturas: total.facturas + cliente.cantidadFacturas, monto: total.monto + cliente.montoFacturado }), { facturas: 0, monto: 0 }),
    [clientes],
  );

  const table = useReactTable({
    data: clientes,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  return (
    <>
      <SectionCard
        title="Reporte de clientes"
        description="Cantidad de facturas y monto facturado por cliente."
        icon="solar:users-group-rounded-outline"
        actions={
          <div className="text-right">
            <p className="text-[11px] uppercase tracking-wide text-gray-500">{totales.facturas} facturas</p>
            <p className="text-base font-bold text-[rgb(244,114,36)]">{formatearComoPesos(totales.monto)}</p>
          </div>
        }
      >
        <FiltrosSac>
          <ColumnaFiltro>
            <RangoFechasSac
              desde={fechaDesde}
              hasta={fechaHasta}
              onChange={(desde, hasta) => {
                setFechaDesde(desde);
                setFechaHasta(hasta);
              }}
            />
          </ColumnaFiltro>
          <ColumnaFiltro>
            <SelectFiltroSac
              id="estatusFacturas"
              value={estatus}
              onChange={(valor) => setEstatus(valor as tipoEstatusReporteCliente)}
              opciones={OPCIONES_ESTATUS}
            />
          </ColumnaFiltro>
        </FiltrosSac>

        <TablaSac table={table} columnaAcciones={null} mensajeVacio="No hay facturas con los filtros seleccionados." />
        <PaginacionSac table={table} onRefresh={() => rangoCompleto && consultar()} />
      </SectionCard>

      <GlobalAlert />
      <LoadingModal loading={loading} />
    </>
  );
}

export default ReporteClientesPage;
