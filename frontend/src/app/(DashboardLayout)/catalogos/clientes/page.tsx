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
import { HiOutlineBuildingOffice2, HiOutlineUser, HiOutlineEnvelope } from "react-icons/hi2";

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
        <div className={` min-w-[150px]`}>
            <p className="text-[11px]">{info.getValue()}</p>
        </div>
      ),
      header: () => <div className="min-w-[150px] text-[13px]">Cliente base</div>,
    }),
    columnasClientes.accessor("nomCliente", {
      cell: (info) => (
        <div className={`min-w-[100px]`}>
            <h6 className="text-[11px]">{info.row.original.nomCliente}</h6>
            <p className="text-[11px]">{info.row.original.rfcC}</p>
        </div>
      ),
      header: () => <div className="min-w-[100px] text-[13px]">Clientes</div>,
    }),
    columnasClientes.accessor("calculoCuotaBasica", {
      cell: (info) => (
        <div className={` min-w-[100px]`}>
          <p className="text-[11px]">Cuota básica 
              {Number(info.row.original.calculoCuotaBasica)==1 ? ' (default): ' : ': '}
              {info.row.original.cuotaBasicaNormalC}
            </p>
            <p className="text-[11px]">Cuota todo riesgo 
              {Number(info.row.original.calculoCuotaBasica)==0 ? ' (default): ' : ': '}
              {info.row.original.cuotaTodoRiesgoNormalC}
            </p>
        </div>
      ),
      header: () => <div className="min-w-[100px] text-[13px]">Cuotas</div>,
    }),
    columnasClientes.accessor("correoC", {
      cell: (info) => (
        <div className={` min-w-[100px]`}>
          <p className="text-[12px]">{info.getValue()}</p>
        </div>
      ),
      header: () => <div className="min-w-[100px] text-[13px]">Correo</div>,
    }),
    columnasClientes.accessor("idEstatusC", {
      cell: (info:any) => (
        <div className={`min-w-[100px] flex justify-center`}>
          <Badge
            color={`light${statusColorMapping[info.getValue()]}`}
            className="capitalize"
          >
            {`${statusOptions[info.getValue()]}`} 
          </Badge>
        </div>
      ),
      header: () => <div className="min-w-[100px] text-[13px]">Estatus</div>,
    }),
    columnasClientes.accessor("idCliente", {
      cell: (info:any) => (
        <>
        <div className={'flex flex-wrap items-center justify-center gap-1 w-[150px]'}>
          {/* BOTON BLOQUEAR CLIENTE */}
          {
            userNew.idPerfilU!=3
              ? <button
                  onClick={() =>{openDeleteModal(info.getValue(),2)}}
                  className={info.row.original.idEstatusC==2 ? "text-red-500 mr-2" : "hover:text-red-500 mr-2"} 
                  title="Bloquear cliente"
              >
                  <Icon icon='ic:baseline-do-disturb-alt' className="text-base me-1" width={24} />
              </button>
              : null
          }
          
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
        </div>
        </>
      ),
      header: () => <div className={'w-[150px] text-[13px] text-center'}>Acciones</div>,
    }),
  ]; 

  //FILTROS PARA BUSCAR DATOS EN TABLA
  const filteredData = useMemo(() => {
      return clientes.filter(item => {
          return Object.keys(filters).every(key => {
              const filterValue = filters[key].toLowerCase();

              if (!filterValue) return true;

              if(key === "nomClienteBase"){
                  return (
                  item.nomClienteBase?.toLowerCase().includes(filterValue)
                  );
              }else if(key === "nomCliente"){
                  return (
                  item.nomCliente?.toLowerCase().includes(filterValue) ||
                  item.rfcC?.toLowerCase().includes(filterValue)
                  );
              }else if(key === "correoC"){
                  return (
                  item.correoC?.toLowerCase().includes(filterValue)
                  );
              }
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
      {/* <TitleIconCard title="Clientes" onDownload={handleDownload}> */}
        <div className="border rounded-xl border-ld overflow-hidden bg-white shadow-sm">
          <div className="flex justify-between items-center border-b border-ld px-6 py-4">
            <h5 className="text-xl font-semibold">Clientes</h5>
          </div>
          
          <div className="p-5 bg-gray-100 border-b">
              {/* Filtering Inputs */}
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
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
                          placeholder="Cliente/RFC"
                          value={filters.nomCliente}
                          onChange={(e) => setFilters(prev => ({ ...prev, nomCliente: e.target.value }))}
                          className="form-control-input"
                      />
                  </div>
                  <div className="w-full">
                      <input
                          id="correoC"
                          type="text"
                          name="correoC"
                          placeholder="Correo electrónico"
                          value={filters.correoC}
                          onChange={(e) => setFilters(prev => ({ ...prev, correoC: e.target.value }))}
                          className="form-control-input"
                      />
                  </div>
              </div>
          </div>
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
                            header.column.id === "idCliente"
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
                          cell.column.id === "idCliente"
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