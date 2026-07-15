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
import { Alert, Badge, Button, Modal, Tabs, Textarea, TextInput } from "flowbite-react";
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
import { Input } from '@headlessui/react'
import { useFacturaStore } from "./context";
import { Icon } from "@iconify/react/dist/iconify.js";
import { redirect, usePathname } from "next/navigation";
import { tipoDataCertificadoSeguro } from "@/app/(DashboardLayout)/types/certificado-seguro/type-certificado-seguro";
import { tipoDataFactura } from "./type/type-factura";
import { formatearComoPesos, formatToDate, formatToDateMysql, formatToDateTime, formatToTime } from "@/app/api/globalFetcher";
//import FormCertificadoMercancia from "../../components/form-certificado-mercancia";
//import DialogoModal from '../../../../components/modal-information/modal-information';
import LoadingModal from "@/app/components/modal-loading/modal-loading";
import { useSessionStore } from "@/app/auth/context";
const columnasFacturas = createColumnHelper<tipoDataFactura>();

const colorMap: Record<string, string> = {
  0:'bg-red-700 text-red-700',
  1:'bg-blue-500 text-blue-500',
  2:'bg-green-500 text-green-500',
};

const diasTranscurridos = (
  fechaInicio: Date | string,
  diasVencimiento: number
): number => {
  const inicio = new Date(fechaInicio);
  const fin = new Date();

  // Eliminar la hora para comparar solo fechas
  inicio.setHours(0, 0, 0, 0);
  fin.setHours(0, 0, 0, 0);

  const diferenciaMs = fin.getTime() - inicio.getTime();

  const dias = Math.floor(diferenciaMs / (1000 * 60 * 60 * 24));

  //const total = diasVencimiento - dias

  return diasVencimiento - (dias-1)
};

function page() {
  const {facturas,getFactura,descargarFacturaPdf,descargarFacturaXml,fijarFactura,alert,clearAlert,loading}=useFacturaStore();
  //const [editingSeguro,setEditingSeguro]=useState<Omit<tipoDataFactura,'acciones'> | null>(null);
  const [isDeleteModalOpen,setIsDeleteModalOpen]=useState(false);
  const [tipoPregunta,setTipoPregunta]=useState(1);
  const [seguroToDelete,setSeguroToDelete]=useState<number | null>(null);
  //const [isModalOpenSeleccion,setIsModalOpenSeleccion]=useState(false);
  //const [isModalOpenContenedor,setIsModalOpenContenedor]=useState(false);
  //const [openVistaRepContenedor, setOpenVistaRepContenedor] = useState(false)
  //const [seguroDetalle,setSeguroDetalle]=useState<tipoDataFactura | null>(null);
  const [columnFilters, setColumnFilters] = React.useState([]);
  const [filters, setFilters] = useState<{ [key: string]: string }>({
          folioLocalF: '',
          numOperacionSafeLinkSeg:'',
          nomClienteBase:'',
          nomCliente:'',
          fechaAltaF:'',
      }); 
  const {user}=useSessionStore();
  const userNew=JSON.parse(user);

  const [emails, setEmails] = useState<string[]>([]);

  /* DEFINIMOS LAS COLUMNAS CON DATOS Y CABECERAS */
  const columns = [
    columnasFacturas.accessor("folioLocalF", {
      cell: (info) => (
        <div className={`flex gap-2 min-w-[100px]`}>
          <div
            className={`h-12 w-1 ${colorMap[info.row.original.idEstatusF || 0] || 'bg-gray-400'} `}
          >
          .
          </div>
          <div className="w-full">
            <h6 className="text-[11px]">{'SRS - '+info.row.original.folioLocalF}</h6>
            <p className="text-[11px] card-subtitle mb-0 mt-1 flex items-center">
               {
                
                info.row.original.idEstatusF==0
                    ? 'CANCELADA'
                    : info.row.original.idEstatusF==1
                        ? diasTranscurridos(formatToDateMysql(info.row.original.fechaAltaF),info.row.original.diasVencimientoDC)<0
                            ? 'VENCIDA'
                            : `${diasTranscurridos(formatToDateMysql(info.row.original.fechaAltaF),info.row.original.diasVencimientoDC)} DIAS PARA VENCER`
                        : 'PAGADA'
               }
            </p> 
          </div>
            
        </div>
      ),
      header: () => <div className="min-w-[100px] text-[11px]">Folio</div>,
    }),
    columnasFacturas.accessor("totalF", {
      cell: (info) => (
        <div className={`text-center min-w-[100px]`}>
            <h6 className="text-[11px]">{formatearComoPesos(info.getValue())}</h6>
            <p className="text-[11px]">{formatToDateTime(info.row.original.fechaAltaF)}</p>
        </div>
      ),
      header: () => <div className="min-w-[100px] text-[11px]">Total</div>,
    }),
    columnasFacturas.accessor("nomClienteBase", {
      cell: (info) => (
        <div className={` min-w-[150px]`}>
            <p className="text-[11px]">{info.getValue()}</p>
        </div>
      ),
      header: () => <div className="min-w-[150px] text-[11px]">Cliente base</div>,
    }),
    columnasFacturas.accessor("nomCliente", {
      cell: (info) => (
        <div className={`min-w-[250px]`}>
            <h6 className="text-[11px]">{info.row.original.rfcC}</h6>
            <p className="text-[11px]">{info.getValue()}</p>
        </div>
      ),
      header: () => <div className="min-w-[250px] text-[11px]">Cliente</div>,
    }),
    columnasFacturas.accessor("numOperacionSafeLinkSeg", {
      cell: (info) => (
        <div className={`text-center min-w-[120px]`}>
          <h6 className="text-[11px]">
            {info.getValue()}
          </h6>
          <p className="text-[11px]">
            {info.row.original.numSeguridadSafeLinkSeg}
          </p>
        </div>
      ),
      header: () => <div className="min-w-[120px] text-[11px]">Certificado</div>,
    }),
    columnasFacturas.accessor("idFactura", {
      cell: (info:any) => (
        <>
            <div className={'flex flex-wrap items-center justify-center gap-1 w-[180px]'}>
                {/* BOTON FIJAR SOLICITUD */}
                <button
                    onClick={() =>{fijarFactura(info.getValue())}}
                    className={info.row.original.fijarF==1 ? "text-red-500 mr-2" : "hover:text-red-500 mr-2"} 
                    title="Fijar factura"
                >
                    <Icon icon='ic:sharp-push-pin' className="text-base me-1" width={24} />
                </button>
                {/* BOTON PARA REENVIAR CORREO DESDE SAFELINK */}
                {/* <button
                  onClick={() =>{openDeleteModal(info.getValue(),2)}}
                  className="hover:text-success mr-2"
                  title="Enviar certificado por correo"
                  disabled={info.row.original.idEstatusF>1 ? false : true}
                >
                    <Icon icon='ic:baseline-attach-email' className="text-base me-1" width={24} />
                </button>  */}
                {/* BOTON DESCARGAR XML */}
                <button 
                    onClick={() => descargarFacturaXml(info.getValue())}
                    className="hover:text-orange-500 mr-2"
                    title="Descargar XML"
                    disabled={info.row.original.idEstatusF!=0 ? false : true}
                >
                    <Icon icon='mdi:file-code' className="text-base me-1" width={20} />
                </button>
                {/* BOTON PARA DESCARGAR PDF */}
                <button
                    onClick={()=>{
                        descargarFacturaPdf(info.getValue());
                    }}
                    className="hover:text-amber-500 mr-2"
                    title="Descargar factura"
                    disabled={info.row.original.idEstatusF!=0 ? false : true}
                >
                    <Icon icon='mdi:file-pdf' className="text-base me-1" width={20} />
                </button>
                {/* BOTON PARA ENTRAR A DETALLES Y HACER CALCULO */}
                <button
                  onClick={()=>{
                    openModalDetalles(info.getValue());
                  }}
                  className="hover:text-amber-500 mr-2"
                  title="Detalles"
                  disabled={info.row.original.idEstatusF==1 ? false : true}
                >
                  <Icon icon='mdi:decagram' className="text-base me-1" width={20} />
                </button>
                {/* BOTON ELIMINAR */}
                <button
                  onClick={() =>openDeleteModal(info.getValue(),1)}
                  className="hover:text-error"
                  title="Eliminar"
                  disabled={info.row.original.idEstatusF!=0 ? false : true}
                >
                  <Icon icon='ic:baseline-delete-forever' className="text-base me-1" width={20} />
                </button>
            </div>          
        </>
      ),
      header: () => <div className={'w-[180px] text-[11px] text-center'}>Acciones</div>,
    }),
  ]; 

    //FILTROS PARA BUSCAR DATOS EN TABLA
    const filteredData = useMemo(() => {
        return facturas.filter((item:any) => {
            return Object.keys(filters).every(key => {
                const filterValue = filters[key].toLowerCase();

                if (!filterValue) return true;

                if (key === "numOperacionSafeLinkSeg") {
                    return (
                    item.numOperacionSafeLinkSeg?.toLowerCase().includes(filterValue) ||
                    item.numSeguridadSafeLinkSeg?.toLowerCase().includes(filterValue)
                    );
                }else if(key === "folioLocalF"){
                    return (
                    item.folioLocalF?.toLowerCase().includes(filterValue)
                    );
                }else if(key === "nomClienteBase"){
                    return (
                    item.nomClienteBase?.toLowerCase().includes(filterValue)
                    );
                }else if(key === "nomCliente"){
                    return (
                    item.nomCliente?.toLowerCase().includes(filterValue) ||
                    item.rfcC?.toLowerCase().includes(filterValue)
                    );
                }else if(key === "fechaAltaF"){
                    return (
                    item.fechaAltaF?.toLowerCase().includes(filterValue)
                    );
                }
            });
        });
    }, [facturas, filters]); 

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

    /* ABRIMOS LA VENTANA DE DETALLES */
    const openModalDetalles = (id:any) => {
        redirect(`/facturas/detalles/${id}`);
    };

    /* CERRAMOS LA VENTANA MODAL DE ADD/UPDATE MERCANCIA*/
    /* const closeModalMercancia=()=>{
        setIsModalOpenMercancia(false);
        setEditingSeguro(null);
    } */

    /* ABRIMOS LA VENTANA MODAL DE CONFIRMAR ELIMINAR REGISTRO */
    const openDeleteModal = (id: number,tipoProceso:number) => {
        setTipoPregunta(tipoProceso)
        setSeguroToDelete(id);
        setEmails([])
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
        //await deleteSeguro(seguroToDelete);
        closeDeleteModal();
        }
    };

    /* CONFIRMAMOS ENVIAR EL CORREO*/
    /* const confirmSendMail = async () => {
        if (seguroToDelete !== null) {
            const seguroFind:any= seg === seguroToDelete);
            await sendMailPdfSafeLink(seguroFind,userNew.idUsuario,emails);
            closeDeleteModal();
        }
    }; */

    useEffect(() => {
        //ACTIVAN LAS ALERTAS DE MENSAJES DE ACCION 
        getFactura();

        if(alert){
        const timer=setTimeout(() => {
            clearAlert();
        }, 3000);
        return ()=> clearTimeout(timer);
        }
    }, [alert, clearAlert]);

  return (
    <>
      {/* CUERPO DE PAGINA */}
      {/* <TitleIconCard title="Seguros" onDownload={handleDownload} > */}
        <div className="border rounded-xl border-ld overflow-hidden bg-white shadow-sm">
          <div className="flex justify-between items-center border-b border-ld px-6 py-4">
            <h5 className="text-xl font-semibold">Facturas</h5>
          </div>
          
          <div className="p-5 bg-gray-100 border-b">
              {/* Filtering Inputs */}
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
                          placeholder="Usuario"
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

      {/* BOTON AGREGAR REGISTRO */}
      {/* <Button className="h-14 w-14 flex justify-center items-center fixed bottom-6 end-6  rounded-full hover:bg-primaryemphasis" color={"success"} onClick={openModalSeleccion} >
        <IconPlus />
      </Button> */}


      {/* MODAL PARA SELECCIONAL PROVEEDOR*/}
      {/* <Modal show={isModalOpenSeleccion} size={'3xl'} onClose={closeModalSeleccion} >
        <Modal.Header className="pb-0">
          <div className="grid grid-cols-12 gap-6">
            <div className="md:col-span-12 col-span-12">
              Seleccion de proveedor
            </div>
          </div>
        </Modal.Header>
        <Modal.Body>
          <FormSeleccion onCloseSeleccion={closeModalSeleccion} />
        </Modal.Body>
      </Modal> */}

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
                {tipoPregunta===1
                  ? '¿Estás seguro que deseas cancelar la factura?'
                  : tipoPregunta===2
                    ? '¿Estás seguro que deseas enviar el certificado por correo?'
                    : tipoPregunta===3
                      ? '¿Estás seguro que deseas enviar la solicitud a SafeLink?'
                      : '¿Estás seguro que deseas certificar la solicitud con SafeLink?'
                }
            </h3>
            
            {
              tipoPregunta==2
                ? <>
                  <div className="md:col-span-6 col-span-12 pb-3">
                    <label htmlFor="" className="mb-2 block capitalize text-black">
                        Agregar correos adicionales:
                    </label>
                    {/* <EmailTagsInput
                      value={emails}
                      onChange={setEmails}
                    /> */}
                  </div>
                </>
                
                : null
            }
            

            <div className="flex justify-center gap-4">
                {tipoPregunta===1
                  ? <Button color="failure" onClick={confirmDelete} disabled={loading}>
                      Si, cancelar
                  </Button>
                  : tipoPregunta===2
                    ? <Button color="success" /* onClick={confirmSendMail} */ disabled={loading}>
                        Si, enviar
                    </Button>
                    : tipoPregunta===3
                      ? <Button color="success" /* onClick={confirmSendSolicitud} */ disabled={loading}>
                          Si, enviar
                      </Button>
                      : <Button color="success" /* onClick={confirmCertificarSolicitud} */ disabled={loading}>
                            Si, certificar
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
      {/* MODAL LOADING */}
      <LoadingModal loading={loading} />
    </>
  );
}

export default page;