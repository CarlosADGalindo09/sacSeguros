"use client";

import React from "react";
import { flexRender, Table } from "@tanstack/react-table";
import { Button } from "flowbite-react";
import { Icon } from "@/lib/iconos";
import {
  IconChevronDown,
  IconChevronLeft,
  IconChevronRight,
  IconChevronsLeft,
  IconChevronsRight,
  IconChevronUp,
  IconSelector,
} from "@tabler/icons-react";

interface TablaSacProps<T> {
  table: Table<T>;
  /**
   * ID DE LA COLUMNA DE ACCIONES QUE SE QUEDA FIJA A LA DERECHA AL HACER SCROLL HORIZONTAL.
   * SI NO SE INDICA SE FIJA LA ULTIMA COLUMNA (EN EL SISTEMA LAS ACCIONES SIEMPRE VAN AL FINAL).
   * USAR null PARA NO FIJAR NINGUNA.
   */
  columnaAcciones?: string | null;
  mensajeVacio?: string;
  /**
   * MUESTRA LAS FLECHAS DE ORDENAMIENTO EN LAS CABECERAS ORDENABLES (COMO EN SEGUROS).
   * USAR false SI LAS CABECERAS YA DIBUJAN SUS PROPIAS FLECHAS.
   */
  mostrarIconosOrden?: boolean;
  /** REN-02: HAY UNA CONSULTA AL SERVIDOR EN CURSO; LA TABLA SE ATENUA SIN TAPAR LOS FILTROS */
  cargando?: boolean;
}

/**
 * TABLA CON EL DISEÑO DEL MODULO DE SEGUROS:
 * - CON POCAS COLUMNAS LA TABLA OCUPA TODO EL ANCHO (w-full).
 * - CON MUCHAS COLUMNAS O CONTENIDO LARGO APARECE SCROLL HORIZONTAL (min-w-max) Y LA COLUMNA
 *   DE ACCIONES QUEDA FIJA A LA DERECHA.
 */
export function TablaSac<T>({ table, columnaAcciones, mensajeVacio = "No se encontraron registros.", mostrarIconosOrden = true, cargando = false }: TablaSacProps<T>) {
  const columnas = table.getVisibleLeafColumns();
  const idColumnaFija = columnaAcciones === undefined ? columnas[columnas.length - 1]?.id : columnaAcciones;
  const filas = table.getRowModel().rows;

  return (
    <div
      aria-busy={cargando}
      className={`relative w-full max-w-full overflow-hidden rounded-xl border border-gray-200 shadow-sm transition-opacity ${cargando ? "opacity-60" : ""}`}
    >
      <div className="w-full overflow-x-auto">
        <table className="min-w-max w-full table-auto border-collapse">
          <thead>
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  const esFija = header.column.id === idColumnaFija;
                  //LA COLUMNA DE ACCIONES NO SE ORDENA
                  const ordenable = header.column.getCanSort() && !esFija;
                  const orden = header.column.getIsSorted();
                  return (
                    <th
                      key={header.id}
                      onClick={ordenable ? header.column.getToggleSortingHandler() : undefined}
                      title={ordenable ? "Ordenar" : undefined}
                      className={`h-12 px-3 py-2 text-[11px] font-semibold text-center uppercase tracking-wide text-white bg-orange-600 border border-white whitespace-nowrap shadow-sm hover:bg-[rgb(244,114,36)]
                        ${ordenable ? "cursor-pointer select-none" : ""}
                        ${esFija ? "sticky right-0 z-[1] border-l-2 border-white shadow-[-5px_0_10px_rgba(0,0,0,0.08)]" : ""}`}
                    >
                      {header.isPlaceholder ? null : mostrarIconosOrden && ordenable ? (
                        <div className="flex items-center justify-between gap-2">
                          <span>{flexRender(header.column.columnDef.header, header.getContext())}</span>
                          {orden === "asc" ? (
                            <IconChevronUp size={16} className="shrink-0 text-white" />
                          ) : orden === "desc" ? (
                            <IconChevronDown size={16} className="shrink-0 text-white" />
                          ) : (
                            <IconSelector size={16} className="shrink-0 text-white" />
                          )}
                        </div>
                      ) : (
                        flexRender(header.column.columnDef.header, header.getContext())
                      )}
                    </th>
                  );
                })}
              </tr>
            ))}
          </thead>

          <tbody>
            {filas.length === 0 ? (
              <tr>
                <td colSpan={columnas.length} className="px-3 py-8 text-center text-sm text-gray-500">
                  {mensajeVacio}
                </td>
              </tr>
            ) : (
              filas.map((row, rowIndex) => (
                <tr
                  key={row.id}
                  className={`group ${rowIndex % 2 === 0 ? "bg-white" : "bg-blue-50/60"} hover:bg-orange-100`}
                >
                  {row.getVisibleCells().map((cell) => {
                    const esFija = cell.column.id === idColumnaFija;
                    return (
                      <td
                        key={cell.id}
                        className={`whitespace-nowrap px-3 py-2 border border-white align-middle
                          ${esFija ? `sticky right-0 z-[1] border-l-2 border-white shadow-[-5px_0_10px_rgba(0,0,0,0.06)] group-hover:bg-orange-100 ${rowIndex % 2 === 0 ? "bg-white" : "bg-blue-50"}` : ""}`}
                      >
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    );
                  })}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const claseBotonPagina =
  "!h-9 !w-9 !p-0 !flex !items-center !justify-center !rounded-lg bg-gray-100 hover:bg-orange-100 disabled:opacity-40 transition-colors";

const claseInput =
  "h-9 rounded-lg border border-gray-200 bg-white px-2 text-center text-sm text-gray-700 outline-none focus:border-[rgb(244,114,36)] focus:ring-2 focus:ring-orange-100";

interface PaginacionSacProps<T> {
  table: Table<T>;
  //SI SE INDICA SE MUESTRA EL BOTON DE ACTUALIZAR
  onRefresh?: () => void;
  tamanosPagina?: number[];
}

//PAGINACION CON EL DISEÑO DEL MODULO DE SEGUROS
export function PaginacionSac<T>({ table, onRefresh, tamanosPagina = [10, 15, 20, 25] }: PaginacionSacProps<T>) {
  const paginaActual = table.getState().pagination.pageIndex + 1;
  const totalPaginas = Math.max(table.getPageCount(), 1);

  return (
    <div className="flex flex-col lg:flex-row gap-4 p-4 items-center justify-between border-t border-gray-100">
      <div className="flex items-center gap-3">
        {onRefresh && (
          <button
            type="button"
            className="flex h-10 w-10 items-center justify-center rounded-lg bg-[rgb(244,114,36)] transition-colors shadow-sm"
            onClick={onRefresh}
            title="Actualizar"
          >
            <Icon icon="solar:refresh-bold" className="text-white" width={18} />
          </button>
        )}

        <div className="flex flex-col">
          <span className="text-[10px] uppercase tracking-wide text-gray-400">Registros</span>
          {/* getRowCount: EN TABLAS PAGINADAS EN EL SERVIDOR ES EL TOTAL (rowCount); EN LAS DEMAS, LAS FILAS FILTRADAS */}
          <h1 className="text-sm font-semibold text-gray-700">
            {table.getRowCount()} Filas
          </h1>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <div className="flex items-center gap-1 text-sm">
          <span className="text-gray-500">Página</span>
          <span className="font-semibold text-gray-800">{paginaActual}</span>
          <span className="text-gray-400">de</span>
          <span className="font-semibold text-gray-800">{totalPaginas}</span>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-500">Ir a:</span>
          {/* key: SE REINICIA EL INPUT CUANDO CAMBIA LA PAGINA DESDE LOS BOTONES */}
          <input
            key={paginaActual}
            type="number"
            min="1"
            max={totalPaginas}
            defaultValue={paginaActual}
            onChange={(e) => {
              const pagina = e.target.value ? Number(e.target.value) - 1 : 0;
              table.setPageIndex(Math.min(Math.max(pagina, 0), totalPaginas - 1));
            }}
            className={`w-16 ${claseInput}`}
          />
        </div>

        <select
          value={table.getState().pagination.pageSize}
          onChange={(e) => table.setPageSize(Number(e.target.value))}
          className={`w-20 ${claseInput}`}
        >
          {tamanosPagina.map((pageSize) => (
            <option key={pageSize} value={pageSize}>
              {pageSize}
            </option>
          ))}
        </select>

        <div className="flex items-center gap-1">
          <Button size="small" onClick={() => table.setPageIndex(0)} disabled={!table.getCanPreviousPage()} className={claseBotonPagina}>
            <IconChevronsLeft className="text-gray-600" size={18} />
          </Button>
          <Button size="small" onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()} className={claseBotonPagina}>
            <IconChevronLeft className="text-gray-600" size={18} />
          </Button>
          <Button size="small" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()} className={claseBotonPagina}>
            <IconChevronRight className="text-gray-600" size={18} />
          </Button>
          <Button size="small" onClick={() => table.setPageIndex(table.getPageCount() - 1)} disabled={!table.getCanNextPage()} className={claseBotonPagina}>
            <IconChevronsRight className="text-gray-600" size={18} />
          </Button>
        </div>
      </div>
    </div>
  );
}
