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
import { Button, Modal } from "flowbite-react";
import {
  IconChevronLeft,
  IconChevronRight,
  IconChevronsLeft,
  IconChevronsRight,
  IconInfoCircle,
} from "@tabler/icons-react";
import { useComisionStore } from "../context";
import {tipoDataRangoComision} from '../type/type-comision'
import FormRangoComision from "./form-rango-comision";
import { Icon } from "@iconify/react/dist/iconify.js";
import { formatearComoPesos } from "@/app/api/globalFetcher";
import ModalHeader from "@/app/components/modal-header/modal-header";

const ColumnasRangoComision = createColumnHelper<tipoDataRangoComision>();

const tipoCobertura: { [key: number]: string } = {
  1: "SAFELINK",
  /* 2: "BÁSICA ESPECIAL",
  3: "BÁSICA ESPECIAL MOTOS",
  4: "BÁSICA ESPECIAL VIDRIO",
  5: "BÁSICA ESPECIAL MINERALES",
  6: "TODO RIESGO NORMAL",
  7: "TODO RIESGO ESPECIAL",
  8: "TODO RIESGO ESPECIAL MOTOS",
  9: "TODO RIESGO ESPECIAL VIDRIO",
  10: "TODO RIESGO ESPECIAL MINERALES", */
};

function page() {
  const {getRangoComision,getRangoComisionAdd,rangoComision,deleteRangoComision,comisionEditar}=useComisionStore();

  const [editingRangoComision,setEditingRangoComision]=useState<Omit<tipoDataRangoComision,'acciones'> | null>(null);
  const [isDeleteModalOpen,setIsDeleteModalOpen]=useState(false);
  const [rangoComisionToDelete,setRangoComisionToDelete]=useState<number | null>(null);
  const [isModalOpenRango,setIsModalOpenRango]=useState(false);
  const [columnFilters, setColumnFilters] = React.useState([]);
  const [filters, setFilters] = useState<{ [key: string]: string }>({
          idTipoSeguroRC: '',
      }); 

  /* DEFINIMOS LAS COLUMNAS CON DATOS Y CABECERAS */
  const columns = [
    ColumnasRangoComision.accessor("idTipoSeguroRC", {
      cell: (info) => (
        <p className="text-darklink dark:text-bodytext text-sm">
          {`${tipoCobertura[info.getValue()]}`} 
        </p>
      ),
      header: () => <span>Tipo de cobertura</span>,
    }),
    ColumnasRangoComision.accessor("vendidoDosRC", {
      cell: (info) => (
        <div className="truncate line-clamp-2 max-w-56">
            <p className="text-sm">Entre: {info.row.original.vendidoUnoRC}</p>
            <p className="text-sm ">Hasta: {info.row.original.vendidoDosRC}</p>
        </div>
      ),
      header: () => <span>Vendido</span>,
    }),
    ColumnasRangoComision.accessor("comisionRangoRC", {
      cell: (info:any) => (
        <p className="text-darklink dark:text-bodytext text-sm">
          {
            info.row.original.isPorcentajeRangoRC
              ? `${info.getValue()}%`
              : formatearComoPesos(info.getValue())
          } 
        </p>
      ),
      header: () => <span>Comisión</span>,
    }),
    ColumnasRangoComision.accessor("isPorcentajeRangoRC", {
      cell: (info:any) => (
        <p className="text-darklink dark:text-bodytext text-sm">
          {info.getValue()==true
            ? 'SI'
            : 'NO'  
          } 
        </p>
      ),
      header: () => <span>isPorcentaje</span>,
    }),
    ColumnasRangoComision.accessor("idRangoComision", {
      cell: (info:any) => (
        <>
          <button
            onClick={()=>{
              openEditModal(info.getValue());
            }}
            className="hover:text-primary mr-2"
            title="Editar"
          >
            <Icon icon='ic:baseline-border-color' className="text-base me-1" width={24} />
          </button>
          <button
            onClick={() =>openDeleteModal(info.getValue())}
            className="hover:text-error"
            title="Eliminar"
          >
            <Icon icon='ic:baseline-delete-forever' className="text-base me-1" width={24} />
          </button>
        </>
      ),
      header: () => <span>Accion</span>,
    }),
  ]; 

  //FILTROS PARA BUSCAR DATOS EN TABLA
  /* const filteredData = useMemo(() => {
      return rangoComision.filter(item => {
          return Object.keys(filters).every(key => {
              const filterValue = filters[key].toLowerCase();
              return (item[key as keyof tipoDataRangoComision]?.toLowerCase().includes(filterValue)) || false;
          });
      });
  }, [rangoComision, filters]);  */

  /* DEFINIMOS DATOS DE LA TABLA */
  const table = useReactTable({
    data:rangoComision,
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

  /* CERRAMOS LA VENTANA MODAL DE ADD */
  const openAddModal = () => {
    setEditingRangoComision(null);
    setIsModalOpenRango(true);
  };

  /* CERRAMOS LA VENTANA MODAL DE UPDATE */
  const openEditModal = (id:any) => {
    const rangoComisionEdit:any=rangoComision.find((rangoComision)=>(rangoComision.idRangoComision===id));
    setEditingRangoComision(rangoComisionEdit)
    setIsModalOpenRango(true);
  };

  /* CERRAMOS LA VENTANA MODAL DE ADD/UPDATE */
  const closeModalRango=()=>{
    setEditingRangoComision(null);
    setIsModalOpenRango(false);
  }

  /* ABRIMOS LA VENTANA MODAL DE CONFIRMAR ELIMINAR REGISTRO */
  const openDeleteModal = (id: number) => {
    setRangoComisionToDelete(id);
    setIsDeleteModalOpen(true);
  };

  /* CERRAMOS LA VENTANA MODAL DE CONFIRMAR ELIMINAR REGISTRO */
  const closeDeleteModal = () => {
    setIsDeleteModalOpen(false);
    setRangoComisionToDelete(null);
  };

  /* CONFIRMAMOS EL ELIMINAR REGISTRO */
  const confirmDelete = async () => {
    if (rangoComisionToDelete !== null) {
      await deleteRangoComision(rangoComisionToDelete);
      closeDeleteModal();
    }
  };

  useEffect(()=>{
    /* CARGAMOS LA LISTA DE REGISTROS */
    if(comisionEditar?.idComision){
      getRangoComision(comisionEditar.idComision);
    }else{
      getRangoComisionAdd();
    }    
  },[]);

  return (
    <>
      {/* CUERPO DE PAGINA */}
        <div className="border rounded-md border-ld overflow-hidden">
            <Button color="gray" onClick={openAddModal}><Icon icon={'ic:sharp-plus'} /> Rango de comisión</Button>
            <div className="p-4">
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

      {/* MODAL PARA AGREGAR O EDITAR */}
      <Modal show={isModalOpenRango} onClose={closeModalRango} >
        <ModalHeader 
          icon="solar:sale-square-outline"
          title={editingRangoComision ? 'Editar un rango' : 'Agregar un rango'}
          description="Administra la información de los rangos de comisión." 
        />
        <Modal.Body>
          <FormRangoComision rangoComisionToEdit={editingRangoComision} onClose={closeModalRango} />
        </Modal.Body>
      </Modal>

      {/* MODAL PARA CONFIRMACION DE ELIMINAR REGISTRO */}
      <Modal
      show={isDeleteModalOpen}
      size="md"
      onClose={closeDeleteModal}
      popup
      className="rounded-t-md"
      >
      <Modal.Header />
        <Modal.Body>
            <div className="text-center">
            <IconInfoCircle className="mx-auto mb-4 h-14 w-14 text-gray-400 dark:text-gray-200" />
            <h3 className="mb-5 text-lg font-normal text-gray-500 dark:text-gray-400">
                ¿Estás seguro que deseas eliminar el registro?
            </h3>
            <div className="flex justify-center gap-4">
                <Button color="failure" onClick={confirmDelete}>
                Si, eliminar
                </Button>
                <Button color="gray" onClick={closeDeleteModal}>
                No, cancelar
                </Button>
            </div> 
            </div>
        </Modal.Body>   
      </Modal>

    </>
  );
}

export default page;