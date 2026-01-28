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
import { Alert, Badge, Button, Modal } from "flowbite-react";
import {
  IconChevronLeft,
  IconChevronRight,
  IconChevronsLeft,
  IconChevronsRight,
  IconEdit,
  IconInfoCircle,
  IconPlus,
  IconSquareX,
} from "@tabler/icons-react";
import TitleIconCard from "@/app/components/shared/TitleIconCard";
import { useClienteStore } from "../context";
import { tipoDataComisionistaCliente } from "../type/type-cliente"; 
import FormComisionistaCliente from "../components/form-comisionista-cliente-c";
import { Icon } from "@iconify/react/dist/iconify.js";
import { Omit } from "lodash";
import { usePathname } from "next/navigation";
const columnasComisionistaClientes = createColumnHelper<tipoDataComisionistaCliente>();


function page() {
  const pathName = usePathname();
  const idString = pathName.split("/").pop();
  const idNum=Number(idString);
  const {comisionistasClientes,loading,error,getComisionistaC,deleteComisionistaC}=useClienteStore();
  const [isDeleteModalOpen,setIsDeleteModalOpen]=useState(false);
  const [comisionistaToDelete,setComisionistaToDelete]=useState<number | null>(null);
  const [isModalOpenComisionista,setIsModalOpenComisionista]=useState(false);
  const [columnFilters, setColumnFilters] = React.useState([]);
  const [filters, setFilters] = useState<{ [key: string]: string }>({
          nomComisionista: '',
          nomComisionC:''
      }); 

  /* DEFINIMOS LAS COLUMNAS CON DATOS Y CABECERAS */
  const columns = [
    columnasComisionistaClientes.accessor("nomComisionista", {
      cell: (info) => (
        <p className="text-darklink dark:text-bodytext text-sm">
          {info.getValue()}
        </p>
      ),
      header: () => <span>Comisionista</span>,
    }),
    columnasComisionistaClientes.accessor("nomComisionC", {
      cell: (info) => (
        <p className="text-darklink dark:text-bodytext text-sm">
          {info.getValue()}
        </p>
      ),
      header: () => <span>Esquema de comisión</span>,
    }),
    columnasComisionistaClientes.accessor("idComisionistaCliente", {
      cell: (info:any) => (
        <>
          <button
            onClick={() =>openDeleteModalComisionista(info.getValue())}
            className="hover:text-error"
            title="Eliminar"
          >
            <Icon icon='ic:baseline-delete-forever' className="text-base me-1" width={24} />
          </button>
        </>
      ),
      header: () => <span>Acciones</span>,
    }),
  ]; 

  //FILTROS PARA BUSCAR DATOS EN TABLA
  const filteredData = useMemo(() => {
      return comisionistasClientes.filter(item => {
          return Object.keys(filters).every(key => {
              const filterValue = filters[key].toLowerCase();
              return (item[key as keyof tipoDataComisionistaCliente]?.toLowerCase().includes(filterValue)) || false;
          });
      });
  }, [comisionistasClientes, filters]); 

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

  /* DESCARGAMOS LOS DATOS A EXCEL */
  /* const handleDownload = () => {
    const headers = ["Cliente base","Cliente","RFC","Regimen fiscal","Forma pago","Correo","Codigo postal","Pais","Estado","Municipio","Colonia","Calle","Num exterior","Num interior","Dias de vencimiento","Cuota basica","Cuota basica minima","Cuota todo riesgo","Cuota todo riesgo minima","Cuota contenedor seco","Cuota contenedor refrigerado","Cuota final contenedor uno","Cuota fina contenedor dos"];
    const rows = comisionistasClientes.map((item) => [
      item.nomDistribuidor,
      item.nomEstado,
      item.nomMunicipio,
      item.nomRegimenFiscal,
      item.nomFromaPago,
      item.correoC,
      item.codigoPostalC,
      item.nomDistribuidor,
      item.nomEstado,
      item.nomMunicipio,
      item.coloniaC,
      item.calleC,
      item.numExteriorC,
      item.numInteriorC,
      item.diasVencimientoC,
      item.cuotaBasicaC,
      item.cuotaMinBasicaC,
      item.cuotaTodoRiesgoC,
      item.cuotaMinTodoRiesgoC,
      item.cuotaContenedorSecoC,
      item.cuotaContenedorRefrigeradoC,
      item.cuotaContenedorUnoC,
      item.cuotaContenedorDosC,
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map((e) => e.join(",")),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "data-comisionistasClientes.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }; */

  /* ABRIMOS LA VENTANA MODAL DE ADD */
  const openAddModal = () => {
    setIsModalOpenComisionista(true);
  };

  /* CERRAMOS LA VENTANA MODAL DE ADD/UPDATE CLIENTE */
  const closeModalComisionista=()=>{
    setIsModalOpenComisionista(false);
  }

  /* ABRIMOS LA VENTANA MODAL DE CONFIRMAR ELIMINAR REGISTRO */
  const openDeleteModalComisionista = (id: number) => {
    setComisionistaToDelete(id);
    setIsDeleteModalOpen(true);
  };

  /* CERRAMOS LA VENTANA MODAL DE CONFIRMAR ELIMINAR REGISTRO */
  const closeDeleteModal = () => {
    setIsDeleteModalOpen(false);
    setComisionistaToDelete(null);
  };

  /* CONFIRMAMOS EL ELIMINAR REGISTRO */
  const confirmDelete = async () => {
    if (comisionistaToDelete !== null) {
      await deleteComisionistaC(comisionistaToDelete);
      closeDeleteModal();
    }
  };

  useEffect(()=>{
    /* CARGAMOS LA LISTA DE REGISTROS */
    getComisionistaC(idNum);
  },[getComisionistaC]);

  return (
    <>
      {/* CUERPO DE PAGINA */}
        <div className="border rounded-md border-ld overflow-hidden">
            <div className="p-4">
                {/* Filtering Inputs */}
                <div className="flex sm:flex-row flex-col gap-6   mb-4">
                    <div className="w-full">
                        <input
                            id="nomComisionista"
                            type="text"
                            name="nomComisionista"
                            placeholder="Buscar por el comisionista"
                            value={filters.nomComisionista}
                            onChange={(e) => setFilters(prev => ({ ...prev, nomComisionista: e.target.value }))}
                            className="form-control-input"

                        />
                    </div>
                    <div className="w-full">
                        <input
                            id="nomComisionC"
                            type="text"
                            name="nomComisionC"
                            placeholder="Buscar por la comisión"
                            value={filters.nomComisionC}
                            onChange={(e) => setFilters(prev => ({ ...prev, nomComisionC: e.target.value }))}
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
                        className="text- text-ld font-semibold py-3 text-left border-b border-ld px-4 py-3"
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
      <Button className="h-14 w-14 flex justify-center items-center fixed bottom-6 end-6  rounded-full hover:bg-primaryemphasis" color={"success"} onClick={openAddModal} >
        <Icon icon="ic:sharp-person" height={20} />
      </Button>

      {/* MODAL PARA AGREGAR O EDITAR CLIENTE */}
      <Modal show={isModalOpenComisionista} onClose={closeModalComisionista} >
        <Modal.Header className="pb-0">Agregar un comisionista</Modal.Header>
        <Modal.Body>
          <FormComisionistaCliente onClose={closeModalComisionista} />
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
      {/* {alert && (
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
      )} */}
    </>
  );
}

export default page;