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
import { tipoDataSolicitudComision } from "../type/type-comisiones-pagar";

//SOLICITUD CON LA COMISION QUE SE MUESTRA EN LA FILA (LA TOTAL O LA DE UN SOLO DISTRIBUIDOR/COMISIONISTA)
export interface tipoFilaComision extends tipoDataSolicitudComision {
  comisionFila: number;
}

const columnasComision = createColumnHelper<tipoFilaComision>();

//"AAAA-MM-DD HH:MM:SS" -> "DD/MM/AAAA HH:MM" SIN PASAR POR Date (EVITA CAMBIOS DE ZONA HORARIA)
export const formatearFechaHora = (fecha: string | null) => {
  if (!fecha) return "—";
  const [dia, hora = ""] = fecha.split(" ");
  return `${dia.split("-").reverse().join("/")} ${hora.slice(0, 5)}`.trim();
};

export const COLOR_TIPO_SOLICITUD: Record<number, string> = {
  17980: "text-blue-700",
  18013: "text-emerald-700",
  18018: "text-[rgb(244,114,36)]",
};

interface TablaComisionesProps {
  filas: tipoFilaComision[];
  tamanosPagina?: number[];
}

export function TablaComisiones({ filas, tamanosPagina }: TablaComisionesProps) {
  const columns = useMemo(() => [
    columnasComision.accessor("fechaCertificado", {
      cell: (info) => {
        const solicitud = info.row.original;
        return (
          <div className="min-w-[150px]">
            <p className={`text-[12px] font-bold ${COLOR_TIPO_SOLICITUD[solicitud.idTipoSolicitudSeg] ?? "text-gray-900"}`}>{solicitud.tipoSolicitud}</p>
            <p className="text-[11px] text-gray-900">{formatearFechaHora(info.getValue())}</p>
          </div>
        );
      },
      header: () => <div className="min-w-[150px] text-[13px]">Solicitud / Fecha</div>,
    }),
    columnasComision.accessor((solicitud) => (solicitud.idTipoSolicitudSeg === 18018 ? solicitud.subtotalClienteSeg : solicitud.costoMercanciaMxnSeg), {
      id: "montoBase",
      cell: (info) => {
        const solicitud = info.row.original;
        if (solicitud.idTipoSolicitudSeg === 18018) {
          return (
            <div className="min-w-[150px] text-right">
              <p className="text-[12px] font-semibold text-gray-900">{formatearComoPesos(solicitud.subtotalClienteSeg)}</p>
              <p className="text-[11px] text-gray-900">{solicitud.tipoContenedor ?? "—"}</p>
            </div>
          );
        }
        return (
          <div className="min-w-[150px] text-right">
            <p className="text-[12px] font-semibold text-gray-900">{formatearComoPesos(solicitud.costoMercanciaMxnSeg)}</p>
            <p className="text-[11px] text-gray-900">
              Cuota {solicitud.cuotaAsignadaClienteSeg}%{solicitud.isCuotaMinimaSeg ? " · cuota mínima" : ""}
            </p>
          </div>
        );
      },
      header: () => <div className="min-w-[150px] text-right text-[13px]">Suma asegurada / Contenedor</div>,
    }),
    columnasComision.accessor("numOperacionSafelinkSeg", {
      cell: (info) => (
        <div className="min-w-[130px]">
          <p className="text-[12px] font-semibold text-gray-900">{info.getValue() ?? "—"}</p>
          <p className="text-[11px] text-gray-900">{info.row.original.numSeguridadSafelinkSeg ?? "—"}</p>
        </div>
      ),
      header: () => <div className="min-w-[130px] text-[13px]">Certificado</div>,
    }),
    columnasComision.accessor("nomCliente", {
      cell: (info) => (
        <div className="min-w-[200px]">
          <p className="text-[12px] font-semibold text-gray-900">{info.getValue()}</p>
          <p className="text-[11px] text-gray-900">{info.row.original.rfcC}</p>
          <p className="text-[11px] text-gray-900">{info.row.original.nomClienteBase ?? "—"}</p>
        </div>
      ),
      header: () => <div className="min-w-[200px] text-[13px]">Cliente</div>,
    }),
    columnasComision.accessor("comisionFila", {
      cell: (info) => {
        const solicitud = info.row.original;
        return (
          <div className="min-w-[190px] text-[12px]">
            <div className="flex justify-between gap-3 font-semibold text-gray-900">
              <span>Proveedor</span>
              <span>{formatearComoPesos(solicitud.subtotalProveedorSeg)}</span>
            </div>
            <div className="flex justify-between gap-3 font-semibold text-[rgb(244,114,36)]">
              <span>SAC</span>
              <span>{formatearComoPesos(solicitud.utilidadSac)}</span>
            </div>
            <div className="flex justify-between gap-3 font-bold text-blue-700">
              <span>Comisión</span>
              <span>{formatearComoPesos(info.getValue())}</span>
            </div>
          </div>
        );
      },
      header: () => <div className="min-w-[190px] text-[13px]">Totales</div>,
    }),
  ], []);

  const table = useReactTable({
    data: filas,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  return (
    <>
      <TablaSac table={table} columnaAcciones={null} mensajeVacio="No hay comisiones pendientes de pagar en el rango seleccionado." />
      <PaginacionSac table={table} tamanosPagina={tamanosPagina} />
    </>
  );
}
