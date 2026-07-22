"use client";
import React, { useEffect, useState } from "react";
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { Button } from "flowbite-react";
import {
  IconChevronLeft,
  IconChevronRight,
  IconChevronsLeft,
  IconChevronsRight,
} from "@tabler/icons-react";
import { useFacturaStore } from "../context";
import { Icon } from "@iconify/react/dist/iconify.js";
import { tipoDataSeguro } from "../../seguros/type/type-seguro";
import { formatearComoPesos, formatToDate, formatToDateTime, formatToTime } from "@/app/api/globalFetcher";
import { useSessionStore } from "@/app/auth/context";
const columnasFacturas = createColumnHelper<tipoDataSeguro>();

const tipoSeguro:{ [key: number]: string } = {
   1: "DE CARGA",
   2: "DE CONTENEDOR",
   18018: "DE CONTENEDOR",
   17980: "DE CARGA",
   18013:"DE CARGA" //DEDUCIBLE 0%
};

function page() {
  const {facturasSolicitudes}=useFacturaStore();
  const [columnFilters, setColumnFilters] = React.useState([]);
  const {user}=useSessionStore();
  const userNew=JSON.parse(user);

  /* DEFINIMOS LAS COLUMNAS CON DATOS Y CABECERAS */
  const columns = [
    columnasFacturas.accessor("nomBeneficiario", {
      cell: (info) => (
        <div className={`text-center min-w-[80px]`}>
            <h6 className="text-[11px]">{info.row.original.nomBeneficiario}</h6>
            <p className="text-[11px] card-subtitle mb-0 mt-1 flex items-center">
                {
                info.row.original.idTipoSolicitudSeg===2
                    ? <Icon icon='ph:shipping-container-fill' className="text-base me-1" width={24} />
                    : info.row.original.idTipoSolicitudSeg===18018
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
    columnasFacturas.accessor("idSeguroSafeLinkSeg", {
      cell: (info) => (
        <div className={`text-center min-w-[150px]`}>
            <h6 className="text-[11px]">{info.row.original.numOperacionSafeLinkSeg}</h6>
            <p className="text-[11px]">{info.row.original.numSeguridadSafeLinkSeg}</p>
        </div>
      ),
      header: () => <div className="min-w-[150px] text-[11px]">Certificado</div>,
    }),
    columnasFacturas.accessor("idTipoSolicitudSeg", {
      cell: (info) => (
        info.getValue()==2 || info.getValue()==18018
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
      {/* <TitleIconCard title="Seguros" onDownload={handleDownload} > */}
        <div className="border rounded-xl border-ld overflow-hidden bg-white shadow-sm">
          <div className="flex justify-between items-center border-b border-ld px-6 py-4">
            <h5 className="text-xl font-semibold">Facturas</h5>
          </div>
          
          {/* <div className="p-5 bg-gray-100 border-b">
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
                    <div className="w-full">
                      <Input
                          id="folioLocalF"
                          type="text"
                          name="folioLocalF"
                          placeholder="Folio"
                          value={filters.folioLocalF}
                          onChange={(e) => setFilters(prev => ({ ...prev, folioLocalF: e.target.value }))}
                          className="form-control-input"

                      />
                  </div>
                  <div className="w-full">
                      <input
                          id="fechaAltaF"
                          type="date"
                          name="fechaAltaF"
                          placeholder="Fecha"
                          value={filters.fechaAltaF}
                          onChange={(e) => setFilters(prev => ({ ...prev, fechaAltaF: e.target.value }))}
                          className="form-control-input"
                      />
                  </div>
                  <div className="w-full">
                      <input
                          id="nomClienteBase"
                          type="text"
                          name="nomClienteBase"
                          placeholder="Cliente base"
                          value={filters.nomClienteBase}
                          onChange={(e) => setFilters(prev => ({ ...prev, nomClienteBase: e.target.value }))}
                          className="form-control-input"
                      />
                  </div>
                  <div className="w-full">
                      <input
                          id="nomCliente"
                          type="text"
                          name="nomCliente"
                          placeholder="Cliente"
                          value={filters.nomCliente}
                          onChange={(e) => setFilters(prev => ({ ...prev, nomCliente: e.target.value }))}
                          className="form-control-input"
                      />
                  </div>
                  <div className="w-full">
                      <input
                          id="numOperacionSafeLinkSeg"
                          type="text"
                          name="numOperacionSafeLinkSeg"
                          placeholder="Certificado"
                          value={filters.numOperacionSafeLinkSeg}
                          onChange={(e) => setFilters(prev => ({ ...prev, numOperacionSafeLinkSeg: e.target.value }))}
                          className="form-control-input"
                      />
                  </div>
              </div>
          </div> */}
          <div className="overflow-x-auto relative max-w-full">
            <table className="w-max table-auto">
              <thead>
                {table.getHeaderGroups().map((headerGroup) => (
                  <tr key={headerGroup.id}>
                    {headerGroup.headers.map((header) => (
                      <th
                        key={header.id}
                        className={`text-base text-ld font-semibold text-center border-b border-ld px-2 py-3 
                          ${
                            header.column.id === "idFactura"
                              ? "sticky right-0 bg-white z-0 border-l"
                              : ""
                          }`
                        }
                      >
                        {header.isPlaceholder
                          ? null
                          : flexRender(
                              header.column.columnDef.header,
                              header.getContext()
                            )}
                      </th>
                    ))}
                  </tr>
                ))}
              </thead>
              <tbody className="divide-y divide-border dark:divide-darkborder">
                {table.getRowModel().rows.map((row) => (
                  <tr key={row.id}>
                    {row.getVisibleCells().map((cell) => (
                      <td key={cell.id} className={`
                        whitespace-nowrap px-2
                        ${
                          cell.column.id === "idFactura"
                            ? "sticky right-0 bg-white z-0 border-l"
                            : ""
                        }
                      `}>
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext()
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="sm:flex  gap-2 p-3 items-center justify-between">
            <div className="flex items-center gap-2">
              {/* <Button color="primary" onClick={() => rerender()}>
                Force Rerender
              </Button> */}
              <h1 className="text-gray-700">
                {table.getPrePaginationRowModel().rows.length} Filas
              </h1>
            </div>
            <div className="sm:flex  items-center gap-2 sm:mt-0 mt-3">
             
              <div className="sm:flex items-center gap-2">
                <div className="flex ">
                  <h2 className="text-gray-700 pe-1">Pagina</h2>
                  <h2 className="font-semibold text-gray-900">
                    {table.getState().pagination.pageIndex + 1} de{" "}
                    {table.getPageCount()}
                  </h2>
                </div>
                <div className="flex items-center gap-2 ">
                  | ir a la pagina:
                  <input
                    type="number"
                    min="1"
                    max={table.getPageCount()}
                    defaultValue={table.getState().pagination.pageIndex + 1}
                    onChange={(e) => {
                      const page = e.target.value
                        ? Number(e.target.value) - 1
                        : 0;
                      table.setPageIndex(page);
                    }}
                    className="w-16  form-control-input"
                  />
                </div>
                <div className="select-md sm:mt-0 mt-3">
                  <select
                    value={table.getState().pagination.pageSize}
                    onChange={(e) => {
                      table.setPageSize(Number(e.target.value));
                    }}
                    className="border  w-20"
                  >
                    {[10, 15, 20, 25].map((pageSize) => (
                      <option key={pageSize} value={pageSize}>
                        {pageSize}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex gap-2 sm:mt-0 mt-3">
                  <Button
                    size="small"
                    onClick={() => table.setPageIndex(0)}
                    disabled={!table.getCanPreviousPage()}
                    className="bg-lightgray dark:bg-dark hover:bg-lightprimary dark:hover:bg-lightprimary disabled:opacity-50"
                  >
                    <IconChevronsLeft className="text-ld" size={20} />
                  </Button>
                  <Button
                    size="small"
                    onClick={() => table.previousPage()}
                    disabled={!table.getCanPreviousPage()}
                    className="bg-lightgray dark:bg-dark hover:bg-lightprimary dark:hover:bg-lightprimary disabled:opacity-50"
                  >
                    <IconChevronLeft className="text-ld" size={20} />
                  </Button>
                  <Button
                    size="small"
                    onClick={() => table.nextPage()}
                    disabled={!table.getCanNextPage()}
                    className="bg-lightgray dark:bg-dark hover:bg-lightprimary dark:hover:bg-lightprimary disabled:opacity-50"
                  >
                    <IconChevronRight className="text-ld" size={20} />
                  </Button>
                  <Button
                    size="small"
                    onClick={() => table.setPageIndex(table.getPageCount() - 1)}
                    disabled={!table.getCanNextPage()}
                    className="bg-lightgray dark:bg-dark hover:bg-lightprimary dark:hover:bg-lightprimary disabled:opacity-50"
                  >
                    <IconChevronsRight className="text-ld" size={20} />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      {/* </TitleIconCard> */}

    </>
  );
}

export default page;