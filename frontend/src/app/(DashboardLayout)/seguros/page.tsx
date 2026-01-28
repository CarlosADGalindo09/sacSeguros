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
import { Input, Transition, TransitionChild } from '@headlessui/react'
import { useSeguroStore } from "./context";
import {tipoDataSeguro} from './type/type-seguro'
import FormSeguroMercancia from "./components/form-seguro-mercancia";
import FormSeguroContenedor from "./components/form-seguro-contenedor";
import { Icon } from "@iconify/react/dist/iconify.js";
import { Omit } from "lodash";
import { redirect } from "next/navigation";
import { formatearComoPesos, formatToDate,formatToDateTime,formatToTime } from "@/app/api/globalFetcher";
import { HiInformationCircle } from "react-icons/hi";
import { useSessionStore } from "@/app/auth/context";
const columnasSeguros = createColumnHelper<tipoDataSeguro>();

const colorMap: Record<string, string> = {
        0:'bg-blue-500 text-blue-500',
        1:'bg-orange-400 text-orange-400',
        2:'bg-green-500 text-green-500',
      };

const colorText:{ [key: number]: string } = {
   1: "bg-blue-500",
   2: "bg-orange-500",
   3: "bg-green-500",
};

const tipoSeguro:{ [key: number]: string } = {
   1: "DE CARGA",
   2: "DE MERCANCIA",
};

const statusColorMapping: { [key: number]: string } = {
  1: "success",
  2: "primary",
  3: "warning",
  4: "error",
};

function page() {
  const {seguros,getSeguroEditar,loading,error,alert,getSeguro,getMisSeguro,deleteSeguro,clearAlert,getContenedores,getCarreteras,getContenedoresSeguroMer,contenedoresSeguroMer,getCajasSeguroMer,cajasSeguroMer}=useSeguroStore();
  const [editingSeguro,setEditingSeguro]=useState<Omit<tipoDataSeguro,'acciones'> | null>(null);
  const [isDeleteModalOpen,setIsDeleteModalOpen]=useState(false);
  const [seguroToDelete,setSeguroToDelete]=useState<number | null>(null);
  const [isModalOpenMercancia,setIsModalOpenMercancia]=useState(false);
  const [isModalOpenContenedor,setIsModalOpenContenedor]=useState(false);
  const [openVistaRepContenedor, setOpenVistaRepContenedor] = useState(false)
  const [openVistaRepMercancia, setOpenVistaRepMercancia] = useState(false)
  const [seguroDetalle,setSeguroDetalle]=useState<tipoDataSeguro | null>(null);
  const [columnFilters, setColumnFilters] = React.useState([]);
  const [filters, setFilters] = useState<{ [key: string]: string }>({
          /* nomBeneficiario: '',
          certificadoUnoCS:'',
          numGuiaSeg:'',
          nomUsuario:'',
          fechaAltaSeg:'', */
      }); 
  const {user}=useSessionStore();
  const userNew=JSON.parse(user);

  /* DEFINIMOS LAS COLUMNAS CON DATOS Y CABECERAS */
  const columns = [
    columnasSeguros.accessor("nomBeneficiario", {
      cell: (info) => (
        <div className="truncate line-clamp-2 w-[250px] flex gap-2">
          <div
            /* className={`h-12 w-1 ${colorMap[info.row.original.idEstatusSeg || 0] || 'bg-gray-400'}`} */
            className={`h-12 w-1 ${colorMap[info.row.original.idEstatusSeg || 0] || 'bg-gray-400'} `}
          >
          .
          </div>
          <div className="w-full">
            <h6 className="text-[11px]">{info.row.original.nomBeneficiario}</h6>
            {info.row.original.idTipoSeguroSeg===1 
              ? <p className="text-[11px] card-subtitle mb-0 mt-1 flex items-center">
                  <Icon icon='ic:baseline-local-shipping' className="text-base me-1" width={24} /> DE CARGA
                </p> 
              : <p className="text-[11px] card-subtitle mb-0 mt-1 flex items-center">
                  <Icon icon='mdi:view-compact' className="text-base me-1" width={24} /> DE CONTENEDOR
                </p>}
          </div>
            
        </div>
      ),
      header: () => <div className="truncate line-clamp-2 w-[250px] text-[11px]">Beneficiario</div>,
    }),
    columnasSeguros.accessor("idCertificadoSeg", {
      cell: (info) => (
        info.getValue()==0 
          ? (
              <div className="truncate line-clamp-1 text-center w-[200px]">
                <p className="text-darklink dark:text-bodytext text-[11px]">
                  PENDIENTE
                </p>
              </div>
            )
          : (
              <div className="truncate line-clamp-2 text-center w-[200px]">
                  <h6 className="text-[11px]">{info.row.original.certificadoUnoCS}</h6>
                  <p className="text-[11px]">{formatToDateTime(info.row.original.fechaAltaCS)}</p>
              </div>
          )
      ),
      header: () => <div className="truncate line-clamp-2 w-[200px] text-[11px]">Certificado</div>,
    }),
    columnasSeguros.accessor("idTipoSeguroSeg", {
      cell: (info) => (
        info.getValue()==2
          ? (
              <div className="truncate line-clamp-2 text-center w-[100px]">
                  <h6 className="text-[11px]">{info.row.original.numGuiaSeg}</h6>
                  <p className="text-[11px]">{info.row.original.numContenedorSeg}</p>
              </div>
          )
          : (
              <div className="truncate line-clamp-1 text-center w-[100px]">
                  <h6 className="text-[11px]">{info.row.original.numGuiaSeg}</h6>
              </div>
          )

      ),
      header: () => <div className="truncate line-clamp-2 w-[100px] text-[11px]">Documento|Contenedor</div>,
    }),
    columnasSeguros.accessor("nomUsuario", {
      cell: (info) => (
        <div className="truncate line-clamp-2 w-[220px]">
            <h6 className="text-[11px]">{info.row.original.nomClienteBase}</h6>
            <p className="text-[11px]">{info.row.original.nomUsuario}</p>
        </div>
      ),
      header: () => <div className="truncate line-clamp-2 w-[220px] text-[11px]">Cliente base | Usuario</div>,
    }),
    columnasSeguros.accessor("fechaAltaSeg", {
      cell: (info) => (
        <div className="truncate line-clamp-2 text-center w-[100px]">
          <h6 className="text-[11px]">
            {formatToDate(info.getValue())}
          </h6>
          <p className="text-[11px]">
            {formatToTime(info.getValue())}
          </p>
        </div>
      ),
      header: () => <div className="truncate line-clamp-2 w-[100px] text-[11px]">Fecha creación</div>,
    }),
    columnasSeguros.accessor("idSeguro", {
      cell: (info:any) => (
        <>
          {info.row.original.idTipoSeguroSeg===1
            ? (
              <button
                onClick={() => openVistaPrevioSeguroMercancia(info.getValue())}
                className="hover:text-orange-500 mr-2"
                title="Vista previa"
              >
                <Icon icon='ic:baseline-remove-red-eye' className="text-base me-1" width={20} />
              </button>
            )
            : (
              <button
                onClick={() => openVistaPrevioSeguroContenedor(info.getValue())}
                className="hover:text-orange-500 mr-2"
                title="Vista previa"
              >
                <Icon icon='ic:baseline-remove-red-eye' className="text-base me-1" width={20} />
              </button>
            )
          }

          <button
          onClick={()=>{
            openModalDetalles(info.getValue());
          }}
          className="hover:text-amber-500 mr-2"
          title="Certificado"
        >
          <Icon icon='mdi:decagram' className="text-base me-1" width={20} />
        </button>
        
          <button
            onClick={()=>{
              openEditModal(info.getValue());
            }}
            className="hover:text-primary mr-2"
            title="Editar"
          >
            <Icon icon='ic:baseline-border-color' className="text-base me-1" width={20} />
          </button>
          <button
            onClick={() =>openDeleteModal(info.getValue())}
            className="hover:text-error"
            title="Eliminar"
          >
            <Icon icon='ic:baseline-delete-forever' className="text-base me-1" width={20} />
          </button>
        </>
      ),
      header: () => <div className="truncate line-clamp-2 w-[120px] text-[11px]">Acciones</div>,
    }),
  ]; 

  //FILTROS PARA BUSCAR DATOS EN TABLA
  const filteredData = useMemo(() => {
      return seguros.filter(item => {
          return Object.keys(filters).every(key => {
              const filterValue = filters[key].toLowerCase();
              return (item[key as keyof tipoDataSeguro]?.toLowerCase().includes(filterValue)) || false;
          });
      });
  }, [seguros, filters]); 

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
    const headers = ["Nombre usuario"];
    const rows = seguros.map((item) => [
      item.nomUsuario,
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map((e) => e.join(",")),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "data-seguros.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  /* IMPRIMIMOS PANTALLA */
  const imprimirPantlla = () => {
    window.print();
  };

  /* ABRIMOS LA PANTALLA DE VISTA PREVIO Y OBTENEMOS LOS DATOS DEL SEGURO CONTENEDOR*/
  const openVistaPrevioSeguroContenedor = async (idSeguro:number) => {
    setOpenVistaRepContenedor(true);
    const seguroFind:any= seguros.find(p => p.idSeguro === idSeguro);
    setSeguroDetalle(seguroFind);
  };

  /* ABRIMOS LA PANTALLA DE VISTA PREVIO Y OBTENEMOS LOS DATOS DEL SEGURO MERCANCIA*/
  const openVistaPrevioSeguroMercancia = async (idSeguro:number) => {
    setOpenVistaRepMercancia(true);
    const seguroFind:any= seguros.find(p => p.idSeguro === idSeguro);
    setSeguroDetalle(seguroFind);
    getContenedoresSeguroMer(seguroFind.idSeguro)
    getCajasSeguroMer(seguroFind.idSeguro);
  };

  /* CERRAMOS LA VENTANA MODAL DE ADD MERCANCIA */
  const openAddModalMercancia = () => {
    setEditingSeguro(null);
    setIsModalOpenMercancia(true);
  };

  /* CERRAMOS LA VENTANA MODAL DE ADD  CONTENEDOR*/
  const openAddModalContenedor = () => {
    setEditingSeguro(null);
    setIsModalOpenContenedor(true);
  };

  /* CERRAMOS LA VENTANA MODAL DE UPDATE */
  const openEditModal = (id:any) => {
    const seguroEdit:any=seguros.find((seguro)=>(seguro.idSeguro===id));
    getSeguroEditar(seguroEdit)
    setEditingSeguro(seguroEdit)

    //MERCANCIA
    if(seguroEdit.idTipoSeguro==1){
      setIsModalOpenMercancia(true);
    //CONTENEDOR
    } else if(seguroEdit.idTipoSeguro==2){
      setIsModalOpenContenedor(true);
    }
    
  };

  /* ABRIMOS LA VENTANA DE DETALLES */
  const openModalDetalles = (id:any) => {
    redirect(`/seguros/detalles/${id}`);
  };

  /* CERRAMOS LA VENTANA MODAL DE ADD/UPDATE MERCANCIA*/
  const closeModalMercancia=()=>{
    setIsModalOpenMercancia(false);
    setEditingSeguro(null);
  }

  /* CERRAMOS LA VENTANA MODAL DE ADD/UPDATE CONTENEDOR*/
  const closeModalContenedor=()=>{
    setIsModalOpenContenedor(false);
    setEditingSeguro(null);
  }

  /* ABRIMOS LA VENTANA MODAL DE CONFIRMAR ELIMINAR REGISTRO */
  const openDeleteModal = (id: number) => {
    setSeguroToDelete(id);
    setIsDeleteModalOpen(true);
  };

  /* CERRAMOS LA VENTANA MODAL DE CONFIRMAR ELIMINAR REGISTRO */
  const closeDeleteModal = () => {
    setIsDeleteModalOpen(false);
    setSeguroToDelete(null);
  };

  /* CONFIRMAMOS EL ELIMINAR REGISTRO */
  const confirmDelete = async () => {
    if (seguroToDelete !== null) {
      await deleteSeguro(seguroToDelete);
      closeDeleteModal();
    }
  };

  const handleDownloadFile = () => {
    // URL del archivo a descargar (puede ser una URL externa o un archivo local)
    const fileUrl = '/documents/base/formato_solicitud.xlsx'; // Reemplaza con tu URL
    const fileName = 'formato_solicitud.xlsx'; // Nombre que tendrá el archivo descargado

    // Crear un enlace temporal
    const link = document.createElement('a');
    link.href = fileUrl;
    link.download = fileName; // Establece el nombre del archivo
    document.body.appendChild(link);
    link.click(); // Simula el clic en el enlace
    document.body.removeChild(link); // Limpia el DOM
  };

  useEffect(()=>{
    /* CARGAMOS LA LISTA DE REGISTROS */
    if(userNew.idPerfilU!==3){
      getSeguro();
    }else{
      getMisSeguro(Number(userNew.idUsuario));
    }
    getContenedores();
    getCarreteras();

    /* ACTIVAN LAS ALERTAS DE MENSAJES DE ACCION */
    if(alert){
      const timer=setTimeout(() => {
      clearAlert();
    }, 3000);
    return ()=> clearTimeout(timer);
    }
  },[getSeguro,getMisSeguro,getContenedores,getCarreteras,alert,clearAlert]);

  return (
    <>
      {/* CUERPO DE PAGINA */}
      {/* <TitleIconCard title="Seguros" onDownload={handleDownload} > */}
        <div className="border rounded-md border-ld overflow-hidden bg-white">
          <div className="flex justify-between items-center border-b border-ld px-6 py-4">
            <h5 className="text-xl font-semibold">Solicitudes de seguro</h5>
          </div>
          
          <div className="p-4">
              {/* Filtering Inputs */}
              <div className="flex sm:flex-row flex-col gap-6">
                    <div className="w-full">
                      <Input
                          id="nomBeneficiario"
                          type="text"
                          name="nomBeneficiario"
                          placeholder="Beneficiario"
                          value={filters.nomBeneficiario}
                          onChange={(e) => setFilters(prev => ({ ...prev, nomBeneficiario: e.target.value }))}
                          className="form-control-input"

                      />
                  </div>
                  <div className="w-full">
                      <input
                          id="certificadoUnoCS"
                          type="text"
                          name="certificadoUnoCS"
                          placeholder="Certificado"
                          value={filters.certificadoUnoCS}
                          onChange={(e) => setFilters(prev => ({ ...prev, certificadoUnoCS: e.target.value }))}
                          className="form-control-input"
                      />
                  </div>
                  <div className="w-full">
                      <input
                          id="numGuiaSeg"
                          type="text"
                          name="numGuiaSeg"
                          placeholder="Documento | Contenedor"
                          value={filters.numGuiaSeg}
                          onChange={(e) => setFilters(prev => ({ ...prev, numGuiaSeg: e.target.value }))}
                          className="form-control-input"
                      />
                  </div>
                  <div className="w-full">
                      <input
                          id="nomUsuario"
                          type="text"
                          name="nomUsuario"
                          placeholder="Usuario"
                          value={filters.nomUsuario}
                          onChange={(e) => setFilters(prev => ({ ...prev, nomUsuario: e.target.value }))}
                          className="form-control-input"
                      />
                  </div>
                  <div className="w-full">
                      <input
                          id="fechaAltaSeg"
                          type="date"
                          name="fechaAltaSeg"
                          placeholder="Fecha"
                          value={filters.fechaAltaSeg}
                          onChange={(e) => setFilters(prev => ({ ...prev, fechaAltaSeg: e.target.value }))}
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
                        className="text-base text-ld font-semibold py-3 text-center border-b border-ld px-2 py-3"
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
                      <td key={cell.id} className="whitespace-nowrap px-2">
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
      <div className="h-14 w-30 flex justify-center items-center fixed bottom-6 end-12">
        <button className="rounded-md rounded-r-none bg-blue-600 py-2 px-4 border border-transparent text-center text-sm text-white transition-all shadow-md hover:shadow-lg focus:bg-blue-700 focus:shadow-none active:bg-blue-700 hover:bg-blue-700 active:shadow-none disabled:pointer-events-none disabled:opacity-50 disabled:shadow-none" title="Solicitud de mercancia"  color={"success"} onClick={openAddModalMercancia} >
          <Icon icon='mdi:truck' className="text-base me-1" width={24} />
        </button>
        <button className="rounded-md rounded-l-none bg-blue-600 py-2 px-4 border border-transparent text-center text-sm text-white transition-all shadow-md hover:shadow-lg focus:bg-blue-700 focus:shadow-none active:bg-blue-700 hover:bg-blue-700 active:shadow-none disabled:pointer-events-none disabled:opacity-50 disabled:shadow-none" title="Solicitud de contenedor" color={"success"} onClick={openAddModalContenedor} >
          <Icon icon='mdi:view-compact' className="text-base me-1" width={24} />
        </button>
      </div>
      
      {/* MODAL PARA AGREGAR SOLICITUD DE MERCANCIA*/}
      <Modal show={isModalOpenMercancia} size={'7xl'} onClose={closeModalMercancia} >
        <Modal.Header className="pb-0">
          <div className="grid grid-cols-12 gap-6">
            <div className="md:col-span-4 col-span-12">
              {editingSeguro ? 'Editar una solicitud de seguro' : 'Agregar una solicitud de seguro'}
            </div>
            <div className="md:col-span-1 col-span-12">
              <Button color="gray" title="Descargar formato de solicitud" onClick={handleDownloadFile}><Icon icon={'ic:round-file-download'} /></Button>
            </div>
          </div>
        </Modal.Header>
        <Modal.Body>
          <FormSeguroMercancia seguroMerToEdit={editingSeguro} onClose={closeModalMercancia} />
        </Modal.Body>
      </Modal>

      {/* MODAL PARA AGREGAR SOLICITUD DE CONTENEDOR*/}
      <Modal show={isModalOpenContenedor} size={'7xl'} onClose={closeModalContenedor} >
        <Modal.Header className="pb-0">
          <div className="grid grid-cols-12 gap-6">
            <div className="md:col-span-4 col-span-12">
              {editingSeguro ? 'Editar una solicitud de seguro' : 'Agregar una solicitud de seguro'}
            </div>
            <div className="md:col-span-1 col-span-12">
              <Button color="gray" title="Descargar formato de solicitud" onClick={handleDownloadFile}><Icon icon={'ic:round-file-download'} /></Button>
            </div>
          </div>
        </Modal.Header>
        <Modal.Body>
          <FormSeguroContenedor seguroConToEdit={editingSeguro} onClose={closeModalContenedor} />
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

      {/* VISTA PREVIA SEGURO CONTENEDOR */}
      <Transition show={openVistaRepContenedor}>
        {/* Backdrop */}
        <TransitionChild>
          <div
            className='fixed inset-0 bg-black/30 transition duration-300 data-[closed]:opacity-0'
            onClick={() => setOpenVistaRepContenedor(false)}
          />
        </TransitionChild>

        {/* Slide-in sidebar */}
        <TransitionChild>
          <div className='fixed inset-y-0 z-[50] left-0 w-[1000px] bg-white dark:bg-dark transition duration-300 data-[closed]:-translate-x-full p-4'>

            <div className="border-b-4 flex">
              <div className="w-full">
                <h3 className='text-lg mb-2'>Vista previa de la solicitud</h3>
              </div>
              <div>
                <button 
                  onClick={() => imprimirPantlla()}
                  className="w-[30px] hover:text-primary"
                  title="Imprimir"
                >
                  <Icon icon='ic:baseline-local-printshop' className="text-base me-1" width={30} />
                </button>
              </div>
            </div>

            {/* 
              Div del cuerpo: utiliza flex-1 para ocupar el espacio restante 
              dentro del contenedor flexbox principal. 
              'overflow-y-auto' habilita el scroll vertical solo cuando el contenido excede su altura.
            */}
            <div className="flex-1 overflow-y-scroll pr-4 pl-4 h-full mt-5 pb-15 mb-15">

              <div className="grid grid-cols-12 gap-6">

                <div className="md:col-span-4 col-span-12">
                  <h6 className="text-base">Tipo de seguro:</h6>
                  <p className="text-sm ">{
                    seguroDetalle?.idTipoSeguroSeg===1 
                      ? 'DE CARGA'
                      : 'DE CONTENEDOR'
                  }</p>
                </div>

                <div className="md:col-span-4 col-span-12">
                  <h6 className="text-base">Fecha de cobertura:</h6>
                  <p className="text-sm ">{formatToDate(seguroDetalle?.fechaCoberturaSeg)}</p>
                </div>

                <div className="md:col-span-4 col-span-12">
                  <h6 className="text-base">Hora de cobertura:</h6>
                  <p className="text-sm ">{seguroDetalle?.horaCoberturaSeg}</p>
                </div>

                <div className="md:col-span-8 col-span-12">
                  <h6 className="text-base">No. guía de embarque / factura / bl / pedimento:</h6>
                  <p className="text-sm ">{seguroDetalle?.numGuiaSeg}</p>
                </div>

                <div className="md:col-span-4 col-span-12">
                  <h6 className="text-base">Referencia:</h6>
                  <p className="text-sm ">{
                    !seguroDetalle?.referenciaSeg
                      ? 'NO ESPECIFICADO'
                      : seguroDetalle?.referenciaSeg
                  }</p>
                </div>

              </div>

              {/* TITULO */}
              <div className="md:col-span-12 col-span-12 pb-2 pt-2">
                  <Alert
                      color="primary"
                      icon={HiInformationCircle}
                      className="rounded-md"
                      >
                      <span className="text-[20px] ">Asegurado y beneficiario</span>
                  </Alert>
              </div>

              <div className="grid grid-cols-12 gap-6">

                <div className="md:col-span-12 col-span-12">
                  <h6 className="text-base">Asegurado:</h6>
                  <p className="text-sm ">{seguroDetalle?.nomAsegurado}</p>
                </div>

                <div className="md:col-span-6 col-span-12">
                  <h6 className="text-base">Beneficiario:</h6>
                  <p className="text-sm ">{seguroDetalle?.nomBeneficiario}</p>
                </div>

                <div className="md:col-span-6 col-span-12">
                  <h6 className="text-base">y/o:</h6>
                  <p className="text-sm ">{
                    !seguroDetalle?.nomBeneficiarioDosSeg
                      ? 'NO ESPECIFICADO'
                      : seguroDetalle?.nomBeneficiarioDosSeg
                  }</p>
                </div>

                <div className="md:col-span-2 col-span-12">
                  <h6 className="text-base">R.F.C.:</h6>
                  <p className="text-sm ">{seguroDetalle?.rfcB}</p>
                </div>

                <div className="md:col-span-2 col-span-12">
                  <h6 className="text-base">Código postal:</h6>
                  <p className="text-sm ">{seguroDetalle?.codigoPostalB}</p>
                </div>

                <div className="md:col-span-4 col-span-12">
                  <h6 className="text-base">Estado:</h6>
                  <p className="text-sm ">{seguroDetalle?.estadoB}</p>
                </div>               

                <div className="md:col-span-4 col-span-12">
                  <h6 className="text-base">Municipio:</h6>
                  <p className="text-sm ">{seguroDetalle?.municipioB}</p>
                </div>

                <div className="md:col-span-4 col-span-12">
                  <h6 className="text-base">Colonia:</h6>
                  <p className="text-sm ">{seguroDetalle?.coloniaB}</p>
                </div>

                <div className="md:col-span-4 col-span-12">
                  <h6 className="text-base">Calle:</h6>
                  <p className="text-sm ">{seguroDetalle?.calleB}</p>
                </div>

                <div className="md:col-span-2 col-span-12">
                  <h6 className="text-base">Número exterior:</h6>
                  <p className="text-sm ">{seguroDetalle?.numExteriorB}</p>
                </div>

                <div className="md:col-span-2 col-span-12">
                  <h6 className="text-base">Número interior:</h6>
                  <p className="text-sm ">{
                    !seguroDetalle?.numInteriorB
                      ? 'NO ESPECIFICADO'
                      : seguroDetalle?.numInteriorB
                  }</p>
                </div>

              </div>

              {/* TITULO */}
              <div className="md:col-span-12 col-span-12 pb-2 pt-2">
                  <Alert
                      color="primary"
                      icon={HiInformationCircle}
                      className="rounded-md"
                      >
                      <span className="text-[20px] ">Datos del contenedor</span>
                  </Alert>
              </div>
              
              <div className="grid grid-cols-12 gap-6">

                <div className="md:col-span-3 col-span-12">
                  <h6 className="text-base">Número:</h6>
                  <p className="text-sm ">{seguroDetalle?.numContenedorSeg}</p>
                </div>

                <div className="md:col-span-5 col-span-12">
                  <h6 className="text-base">Tipo:</h6>
                  <p className="text-sm ">{seguroDetalle?.nomContenedor}</p>
                </div>

                <div className="md:col-span-4 col-span-12">
                  <h6 className="text-base">Origen de coberura:</h6>
                  <p className="text-sm ">{
                    seguroDetalle?.estadoOrigenCoberturaSeg+' - '+seguroDetalle?.municipioOrigenCoberturaSeg
                  }</p>
                </div>

                <div className="md:col-span-4 col-span-12">
                  <h6 className="text-base">Destino de cobertura:</h6>
                  <p className="text-sm ">{
                    seguroDetalle?.estadoDestinoCoberturaSeg+' - '+seguroDetalle?.municipioDestinoCoberturaSeg
                  }</p>
                </div>

                <div className="md:col-span-4 col-span-12">
                  <h6 className="text-base">Medidas de seguridad:</h6>
                  <p className="text-sm ">{seguroDetalle?.nomCarretera}</p>
                </div>

                <div className="md:col-span-4 col-span-12">
                  <h6 className="text-base">Fecha tentativa de llegada:</h6>
                  <p className="text-sm ">{formatToDate(seguroDetalle?.fechaLlegadaSeg)}</p>
                </div>

                <div className="md:col-span-12 col-span-12">
                  <h6 className="text-base">Observaciones:</h6>
                  <p className="text-sm ">{
                    !seguroDetalle?.observacionSeg
                      ? 'NO ESPECIFICADO'
                      : seguroDetalle?.observacionSeg
                  }</p>
                </div>

              </div>

              {/* TITULO */}
              <div className="md:col-span-12 col-span-12 pb-2 pt-2">
                  <Alert
                      color="primary"
                      icon={HiInformationCircle}
                      className="rounded-md"
                      >
                      <span className="text-[20px] ">Datos de facturación</span>
                  </Alert>
              </div>

              <div className="grid grid-cols-12 gap-6">

                <div className="md:col-span-5 col-span-12">
                  <h6 className="text-base">Razón social:</h6>
                  <p className="text-sm ">{seguroDetalle?.nomCliente}</p>
                </div>

                <div className="md:col-span-2 col-span-12">
                  <h6 className="text-base">R.F.C.:</h6>
                  <p className="text-sm ">{seguroDetalle?.rfcC}</p>
                </div>

                <div className="md:col-span-3 col-span-12">
                  <h6 className="text-base">Método de pago:</h6>
                  <p className="text-sm ">{seguroDetalle?.nomFormaPago}</p>
                </div>

                <div className="md:col-span-2 col-span-12">
                  <h6 className="text-base">Código postal:</h6>
                  <p className="text-sm ">{seguroDetalle?.codigoPostalC}</p>
                </div>

                <div className="md:col-span-4 col-span-12">
                  <h6 className="text-base">Estado:</h6>
                  <p className="text-sm ">{seguroDetalle?.estadoC}</p>
                </div>

                <div className="md:col-span-4 col-span-12">
                  <h6 className="text-base">Municipio:</h6>
                  <p className="text-sm ">{seguroDetalle?.municipioC}</p>
                </div>

                <div className="md:col-span-4 col-span-12">
                  <h6 className="text-base">Colonia:</h6>
                  <p className="text-sm ">{seguroDetalle?.coloniaC}</p>
                </div>

                <div className="md:col-span-4 col-span-12">
                  <h6 className="text-base">Calle:</h6>
                  <p className="text-sm ">{seguroDetalle?.calleC}</p>
                </div>

                <div className="md:col-span-2 col-span-12">
                  <h6 className="text-base">Núm exterior:</h6>
                  <p className="text-sm ">{seguroDetalle?.numExteriorC}</p>
                </div>

                <div className="md:col-span-2 col-span-12">
                  <h6 className="text-base">Núm interior:</h6>
                  <p className="text-sm ">{
                    !seguroDetalle?.numInteriorC
                      ? 'NO ESPECIFICADO'
                      : seguroDetalle?.numInteriorC
                  }</p>
                </div>

                <div className="md:col-span-4 col-span-12">
                  <h6 className="text-base">Correo electrónico:</h6>
                  <p className="text-sm ">{seguroDetalle?.correoC}</p>
                </div>

              </div>

              {/* TITULO */}
              <div className="md:col-span-12 col-span-12 pb-2 pt-2">
                  <Alert
                      color="primary"
                      icon={HiInformationCircle}
                      className="rounded-md"
                      >
                      <span className="text-[20px] ">FIN DE VISTA PREVIA</span>
                  </Alert>
              </div>
              
            </div>
                        
          </div>
        </TransitionChild>
      </Transition>

      {/* VISTA PREVIA SEGURO MERCANCIA */}
      <Transition show={openVistaRepMercancia}>
        {/* Backdrop */}
        <TransitionChild>
          <div
            className='fixed inset-0 bg-black/30 transition duration-300 data-[closed]:opacity-0'
            onClick={() => setOpenVistaRepMercancia(false)}
          />
        </TransitionChild>

        {/* Slide-in sidebar */}
        <TransitionChild>
          <div className='fixed inset-y-0 z-[50] left-0 w-[1000px] bg-white dark:bg-dark transition duration-300 data-[closed]:-translate-x-full p-4'>

            <div className="border-b-4 flex">
              <div className="w-full">
                <h3 className='text-lg mb-2'>Vista previa de la solicitud</h3>
              </div>
              <div>
                <button 
                  onClick={() => imprimirPantlla()}
                  className="w-[30px] hover:text-primary"
                  title="Imprimir"
                >
                  <Icon icon='ic:baseline-local-printshop' className="text-base me-1" width={30} />
                </button>
              </div>
            </div>

            {/* 
              Div del cuerpo: utiliza flex-1 para ocupar el espacio restante 
              dentro del contenedor flexbox principal. 
              'overflow-y-auto' habilita el scroll vertical solo cuando el contenido excede su altura.
            */}
            <div className="flex-1 overflow-y-scroll pr-4 pl-4 h-full mt-5 pb-15 mb-15">

              <div className="grid grid-cols-12 gap-6">

                <div className="md:col-span-4 col-span-12">
                  <h6 className="text-base">Tipo de seguro:</h6>
                  <p className="text-sm ">{
                    seguroDetalle?.idTipoSeguroSeg===1 
                      ? 'DE CARGA'
                      : 'DE CONTENEDOR'
                  }</p>
                </div>

                <div className="md:col-span-4 col-span-12">
                  <h6 className="text-base">Fecha de cobertura:</h6>
                  <p className="text-sm ">{formatToDate(seguroDetalle?.fechaCoberturaSeg)}</p>
                </div>

                <div className="md:col-span-4 col-span-12">
                  <h6 className="text-base">Hora de cobertura:</h6>
                  <p className="text-sm ">{seguroDetalle?.horaCoberturaSeg}</p>
                </div>

                <div className="md:col-span-8 col-span-12">
                  <h6 className="text-base">No. guía de embarque / factura / bl / pedimento:</h6>
                  <p className="text-sm ">{seguroDetalle?.numGuiaSeg}</p>
                </div>

                <div className="md:col-span-4 col-span-12">
                  <h6 className="text-base">Referencia:</h6>
                  <p className="text-sm ">{
                    !seguroDetalle?.referenciaSeg
                      ? 'NO ESPECIFICADO'
                      : seguroDetalle?.referenciaSeg
                  }</p>
                </div>

              </div>

              {/* TITULO */}
              <div className="md:col-span-12 col-span-12 pb-2 pt-2">
                  <Alert
                      color="primary"
                      icon={HiInformationCircle}
                      className="rounded-md"
                      >
                      <span className="text-[20px] ">Asegurado y beneficiario</span>
                  </Alert>
              </div>

              <div className="grid grid-cols-12 gap-6">

                <div className="md:col-span-12 col-span-12">
                  <h6 className="text-base">Asegurado:</h6>
                  <p className="text-sm ">{seguroDetalle?.nomAsegurado}</p>
                </div>

                <div className="md:col-span-6 col-span-12">
                  <h6 className="text-base">Beneficiario:</h6>
                  <p className="text-sm ">{seguroDetalle?.nomBeneficiario}</p>
                </div>

                <div className="md:col-span-6 col-span-12">
                  <h6 className="text-base">y/o:</h6>
                  <p className="text-sm ">{
                    !seguroDetalle?.nomBeneficiarioDosSeg
                      ? 'NO ESPECIFICADO'
                      : seguroDetalle?.nomBeneficiarioDosSeg
                  }</p>
                </div>

                <div className="md:col-span-2 col-span-12">
                  <h6 className="text-base">R.F.C.:</h6>
                  <p className="text-sm ">{seguroDetalle?.rfcB}</p>
                </div>

                <div className="md:col-span-2 col-span-12">
                  <h6 className="text-base">Código postal:</h6>
                  <p className="text-sm ">{seguroDetalle?.codigoPostalB}</p>
                </div>

                <div className="md:col-span-4 col-span-12">
                  <h6 className="text-base">Estado:</h6>
                  <p className="text-sm ">{seguroDetalle?.estadoB}</p>
                </div>               

                <div className="md:col-span-4 col-span-12">
                  <h6 className="text-base">Municipio:</h6>
                  <p className="text-sm ">{seguroDetalle?.municipioB}</p>
                </div>

                <div className="md:col-span-4 col-span-12">
                  <h6 className="text-base">Colonia:</h6>
                  <p className="text-sm ">{seguroDetalle?.coloniaB}</p>
                </div>

                <div className="md:col-span-4 col-span-12">
                  <h6 className="text-base">Calle:</h6>
                  <p className="text-sm ">{seguroDetalle?.calleB}</p>
                </div>

                <div className="md:col-span-2 col-span-12">
                  <h6 className="text-base">Número exterior:</h6>
                  <p className="text-sm ">{seguroDetalle?.numExteriorB}</p>
                </div>

                <div className="md:col-span-2 col-span-12">
                  <h6 className="text-base">Número interior:</h6>
                  <p className="text-sm ">{
                    !seguroDetalle?.numInteriorB
                      ? 'NO ESPECIFICADO'
                      : seguroDetalle?.numInteriorB
                  }</p>
                </div>

              </div>

              {/* TITULO */}
              <div className="md:col-span-12 col-span-12 pb-2 pt-2">
                  <Alert
                      color="primary"
                      icon={HiInformationCircle}
                      className="rounded-md"
                      >
                      <span className="text-[20px] ">Embarque</span>
                  </Alert>
              </div>

              <div className="grid grid-cols-12 gap-6">

                <div className="md:col-span-6 col-span-12">
                  <h6 className="text-base">¿Es un doble remolque (carga full)?:</h6>
                  <p className="text-sm ">{
                    seguroDetalle?.remolqueFullSeg===1
                      ? 'SI'
                      : 'NO'
                  }</p>
                </div>

                <div className="md:col-span-6 col-span-12">
                  <h6 className="text-base">¿Además de la carga se asegura el contenedor?:</h6>
                  <p className="text-sm ">{
                    seguroDetalle?.aseguraContenedorSeg===1
                      ? 'SI'
                      : 'NO'
                  }</p>
                </div>

              </div>

              {/* TITULO */}
              <div className="md:col-span-12 col-span-12 pb-2 pt-2">
                  <Alert
                      color="primary"
                      icon={HiInformationCircle}
                      className="rounded-md"
                      >
                      <span className="text-[20px] ">Contenedores</span>
                  </Alert>
              </div>

              <div className="grid grid-cols-12 gap-6">

                {contenedoresSeguroMer.map((contenedorMercancia, index, arr) => 

                  ( <div key={`${index}`}>
                    <div className="md:col-span-1 col-span-12">
                      <h6 className="text-base">#:</h6>
                      <p className="text-sm ">{index}</p>
                    </div>

                    <div className="md:col-span-5 col-span-12">
                      <h6 className="text-base">Núm contenedor:</h6>
                      <p className="text-sm ">{contenedorMercancia?.numContenedorCSM}</p>
                    </div>

                    <div className="md:col-span-6 col-span-12">
                      <h6 className="text-base">Tipo:</h6>
                      <p className="text-sm ">{contenedorMercancia?.nomContenedor}</p>
                    </div>
                  </div> )

                )}

              </div>


              {/* TITULO */}
              <div className="md:col-span-12 col-span-12 pb-2 pt-2">
                  <Alert
                      color="primary"
                      icon={HiInformationCircle}
                      className="rounded-md"
                      >
                      <span className="text-[20px] ">Cajas</span>
                  </Alert>
              </div>

              <div className="grid grid-cols-12 gap-6">

                {cajasSeguroMer.map((cajaMercancia, index, arr) => 

                  ( <div key={`${index}`}>
                    <div className="md:col-span-1 col-span-12">
                      <h6 className="text-base">#:</h6>
                      <p className="text-sm ">{index}</p>
                    </div>

                    <div className="md:col-span-5 col-span-12">
                      <h6 className="text-base">Número:</h6>
                      <p className="text-sm ">{cajaMercancia?.numCajaCSM}</p>
                    </div>

                    <div className="md:col-span-6 col-span-12">
                      <h6 className="text-base">Tipo:</h6>
                      <p className="text-sm ">{cajaMercancia?.tipoCajaCSM}</p>
                    </div>
                  </div> )

                )}

              </div>
              
              <div className="grid grid-cols-12 gap-6">

                <div className="md:col-span-2 col-span-12">
                  <h6 className="text-base">Medio de transporte:</h6>
                  <p className="text-sm ">{seguroDetalle?.nomTransporte}</p>
                </div>

                <div className="md:col-span-2 col-span-12">
                  <h6 className="text-base">Embarque:</h6>
                  <p className="text-sm ">{seguroDetalle?.nomEmbarque}</p>
                </div>

                <div className="md:col-span-2 col-span-12">
                  <h6 className="text-base">¿Cuenta con GPS?:</h6>
                  <p className="text-sm ">{
                    seguroDetalle?.tieneGpsSeg==1
                      ? 'SI'
                      : 'NO'
                  }</p>
                </div>

                <div className="md:col-span-6 col-span-12">
                  <h6 className="text-base">El traslado se efectúa por:</h6>
                  <p className="text-sm ">{
                    seguroDetalle?.nomTraslado
                  }</p>
                </div>

                <div className="md:col-span-3 col-span-12">
                  <h6 className="text-base">Origen del embarque:</h6>
                  <p className="text-sm ">{seguroDetalle?.paisOrigenSeg}</p>
                </div>

                <div className="md:col-span-4 col-span-12">
                  <h6 className="text-base">Tipo de mercancías:</h6>
                  <p className="text-sm ">{seguroDetalle?.mercanciaSeg}</p>
                </div>

                <div className="md:col-span-12 col-span-12">
                  <h6 className="text-base">Origen de cobertura:</h6>
                </div>

                <div className="md:col-span-4 col-span-12">
                  <h6 className="text-base">País::</h6>
                  <p className="text-sm ">{seguroDetalle?.paisOrigenCoberturaSeg}</p>
                </div>

                <div className="md:col-span-4 col-span-12">
                  <h6 className="text-base">Estado:</h6>
                  <p className="text-sm ">{seguroDetalle?.estadoOrigenCoberturaSeg}</p>
                </div>

                <div className="md:col-span-4 col-span-12">
                  <h6 className="text-base">Población, Municipio o Delegación:</h6>
                  <p className="text-sm ">{seguroDetalle?.municipioOrigenCoberturaSeg}</p>
                </div>

                <div className="md:col-span-12 col-span-12">
                  <h6 className="text-base">Destino final:</h6>
                </div>

                <div className="md:col-span-4 col-span-12">
                  <h6 className="text-base">País::</h6>
                  <p className="text-sm ">{seguroDetalle?.paisDestinoCoberturaSeg}</p>
                </div>

                <div className="md:col-span-4 col-span-12">
                  <h6 className="text-base">Estado:</h6>
                  <p className="text-sm ">{seguroDetalle?.estadoDestinoCoberturaSeg}</p>
                </div>

                <div className="md:col-span-4 col-span-12">
                  <h6 className="text-base">Población, Municipio o Delegación:</h6>
                  <p className="text-sm ">{seguroDetalle?.municipioDestinoCoberturaSeg}</p>
                </div>

                <div className="md:col-span-3 col-span-12">
                  <h6 className="text-base">Fecha tentativa de llegada:</h6>
                  <p className="text-sm ">{formatToDate(seguroDetalle?.fechaLlegadaSeg)}</p>
                </div>

                <div className="md:col-span-5 col-span-12">
                  <h6 className="text-base">Tipo de empaque:</h6>
                  <p className="text-sm ">{seguroDetalle?.nomEmpaque}</p>
                </div>

                <div className="md:col-span-2 col-span-12">
                  <h6 className="text-base">Moneda:</h6>
                  <p className="text-sm ">{seguroDetalle?.nomMoneda}</p>
                </div>

                <div className="md:col-span-2 col-span-12">
                  <h6 className="text-base">Valor del embarque:</h6>
                  <p className="text-sm ">{formatearComoPesos(Number(seguroDetalle?.costoEmbarqueSeg))}</p>
                </div>

                <div className="md:col-span-6 col-span-12">
                  <h6 className="text-base">¿Se trata de embarques usados, reconstruidos y/o de desperdicio?:</h6>
                  <p className="text-sm ">{
                    seguroDetalle?.estadoEmbarqueSeg==1
                      ? 'SI'
                      : 'NO'
                  }</p>
                </div>

                <div className="md:col-span-6 col-span-12">
                  <h6 className="text-base">¿El trayecto es continuación de viaje?:</h6>
                  <p className="text-sm ">{
                    seguroDetalle?.tieneGpsSeg==1
                      ? 'SI'
                      : 'NO'
                  }</p>
                </div>

              </div>

              {/* TITULO */}
              <div className="md:col-span-12 col-span-12 pb-2 pt-2">
                  <Alert
                      color="primary"
                      icon={HiInformationCircle}
                      className="rounded-md"
                      >
                      <span className="text-[20px] ">Linea de transportista</span>
                  </Alert>
              </div>

              <div className="grid grid-cols-12 gap-6">

                <div className="md:col-span-4 col-span-12">
                  <h6 className="text-base">Nombre de la linea transportista:</h6>
                  <p className="text-sm ">{seguroDetalle?.nomLineaTransporteSeg}</p>
                </div>

                <div className="md:col-span-3 col-span-12">
                  <h6 className="text-base">Tipo de línea transportista:</h6>
                  <p className="text-sm ">{seguroDetalle?.nomLineaTransporte}</p>
                </div>

                <div className="md:col-span-3 col-span-12">
                  <h6 className="text-base">Tipo de vehículo:</h6>
                  <p className="text-sm ">{seguroDetalle?.nomVehiculo}</p>
                </div>

                <div className="md:col-span-2 col-span-12">
                  <h6 className="text-base">Placas:</h6>
                  <p className="text-sm ">{seguroDetalle?.placasSeg}</p>
                </div>

                <div className="md:col-span-2 col-span-12">
                  <h6 className="text-base">Marca:</h6>
                  <p className="text-sm ">{seguroDetalle?.marcaSeg}</p>
                </div>

                <div className="md:col-span-2 col-span-12">
                  <h6 className="text-base">Serie:</h6>
                  <p className="text-sm ">{seguroDetalle?.serieSeg}</p>
                </div>

                <div className="md:col-span-2 col-span-12">
                  <h6 className="text-base">Color:</h6>
                  <p className="text-sm ">{seguroDetalle?.colorSeg}</p>
                </div>

                <div className="md:col-span-2 col-span-12">
                  <h6 className="text-base">Modelo:</h6>
                  <p className="text-sm ">{seguroDetalle?.modeloSeg}</p>
                </div>

                <div className="md:col-span-2 col-span-12">
                  <h6 className="text-base">Motor:</h6>
                  <p className="text-sm ">{seguroDetalle?.motorSeg}</p>
                </div>

                <div className="md:col-span-12 col-span-12">
                  <h6 className="text-base">Nombre del chofer:</h6>
                  <p className="text-sm ">{seguroDetalle?.nomChoferSeg}</p>
                </div>

                <div className="md:col-span-12 col-span-12">
                  <h6 className="text-base">Observaciones:</h6>
                  <p className="text-sm ">{seguroDetalle?.observacionSeg}</p>
                </div>

              </div>

              {/* TITULO */}
              <div className="md:col-span-12 col-span-12 pb-2 pt-2">
                  <Alert
                      color="primary"
                      icon={HiInformationCircle}
                      className="rounded-md"
                      >
                      <span className="text-[20px] ">Datos de facturación</span>
                  </Alert>
              </div>

              <div className="grid grid-cols-12 gap-6">

                <div className="md:col-span-5 col-span-12">
                  <h6 className="text-base">Razón social:</h6>
                  <p className="text-sm ">{seguroDetalle?.nomCliente}</p>
                </div>

                <div className="md:col-span-2 col-span-12">
                  <h6 className="text-base">R.F.C.:</h6>
                  <p className="text-sm ">{seguroDetalle?.rfcC}</p>
                </div>

                <div className="md:col-span-3 col-span-12">
                  <h6 className="text-base">Método de pago:</h6>
                  <p className="text-sm ">{seguroDetalle?.nomFormaPago}</p>
                </div>

                <div className="md:col-span-2 col-span-12">
                  <h6 className="text-base">Código postal:</h6>
                  <p className="text-sm ">{seguroDetalle?.codigoPostalC}</p>
                </div>

                <div className="md:col-span-4 col-span-12">
                  <h6 className="text-base">Estado:</h6>
                  <p className="text-sm ">{seguroDetalle?.estadoC}</p>
                </div>

                <div className="md:col-span-4 col-span-12">
                  <h6 className="text-base">Municipio:</h6>
                  <p className="text-sm ">{seguroDetalle?.municipioC}</p>
                </div>

                <div className="md:col-span-4 col-span-12">
                  <h6 className="text-base">Colonia:</h6>
                  <p className="text-sm ">{seguroDetalle?.coloniaC}</p>
                </div>

                <div className="md:col-span-4 col-span-12">
                  <h6 className="text-base">Calle:</h6>
                  <p className="text-sm ">{seguroDetalle?.calleC}</p>
                </div>

                <div className="md:col-span-2 col-span-12">
                  <h6 className="text-base">Núm exterior:</h6>
                  <p className="text-sm ">{seguroDetalle?.numExteriorC}</p>
                </div>

                <div className="md:col-span-2 col-span-12">
                  <h6 className="text-base">Núm interior:</h6>
                  <p className="text-sm ">{
                    !seguroDetalle?.numInteriorC
                      ? 'NO ESPECIFICADO'
                      : seguroDetalle?.numInteriorC
                  }</p>
                </div>

                <div className="md:col-span-4 col-span-12">
                  <h6 className="text-base">Correo electrónico:</h6>
                  <p className="text-sm ">{seguroDetalle?.correoC}</p>
                </div>

              </div>

              {/* TITULO */}
              <div className="md:col-span-12 col-span-12 pb-2 pt-2">
                  <Alert
                      color="primary"
                      icon={HiInformationCircle}
                      className="rounded-md"
                      >
                      <span className="text-[20px] ">FIN DE VISTA PREVIA</span>
                  </Alert>
              </div>
              
            </div>
                        
          </div>
        </TransitionChild>
      </Transition>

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