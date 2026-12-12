"use client";
import React from "react";
import {
  createColumnHelper,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { Button } from "flowbite-react";
import {
} from "@tabler/icons-react";
import { useFacturaStore } from "../context";
import { Icon } from "@/lib/iconos";
import { tipoDataSeguro } from "../../seguros/type/type-seguro";
import { formatearComoPesos, formatToDate, formatToTime } from "@/app/api/globalFetcher";
import { PaginacionSac, TablaSac } from "@/app/components/tabla-sac/tabla-sac";
import SectionCard from "@/app/components/section-card-page/section-card";
const columnasFacturas = createColumnHelper<tipoDataSeguro>();

const tipoSeguro:{ [key: number]: string } = {
   18018: "DE CONTENEDOR",
   17980: "DE CARGA",
   18013:"DE CARGA" //DEDUCIBLE 0%
};

function page() {
  const facturasSolicitudes = useFacturaStore((s) => s.facturasSolicitudes);
  const [columnFilters, setColumnFilters] = React.useState([]);

  /* DEFINIMOS LAS COLUMNAS CON DATOS Y CABECERAS */
  const columns = [
    columnasFacturas.accessor("nomBeneficiario", {
      cell: (info) => (
        <div className={`min-w-[80px]`}>
            <h6 className="text-[11px]">{info.row.original.nomBeneficiario}</h6>
            <p className="text-[11px] card-subtitle mb-0 mt-1 flex items-center">
                {
                info.row.original.idTipoSolicitudSeg===18018
                  ? <Icon icon='ph:shipping-container-fill' className="text-base me-1" width={24} />
                  : <Icon icon='ic:baseline-local-shipping' className="text-base me-1" width={24} />
                }
                {
                tipoSeguro[Number(info.row.original.idTipoSolicitudSeg)]
                }
            </p> 
        </div>
      ),
      header: () => <div className="min-w-[80px] text-[11px]">Beneficiario</div>,
    }),
    columnasFacturas.accessor("idSeguroSafelinkSeg", {
      cell: (info) => (
        <div className={`text-center min-w-[150px]`}>
            <h6 className="text-[11px]">{info.row.original.numOperacionSafelinkSeg}</h6>
            <p className="text-[11px]">{info.row.original.numSeguridadSafelinkSeg}</p>
        </div>
      ),
      header: () => <div className="min-w-[150px] text-[11px]">Certificado</div>,
    }),
    columnasFacturas.accessor("idTipoSolicitudSeg", {
      cell: (info) => (
        info.getValue()==18018
          ? (
              <div className={`text-center min-w-[150px]`}>
                  <h6 className="text-[11px]">{info.row.original.numGuiaSeg}</h6>
                  <p className="text-[11px]">{info.row.original.numContenedorUnoSeg}</p>
              </div>
          )
          : (
              <div className={`text-center min-w-[150px]`}>
                  <h6 className="text-[11px]">{info.row.original.numGuiaSeg}</h6>
              </div>
          )
      ),
      header: () => <div className="min-w-[150px] text-[11px]">Documento|Contenedor</div>,
    }),
    columnasFacturas.accessor("nomClienteBase", {
      cell: (info) => (
        <div className={` min-w-[150px]`}>
            <h6 className="text-[11px]">{info.getValue()}</h6>
        </div>
      ),
      header: () => <div className="min-w-[150px] text-[11px]">Cliente base</div>,
    }),
    columnasFacturas.accessor("fechaAltaSeg", {
      cell: (info) => (
        <div className={`text-center min-w-[120px]`}>
          <h6 className="text-[11px]">
            {formatToDate(info.getValue())}
          </h6>
          <p className="text-[11px]">
            {formatToTime(info.getValue())}
          </p>
        </div>
      ),
      header: () => <div className="min-w-[120px] text-[11px]">Fecha creación</div>,
    }),
    columnasFacturas.accessor("totalClienteSeg", {
      cell: (info) => (
        <div className={`text-center min-w-[80px]`}>
            <h6 className="text-[11px]">{formatearComoPesos(Number(info.getValue()))}</h6>
        </div>
      ),
      header: () => <div className="min-w-[80px] text-[11px]">Total</div>,
    }),
  ]; 

  /* DEFINIMOS DATOS DE LA TABLA */
  const table = useReactTable({
      data:facturasSolicitudes,
      columns,
      filterFns: {},
      state: {
      columnFilters,
      },
      onColumnFiltersChange: (filters: any) => setColumnFilters(filters),
      getCoreRowModel: getCoreRowModel(),
      getFilteredRowModel: getFilteredRowModel(),
      getSortedRowModel: getSortedRowModel(),
      getPaginationRowModel: getPaginationRowModel(),
      /* debugTable: true,
      debugHeaders: true,
      debugColumns: false, */
  });

  return (
    <>
      {/* CUERPO DE PAGINA */}
        <SectionCard
          title="Certificados"
          description="Certificados de seguro incluidos en esta factura."
          icon="solar:shield-check-linear"
        >
          <TablaSac table={table} columnaAcciones="idFactura" />
          <PaginacionSac table={table} />
        </SectionCard>

    </>
  );
}

export default page;