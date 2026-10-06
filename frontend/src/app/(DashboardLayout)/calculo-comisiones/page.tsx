"use client";
import React, { useEffect, useMemo, useState } from 'react'
import TitleCard from "@/app/components/shared/TitleBorderCard";
import Select from "react-select";
import { Icon } from '@iconify/react/dist/iconify.js';
import { Alert, Badge, Button, Checkbox, Modal, Table, TextInput, Tooltip } from 'flowbite-react';
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { formatearComoPesos, formatToDate, formatToDateTime } from '@/app/api/globalFetcher';
import { useCalculoComisionStore } from './context';
import { useSessionStore } from '@/app/auth/context';
import { IconChevronLeft, IconChevronRight, IconChevronsLeft, IconChevronsRight, IconInfoCircle, IconPlus } from '@tabler/icons-react';
import LoadingModal from '@/app/components/modal-loading/modal-loading';
import { tipoDataCalculoComision } from './type/type-calculo-comisiones';
import GlobalAlert from '@/hooks/globalAlert';
const columnasCotizaciones = createColumnHelper<tipoDataCalculoComision>();

const statusOptions:{ [key: number]: string } = {
   0: "Cancelado",
   1: "Pendiente",
   2: "Enviado",
   3: "Procesada",
};

const statusColorMapping: { [key: number]: string } = {
  0: "error",
  1: "warning",
  2: "success",
  3: "success",
};

type Option = {
  value: string;
  label: string;
};

const opciones: Option[] = [
  { value: "1", label: "Juan Pérez" },
  { value: "2", label: "María López" },
  { value: "3", label: "Carlos Gómez" },
  { value: "4", label: "Ana Torres" },
];


function List() {
    const {comisionRangoFechas,comisiones,loading}=useCalculoComisionStore();
    //const [editingCotizacion,setEditingCotizacion]=useState<tipoDataCotizacion | null>(null);
    const [selectedOptions, setSelectedOptions] = useState<Option[]>([]);
    const {user}=useSessionStore();

    /* DEFINIMOS LAS COLUMNAS CON DATOS Y CABECERAS */
    const columns:any = [
    /* columnasCotizaciones.accessor("folioCot", {
        cell: (info) => (
            <div className="truncate line-clamp-2">
                <h6 className="text-[13px]">{info.row.original.folioCot}</h6>
                <p className="text-[12px]">{formatToDate(info.row.original.fechaAltaCot)}</p>
            </div>
        ),
        header: () => <span>Folio</span>,
    }),
    columnasCotizaciones.accessor("idTipoCotizacionCot", {
        cell: (info) => (
        <p className="flex items-center gap-1 text-darklink dark:text-bodytext text-sm">
            {info.getValue()===1
                ? <>
                    <Icon icon='ic:baseline-local-shipping' className="text-base me-1" width={24} />
                    DE CARGA
                </> 
                : info.getValue()===2
                    ? <>
                        <Icon icon='ph:shipping-container-fill' className="text-base me-1" width={24} />
                        DE CONTENEDOR
                    </>
                    : <>
                        <Icon icon='mdi:shield-check-outline' className="text-base me-1" width={24} />
                        INTEGRAL
                    </>
            }
        </p>
        ),
        header: () => <span>Tipo</span>,
    }),
    columnasCotizaciones.accessor("nomClienteCot", {
        cell: (info) => (
        <p className="text-darklink dark:text-bodytext text-sm">
            {info.getValue()}
        </p>
        ),
        header: () => <span>Cliente</span>,
    }),
    columnasCotizaciones.accessor("sumaAseguradaCot", {
        cell: (info) => (
        <p className="text-darklink dark:text-bodytext text-sm">
            {!info.getValue()
                ? 'NO APLICA'
                : formatearComoPesos(Number(info.getValue()))
            }
        </p>
        ),
        header: () => <span>Suma asegurada</span>,
    }),
    columnasCotizaciones.accessor("idEstatusCot", {
        cell: (info:any) => (
        <Badge
            color={`light${statusColorMapping[info.getValue()]}`}
            className="capitalize"
        >
            {`${statusOptions[info.getValue()]}`} 
        </Badge>
        ),
        header: () => <span>Estatus</span>,
    }), */
    ]; 

    /* DEFINIMOS DATOS DE LA TABLA */
    const table = useReactTable({
      data:comisiones,
      columns,
      filterFns: {},
      state: {
        //columnFilters,
      },
      //onColumnFiltersChange: (filters: any) => setColumnFilters(filters),
      getCoreRowModel: getCoreRowModel(),
      getFilteredRowModel: getFilteredRowModel(),
      getSortedRowModel: getSortedRowModel(),
      getPaginationRowModel: getPaginationRowModel(),
      /* debugTable: true,
      debugHeaders: true,
      debugColumns: false, */
    });

    if (!user) {
        return null;
    }

    return (
        <>
            <TitleCard  title="Calculo de comisiones">
                <div className="overflow-x-auto">
                    <div className="grid grid-cols-12 gap-6">
                        <div className="md:col-span-12 col-span-12">
                            <label htmlFor="" className="mb-2 block capitalize text-black">
                                <span className="text-red-500">*</span>Tipo de cotización:
                            </label>

                            <Select
                                isMulti
                                options={opciones}
                                value={selectedOptions}
                                onChange={(newValue) => setSelectedOptions([...newValue])}
                                placeholder="Buscar..."
                                closeMenuOnSelect={false}
                                styles={{
                                    control: (base) => ({
                                    ...base,
                                    minHeight: 45,
                                    borderRadius: 10,
                                    borderColor: "#d1d5db",
                                    boxShadow: "none",
                                    "&:hover": {
                                        borderColor: "#005897",
                                    },
                                    }),
                                    multiValue: (base) => ({
                                    ...base,
                                    backgroundColor: "#005897",
                                    }),
                                    multiValueLabel: (base) => ({
                                    ...base,
                                    color: "#fff",
                                    }),
                                    multiValueRemove: (base) => ({
                                    ...base,
                                    color: "#fff",
                                    ":hover": {
                                        backgroundColor: "#ef4444",
                                        color: "#fff",
                                    },
                                    }),
                                }}
                            />
                        </div>
                    </div>


                    <div className="overflow-x-auto">
                        <table className="min-w-full">
                        <thead>
                            {table.getHeaderGroups().map((headerGroup) => (
                            <tr key={headerGroup.id}>
                                {headerGroup.headers.map((header) => (
                                <th
                                    key={header.id}
                                    className="text-base text-ld font-semibold py-3 text-left border-b border-ld px-4 py-3"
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
                                <td key={cell.id} className="whitespace-nowrap py-3 px-4">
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
            </TitleCard >
                                            
            {/* ALERTAS DE ACCION */}
            <GlobalAlert />

            {/* MODAL LOADING */}
            <LoadingModal loading={loading} />
        </>
    )
}
export default List;
