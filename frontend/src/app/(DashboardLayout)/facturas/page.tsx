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
import { Badge, Button, Modal } from "flowbite-react";
import {
  IconChevronLeft,
  IconChevronRight,
  IconChevronsLeft,
  IconChevronsRight,
  IconInfoCircle,
} from "@tabler/icons-react";
import { Input } from '@headlessui/react'
import { useFacturaStore } from "./context";
import { Icon } from "@iconify/react/dist/iconify.js";
import { tipoDataFactura } from "./type/type-factura";
import { formatearComoPesos, formatToDateMysql, formatToDateTime } from "@/app/api/globalFetcher";
import LoadingModal from "@/app/components/modal-loading/modal-loading";
import { useSessionStore } from "@/app/auth/context";
import FormFactura from "./components/form-factura";
import TableFactura from "./components/table-factura";
import TableSolicitudes from "./components/table-solicitudes";
import { useHomeStore } from "../home/context";
import GlobalAlert from "@/hooks/globalAlert";
import FormMotivoCancelacion from "./components/form-motivo-cancelacion";
import FormComplementoPago from "./components/form-complemento-pago";
import ModalHeader from "@/app/components/modal-header/modal-header";
import { redirect } from "next/navigation";
const columnasFacturas = createColumnHelper<tipoDataFactura>();

const colorMap: Record<string, string> = {
  0:'bg-red-700 text-red-700',
  1:'bg-yellow-500 text-yellow-500',
  2:'bg-blue-500 text-blue-500',
  3:'bg-green-500 text-green-500',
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
  const {facturas,getFactura,getMisFactura,descargarFacturaPdf,descargarFacturaXml,fijarFactura,sendFacturasProcesar,deleteSolicitudFactura,listaFacturasSolicitudes}=useFacturaStore();

  const { loading } = useHomeStore();
  
  const {user}=useSessionStore();

  const [isDeleteModalOpen,setIsDeleteModalOpen]=useState(false);
  const [isMotivoCancelarModalOpen,setIsMotivoCancelarModalOpen]=useState(false);
  const [isComplementoPagoModalOpen,setIsComplementoPagoModalOpen]=useState(false);
  const [tipoPregunta,setTipoPregunta]=useState(1);
  const [facturaToDelete,setFacturaToDelete]=useState<number | null>(null);
  const [isFacturarModalOpen,setIsFacturarModalOpen]=useState(false);
  const [isListaFacturaModalOpen,setIsListaFacturaModalOpen]=useState(false);
  const [tipoListaFactura,setTipoListaFactura]=useState(0);
  const [idFactura,setIdFactura]=useState(0);
  const [idCliente,setIdCliente]=useState(0);
  const [columnFilters, setColumnFilters] = React.useState([]);
  const [filters, setFilters] = useState<{ [key: string]: string }>({
          folioLocalF: '',
          numOperacionSafeLinkSeg:'',
          nomClienteBase:'',
          nomCliente:'',
          fechaAltaF:'',
      }); 
  
  const [isOpenMotivoCancelacion,setIsOpenMotivoCancelacion]=useState(false);
  const [motivoCancelacion,setMotivoCancelacion]=useState<string | null>(null);

  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [idClienteFactura,setIdClienteFactura]=useState<number | null>(null);
  const [metodoPagoFac,setMetodoPagoFac]=useState<string | null>(null);
  const [emails, setEmails] = useState<string[]>([]);

  const toggleSelected = (id: number) => {
    setSelectedIds((prev) =>{

      let nuevosIds: number[];
      const facturaFound:any= facturas?.find(p => p.idFactura === id)

      if((idClienteFactura===Number(facturaFound.idClienteF) || !idClienteFactura) && (metodoPagoFac===facturaFound.metodoPagoF || !metodoPagoFac)){
        nuevosIds = prev.includes(id)
          ? prev.filter((item) => item !== id)
          : [...prev, id];

        if (!nuevosIds.length) {
          setIdClienteFactura(null)
          setMetodoPagoFac(null)
        }else{
          setIdClienteFactura(Number(facturaFound.idClienteF))
          setMetodoPagoFac(facturaFound.metodoPagoF)
        }

        return nuevosIds;
      }else{
        return prev
      }

    });

  };

  /* DEFINIMOS LAS COLUMNAS CON DATOS Y CABECERAS */
  const columns = useMemo(() => [
    columnasFacturas.accessor("folioLocalF", {
      cell: (info) => (
        <div className={`flex gap-2 min-w-[100px]`}>
          <div
            className={`h-12 w-1 ${colorMap[info.row.original.idEstatusF]} `}
          >
          .
          </div>
          <div className="w-full">
            {
              info.row.original.idEstatusF==1
                ? <h6 className="mt-3"></h6>
                : <h6 className="text-[11px]">{info.row.original.serieLocalF+'- '+info.row.original.folioLocalF}</h6>
            }
            
            <p className="text-[11px] card-subtitle mb-0 mt-1 flex items-center">
               {
                
                info.row.original.idTipoF==1
                ? info.row.original.idEstatusF==0
                    ? <Badge
                        color={`lighterror`}
                        className="capitalize"
                      >
                        CANCELADA
                      </Badge>

                    : info.row.original.idEstatusF==1
                        ? <Badge
                            color={`lightwarning`}
                            className="capitalize"
                          >
                            PENDIENTE DE FACTURAR
                          </Badge>
                        : info.row.original.idEstatusF==2
                          ? info.row.original.metodoPagoF=='PUE'
                            ? <Badge
                                color={`lightwarning`}
                                className="capitalize"
                              >
                                PENDIENTE DE PAGO
                              </Badge>
                            : diasTranscurridos(formatToDateMysql(info.row.original.fechaAltaF),info.row.original.diasVencimientoC)<0
                              ? <Badge
                                  color={`lighterror`}
                                  className="capitalize"
                                >
                                  VENCIDA
                                </Badge>
                              : <Badge
                                  color={`lightprimary`}
                                  className="capitalize"
                                >
                                  `${diasTranscurridos(formatToDateMysql(info.row.original.fechaAltaF),info.row.original.diasVencimientoC)} DIAS PARA VENCER`
                                </Badge>
                          : <Badge
                            color={`lightsuccess`}
                            className="capitalize"
                          >
                            PAGADA
                          </Badge>
                : <Badge
                    color={`lightprimary`}
                    className="capitalize"
                  >
                    COMPLEMENTO DE PAGO
                  </Badge>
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
            <p className="text-[11px]">{info.row.original.metodoPagoF}</p>
        </div>
      ),
      header: () => <div className="min-w-[100px] text-[11px]">Total</div>,
    }),
    columnasFacturas.accessor("restaF", {
      cell: (info) => (
        <div className={`text-center min-w-[100px]`}>
          {
            info.getValue()===0
              ? <h6 className="text-[11px]">Pagada</h6>
              :<>
                <h6 className="text-[11px]">{formatearComoPesos(info.getValue())}</h6>
                <p className="text-[11px]">{formatearComoPesos(info.row.original.abonadoF)}</p>
              </>
          }
            
        </div>
      ),
      header: () => <div className="min-w-[100px] text-[11px]">Resta / Abonado</div>,
    }),
    columnasFacturas.accessor("nomClienteBase", {
      cell: (info) => (
        <div className={` min-w-[150px]`}>
            <h6 className="text-[11px]">{info.getValue()}</h6>
            {
              info.row.original.fechaFacturaF
              ? <p className="text-[11px]">{formatToDateTime(info.row.original.fechaFacturaF)}</p>
              : <p className="text-[11px]">PENDIENTE</p>
            }
        </div>
      ),
      header: () => <div className="min-w-[150px] text-[11px]">Cliente base / Fecha factura</div>,
    }),
    columnasFacturas.accessor("nomCliente", {
      cell: (info) => (
        <div className={`min-w-[250px]`}>
            <h6 className="text-[11px]">{info.getValue()}</h6>
            <p className="text-[11px]">{info.row.original.rfcC}</p>
        </div>
      ),
      header: () => <div className="min-w-[250px] text-[11px]">Cliente</div>,
    }),
    columnasFacturas.accessor("idFactura", {
      cell: (info:any) => (
        <>
            <div className={'flex flex-wrap items-center justify-center gap-1 w-[260px]'}>
                {/* BOTON FIJAR SOLICITUD */}
                <button
                    onClick={() =>{fijarFactura(info.getValue())}}
                    className={info.row.original.isFijoF ? "text-red-500 mr-2" : "hover:text-red-500 mr-2"} 
                    title="Fijar factura"
                >
                    <Icon icon='ic:sharp-push-pin' className="text-base me-1" width={22} />
                </button>

                {/* BOTON PARA DETALLES FACTURAS */}
                <button
                  onClick={() =>{
                    info.row.original.idEstatusF===0
                    ? openMotivoCancelacion(info.getValue())
                    : openModalDetalles(info.getValue())
                  }}
                  className={"hover:text-primary mr-2"} 
                  title="Detalles"
                  disabled={info.row.original.idEstatusF===1 ? true : false}
                >
                  <Icon icon='mdi:decagram' className="text-base me-1" width={22} />
                </button>

                {
                  user!.idPerfilU!=3
                    ? <>
                      {/* BOTON SELECCIONAR */}
                      <button
                        onClick={()=>{
                          toggleSelected(info.getValue());
                        }} 
                        className={`mr-2 ${
                            selectedIds.includes(info.getValue())
                                ? "text-success"
                                : "hover:text-success"
                        }`}
                        title="Seleccionar factura"
                        disabled={info.row.original.idEstatusF===2 ? false : true}
                      >
                          <Icon icon='ic:baseline-check-circle' className="text-base me-1" width={22} />
                      </button>
                    </>
                    : null
                }
                 
                {/* BOTON DESCARGAR XML */}
                <button 
                    onClick={() => descargarFacturaXml(info.getValue())}
                    className="hover:text-orange-500 mr-2"
                    title="Descargar XML"
                    disabled={info.row.original.idEstatusF!==1 ? false : true}
                >
                    <Icon icon='mdi:file-code' className="text-base me-1" width={22} />
                </button>
                {/* BOTON PARA DESCARGAR PDF */}
                <button
                    onClick={()=>{
                        descargarFacturaPdf(info.getValue());
                    }}
                    className="hover:text-amber-500 mr-2"
                    title="Descargar factura"
                    disabled={info.row.original.idEstatusF!==1 ? false : true}
                >
                    <Icon icon='mdi:file-pdf' className="text-base me-1" width={22} />
                </button>
                {
                  user!.idPerfilU!=3
                    ? <>
                      {/* BOTON FACTURAR */}
                      <button 
                        onClick={()=>{
                          openModalFacturar(info.getValue());
                        }} 
                        className="hover:text-success mr-2"
                        title="Generar factura"
                        disabled={
                          info.row.original.idEstatusF!==1
                              ? true
                              : false
                        }
                      >
                        <Icon icon='ic:baseline-folder-zip' className="text-base me-1" width={22} />
                      </button>  
                      {/* BOTON ELIMINAR/CANCELAR */}
                      <button
                        onClick={
                          info.row.original.idEstatusF==3 && info.row.original.metodoPagoF=='PPD'
                            ? () =>openDeleteModal(info.getValue(),3)//HACER EL PROCESO
                            : info.row.original.idEstatusF==1
                              ? () =>openDeleteModal(info.getValue(),1)
                              : () =>openMotivoCancelacionModal(info.getValue())
                          }
                        className="hover:text-error"
                        title={info.row.original.idEstatusF==1 ? 'Eliminar solicitud' : 'Cancelar factura'}
                        disabled={
                          info.row.original.idEstatusF==0
                            ? true
                            : info.row.original.idEstatusF==1 || info.row.original.idEstatusF==2
                                ? false
                                : info.row.original.idEstatusF==3
                                    ? info.row.original.metodoPagoF=='PPD'
                                        ? false
                                        : false
                                    : true
                        }
                      >
                        <Icon icon={info.row.original.idEstatusF==1 ? 'ic:baseline-delete-forever' : 'ic:round-cancel'} className="text-base me-1" width={22} />
                      </button>
                    </>
                    : null
                }
                
            </div>          
        </>
      ),
      header: () => <div className={'w-[260px] text-[11px] text-center'}>Acciones</div>,
    }),
  ], [user,facturas, selectedIds, idClienteFactura]);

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
    const openModalDetalles = (id: any) => {
      redirect(`/facturas/detalles/${id}`);
    };

    /* ABRIMOS LA VENTANA MODAL DE FACTURAR */
    const openModalFacturar = async (idFactura: number) => {
      const facturaFound:tipoDataFactura | undefined=facturas.find((factura)=>(factura.idFactura===idFactura));

      if(!facturaFound) return;

      setIdFactura(idFactura);
      setIdCliente(facturaFound.idClienteF)
      setIsFacturarModalOpen(true);
    };

    /* CERRAMOS LA VENTANA MODAL DE FACTURAR */
    const closeModalFacturar = () => {
      setIsFacturarModalOpen(false);
    };

    /* ABRIMOS LA VENTANA MODAL DE CONFIRMAR ELIMINAR REGISTRO */
    const openDeleteModal = (id: number,tipoProceso:number) => {
        setTipoPregunta(tipoProceso)
        setFacturaToDelete(id);
        setEmails([])
        setIsDeleteModalOpen(true);
    };

    /* CERRAMOS LA VENTANA MODAL DE CONFIRMAR ELIMINAR REGISTRO */
    const closeDeleteModal = () => {
        setIsDeleteModalOpen(false);
        setFacturaToDelete(null);
    };

    /* CONFIRMAMOS EL ELIMINAR REGISTRO */
    const confirmDelete = async () => {
        if (facturaToDelete !== null) {
        await deleteSolicitudFactura(facturaToDelete);
        closeDeleteModal();
        }
    };

    /* CONFIRMAMOS ENVIAR LA SOLICITUD A FACTURAR*/
    const confirmProcessFactura = async () => {
        if (selectedIds.length>0) {
          await sendFacturasProcesar(selectedIds);
          setSelectedIds([])
          setIdClienteFactura(null)
          setMetodoPagoFac(null)
          closeDeleteModal();
        }
    };

    /* ABRIMOS LA VENTANA MODAL MOTIVO DE CANCELACION */
    const openMotivoCancelacionModal = (id: number) => {
        setFacturaToDelete(id);
        setIsMotivoCancelarModalOpen(true);
    };

    /* CERRAMOS LA VENTANA MODAL MOTIVO DE CANCELACION */
    const closeMotivoCancelacionModal = () => {
        setIsMotivoCancelarModalOpen(false);
        setFacturaToDelete(null);
    }; 

    /* ABRIMOS LA VENTANA MODAL DE CONFIRMAR ELIMINAR REGISTRO */
    const openMotivoCancelacion = (id: number) => {
      const facturaFound:tipoDataFactura | undefined=facturas.find((factura)=>(factura.idFactura===id));

      if(!facturaFound) return;

      const motivo = facturaFound.codigoMC+' - '+facturaFound.motivoCancelacion
      
      setIsOpenMotivoCancelacion(true);
      setMotivoCancelacion(facturaFound.motivoCancelacion ? motivo : null);
    };

    /* CERRAMOS LA VENTANA MODAL DE CONFIRMAR ELIMINAR REGISTRO */
    const onCloseMotivoCancelacion = () => {
      setIsOpenMotivoCancelacion(false);
      setMotivoCancelacion(null);
    };

    /* ABRIMOS LA VENTANA MODAL MOTIVO DE CANCELACION */
    const openComplementoPagoModal = () => {
        setIsComplementoPagoModalOpen(true);
    };

    /* CERRAMOS LA VENTANA MODAL MOTIVO DE CANCELACION */
    const closeComplementoPagoModal = () => {
        setIsComplementoPagoModalOpen(false);
        setSelectedIds([]);
        setIdClienteFactura(null);
        setMetodoPagoFac(null);
    }; 

    useEffect(() => {
      if (!user) return;

        //ACTIVAN LAS ALERTAS DE MENSAJES DE ACCION 
        user.idPerfilU===1
         ? getFactura()
         : getMisFactura(Number(user.idUsuario));
    }, [user]);

    if (!user) return null;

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
                          placeholder="Cliente"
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


      <button
          className={ selectedIds.length > 0 ? 'fixed bottom-6 end-6 z-50 h-14 w-14 bg-[rgb(0,88,151)] hover:bg-[rgb(0,70,120)] rounded-full shadow-lg border border-white/10 text-white flex items-center justify-center' : 'hidden'}
          onClick={metodoPagoFac=='PUE' ? () =>openDeleteModal(0,2) : () =>openComplementoPagoModal()}
      >
          <Icon
              icon="ic:baseline-fact-check"
              width={28}
          />
      
          {selectedIds.length > 0 && (
              <span
                  className="
                      absolute -top-1 -right-1 h-6 min-w-6 px-1 rounded-full bg-red-600 text-white text-xs font-bold flex items-center justify-center
                  "
              >
                  {selectedIds.length}
              </span>
          )}
      </button>

      {/* MODAL PARA GENERAR FACTURA*/}
      <Modal show={isFacturarModalOpen} size={'4xl'} onClose={closeModalFacturar} >
        <ModalHeader 
          icon="solar:documents-outline"
          title='Generar factura'
          description="Genera la factura para la solicitud." 
        />
        <Modal.Body>
          <FormFactura idFactura={idFactura} idCliente={idCliente} onCloseFactura={closeModalFacturar} />
        </Modal.Body>
      </Modal>

      {/* MODAL PARA CANCELAR FACTURA*/}
      <Modal show={isMotivoCancelarModalOpen} size={'xl'} onClose={closeMotivoCancelacionModal} >
        <ModalHeader 
          icon="ic:outline-cancel"
          title='Motivo de cancelación'
          description="Selecciona el motivo por el cual se cancelará la factura." 
        />
        <Modal.Body>
          <FormMotivoCancelacion idFactura={facturaToDelete} onCloseMotivoCancelacion={closeMotivoCancelacionModal} />
        </Modal.Body>
      </Modal>

      {/* MODAL PARA  GENERAR COMPLEMENTO DE PAGO*/}
      <Modal show={isComplementoPagoModalOpen} size={'7xl'} onClose={closeComplementoPagoModal} >
        <ModalHeader 
          icon="solar:documents-outline"
          title='Complemento de pago'
          description="Asigna montos de abono a las facturas pendientes de pago." 
        />
        <Modal.Body>
          <FormComplementoPago idFacturas={selectedIds} onCloseComplementoPago={closeComplementoPagoModal} />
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
                {tipoPregunta===1
                  ? '¿Estás seguro que deseas eliminar la solicitud?'
                  : tipoPregunta===2 && metodoPagoFac=='PUE'
                    ? '¿Estás seguro que deseas procesar las facturas?'
                    : tipoPregunta===3
                      ? 'Para cancelar esta factura primero tiene que cancelar el complemento de pago'
                      : null
                }
            </h3>
            
            {/* { //SE QUEDA PARA SI EN UN FUTURO SE NECESITA ENVIAR LAS FACTURAS POR CORREO
              tipoPregunta==2
                ? <>
                  <div className="md:col-span-6 col-span-12 pb-3">
                    <label htmlFor="" className="mb-2 block capitalize text-black">
                        Agregar correos adicionales:
                    </label>
                    <EmailTagsInput
                      value={emails}
                      onChange={setEmails}
                    /> 
                  </div>
                </>
                
                : null
            } */}
            

            <div className="flex justify-center gap-4">
                {tipoPregunta===1
                  ? <Button color="failure" onClick={confirmDelete} disabled={loading}>
                      Si, eliminar
                  </Button>
                  : tipoPregunta===2 && metodoPagoFac=='PUE'
                    ? <Button color="success" onClick={confirmProcessFactura} disabled={loading}>
                          Si, procesar
                      </Button>
                    : null
                }
                {
                  tipoPregunta===3
                    ? <Button color="gray" onClick={closeDeleteModal}>
                      Cerrar
                    </Button>
                    :<Button color="gray" onClick={closeDeleteModal}>
                      No, cancelar
                    </Button>
                }
                
            </div> 
            </div>
        </Modal.Body>   
      </Modal>

      <Modal
          show={isOpenMotivoCancelacion}
          size="lg"
          onClose={onCloseMotivoCancelacion}
          popup
          className="rounded-t-md"
      >
          <Modal.Header />

          <Modal.Body>
              <div className="p-2 text-center">
                  <IconInfoCircle
                      className="mx-auto mb-4 h-14 w-14 text-amber-500"
                      stroke={1.5}
                  />

                  <h3 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
                      Motivo de cancelación
                  </h3>

                  <div className="mb-6 rounded-lg border border-amber-200 bg-amber-50 p-4 text-left dark:border-amber-800 dark:bg-amber-950">
                      <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-gray-700 dark:text-gray-200">
                          {motivoCancelacion || "No se especificó el motivo de cancelación."}
                      </p>
                  </div>

                  <div className="flex justify-center">
                      <Button
                          color="gray"
                          onClick={onCloseMotivoCancelacion}
                      >
                          Cerrar
                      </Button>
                  </div>
              </div>
          </Modal.Body>
      </Modal>
                              
      {/* ALERTAS DE ACCION */}
      <GlobalAlert />

      {/* MODAL LOADING */}
      <LoadingModal loading={loading} />
    </>
  );
}

export default page;