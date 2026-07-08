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
import { useClienteStore } from "./context";
import {tipoDataCliente} from './type/type-cliente'
import FormCliente from "./components/form-cliente";
import { Icon } from "@iconify/react/dist/iconify.js";
import { Omit } from "lodash";
import { redirect } from "next/navigation";
import { useSessionStore } from "@/app/auth/context";
const columnasClientes = createColumnHelper<tipoDataCliente>();

const statusOptions:{ [key: number]: string } = {
   1: "Activo",
   2: "Bloqueado",
   3: "Pendiente",
   4: "Cancelado",
};

const statusColorMapping: { [key: number]: string } = {
  1: "success",
  2: "error",
  3: "warning",
  4: "error",
};

function page() {
  const {clientes,loading,error,alert,getCliente,deleteCliente,clearAlert,getMisCliente,bloquearCliente}=useClienteStore();
  const [editingCliente,setEditingCliente]=useState<Omit<tipoDataCliente,'acciones'> | null>(null);
  const [isDeleteModalOpen,setIsDeleteModalOpen]=useState(false);
  const [clienteToDelete,setClienteToDelete]=useState<number | null>(null);
  const [tipoPregunta,setTipoPregunta]=useState<number>(0);
  const [isModalOpenCliente,setIsModalOpenCliente]=useState(false);
  const [columnFilters, setColumnFilters] = React.useState([]);
  const [filters, setFilters] = useState<{ [key: string]: string }>({
          nomClienteBase: '',
          nomCliente: '',
          rfcC: '',
          correoC: '',
      }); 
  //SESSION STORAGE
  /* const [userNew,setUserNew]=useState<any>(()=>{
    const {user}=useSessionStore();
    return user ? setUserNew(JSON.parse(user)) : setUserNew(null)
  }); */
  
  const {user}=useSessionStore();
  const userNew=JSON.parse(user);

  /* DEFINIMOS LAS COLUMNAS CON DATOS Y CABECERAS */
  const columns = [
    columnasClientes.accessor("nomClienteBase", {
      cell: (info) => (
        <p className="text-darklink dark:text-bodytext text-sm">
          {info.getValue()}
        </p>
      ),
      header: () => <span>Cliente base</span>,
    }),
    columnasClientes.accessor("nomCliente", {
      cell: (info) => (
        <div className="truncate line-clamp-3 max-w-30">
            <h6 className="text-base">{info.row.original.nomCliente}</h6>
            <p className="text-sm ">Cuota básica 
              {Number(info.row.original.calculoCuotaBasica)==1 ? '(default)' : ''}:
              {info.row.original.cuotaBasicaNormalC}
            </p>
            <p className="text-sm ">Cuota todo riesgo 
              {Number(info.row.original.calculoCuotaBasica)==0 ? '(default)' : ''}:
              {info.row.original.cuotaTodoRiesgoNormalC}
            </p>
        </div>
      ),
      header: () => <span>Cliente</span>,
    }),
    columnasClientes.accessor("rfcC", {
      cell: (info) => (
        <p className="text-darklink dark:text-bodytext text-sm">
          {info.getValue()}
        </p>
      ),
      header: () => <span>RFC</span>,
    }),
    columnasClientes.accessor("correoC", {
      cell: (info) => (
        <p className="text-darklink dark:text-bodytext text-sm">
          {info.getValue()}
        </p>
      ),
      header: () => <span>Correo</span>,
    }),
    columnasClientes.accessor("idEstatusC", {
      cell: (info:any) => (
        <Badge
          color={`light${statusColorMapping[info.getValue()]}`}
          className="capitalize"
        >
          {`${statusOptions[info.getValue()]}`} 
        </Badge>
      ),
      header: () => <span>Estatus</span>,
    }),
    columnasClientes.accessor("idCliente", {
      cell: (info:any) => (
        <>
          {/* BOTON BLOQUEAR CLIENTE */}
          <button
              onClick={() =>{openDeleteModal(info.getValue(),2)}}
              className={info.row.original.idEstatusC==2 ? "text-red-500 mr-2" : "hover:text-red-500 mr-2"} 
              title="Bloquear cliente"
          >
              <Icon icon='ic:baseline-do-disturb-alt' className="text-base me-1" width={24} />
          </button>
          <button
            onClick={()=>{
              openModalDetalles(info.getValue());
            }}
            className="hover:text-orange-500 mr-2"
            title="Detalles"
          >
            <Icon icon='ic:baseline-remove-red-eye' className="text-base me-1" width={24} />
          </button>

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
            onClick={() =>openDeleteModal(info.getValue(),1)}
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
      return clientes.filter(item => {
          return Object.keys(filters).every(key => {
              const filterValue = filters[key].toLowerCase();
              return (item[key as keyof tipoDataCliente]?.toLowerCase().includes(filterValue)) || false;
          });
      });
  }, [clientes, filters]); 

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
  const handleDownload = () => {
    const headers = ["Cliente base","Cliente","RFC","Regimen fiscal","Forma pago","Correo","Codigo postal","Pais","Estado","Municipio","Colonia","Calle","Num exterior","Num interior","Dias de vencimiento","Cuota basica normal","Cuota todo riesgo normal","Cuota final contenedor uno","Cuota fina contenedor dos"];
    const rows = clientes.map((item) => [
      item.nomClienteBase,
      item.nomCliente,
      item.rfcC,
      item.nomRegimenFiscal,
      item.nomFormaPago,
      item.correoC,
      item.codigoPostalC,
      item.nomPais,
      item.nomEstado,
      item.municipioC,
      item.coloniaC,
      item.calleC,
      item.numExteriorC,
      item.numInteriorC,
      item.diasVencimientoC,
      item.cuotaBasicaNormalC,
      item.cuotaTodoRiesgoNormalC,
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
    link.setAttribute("download", "data-clientes.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  /* ABRIMOS LA VENTANA MODAL DE ADD */
  const openAddModal = () => {
    setEditingCliente(null);
    setIsModalOpenCliente(true);
  };

  /* ABRIMOS LA VENTANA MODAL DE UPDATE */
  const openEditModal = (id:any) => {
    const clienteEdit:any=clientes.find((cliente)=>(cliente.idCliente===id));
    setEditingCliente(clienteEdit)
    setIsModalOpenCliente(true);
  };

  /* ABRIMOS LA VENTANA DE DETALLES */
  const openModalDetalles = (id:any) => {
    redirect(`/catalogos/clientes/detalles/${id}`);
  };

  /* CERRAMOS LA VENTANA MODAL DE ADD/UPDATE CLIENTE */
  const closeModalCliente=()=>{
    setIsModalOpenCliente(false);
    setEditingCliente(null);
  }

  /* ABRIMOS LA VENTANA MODAL DE CONFIRMAR ELIMINAR REGISTRO */
  const openDeleteModal = (id: number,tipoPregunta:number) => {
    setClienteToDelete(id);
    setTipoPregunta(tipoPregunta)
    setIsDeleteModalOpen(true);
  };

  /* CERRAMOS LA VENTANA MODAL DE CONFIRMAR ELIMINAR REGISTRO */
  const closeDeleteModal = () => {
    setIsDeleteModalOpen(false);
    setClienteToDelete(null);
    setTipoPregunta(0)
  };

  /* CONFIRMAMOS EL ELIMINAR REGISTRO */
  const confirmDelete = async () => {
    if (clienteToDelete !== null) {
      await deleteCliente(clienteToDelete);
      closeDeleteModal();
    }
  };

  /* CONFIRMAMOS EL BLOQUEAR REGISTRO */
  const confirmBloqueo = async () => {
    if (clienteToDelete !== null) {
      await bloquearCliente(clienteToDelete);
      closeDeleteModal();
    }
  };

  useEffect(()=>{
    if(userNew.idPerfilU!==3){
      getCliente();
    }else{
      getMisCliente(Number(userNew.idUsuario));
    }
    /* ACTIVAN LAS ALERTAS DE MENSAJES DE ACCION */
    if(alert){
      const timer=setTimeout(() => {
      clearAlert();
    }, 3000);
    return ()=> clearTimeout(timer);
    }
  },[alert,clearAlert]);

  return (
    <>
      {/* CUERPO DE PAGINA */}
      <TitleIconCard title="Clientes" onDownload={handleDownload}>
        <div className="border rounded-md border-ld overflow-hidden">
            <div className="p-4">
                {/* Filtering Inputs */}
                <div className="flex sm:flex-row flex-col gap-6   mb-4">
                    <div className="w-full">
                        <input
                            id="nomClienteBase"
                            type="text"
                            name="nomClienteBase"
                            placeholder="Buscar por el cliente base"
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
                            placeholder="Buscar por el cliente"
                            value={filters.nomCliente}
                            onChange={(e) => setFilters(prev => ({ ...prev, nomCliente: e.target.value }))}
                            className="form-control-input"

                        />
                    </div>
                    <div className="w-full">
                        <input
                            id="rfcCliente"
                            type="text"
                            name="rfcCliente"
                            placeholder="Buscar por el RFC"
                            value={filters.rfcC}
                            onChange={(e) => setFilters(prev => ({ ...prev, rfcC: e.target.value }))}
                            className="form-control-input"

                        />
                    </div>
                    <div className="w-full">
                        <input
                            id="correoC"
                            type="text"
                            name="correoC"
                            placeholder="Buscar por el correo"
                            value={filters.correoC}
                            onChange={(e) => setFilters(prev => ({ ...prev, correoC: e.target.value }))}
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
      </TitleIconCard>

      {/* BOTON AGREGAR REGISTRO */}
      <Button className="h-14 w-14 flex justify-center items-center fixed bottom-6 end-6  rounded-full hover:bg-primaryemphasis" color={"success"} onClick={openAddModal} >
        <IconPlus />
      </Button>

      {/* MODAL PARA AGREGAR O EDITAR CLIENTE */}
      <Modal show={isModalOpenCliente} size="6xl" onClose={closeModalCliente} >
        <Modal.Header className="pb-0">{editingCliente ? 'Editar un cliente ' : 'Agregar un cliente '}</Modal.Header>
        <Modal.Body>
          <FormCliente clienteToEdit={editingCliente} onClose={closeModalCliente} />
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
              {
                tipoPregunta==1
                  ? '¿Estás seguro que deseas eliminar el registro?'
                  : '¿Estás seguro que deseas des/bloquear el cliente?'
              }
                
            </h3>
            <div className="flex justify-center gap-4">
                {
                  tipoPregunta==1
                    ? <Button color="failure" onClick={confirmDelete}>
                      Si, eliminar
                    </Button>
                    : <Button color="failure" onClick={confirmBloqueo}>
                      Si, des/bloquear
                    </Button>
                }
                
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