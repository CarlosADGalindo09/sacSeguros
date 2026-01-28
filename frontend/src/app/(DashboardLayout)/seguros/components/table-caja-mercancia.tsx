"use client";
import React, { useEffect, useMemo, useState } from "react";
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { Alert, Button, Modal } from "flowbite-react";
import {
  IconChevronLeft,
  IconChevronRight,
  IconChevronsLeft,
  IconChevronsRight,
  IconEdit,
  IconInfoCircle,
  IconInfoCircleFilled,
  IconPlus,
  IconSquareX,
} from "@tabler/icons-react";
import { useSeguroStore } from "../context";
import {tipoDataCajaSeguroMer} from '../type/type-seguro'
import FormCajaSeguroMer from "./form-caja-mercancia";
import { Icon } from "@iconify/react/dist/iconify.js";
import { formatearComoPesos, formatToDate } from "@/app/api/globalFetcher";

const columnasCajasMercancia = createColumnHelper<tipoDataCajaSeguroMer>();

const statusOptions:{ [key: number]: string } = {
   1: "Activo",
   2: "Pendiente",
   3: "Pendiente",
   4: "Cancelado",
};

const statusColorMapping: { [key: number]: string } = {
  1: "success",
  2: "primary",
  3: "warning",
  4: "error",
};

function page() {
  const {cajasSeguroMer,seguroEditar,loading,error,alert,getCajasSeguroMer,getCajasSeguroMerAdd,deleteCajaSeguroMer,clearAlert}=useSeguroStore();
  const [editingCajasSeguroMer,setEditingCajasSeguroMer]=useState<Omit<tipoDataCajaSeguroMer,'acciones'> | null>(null);
  const [isDeleteModalOpen,setIsDeleteModalOpen]=useState(false);
  const [cajasSeguroMerToDelete,setCajasSeguroMerToDelete]=useState<number | null>(null);
  const [isModalOpen,setIsModalOpen]=useState(false);
  const [columnFilters, setColumnFilters] = React.useState([]);
  const [filters, setFilters] = useState<{ [key: string]: string }>({
          numCajaCSM: '',
          tipoCajaCSM: '',
      }); 

  /* DEFINIMOS LAS COLUMNAS CON DATOS Y CABECERAS */
  const columns = [
    columnasCajasMercancia.accessor("numCajaCSM", {
      cell: (info) => (
        <p className="text-darklink dark:text-bodytext text-sm">
          {info.getValue()}
        </p>
      ),
      header: () => <span>Num caja</span>,
    }),
    columnasCajasMercancia.accessor("tipoCajaCSM", {
      cell: (info) => (
        <p className="text-darklink dark:text-bodytext text-sm">
          {info.getValue()}
        </p>
      ),
      header: () => <span>Tipo de caja</span>,
    }),
    columnasCajasMercancia.accessor("idCajaSeguroMer", {
      cell: (info:any) => (
        <>
          <button
            onClick={()=>{
              openEditModal(info.getValue());
            }}
            className="text-primary mr-2"
          >
            <IconEdit size={22} />
          </button>
          <button
            onClick={() =>openDeleteModal(info.getValue())}
            className="text-error"
          >
            <IconSquareX size={22} />
          </button>
        </>
      ),
      header: () => <span>Accion</span>,
    }),
  ]; 

  //FILTROS PARA BUSCAR DATOS EN TABLA
  const filteredData = useMemo(() => {
      return cajasSeguroMer.filter(item => {
          return Object.keys(filters).every(key => {
              const filterValue = filters[key].toLowerCase();
              return (item[key as keyof tipoDataCajaSeguroMer]?.toLowerCase().includes(filterValue)) || false;
          });
      });
  }, [cajasSeguroMer, filters]); 

  /* DEFINIMOS DATOS DE LA TABLA */
  const table = useReactTable({
    data:filteredData,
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
    setEditingCajasSeguroMer(null);
    setIsModalOpen(true);
  };

  /* CERRAMOS LA VENTANA MODAL DE UPDATE */
  const openEditModal = (id:any) => {
    const cajasSeguroMerEdit:any=cajasSeguroMer.find((cajaSeguroMer)=>(cajaSeguroMer.idCajaSeguroMer===id));
    setEditingCajasSeguroMer(cajasSeguroMerEdit)
    setIsModalOpen(true);
  };

  /* CERRAMOS LA VENTANA MODAL DE ADD/UPDATE */
  const closeModal=()=>{
    setIsModalOpen(false);
    setEditingCajasSeguroMer(null);
  }

  /* ABRIMOS LA VENTANA MODAL DE CONFIRMAR ELIMINAR REGISTRO */
  const openDeleteModal = (id: number) => {
    setCajasSeguroMerToDelete(id);
    setIsDeleteModalOpen(true);
  };

  /* CERRAMOS LA VENTANA MODAL DE CONFIRMAR ELIMINAR REGISTRO */
  const closeDeleteModal = () => {
    setIsDeleteModalOpen(false);
    setCajasSeguroMerToDelete(null);
  };

  /* CONFIRMAMOS EL ELIMINAR REGISTRO */
  const confirmDelete = async () => {
    if (cajasSeguroMerToDelete !== null) {
      await deleteCajaSeguroMer(cajasSeguroMerToDelete);
      closeDeleteModal();
    }
  };

  useEffect(()=>{
    /* CARGAMOS LA LISTA DE REGISTROS */
    if(seguroEditar?.idSeguro){
      getCajasSeguroMer(seguroEditar.idSeguro);
    }else{
      getCajasSeguroMerAdd();
    }

    /* ACTIVAN LAS ALERTAS DE MENSAJES DE ACCION */
    if(alert){
      const timer=setTimeout(() => {
      clearAlert();
    }, 3000);
    return ()=> clearTimeout(timer);
    }
  },[getCajasSeguroMer,getCajasSeguroMerAdd,alert,clearAlert]);

  return (
    <>
      {/* CUERPO DE PAGINA */}
        <div className="border rounded-md border-ld overflow-hidden">
            <Button color="gray" onClick={openAddModal}><Icon icon={'ic:sharp-plus'} /> Caja u otro</Button>
            <div className="p-4">
                {/* Filtering Inputs */}
                <div className="flex sm:flex-row flex-col gap-6   mb-4">
                    <div className="w-full">
                        <input
                            id="numCajaCSM"
                            type="text"
                            name="numCajaCSM"
                            placeholder="Buscar por num de caja"
                            value={filters.numCajaCSM}
                            onChange={(e) => setFilters(prev => ({ ...prev, numCajaCSM: e.target.value }))}
                            className="form-control-input"

                        />
                    </div>
                    <div className="w-full">
                        <input
                            id="tipoCajaCSM"
                            type="text"
                            name="tipoCajaCSM"
                            placeholder="Buscar por el tipo"
                            value={filters.tipoCajaCSM}
                            onChange={(e) => setFilters(prev => ({ ...prev, tipoCajaCSM: e.target.value }))}
                            className="form-control-input"
                        />
                    </div>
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

      {/* BOTON AGREGAR REGISTRO */}
      {/* <Button className="h-14 w-14 flex justify-center items-center fixed bottom-6 end-6  rounded-full hover:bg-primaryemphasis" color={"success"} onClick={openAddModal} >
        <IconPlus />
      </Button> */}

      {/* MODAL PARA AGREGAR O EDITAR */}
      <Modal show={isModalOpen} onClose={closeModal} >
        <Modal.Header className="pb-0">{editingCajasSeguroMer ? 'Editar una caja' : 'Agregar una caja'}</Modal.Header>
        <Modal.Body>
          <FormCajaSeguroMer cajaSeguroMerToEdit={editingCajasSeguroMer} onClose={closeModal} />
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

      {/* ALERTAS DE ACCION */}
      {alert && (
        <Alert
          color={alert.type}
          rounded
          className="fixed mx-auto start-0 end-0 top-3 w-fit z-50"
          icon={() => (
            <Icon
              icon={alert.icon}
              className="text-green"
              height={25}
            />
          )}
        >
          <span className="ms-2 font-medium">{alert.message}</span>
        </Alert>
      )}
    </>
  );
}

export default page;