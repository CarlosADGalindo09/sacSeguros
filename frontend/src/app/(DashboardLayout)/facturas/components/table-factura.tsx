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
import { tipoDataFacturaPagos } from "../../types/factura-pagos/type-factura-pagos";
import { formatearComoPesos, formatToDateTime } from "@/app/api/globalFetcher";
import { PaginacionSac, TablaSac } from "@/app/components/tabla-sac/tabla-sac";
import SectionCard from "@/app/components/section-card-page/section-card";
const columnasFacturas = createColumnHelper<tipoDataFacturaPagos>();

function page() {
  const facturasSolicitudes = useFacturaStore((s) => s.facturasSolicitudes);
  const [columnFilters, setColumnFilters] = React.useState([]);

  /* DEFINIMOS LAS COLUMNAS CON DATOS Y CABECERAS */
  const columns = [
    columnasFacturas.accessor("folioLocalF", {
      cell: (info) => (
        <div className={`text-center min-w-[80px]`}>
            <h6 className="text-[11px]">{info.row.original.serieLocalF+'- '+info.row.original.folioLocalF}</h6>
            
            <p className="text-[11px] card-subtitle mb-0 mt-1 flex items-center">
               {formatToDateTime(info.row.original.fechaAltaF)}
            </p> 
        </div>
      ),
      header: () => <div className="min-w-[80px] text-[11px]">Folio</div>,
    }),
    columnasFacturas.accessor("totalF", {
      cell: (info) => (
        <div className={`text-center min-w-[100px]`}>
            <h6 className="text-[11px]">{formatearComoPesos(Number(info.getValue()))}</h6>
            <p className="text-[11px]">{info.row.original.metodoPagoF}</p>
        </div>
      ),
      header: () => <div className="min-w-[100px] text-[11px]">Total</div>,
    }),
    columnasFacturas.accessor("pagoFP", {
      cell: (info) => (
        <div className={` min-w-[60px]`}>
            <h6 className="text-[11px]">{formatearComoPesos(Number(info.getValue()))}</h6>
        </div>
      ),
      header: () => <div className="min-w-[60px] text-[11px]">Abono</div>,
    }),
    columnasFacturas.accessor("nomClienteBase", {
      cell: (info) => (
        <div className={` min-w-[150px]`}>
            <h6 className="text-[11px]">{info.getValue()}</h6>
        </div>
      ),
      header: () => <div className="min-w-[150px] text-[11px]">Cliente base</div>,
    }),
    columnasFacturas.accessor("nomCliente", {
      cell: (info) => (
        <div className={`min-w-[250px]`}>
            <h6 className="text-[11px]">{info.getValue()}</h6>
            <p className="text-[11px]">{info.row.original.rfcC}</p>
        </div>
      ),
      header: () => <div className="min-w-[250px] text-[11px]">Cliente</div>,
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
          title="Facturas"
          description="Facturas relacionadas con este documento."
          icon="solar:bill-list-linear"
        >
          <TablaSac table={table} columnaAcciones="idFactura" />
          <PaginacionSac table={table} />
        </SectionCard>

    </>
  );
}

export default page;