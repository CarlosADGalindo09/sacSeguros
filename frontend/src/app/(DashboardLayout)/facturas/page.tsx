"use client";
import React, { useEffect, useMemo, useState } from "react";
import {
  createColumnHelper,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { Badge, Button, Modal } from "flowbite-react";
import {
  IconInfoCircle,
  IconPlus,
} from "@tabler/icons-react";
import { Input } from '@headlessui/react'
import { useFacturaStore } from "./context";
import { Icon } from "@iconify/react/dist/iconify.js";
import { tipoDataFactura } from "./type/type-factura";
import { formatearComoPesos, formatToDateMysql, formatToDateTime } from "@/app/api/globalFetcher";
import LoadingModal from "@/app/components/modal-loading/modal-loading";
import { useSessionStore } from "@/app/auth/context";
import FormFactura from "./components/form-factura";
import FormSolicitudLibre from "./components/form-solicitud-libre";
import TableFactura from "./components/table-factura";
import TableSolicitudes from "./components/table-solicitudes";
import { useHomeStore } from "../home/context";
import GlobalAlert from "@/hooks/globalAlert";
import FormMotivoCancelacion from "./components/form-motivo-cancelacion";
import FormComplementoPago from "./components/form-complemento-pago";
import ModalHeader from "@/app/components/modal-header/modal-header";
import { redirect } from "next/navigation";
import { PaginacionSac, TablaSac } from "@/app/components/tabla-sac/tabla-sac";
import SectionCard from "@/app/components/section-card-page/section-card";
import { BusquedaRapidaSac, ColumnaFiltro, FiltrosSac, SelectFiltroSac, coincideBusqueda, enRangoFechas } from "@/app/components/tabla-sac/filtro-sac";
import { RangoFechasSac } from "@/app/components/tabla-sac/rango-fechas-sac";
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
  const {facturas,getFactura,getMisFactura,descargarFacturaZip,fijarFactura,sendFacturasProcesar,deleteSolicitudFactura,listaFacturasSolicitudes}=useFacturaStore();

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
  const [origenFacturar,setOrigenFacturar]=useState<string | undefined>(undefined);
  //SOLICITUD DE CONCEPTOS LIBRES: null = NUEVA, undefined = MODAL CERRADO
  const [solicitudLibre,setSolicitudLibre]=useState<tipoDataFactura | null | undefined>(undefined);
  const [columnFilters, setColumnFilters] = React.useState([]);
  const [filters, setFilters] = useState({
          busquedaRapida: '',
          idEstatusF: '-1',
          origenF: '-1',
          fechaDesde: null as Date | null,
          fechaHasta: null as Date | null,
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
            
            {info.row.original.idTipoF==1 && info.row.original.origenF==='LIBRE' && (
              <span className="rounded bg-indigo-50 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-700">CONCEPTOS LIBRES</span>
            )}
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
                 
                {/* BOTON DESCARGAR FACTURA (ZIP CON XML Y PDF) */}
                <button
                    onClick={() => descargarFacturaZip(info.getValue())}
                    className="hover:text-amber-500 mr-2"
                    title="Descargar factura (XML y PDF)"
                    disabled={info.row.original.idEstatusF!==1 ? false : true}
                >
                    <Icon icon='mdi:folder-zip' className="text-base me-1" width={22} />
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
                        <Icon icon='fluent:arrow-sync-checkmark-24-filled' className="text-base me-1" width={22} />
                      </button>
                      {/* BOTON EDITAR SOLICITUD DE CONCEPTOS LIBRES (SOLO SIN FACTURAR) */}
                      {info.row.original.origenF==='LIBRE' && info.row.original.idEstatusF===1 && (
                        <button
                          onClick={() => setSolicitudLibre(info.row.original)}
                          className="hover:text-primary mr-2"
                          title="Editar solicitud"
                        >
                          <Icon icon='ic:baseline-border-color' className="text-base me-1" width={22} />
                        </button>
                      )}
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
        return facturas.filter((item: any) => {
            //BUSQUEDA RAPIDA EN FOLIO, CERTIFICADO, CLIENTE BASE, CLIENTE Y RFC
            //(EL BACKEND REGRESA numOperacionSafelinkSeg; ANTES SE BUSCABA numOperacionSafeLinkSeg Y NUNCA COINCIDIA)
            const coincideTexto = coincideBusqueda(filters.busquedaRapida, [
                item.folioLocalF,
                `${item.serieLocalF ?? ''}-${item.folioLocalF ?? ''}`,
                item.numOperacionSafelinkSeg ?? item.numOperacionSafeLinkSeg,
                item.numSeguridadSafelinkSeg ?? item.numSeguridadSafeLinkSeg,
                item.nomClienteBase,
                item.nomCliente,
                item.rfcC,
            ]);

            const coincideEstatus = filters.idEstatusF === '-1' || Number(item.idEstatusF) === Number(filters.idEstatusF);
            //LOS COMPLEMENTOS DE PAGO SOLO APARECEN EN "TODOS LOS ORIGENES"
            const coincideOrigen = filters.origenF === '-1'
                || (Number(item.idTipoF) === 1 && (filters.origenF === 'LIBRE' ? item.origenF === 'LIBRE' : item.origenF !== 'LIBRE'));
            return coincideTexto && coincideEstatus && coincideOrigen && enRangoFechas(item.fechaAltaF, filters.fechaDesde, filters.fechaHasta);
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
      setOrigenFacturar(facturaFound.origenF)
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
        <SectionCard
          title="Facturas"
          description="Administra las facturas, complementos de pago y su estatus."
          icon="solar:documents-outline"
        >
          <FiltrosSac>
            <ColumnaFiltro>
              <BusquedaRapidaSac value={filters.busquedaRapida} onChange={(valor) => setFilters(prev => ({ ...prev, busquedaRapida: valor }))} />
            </ColumnaFiltro>
            <ColumnaFiltro>
              <SelectFiltroSac
                id="idEstatusF"
                value={filters.idEstatusF}
                onChange={(valor) => setFilters(prev => ({ ...prev, idEstatusF: valor }))}
                opciones={[
                  { valor: '-1', texto: 'ESTATUS: TODAS' },
                  { valor: '1', texto: 'ESTATUS: PENDIENTE DE FACTURAR' },
                  { valor: '2', texto: 'ESTATUS: PENDIENTE DE PAGO' },
                  { valor: '3', texto: 'ESTATUS: PAGADA' },
                  { valor: '0', texto: 'ESTATUS: CANCELADA' },
                ]}
              />
            </ColumnaFiltro>
            <ColumnaFiltro>
              <SelectFiltroSac
                id="origenF"
                value={filters.origenF}
                onChange={(valor) => setFilters(prev => ({ ...prev, origenF: valor }))}
                opciones={[
                  { valor: '-1', texto: 'ORIGEN: TODOS' },
                  { valor: 'SEGUROS', texto: 'ORIGEN: SEGUROS' },
                  { valor: 'LIBRE', texto: 'ORIGEN: CONCEPTOS LIBRES' },
                ]}
                icon="solar:layers-outline"
              />
            </ColumnaFiltro>
            <ColumnaFiltro>
              <RangoFechasSac
                desde={filters.fechaDesde}
                hasta={filters.fechaHasta}
                onChange={(desde, hasta) => setFilters(prev => ({ ...prev, fechaDesde: desde, fechaHasta: hasta }))}
              />
            </ColumnaFiltro>
          </FiltrosSac>
          <TablaSac table={table} columnaAcciones="idFactura" />
          <PaginacionSac table={table} />
        </SectionCard>

      {/* BOTON AGREGAR REGISTRO */}
      {user.idPerfilU!=3 && selectedIds.length===0 && (
        <Button className="h-14 w-14 flex justify-center items-center fixed bottom-6 end-6 z-30 rounded-full hover:bg-primaryemphasis" color={"success"} onClick={() => setSolicitudLibre(null)} title="Nueva solicitud de factura">
          <IconPlus />
        </Button>
      )}

      {/* MODAL SOLICITUD DE FACTURA CON CONCEPTOS LIBRES */}
      <Modal show={solicitudLibre !== undefined} size={'5xl'} onClose={() => setSolicitudLibre(undefined)} >
        <ModalHeader
          icon="solar:documents-outline"
          title={solicitudLibre ? 'Editar solicitud de factura' : 'Nueva solicitud de factura'}
          description="Factura servicios, productos o cargos varios (MXN). Los montos se recalculan al guardar."
        />
        <Modal.Body>
          {solicitudLibre !== undefined && (
            <FormSolicitudLibre key={solicitudLibre?.idFactura ?? 'nueva'} solicitud={solicitudLibre} onClose={() => setSolicitudLibre(undefined)} />
          )}
        </Modal.Body>
      </Modal>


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
          <FormFactura key={idFactura} idFactura={idFactura} idCliente={idCliente} origen={origenFacturar} onCloseFactura={closeModalFacturar} />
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