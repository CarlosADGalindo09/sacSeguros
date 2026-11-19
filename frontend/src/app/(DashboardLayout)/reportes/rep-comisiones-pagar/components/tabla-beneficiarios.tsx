"use client";

import React, { useMemo } from "react";
import {
  createColumnHelper,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { Icon } from "@iconify/react";
import { PaginacionSac, TablaSac } from "@/app/components/tabla-sac/tabla-sac";
import { formatearComoPesos } from "@/app/api/globalFetcher";
import { EtiquetaTipoBeneficiario } from "./combo-beneficiarios";
import { tipoFilaComision } from "./tabla-comisiones";
import { tipoDataResumenBeneficiario } from "../type/type-comisiones-pagar";

//DISTRIBUIDOR / COMISIONISTA CON SUS SOLICITUDES Y TOTALES (VISTA CUANDO SE CALCULA PARA VARIOS)
export interface tipoGrupoBeneficiario {
  clave: string;
  beneficiario: tipoDataResumenBeneficiario;
  filas: tipoFilaComision[];
  totalProveedor: number;
  //UTILIDAD DE SAC DE LOS SEGUROS DE ESTA PERSONA (DESPUES DE PAGAR AL PROVEEDOR Y LAS COMISIONES DEL SEGURO)
  totalSac: number;
}

const columnasBeneficiario = createColumnHelper<tipoGrupoBeneficiario>();

interface TablaBeneficiariosProps {
  grupos: tipoGrupoBeneficiario[];
  onVerSolicitudes: (grupo: tipoGrupoBeneficiario) => void;
}

export function TablaBeneficiarios({ grupos, onVerSolicitudes }: TablaBeneficiariosProps) {
  const columns = useMemo(() => [
    columnasBeneficiario.accessor((grupo) => grupo.beneficiario.nombre, {
      id: "nombre",
      cell: (info) => (
        <div className="flex min-w-[220px] flex-col items-start gap-1">
          <p className="text-[12px] font-semibold text-gray-900">{info.getValue()}</p>
          <EtiquetaTipoBeneficiario tipo={info.row.original.beneficiario.tipo} />
        </div>
      ),
      header: () => <div className="min-w-[220px] text-[13px]">Distribuidor / Comisionista</div>,
    }),
    columnasBeneficiario.accessor((grupo) => grupo.beneficiario.totalSolicitudes, {
      id: "totalSolicitudes",
      cell: (info) => <p className="min-w-[110px] text-center text-sm font-semibold text-gray-900">{info.getValue()}</p>,
      header: () => <div className="min-w-[110px] text-center text-[13px]">Solicitudes</div>,
    }),
    columnasBeneficiario.accessor((grupo) => grupo.beneficiario.totalComision, {
      id: "totales",
      cell: (info) => {
        const grupo = info.row.original;
        return (
          <div className="min-w-[200px] text-[12px]">
            <div className="flex justify-between gap-3 font-semibold text-gray-900">
              <span>Proveedor</span>
              <span>{formatearComoPesos(grupo.totalProveedor)}</span>
            </div>
            <div className="flex justify-between gap-3 font-semibold text-[rgb(244,114,36)]">
              <span>SAC</span>
              <span>{formatearComoPesos(grupo.totalSac)}</span>
            </div>
            <div className="flex justify-between gap-3 font-bold text-blue-700">
              <span>Comisión</span>
              <span>{formatearComoPesos(info.getValue())}</span>
            </div>
          </div>
        );
      },
      header: () => <div className="min-w-[200px] text-[13px]">Totales</div>,
    }),
    columnasBeneficiario.accessor("clave", {
      cell: (info) => (
        <div className="flex w-[90px] items-center justify-center">
          <button onClick={() => onVerSolicitudes(info.row.original)} className="text-gray-900 hover:text-primary" title="Ver solicitudes">
            <Icon icon="solar:document-text-bold" className="text-base" width={24} />
          </button>
        </div>
      ),
      header: () => <div className="w-[90px] text-center text-[13px]">Acciones</div>,
      enableSorting: false,
    }),
  ], [onVerSolicitudes]);

  const table = useReactTable({
    data: grupos,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  return (
    <>
      <TablaSac table={table} columnaAcciones="clave" mensajeVacio="Ningún distribuidor o comisionista tiene comisiones pendientes en el rango seleccionado." />
      <PaginacionSac table={table} />
    </>
  );
}
