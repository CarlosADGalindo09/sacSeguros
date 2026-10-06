import React, { useMemo, useState } from "react";
import {
    flexRender,
    getCoreRowModel,
    getSortedRowModel,
    SortingState,
    useReactTable,
} from "@tanstack/react-table";

import {
    IconChevronDown,
    IconChevronUp,
    IconSelector,
    IconSearch,
    IconCalendar,
    IconFilter,
    IconX,
} from "@tabler/icons-react";

interface CheckboxFilter {
    key: string;
    label: string;
    value: string;
}

interface DataTableProps<T> {
    data: T[];
    columns: any[];

    /**
     * Campos que serán utilizados por la búsqueda global.
     * Ejemplo:
     * ["nomUsuario", "nomTablaB", "nomConceptoBitacora"]
     */
    searchableColumns: (keyof T)[];

    /**
     * Campo utilizado para el rango de fechas.
     * Ejemplo:
     * "fechaB"
     */
    dateColumn?: keyof T;

    /**
     * Filtros mediante checkbox.
     */
    checkboxFilters?: CheckboxFilter[];

    /**
     * Función para obtener el valor de un registro
     * para los checkbox.
     */
    getCheckboxValue?: (
        item: T,
        key: string
    ) => string;

    /**
     * Acciones de cada registro.
     */
    renderActions?: (item: T) => React.ReactNode;

    /**
     * Texto mostrado cuando no hay registros.
     */
    emptyMessage?: string;

    /**
     * Título opcional del filtro.
     */
    filterTitle?: string;
}

export default function DataTable<T>({
    data,
    columns,
    searchableColumns,
    dateColumn,
    checkboxFilters = [],
    getCheckboxValue,
    renderActions,
    emptyMessage = "No se encontraron registros.",
    filterTitle = "Filtros de búsqueda",
}: DataTableProps<T>) {

    const [globalSearch, setGlobalSearch] = useState("");

    const [sorting, setSorting] = useState<SortingState>([]);

    const [selectedRows, setSelectedRows] = useState<Set<number>>(
        new Set()
    );

    const [selectedCheckboxFilters, setSelectedCheckboxFilters] =
        useState<string[]>([]);

    const [dateFrom, setDateFrom] = useState("");

    const [dateTo, setDateTo] = useState("");

    const [showFilters, setShowFilters] = useState(true);

    /*
    |--------------------------------------------------------------------------
    | FILTROS
    |--------------------------------------------------------------------------
    */

    const filteredData = useMemo(() => {

        return data.filter((item) => {

            /*
            |--------------------------------------------------------------------------
            | BÚSQUEDA GLOBAL
            |--------------------------------------------------------------------------
            */

            if (globalSearch.trim()) {

                const search = globalSearch
                    .toLowerCase()
                    .trim();

                const found = searchableColumns.some((column) => {

                    const value = item[column];

                    if (value === null || value === undefined) {
                        return false;
                    }

                    return String(value)
                        .toLowerCase()
                        .includes(search);
                });

                if (!found) {
                    return false;
                }
            }

            /*
            |--------------------------------------------------------------------------
            | CHECKBOX FILTERS
            |--------------------------------------------------------------------------
            */

            if (
                selectedCheckboxFilters.length > 0 &&
                getCheckboxValue
            ) {

                const matchesCheckbox =
                    selectedCheckboxFilters.some((filter) => {

                        const [key, value] = filter.split("::");

                        return (
                            getCheckboxValue(item, key) === value
                        );
                    });

                if (!matchesCheckbox) {
                    return false;
                }
            }

            /*
            |--------------------------------------------------------------------------
            | RANGO DE FECHAS
            |--------------------------------------------------------------------------
            */

            if (dateColumn && (dateFrom || dateTo)) {

                const value = item[dateColumn];

                if (!value) {
                    return false;
                }

                const itemDate = new Date(
                    String(value)
                );

                if (dateFrom) {

                    const from = new Date(
                        `${dateFrom}T00:00:00`
                    );

                    if (itemDate < from) {
                        return false;
                    }
                }

                if (dateTo) {

                    const to = new Date(
                        `${dateTo}T23:59:59`
                    );

                    if (itemDate > to) {
                        return false;
                    }
                }
            }

            return true;
        });

    }, [
        data,
        globalSearch,
        searchableColumns,
        selectedCheckboxFilters,
        getCheckboxValue,
        dateColumn,
        dateFrom,
        dateTo,
    ]);

    /*
    |--------------------------------------------------------------------------
    | TABLA
    |--------------------------------------------------------------------------
    */

    const table = useReactTable({
        data: filteredData,
        columns,
        state: {
            sorting,
        },
        onSortingChange: setSorting,
        getCoreRowModel: getCoreRowModel(),
        getSortedRowModel: getSortedRowModel(),
    });

    /*
    |--------------------------------------------------------------------------
    | CHECKBOX
    |--------------------------------------------------------------------------
    */

    const toggleCheckboxFilter = (
        key: string,
        value: string
    ) => {

        const filter = `${key}::${value}`;

        setSelectedCheckboxFilters((prev) => {

            if (prev.includes(filter)) {

                return prev.filter(
                    (item) => item !== filter
                );
            }

            return [
                ...prev,
                filter,
            ];
        });
    };

    /*
    |--------------------------------------------------------------------------
    | SELECCIONAR FILA
    |--------------------------------------------------------------------------
    */

    const toggleRow = (index: number) => {

        setSelectedRows((prev) => {

            const next = new Set(prev);

            if (next.has(index)) {
                next.delete(index);
            } else {
                next.add(index);
            }

            return next;
        });
    };

    /*
    |--------------------------------------------------------------------------
    | SELECCIONAR TODOS
    |--------------------------------------------------------------------------
    */

    const toggleAllRows = () => {

        if (
            selectedRows.size ===
            table.getRowModel().rows.length
        ) {

            setSelectedRows(new Set());

            return;
        }

        setSelectedRows(
            new Set(
                table
                    .getRowModel()
                    .rows
                    .map((_, index) => index)
            )
        );
    };

    /*
    |--------------------------------------------------------------------------
    | LIMPIAR FILTROS
    |--------------------------------------------------------------------------
    */

    const clearFilters = () => {

        setGlobalSearch("");

        setSelectedCheckboxFilters([]);

        setDateFrom("");

        setDateTo("");
    };

    const hasFilters =
        globalSearch ||
        selectedCheckboxFilters.length > 0 ||
        dateFrom ||
        dateTo;

    return (
        <div className="w-full">

            {/* =========================================================
                FILTROS
            ========================================================= */}

            <div className="mb-5 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

                {/* HEADER FILTROS */}

                <div className="flex flex-col gap-3 border-b border-gray-200 bg-gray-50 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">

                    <div className="flex items-center gap-3">

                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-100">

                            <IconFilter
                                size={21}
                                className="text-[rgb(244,114,36)]"
                            />

                        </div>

                        <div>

                            <h3 className="text-sm font-semibold text-gray-800">
                                {filterTitle}
                            </h3>

                            <p className="text-xs text-gray-500">
                                Utiliza los filtros para encontrar información
                            </p>

                        </div>

                    </div>

                    <div className="flex items-center gap-2">

                        {hasFilters && (

                            <button
                                type="button"
                                onClick={clearFilters}
                                className="flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-gray-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                            >

                                <IconX size={15} />

                                Limpiar filtros

                            </button>

                        )}

                        <button
                            type="button"
                            onClick={() =>
                                setShowFilters(!showFilters)
                            }
                            className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-gray-600 transition hover:border-orange-200 hover:bg-orange-50 hover:text-[rgb(244,114,36)]"
                        >
                            {showFilters
                                ? "Ocultar filtros"
                                : "Mostrar filtros"}
                        </button>

                    </div>

                </div>

                {/* CONTENIDO FILTROS */}

                {showFilters && (

                    <div className="p-5">

                        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">

                            {/* BÚSQUEDA GLOBAL */}

                            <div className="lg:col-span-5">

                                <label className="mb-1.5 block text-xs font-semibold text-gray-700">
                                    Buscar
                                </label>

                                <div className="relative">

                                    <IconSearch
                                        size={18}
                                        className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                                    />

                                    <input
                                        type="text"
                                        value={globalSearch}
                                        onChange={(e) =>
                                            setGlobalSearch(
                                                e.target.value
                                            )
                                        }
                                        placeholder="Buscar en los registros..."
                                        className="h-11 w-full rounded-lg border border-gray-200 bg-white pl-10 pr-4 text-sm outline-none transition focus:border-[rgb(244,114,36)] focus:ring-2 focus:ring-orange-100"
                                    />

                                </div>

                                <p className="mt-1 text-[11px] text-gray-400">
                                    Busca en las columnas configuradas
                                </p>

                            </div>

                            {/* FECHA DESDE */}

                            {dateColumn && (

                                <div className="lg:col-span-3">

                                    <label className="mb-1.5 block text-xs font-semibold text-gray-700">
                                        Fecha desde
                                    </label>

                                    <div className="relative">

                                        <IconCalendar
                                            size={17}
                                            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                                        />

                                        <input
                                            type="date"
                                            value={dateFrom}
                                            onChange={(e) =>
                                                setDateFrom(
                                                    e.target.value
                                                )
                                            }
                                            className="h-11 w-full rounded-lg border border-gray-200 bg-white pl-10 pr-3 text-sm outline-none transition focus:border-[rgb(244,114,36)] focus:ring-2 focus:ring-orange-100"
                                        />

                                    </div>

                                </div>

                            )}

                            {/* FECHA HASTA */}

                            {dateColumn && (

                                <div className="lg:col-span-3">

                                    <label className="mb-1.5 block text-xs font-semibold text-gray-700">
                                        Fecha hasta
                                    </label>

                                    <div className="relative">

                                        <IconCalendar
                                            size={17}
                                            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                                        />

                                        <input
                                            type="date"
                                            value={dateTo}
                                            onChange={(e) =>
                                                setDateTo(
                                                    e.target.value
                                                )
                                            }
                                            className="h-11 w-full rounded-lg border border-gray-200 bg-white pl-10 pr-3 text-sm outline-none transition focus:border-[rgb(244,114,36)] focus:ring-2 focus:ring-orange-100"
                                        />

                                    </div>

                                </div>

                            )}

                        </div>

                        {/* CHECKBOXES */}

                        {checkboxFilters.length > 0 && (

                            <div className="mt-5 border-t border-gray-100 pt-4">

                                <p className="mb-3 text-xs font-semibold text-gray-700">
                                    Filtros rápidos
                                </p>

                                <div className="flex flex-wrap gap-3">

                                    {checkboxFilters.map(
                                        (filter) => {

                                            const id =
                                                `filter-${filter.key}-${filter.value}`;

                                            const checked =
                                                selectedCheckboxFilters.includes(
                                                    `${filter.key}::${filter.value}`
                                                );

                                            return (

                                                <label
                                                    key={id}
                                                    htmlFor={id}
                                                    className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition ${
                                                        checked
                                                            ? "border-blue-200 bg-blue-50 text-blue-700"
                                                            : "border-gray-200 bg-white text-gray-600 hover:border-blue-200 hover:bg-blue-50"
                                                    }`}
                                                >

                                                    <input
                                                        id={id}
                                                        type="checkbox"
                                                        checked={checked}
                                                        onChange={() =>
                                                            toggleCheckboxFilter(
                                                                filter.key,
                                                                filter.value
                                                            )
                                                        }
                                                        className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                                    />

                                                    {filter.label}

                                                </label>

                                            );
                                        }
                                    )}

                                </div>

                            </div>

                        )}

                    </div>

                )}

            </div>

            {/* =========================================================
                TABLA
            ========================================================= */}

            <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

                {/* INFORMACIÓN SUPERIOR */}

                <div className="flex flex-col gap-2 border-b border-gray-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">

                    <div>

                        <h3 className="text-sm font-semibold text-gray-800">
                            Registros
                        </h3>

                        <p className="text-xs text-gray-500">
                            Mostrando{" "}
                            <span className="font-semibold text-gray-700">
                                {filteredData.length}
                            </span>{" "}
                            registros
                        </p>

                    </div>

                    {selectedRows.size > 0 && (

                        <div className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-medium text-blue-700">

                            {selectedRows.size} registro(s)
                            seleccionado(s)

                        </div>

                    )}

                </div>

                {/* =====================================================
                    CONTENEDOR SCROLL
                ===================================================== */}

                <div className="max-h-[570px] overflow-auto">

                    <table className="min-w-full">

                        <thead className="sticky top-0 z-20">

                            {table.getHeaderGroups().map(
                                (headerGroup) => (

                                    <tr
                                        key={headerGroup.id}
                                        className="border-b border-gray-200 bg-gray-50"
                                    >

                                        {/* CHECKBOX */}

                                        <th className="sticky left-0 z-30 w-12 min-w-[48px] bg-gray-50 px-3 py-3">

                                            <input
                                                type="checkbox"
                                                checked={
                                                    table.getRowModel().rows.length > 0 &&
                                                    selectedRows.size ===
                                                        table.getRowModel().rows.length
                                                }
                                                onChange={
                                                    toggleAllRows
                                                }
                                                className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                            />

                                        </th>

                                        {headerGroup.headers.map(
                                            (header) => {

                                                const sorted =
                                                    header.column.getIsSorted();

                                                return (

                                                    <th
                                                        key={header.id}
                                                        onClick={
                                                            header.column.getCanSort()
                                                                ? header.column.getToggleSortingHandler()
                                                                : undefined
                                                        }
                                                        className={`whitespace-nowrap px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-600 ${
                                                            header.column.getCanSort()
                                                                ? "cursor-pointer select-none hover:bg-blue-50"
                                                                : ""
                                                        }`}
                                                    >

                                                        <div className="flex items-center gap-2">

                                                            {flexRender(
                                                                header.column.columnDef.header,
                                                                header.getContext()
                                                            )}

                                                            {header.column.getCanSort() && (

                                                                <span>

                                                                    {sorted ===
                                                                    "asc" ? (

                                                                        <IconChevronUp
                                                                            size={
                                                                                16
                                                                            }
                                                                            className="text-blue-600"
                                                                        />

                                                                    ) : sorted ===
                                                                      "desc" ? (

                                                                        <IconChevronDown
                                                                            size={
                                                                                16
                                                                            }
                                                                            className="text-blue-600"
                                                                        />

                                                                    ) : (

                                                                        <IconSelector
                                                                            size={
                                                                                16
                                                                            }
                                                                            className="text-gray-400"
                                                                        />

                                                                    )}

                                                                </span>

                                                            )}

                                                        </div>

                                                    </th>

                                                );
                                            }
                                        )}

                                        {/* ACCIONES */}

                                        {renderActions && (

                                            <th className="sticky right-0 z-30 min-w-[130px] border-l border-gray-200 bg-gray-50 px-4 py-3 text-center text-xs font-semibold uppercase tracking-wide text-gray-600">

                                                Acciones

                                            </th>

                                        )}

                                    </tr>

                                )
                            )}

                        </thead>

                        <tbody>

                            {table.getRowModel().rows.map(
                                (row, index) => {

                                    const selected =
                                        selectedRows.has(index);

                                    return (

                                        <tr
                                            key={row.id}
                                            onClick={() =>
                                                toggleRow(index)
                                            }
                                            className={`group border-b border-gray-100 transition ${
                                                selected
                                                    ? "bg-blue-50"
                                                    : "bg-white hover:bg-blue-50/60"
                                            }`}
                                        >

                                            {/* CHECKBOX */}

                                            <td
                                                className={`sticky left-0 z-10 w-12 min-w-[48px] px-3 py-3 ${
                                                    selected
                                                        ? "bg-blue-50"
                                                        : "bg-white group-hover:bg-blue-50/60"
                                                }`}
                                                onClick={(e) =>
                                                    e.stopPropagation()
                                                }
                                            >

                                                <input
                                                    type="checkbox"
                                                    checked={selected}
                                                    onChange={() =>
                                                        toggleRow(index)
                                                    }
                                                    className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                                />

                                            </td>

                                            {row
                                                .getVisibleCells()
                                                .map((cell) => (

                                                    <td
                                                        key={cell.id}
                                                        className="whitespace-nowrap px-4 py-3 text-sm text-gray-700"
                                                    >

                                                        {flexRender(
                                                            cell.column
                                                                .columnDef
                                                                .cell,
                                                            cell.getContext()
                                                        )}

                                                    </td>

                                                ))}

                                            {/* ACCIONES */}

                                            {renderActions && (

                                                <td
                                                    className={`sticky right-0 z-10 border-l border-gray-200 px-4 py-3 text-center ${
                                                        selected
                                                            ? "bg-blue-50"
                                                            : "bg-white group-hover:bg-blue-50"
                                                    }`}
                                                    onClick={(e) =>
                                                        e.stopPropagation()
                                                    }
                                                >

                                                    <div className="flex items-center justify-center gap-1.5">

                                                        {renderActions(
                                                            row.original
                                                        )}

                                                    </div>

                                                </td>

                                            )}

                                        </tr>

                                    );
                                }
                            )}

                            {/* SIN REGISTROS */}

                            {table.getRowModel().rows.length === 0 && (

                                <tr>

                                    <td
                                        colSpan={
                                            columns.length +
                                            (renderActions
                                                ? 2
                                                : 1)
                                        }
                                        className="px-6 py-16 text-center"
                                    >

                                        <div className="mx-auto flex max-w-sm flex-col items-center">

                                            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-gray-100">

                                                <IconSearch
                                                    size={22}
                                                    className="text-gray-400"
                                                />

                                            </div>

                                            <p className="text-sm font-semibold text-gray-700">
                                                {emptyMessage}
                                            </p>

                                            <p className="mt-1 text-xs text-gray-400">
                                                Intenta modificar los
                                                filtros de búsqueda.
                                            </p>

                                        </div>

                                    </td>

                                </tr>

                            )}

                        </tbody>

                    </table>

                </div>

                {/* FOOTER */}

                <div className="flex flex-col gap-2 border-t border-gray-200 bg-gray-50 px-5 py-3 sm:flex-row sm:items-center sm:justify-between">

                    <span className="text-xs text-gray-500">

                        Total de registros:{" "}

                        <strong className="text-gray-700">
                            {filteredData.length}
                        </strong>

                    </span>

                    <span className="text-xs text-gray-400">
                        Desplázate vertical u horizontalmente para
                        consultar todos los datos
                    </span>

                </div>

            </div>

        </div>
    );
}