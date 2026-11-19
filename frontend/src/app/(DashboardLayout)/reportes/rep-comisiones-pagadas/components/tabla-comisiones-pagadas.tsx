"use client";

import React, { useMemo } from "react";
import {
  createColumnHelper,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { PaginacionSac, TablaSac } from "@/app/components/tabla-sac/tabla-sac";
import { formatearComoPesos } from "@/app/api/globalFetcher";
import { EtiquetaTipoBeneficiario } from "../../rep-comisiones-pagar/components/combo-beneficiarios";
import { COLOR_TIPO_SOLICITUD, formatearFechaHora } from "../../rep-comisiones-pagar/components/tabla-comisiones";
import { tipoDataComisionPagada } from "../type/type-comisiones-pagadas";

const columnasPago = createColumnHelper<tipoDataComisionPagada>();

export function TablaComisionesPagadas({ pagos }: { pagos: tipoDataComisionPagada[] }) {
  const columns = useMemo(() => [
    columnasPago.accessor("fechaPago", {
      cell: (info) => (
        <div className="min-w-[140px]">
          <p className="text-[12px] font-semibold text-gray-900">{formatearFechaHora(info.getValue())}</p>
          <p className="text-[11px] text-gray-900">{info.row.original.nomUsuario ?? "—"}</p>
        </div>
      ),
      header: () => <div className="min-w-[140px] text-[13px]">Fecha de pago / Usuario</div>,
    }),
    columnasPago.accessor("nombre", {
      cell: (info) => (
        <div className="flex min-w-[200px] flex-col items-start gap-1">
          <p className="text-[12px] font-semibold text-gray-900">{info.getValue()}</p>
          <EtiquetaTipoBeneficiario tipo={info.row.original.tipo} />
        </div>
      ),
      header: () => <div className="min-w-[200px] text-[13px]">Distribuidor / Comisionista</div>,
    }),
    columnasPago.accessor("fechaCertificado", {
      cell: (info) => {
        const pago = info.row.original;
        return (
          <div className="min-w-[150px]">
            <p className={`text-[12px] font-bold ${COLOR_TIPO_SOLICITUD[pago.idTipoSolicitudSeg] ?? "text-gray-900"}`}>
              {pago.tipoSolicitud}{pago.tipoContenedor ? ` · ${pago.tipoContenedor}` : ""}
            </p>
            <p className="text-[11px] text-gray-900">{formatearFechaHora(info.getValue())}</p>
          </div>
        );
      },
      header: () => <div className="min-w-[150px] text-[13px]">Solicitud / Fecha</div>,
    }),
    columnasPago.accessor("numOperacionSafelinkSeg", {
      cell: (info) => (
        <div className="min-w-[130px]">
          <p className="text-[12px] font-semibold text-gray-900">{info.getValue() ?? "—"}</p>
          <p className="text-[11px] text-gray-900">{info.row.original.numSeguridadSafelinkSeg ?? "—"}</p>
        </div>
      ),
      header: () => <div className="min-w-[130px] text-[13px]">Certificado</div>,
    }),
    columnasPago.accessor("nomCliente", {
      cell: (info) => (
        <div className="min-w-[200px]">
          <p className="text-[12px] font-semibold text-gray-900">{info.getValue()}</p>
          <p className="text-[11px] text-gray-900">{info.row.original.rfcC}</p>
          <p className="text-[11px] text-gray-900">{info.row.original.nomClienteBase ?? "—"}</p>
        </div>
      ),
      header: () => <div className="min-w-[200px] text-[13px]">Cliente</div>,
    }),
    columnasPago.accessor("comision", {
      cell: (info) => (
        <p className="min-w-[110px] text-right text-[12px] font-bold text-blue-700">{formatearComoPesos(info.getValue())}</p>
      ),
      header: () => <div className="min-w-[110px] text-right text-[13px]">Comisión pagada</div>,
    }),
  ], []);

  const table = useReactTable({
    data: pagos,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  return (
    <>
      <TablaSac table={table} columnaAcciones={null} mensajeVacio="No hay comisiones pagadas en el rango seleccionado." />
      <PaginacionSac table={table} />
    </>
  );
}
