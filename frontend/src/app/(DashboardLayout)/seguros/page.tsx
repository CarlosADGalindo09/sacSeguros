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
import { Button, Modal, Select } from "flowbite-react";
import {
  IconChevronDown,
  IconChevronLeft,
  IconChevronRight,
  IconChevronsLeft,
  IconChevronsRight,
  IconChevronUp,
  IconInfoCircle,
  IconSelector,
} from "@tabler/icons-react";
import { Input, Transition, TransitionChild } from '@headlessui/react';
import DatePicker from 'react-datepicker';
import { registerLocale } from "react-datepicker";
import { es } from "date-fns/locale";
import { useSeguroStore } from "./context";
import { tipoDataSeguro } from './type/type-seguro'
import FormSeguroMercanciaSafe from "./components/form-seguro-mercancia-safe";
import FormSeguroContenedorSafe from "./components/form-seguro-contenedor-safe";
import VistaPreviaMercancia from "./components/vista-previa-mercancia";
import VistaPreviaContenedor from "./components/vista-previa-contenedor";
import { Icon } from "@iconify/react/dist/iconify.js";
import { Omit } from "lodash";
import { redirect } from "next/navigation";
import { formatearComoPesos, formatToDate, formatToTime } from "@/app/api/globalFetcher";
import { useSessionStore } from "@/app/auth/context";
import LoadingModal from "@/app/components/modal-loading/modal-loading";
import EmailTagsInput from "./components/correos";
import GlobalAlert from "@/hooks/globalAlert";
import { useHomeStore } from "../home/context";
import ModalHeader from '../../components/modal-header/modal-header';
import SectionCard from "@/app/components/section-card-page/section-card";
const columnasSeguros = createColumnHelper<tipoDataSeguro>();

const colorMap: Record<string, string> = {
  0: 'bg-red-700 text-red-700',
  1: 'bg-orange-400 text-orange-400',
  2: 'bg-blue-500 text-blue-500',
  3: 'bg-green-500 text-green-500',
  4: 'bg-purple-500 text-purple-500',
  5: 'bg-purple-500 text-purple-500',
};

const facturaMap: Record<string, string> = {
  4: 'bg-purple-200',
  5: 'bg-purple-200',
};

const tipoSeguro: { [key: number]: string } = {
  18018: "DE CONTENEDOR",
  17980: "DE CARGA",
  18013: "DE CARGA" //DEDUCIBLE 0%
};

const tipoSeguroSac: { [key: number]: string } = {
  18018: "DE CONTENEDOR",
  17980: "DE CARGA ESTANDAR",
  18013: "DE CARGA DEDUCIBLE 0" //DEDUCIBLE 0%
};

//LENGUAJE DEL DATEPICKER
registerLocale("es", es);

function page() {
  const { seguros, getSeguro, getMisSeguro, deleteSeguro, descargarCertificadoPdfSafelink, enviarCertificadoPdfMailSafelink, fijarSeguro, descargarFormatoExcelCliente, enviarSeguroCertificarSafelink, certificarDraftSafelink, enviarSolicitudFactura } = useSeguroStore();

  const { loading } = useHomeStore();

  const { user } = useSessionStore();

  const [editingSeguro, setEditingSeguro] = useState<Omit<tipoDataSeguro, 'acciones'> | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [tipoPregunta, setTipoPregunta] = useState(1);
  const [idTipoSolicitud, setIdTipoSolicitud] = useState(0);
  const [seguroToDelete, setSeguroToDelete] = useState<number | null>(null);
  const [isModalOpenMercancia, setIsModalOpenMercancia] = useState(false);
  const [isModalOpenContenedor, setIsModalOpenContenedor] = useState(false);
  const [openVistaRepContenedor, setOpenVistaRepContenedor] = useState(false)
  const [openVistaRepMercancia, setOpenVistaRepMercancia] = useState(false)
  const [seguroDetalle, setSeguroDetalle] = useState<tipoDataSeguro | null>(null);
  const [columnFilters, setColumnFilters] = React.useState([]);
  const [filters, setFilters] = useState<{ [key: string]: any }>({
    busquedaRapida: '',
    tipoSolicitud: '',
    idEstatus: -1,
    fechaDesde: null as Date | null,
    fechaHasta: null as Date | null,
    fechaAltaSeg: '',
  });

  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [idClienteFactura, setIdClienteFactura] = useState<number | null>(null);
  const [emails, setEmails] = useState<string[]>([]);

  const toggleSelected = (id: number) => {
    setSelectedIds((prev) =>{

      let nuevosIds: number[];
      const seguroFind:any= seguros.find(p => p.idSeguro === id) ||null

      if(idClienteFactura===Number(seguroFind.idClienteSeg) || !idClienteFactura){
        nuevosIds = prev.includes(id)
          ? prev.filter((item) => item !== id)
          : [...prev, id];

        if (!nuevosIds.length) {
          setIdClienteFactura(null);
        }else{
          setIdClienteFactura(Number(seguroFind.idClienteSeg));
        }

        return nuevosIds;
      }else{
        return prev;
      }

    });

  };

  /* DEFINIMOS LAS COLUMNAS CON DATOS Y CABECERAS */
  const columns = useMemo(() => [

    columnasSeguros.accessor("nomBeneficiario", {
      cell: (info) => (
        <div className="flex gap-3 min-w-[230px] items-center py-1">

          {/* Indicador de estatus */}
          <div
            className={`h-11 w-1 rounded-full shrink-0 ${colorMap[Number(info.row.original.idEstatusSeg)] || 'bg-gray-400'
              }`}
          />

          <div className="w-full">
            <h6 className="text-[11px] font-semibold text-gray-800">
              {info.row.original.nomBeneficiario}
            </h6>

            <p className="text-[10px] text-gray-500 mb-0 mt-1 flex items-center">
              {
                info.row.original.idTipoSolicitudSeg === 18018
                  ? (
                    <Icon
                      icon="ph:shipping-container-fill"
                      className="text-blue-500 me-1"
                      width={19}
                    />
                  )
                  : (
                    <Icon
                      icon="ic:baseline-local-shipping"
                      className="text-blue-500 me-1"
                      width={19}
                    />
                  )
              }

              {
                user?.idPerfilU!=3 
                  ? tipoSeguroSac[Number(info.row.original.idTipoSolicitudSeg)]
                  : tipoSeguro[Number(info.row.original.idTipoSolicitudSeg)]
              }
            </p>
          </div>

        </div>
      ),

      header: ({ column }) => (
        <div
          className="w-full min-w-[230px] flex items-center justify-between gap-2 text-[11px] font-semibold text-white uppercase tracking-wide px-1"
        >
          <span>Beneficiario</span>

          {column.getIsSorted() === "asc" ? (
            <IconChevronUp size={16} className="text-white" />
          ) : column.getIsSorted() === "desc" ? (
            <IconChevronDown size={16} className="text-white" />
          ) : (
            <IconSelector size={16} className="text-white" />
          )}
        </div>
      ),
    }),

    columnasSeguros.accessor("idSeguroSafelinkSeg", {
      cell: (info) => (
        info.row.original.numOperacionSafelinkSeg
          ? (
            <div className="text-center min-w-[100px] py-1">
              <h6 className="text-[11px] font-semibold text-gray-800">
                {info.row.original.numOperacionSafelinkSeg}
              </h6>

              <p className="text-[10px] text-gray-500 mt-0.5">
                {info.row.original.numSeguridadSafelinkSeg}
              </p>
            </div>
          )
          : (
            <div className="text-center min-w-[100px]">
              <span className="inline-flex items-center rounded-full bg-orange-50 px-2.5 py-1 text-[9px] font-semibold text-orange-600 border border-orange-100">
                PENDIENTE DE GENERAR
              </span>
            </div>
          )
      ),

      header: ({ column }) => (
        <div
          className="w-full min-w-[100px] flex items-center justify-center gap-2 text-[11px] font-semibold text-white uppercase tracking-wide"
        >
          <span>Certificado</span>

          {column.getIsSorted() === "asc" ? (
            <IconChevronUp size={16} className="text-white" />
          ) : column.getIsSorted()  === "desc" ? (
            <IconChevronDown size={16} className="text-white" />
          ) : (
            <IconSelector size={16} className="text-white" />
          )}
        </div>
      ),
    }),

    columnasSeguros.accessor("idTipoSolicitudSeg", {
      cell: (info) => (
        <div className="text-center min-w-[150px] py-1">
          <h6 className="text-[11px] font-semibold text-gray-800">
            {info.row.original.numGuiaSeg}
          </h6>

          {(info.getValue() == 2 || info.getValue() == 18018) && (
            <p className="text-[10px] text-gray-500 mt-0.5">
              {info.row.original.numContenedorUnoSeg}
            </p>
          )}
        </div>
      ),

      header: ({ column }) => (
        <div
          className="w-full min-w-[150px] flex items-center justify-center gap-2 text-[11px] font-semibold text-white uppercase tracking-wide"
        >
          <span>Documento | Contenedor</span>

          {column.getIsSorted() === "asc" ? (
            <IconChevronUp size={16} className="text-white" />
          ) : column.getIsSorted() === "desc" ? (
            <IconChevronDown size={16} className="text-white" />
          ) : (
            <IconSelector size={16} className="text-white" />
          )}
        </div>
      ),
    }),

    columnasSeguros.accessor("costoMercanciaMxnSeg", {
      cell: (info) => (
        <div className="text-center min-w-[100px] py-1">
          <h6 className="text-[11px] font-semibold text-gray-800">
            {
              info.row.original.idTipoSolicitudSeg === 18018
              ? Number(info.row.original.idEstatusSeg)<2
                ? formatearComoPesos(Number(info.row.original.sumaAseguradaContenedorUnoSeg) * Number(info.row.original.tipoCambioMxnSeg))
                : formatearComoPesos(Number(info.row.original.sumaAseguradaContenedorUnoSeg))
              : formatearComoPesos(Number(info.getValue()))
            }
            
          </h6>
        </div>
      ),

      header: ({ column }) => (
        <div
          className="w-full min-w-[100px] flex items-center justify-between gap-2 text-[11px] font-semibold text-white uppercase tracking-wide"
        >
          <span>Suma asegurada</span>

          {column.getIsSorted() === "asc" ? (
            <IconChevronUp size={16} className="text-white" />
          ) : column.getIsSorted() === "desc" ? (
            <IconChevronDown size={16} className="text-white" />
          ) : (
            <IconSelector size={16} className="text-white" />
          )}
        </div>
      ),
    }),

    columnasSeguros.accessor("nomUsuario", {
      cell: (info) => (
        <div className="min-w-[200px] py-1">
          <h6 className="text-[11px] font-semibold text-gray-800">
            {info.row.original.nomClienteBase}
          </h6>

          <p className="text-[10px] text-gray-500 mt-0.5">
            {info.row.original.nomUsuario}
          </p>
        </div>
      ),

      header: ({ column }) => (
        <div
          className="w-full min-w-[200px] flex items-center justify-between gap-2 text-[11px] font-semibold text-white uppercase tracking-wide"
        >
          <span>Cliente base | Usuario</span>

          {column.getIsSorted() === "asc" ? (
            <IconChevronUp size={16} className="text-white" />
          ) : column.getIsSorted() === "desc" ? (
            <IconChevronDown size={16} className="text-white" />
          ) : (
            <IconSelector size={16} className="text-white" />
          )}
        </div>
      ),
    }),

    columnasSeguros.accessor("fechaAltaSeg", {
      cell: (info) => (
        <div className="text-center min-w-[80px] py-1">
          <h6 className="text-[11px] font-semibold text-gray-800">
            {formatToDate(info.getValue())}
          </h6>

          <p className="text-[10px] text-gray-500 mt-0.5">
            {formatToTime(info.getValue())}
          </p>
        </div>
      ),

      header: ({ column }) => (
        <div
          className="w-full min-w-[80px] flex items-center justify-center gap-2 text-[11px] font-semibold text-white uppercase tracking-wide"
        >
          <span>Creación</span>

          {column.getIsSorted() === "asc" ? (
            <IconChevronUp size={16} className="text-white" />
          ) : column.getIsSorted() === "desc" ? (
            <IconChevronDown size={16} className="text-white" />
          ) : (
            <IconSelector size={16} className="text-white" />
          )}
        </div>
      ),
    }),

    columnasSeguros.accessor("fechaCoberturaSeg", {
      cell: (info) => (
        <div className="text-center min-w-[80px] py-1">
          <h6 className="text-[11px] font-semibold text-gray-800">
            {formatToDate(info.getValue())}
          </h6>

          <p className="text-[10px] text-gray-500 mt-0.5">
            {info.row.original.horaCoberturaSeg}
          </p>
        </div>
      ),

      header: ({ column }) => (
        <div
          className="w-full min-w-[80px] flex items-center justify-center gap-2 text-[11px] font-semibold text-white uppercase tracking-wide"
        >
          <span>Salida</span>

          {column.getIsSorted() === "asc" ? (
            <IconChevronUp size={16} className="text-white" />
          ) : column.getIsSorted() === "desc" ? (
            <IconChevronDown size={16} className="text-white" />
          ) : (
            <IconSelector size={16} className="text-white" />
          )}
        </div>
      ),
    }),

    /* =========================================================
       ACCIONES
       ========================================================= */

    columnasSeguros.accessor("idSeguro", {
      enableSorting: false,

      cell: (info: any) => (
        <>
          <div
            className={
              user!.idPerfilU != 3
                ? "flex flex-wrap items-center justify-center gap-1 w-[320px]"
                : "flex flex-wrap items-center justify-center gap-1 w-[200px]"
            }
          >

            {/* BOTON FIJAR SOLICITUD */}
            <button
              onClick={() => {
                fijarSeguro(info.row.original.idSeguro)
              }}
              className={
                info.row.original.isFijoSeg
                  ? "text-red-500 hover:text-red-600 p-1"
                  : "text-gray-500 hover:text-red-500 transition-colors p-1"
              }
              title="Fijar seguro"
            >
              <Icon
                icon="ic:sharp-push-pin"
                width={20}
              />
            </button>

            {
              user!.idPerfilU != 3
                ? (
                  <>
                    {/* BOTON AGREGAR SOLICITUD PARA FACTURAR */}
                    <button
                      onClick={() => {
                        toggleSelected(info.getValue());
                      }}
                      className={`transition-colors p-1 ${
                        info.row.original.idFacturaSeg === 0
                        ? selectedIds.includes(info.getValue())
                          ? "text-primary"
                          : "hover:text-primary"
                        : "text-emerald-500"
                        }`}
                      title="Agregar solicitud para facturar"
                      disabled={
                        info.row.original.idEstatusSeg === 3
                          ? info.row.original.idFacturaSeg > 0
                            ? true
                            : false
                          : true
                      }
                    >
                      <Icon
                        icon="ic:baseline-fact-check"
                        width={20}
                      />
                    </button>

                    {/* DESCARGAR BORRADOR EXCEL */}
                    <button
                      onClick={() => {
                        descargarFormatoExcelCliente(
                          info.getValue()
                        )
                      }}
                      className="text-gray-500 hover:text-primary transition-colors p-1"
                      title="Descargar borrador del cliente"
                    >
                      <Icon
                        icon="ic:round-file-download"
                        width={20}
                      />
                    </button>

                    {/* ENVIAR SOLICITUD A SAFELINK */}
                    {
                      info.row.original.idEstatusSeg == 0
                        ? (
                          <button
                            onClick={() => {
                              openDeleteModal(info.getValue(), 3)
                            }}
                            className="text-gray-500 hover:text-green-600 transition-colors p-1"
                            title="Enviar solicitud a SafeLink"
                            disabled={
                              info.row.original.idEstatusSeg === 0
                                ? false
                                : true
                            }
                          >
                            <Icon
                              icon="ic:baseline-send"
                              width={20}
                            />
                          </button>
                        )
                        : (
                          <button
                            onClick={() => {
                              openDeleteModal(info.getValue(), 4)
                            }}
                            className="text-gray-500 hover:text-green-600 transition-colors p-1"
                            title="Certificar solicitud"
                            disabled={
                              info.row.original.idEstatusSeg === 1
                                ? false
                                : true
                            }
                          >
                            <Icon
                              icon="ic:baseline-send"
                              width={20}
                            />
                          </button>
                        )
                    }

                    {/* VISTA PREVIA */}
                    {
                      info.row.original.idTipoSolicitudSeg !== 18018
                        ? (
                          <button
                            onClick={() =>
                              openVistaPrevioSeguroMercancia(
                                info.getValue()
                              )
                            }
                            className="text-gray-500 hover:text-orange-500 transition-colors p-1"
                            title="Vista previa"
                          >
                            <Icon
                              icon="ic:baseline-remove-red-eye"
                              width={20}
                            />
                          </button>
                        )
                        : (
                          <button
                            onClick={() =>
                              openVistaPrevioSeguroContenedor(
                                info.getValue()
                              )
                            }
                            className="text-gray-500 hover:text-orange-500 transition-colors p-1"
                            title="Vista previa"
                          >
                            <Icon
                              icon="ic:baseline-remove-red-eye"
                              width={20}
                            />
                          </button>
                        )
                    }

                    {/* REENVIAR CORREO */}
                    <button
                      onClick={() => {
                        openDeleteModal(info.getValue(), 2)
                      }}
                      className="text-gray-500 hover:text-green-600 transition-colors p-1"
                      title="Enviar certificado por correo"
                      disabled={
                        info.row.original.idEstatusSeg > 1
                          ? false
                          : true
                      }
                    >
                      <Icon
                        icon="ic:baseline-attach-email"
                        width={20}
                      />
                    </button>

                    {/* DESCARGAR CERTIFICADO */}
                    <button
                      onClick={() => {
                        descargarCertificadoPdfSafelink(
                          info.row.original.idSeguro
                        )
                      }}
                      className="text-gray-500 hover:text-primary transition-colors p-1"
                      title="Descargar certificado"
                      disabled={
                        info.row.original.idEstatusSeg > 1
                          ? false
                          : true
                      }
                    >
                      <Icon
                        icon="ic:round-file-download"
                        width={20}
                      />
                    </button>

                    {/* EDITAR */}
                    <button
                      onClick={() => {
                        openEditModal(info.getValue());
                      }}
                      className="text-gray-500 hover:text-primary transition-colors p-1"
                      title="Editar"
                    >
                      <Icon
                        icon="ic:baseline-border-color"
                        width={20}
                      />
                    </button>

                    {/* DETALLES */}
                    <button
                      onClick={() => {
                        openModalDetalles(info.getValue());
                      }}
                      className="text-gray-500 hover:text-amber-500 transition-colors p-1"
                      title="Detalles"
                      disabled={
                        info.row.original.idEstatusSeg > 1
                          ? false
                          : true
                      }
                    >
                      <Icon
                        icon="mdi:decagram"
                        width={20}
                      />
                    </button>

                    {/* ELIMINAR */}
                    <button
                      onClick={() =>
                        openDeleteModal(info.getValue(), 1)
                      }
                      className="text-gray-500 hover:text-error transition-colors p-1"
                      title="Eliminar"
                      disabled={
                        info.row.original.idEstatusSeg === 0
                          ? false
                          : true
                      }
                    >
                      <Icon
                        icon="ic:baseline-delete-forever"
                        width={20}
                      />
                    </button>
                  </>
                )
                : (
                  <>
                    {/* CLIENTE */}

                    {/* DESCARGAR BORRADOR */}
                    <button
                      onClick={() => {
                        descargarFormatoExcelCliente(
                          info.row.original.idSeguro
                        )
                      }}
                      className="text-gray-500 hover:text-primary transition-colors p-1"
                      title="Descargar borrador de la solicitud"
                    >
                      <Icon
                        icon="ic:round-file-download"
                        width={20}
                      />
                    </button>

                    {/* VISTA PREVIA */}
                    {
                      info.row.original.idTipoSolicitudSeg !== 18018
                        ? (
                          <button
                            onClick={() =>
                              openVistaPrevioSeguroMercancia(
                                info.getValue()
                              )
                            }
                            className="text-gray-500 hover:text-orange-500 transition-colors p-1"
                            title="Vista previa"
                          >
                            <Icon
                              icon="ic:baseline-remove-red-eye"
                              width={20}
                            />
                          </button>
                        )
                        : (
                          <button
                            onClick={() =>
                              openVistaPrevioSeguroContenedor(
                                info.getValue()
                              )
                            }
                            className="text-gray-500 hover:text-orange-500 transition-colors p-1"
                            title="Vista previa"
                          >
                            <Icon
                              icon="ic:baseline-remove-red-eye"
                              width={20}
                            />
                          </button>
                        )
                    }

                    {/* DESCARGAR CERTIFICADO */}
                    <button
                      onClick={() => {
                        descargarCertificadoPdfSafelink(
                          info.row.original.idSeguro
                        )
                      }}
                      className="text-gray-500 hover:text-primary transition-colors p-1"
                      title="Descargar certificado"
                      disabled={
                        info.row.original.idEstatusSeg > 1
                          ? false
                          : true
                      }
                    >
                      <Icon
                        icon="ic:round-file-download"
                        width={20}
                      />
                    </button>
                  </>
                )
            }

          </div>
        </>
      ),

      header: () => (
        <div
          className={
            user!.idPerfilU != 3
              ? "w-[320px] text-[11px] text-center font-semibold text-white uppercase tracking-wide"
              : "w-[200px] text-[11px] text-center font-semibold text-white uppercase tracking-wide"
          }
        >
          Acciones
        </div>
      ),
    }),

  ], [user,seguros, selectedIds, idClienteFactura]);

  //FILTROS PARA BUSCAR DATOS EN TABLA
  const filteredData = useMemo(() => {

    return seguros.filter(item => {

      // ==========================================
      // FILTRO GENERAL
      // ==========================================

      const filtroGeneral = filters.busquedaRapida
        ?.toLowerCase()
        .trim();

      if (filtroGeneral) {

        const coincide = (
          item.numOperacionSafelinkSeg?.toLowerCase().includes(filtroGeneral) ||
          item.numSeguridadSafelinkSeg?.toLowerCase().includes(filtroGeneral) ||
          item.nomBeneficiario?.toLowerCase().includes(filtroGeneral) ||
          item.numGuiaSeg?.toLowerCase().includes(filtroGeneral) ||
          item.numContenedorUnoSeg?.toLowerCase().includes(filtroGeneral) ||
          item.numContenedorDosSeg?.toLowerCase().includes(filtroGeneral) ||
          item.nomUsuario?.toLowerCase().includes(filtroGeneral)
        );

        if (!coincide) {
          return false;
        }
      }

      const filtroSolicitud = filters.tipoSolicitud
        ?.toLowerCase()
        .trim();

      if (filtroSolicitud === 'carga') {

        const coincide =
          String(item.idTipoSolicitudSeg)?.toLowerCase().includes('17980') ||
          String(item.idTipoSolicitudSeg)?.toLowerCase().includes('18013')

        if (!coincide) {
          return false;
        }
      } else if (filtroSolicitud === 'contenedor') {

        const coincide =
          String(item.idTipoSolicitudSeg)?.toLowerCase().includes('18018')

        if (!coincide) {
          return false;
        }
      } else {
        const coincide =
          String(item.idTipoSolicitudSeg)?.toLowerCase().includes('18018') || 
          String(item.idTipoSolicitudSeg)?.toLowerCase().includes('17980') ||
          String(item.idTipoSolicitudSeg)?.toLowerCase().includes('18013')

        if (!coincide) {
          return false;
        }
      }

      const filtroEstatus = String(filters.idEstatus)

      if (filtroEstatus) {

        let coincide = false;

        if (filtroEstatus != '-1') {
          coincide =
            String(item.idEstatusSeg)?.toLowerCase().includes(filtroEstatus);
        } else {
          return true;
        }


        if (!coincide) {
          return false;
        }
      }

      // ==========================================
      // FILTRO DESDE
      // ==========================================

      if (filters.fechaDesde) {

        const fechaItem = new Date(String(item.fechaAltaSeg));

        const fechaDesde = new Date(filters.fechaDesde);
        fechaDesde.setHours(0, 0, 0, 0);

        if (fechaItem < fechaDesde) {
          return false;
        }
      }

      // ==========================================
      // FILTRO HASTA
      // ==========================================

      if (filters.fechaHasta) {

        const fechaItem = new Date(String(item.fechaAltaSeg));

        const fechaHasta = new Date(filters.fechaHasta);
        fechaHasta.setHours(23, 59, 59, 999);

        if (fechaItem > fechaHasta) {
          return false;
        }
      }

      return true;
    });

  }, [seguros, filters]);

  /* DEFINIMOS DATOS DE LA TABLA */
  const table = useReactTable({
    data: filteredData,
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

  /* ABRIMOS LA PANTALLA DE VISTA PREVIO Y OBTENEMOS LOS DATOS DEL SEGURO CONTENEDOR*/
  const openVistaPrevioSeguroContenedor = async (idSeguro: number) => {
    const seguroFind: any = seguros.find(p => p.idSeguro === idSeguro);
    setSeguroDetalle(seguroFind);
    setOpenVistaRepContenedor(true);
  };

  /* ABRIMOS LA PANTALLA DE VISTA PREVIO Y OBTENEMOS LOS DATOS DEL SEGURO MERCANCIA*/
  const openVistaPrevioSeguroMercancia = async (idSeguro: number) => {
    const seguroFind: any = seguros?.find(p => p.idSeguro === idSeguro);
    setSeguroDetalle(seguroFind);
    setOpenVistaRepMercancia(true);
  };

  /* ABRIMOS EL MODAL DE SELECCION DE PROVEEDOR */
  const openModalSeleccion = async (valor: number) => {
    if (valor == 18018) {
      setIdTipoSolicitud(valor)
      setIsModalOpenContenedor(true)
    } else {
      setIdTipoSolicitud(valor)
      setIsModalOpenMercancia(true)
    }
  };

  /* CERRAMOS LA VENTANA MODAL DE UPDATE */
  const openEditModal = (id: number) => {
    const seguroEdit: any = seguros.find((seguro) => (seguro.idSeguro === id));
    //getSeguroEditar(seguroEdit)
    setEditingSeguro(seguroEdit)

    //MERCANCIA
    if (seguroEdit.idTipoSolicitudSeg == 18018) {
      setIsModalOpenContenedor(true);
      //CONTENEDOR
    } else {
      setIsModalOpenMercancia(true);
    }

  };

  /* ABRIMOS LA VENTANA DE DETALLES */
  const openModalDetalles = (id: any) => {
    redirect(`/seguros/detalles/${id}`);
  };

  /* CERRAMOS LA VENTANA MODAL DE ADD/UPDATE MERCANCIA*/
  const closeModalMercancia = () => {
    setIsModalOpenMercancia(false);
    setEditingSeguro(null);
  }

  /* CERRAMOS LA VENTANA MODAL DE ADD/UPDATE CONTENEDOR*/
  const closeModalContenedor = () => {
    setIsModalOpenContenedor(false);
    setEditingSeguro(null);
  }

  /* ABRIMOS LA VENTANA MODAL DE CONFIRMAR ELIMINAR REGISTRO */
  const openDeleteModal = (id: number, tipoProceso: number) => {
    setTipoPregunta(tipoProceso)
    if (tipoProceso < 5) {
      setSeguroToDelete(id);
      setEmails([])
    }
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

  /* CONFIRMAMOS ENVIAR EL CORREO*/
  const confirmSendMail = async () => {
    //if (!user) return;

    if (seguroToDelete !== null) {
      const seguroFind: any = seguros?.find(p => p.idSeguro === seguroToDelete);
      await enviarCertificadoPdfMailSafelink(seguroFind, emails);
      closeDeleteModal();
    }
  };

  /* CONFIRMAMOS ENVIAR LA SOLICITUD A SAFELINK*/
  const confirmSendSolicitud = async () => {
    //if (!user) return;

    if (seguroToDelete !== null) {
      await enviarSeguroCertificarSafelink(seguroToDelete);
      closeDeleteModal();
    }
  };

  /* CONFIRMAMOS CERTIFICAR LA SOLICUTUD CON SAFELINK*/
  const confirmCertificarSolicitud = async () => {

    //if (!user) return;

    if (seguroToDelete !== null) {
      const seguroFind: any = seguros?.find(p => p.idSeguro === seguroToDelete);
      await certificarDraftSafelink(seguroFind);
      closeDeleteModal();
    }
  };

  /* CONFIRMAMOS ENVIAR LA SOLICITUD A FACTURAR*/
  const confirmSolicitudFacturar = async () => {
    if (selectedIds.length > 0) {
      await enviarSolicitudFactura(selectedIds);
      setSelectedIds([]);
      setIdClienteFactura(null);
      closeDeleteModal();
    }
  };

  //ACTUALIZAMOS LA TABLA DE SOLICITUDES
  const handleActualizarTablaSolicitudes = async () => {

    if (!user) return;

    //ACTIVAN LAS ALERTAS DE MENSAJES DE ACCION 
    if (user.idPerfilU !== 3) {
      getSeguro();
    } else {
      getMisSeguro(Number(user.idUsuario));
    }
  }


  useEffect(() => {
    if (!user) return;

    //ACTIVAN LAS ALERTAS DE MENSAJES DE ACCION 
    if (user.idPerfilU !== 3) {
      getSeguro();
    } else {
      getMisSeguro(user!.idUsuario);
    }
  }, [user]);

  if (!user) return null;

  return (
    <>
      {/* CUERPO DE PAGINA */}
      <SectionCard
        title="Solicitudes de seguro"
        description="Administra la informacion de todas las solicitudes de seguro."
        icon="solar:shield-check-linear"
      >

        {/* Filtros */}
        <div className="p-3 ">
          <div className="grid grid-cols-12 gap-6">

            {/* Beneficiario */}
            <div className="col-span-4">

              <div className="relative">
                <Icon
                  icon="solar:magnifer-outline"
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-lg text-blue-500 pointer-events-none"
                />

                <Input
                  id="busquedaRapida"
                  type="text"
                  name="busquedaRapida"
                  placeholder="Busqueda rápida"
                  value={filters.busquedaRapida}
                  onChange={(e) =>
                    setFilters(prev => ({
                      ...prev,
                      busquedaRapida: e.target.value
                    }))
                  }
                  className="form-control-input !pl-10"
                />
              </div>
            </div>

            {/* Carga Contenedor */}
            <div className="col-span-2">
              <div className="inline-flex rounded-lg overflow-hidden border border-gray-300">

                <button
                  type="button"
                  title="Carga"
                  onClick={
                    (e) => setFilters(prev => ({
                      ...prev,
                      tipoSolicitud: prev.tipoSolicitud === 'carga' ? '' : 'carga'
                    }))
                  }
                  className={`px-5 py-1.5 min-w-20 text-sm font-medium transition-colors flex items-center justify-center
      ${filters.tipoSolicitud === "carga"
                      ? "bg-primary text-white"
                      : "bg-white text-gray-600 hover:bg-blue-100"
                    }
    `}
                >
                  <Icon
                    icon='ic:baseline-local-shipping'
                    className={
                      filters.tipoSolicitud === "carga"
                        ? "text-white"
                        : "text-blue-500"
                    }
                    width={24}
                  />
                </button>

                <button
                  type="button"
                  title="Contenedor"
                  onClick={
                    () => setFilters(prev => ({
                      ...prev,
                      tipoSolicitud: prev.tipoSolicitud === 'contenedor' ? '' : 'contenedor'
                    }))
                  }
                  className={`px-5 py-1.5 min-w-20 text-sm font-medium border-l border-gray-300 transition-colors flex items-center justify-center
      ${filters.tipoSolicitud === "contenedor"
                      ? "bg-primary text-white"
                      : "bg-white text-gray-600 hover:bg-blue-100"
                    }
    `}
                >
                  <Icon
                    icon='ph:shipping-container-fill'
                    className={
                      filters.tipoSolicitud === "contenedor"
                        ? "text-white"
                        : "text-blue-500"
                    }
                    width={24}
                  />
                </button>

              </div>
            </div>

            {/* Estatus */}
            <div className="col-span-3">

              <div className="relative">
                <Icon
                  icon="solar:checklist-linear"
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-lg text-blue-500 pointer-events-none"
                />

                <Select
                  id="idEstatus"
                  className="select-md"
                  name="idEstatus"
                  value={filters.idEstatus}
                  onChange={(e: any) =>
                    setFilters(prev => ({
                      ...prev,
                      idEstatus: e.target.value
                    }))
                  }
                >

                  <option className="text-center" value="-1">ESTATUS: TODOS</option>
                  <option className="text-center" value="1">ESTATUS: CAPTURADO</option>
                  <option className="text-center" value="2">ESTATUS: CERTIFICADO</option>
                  <option className="text-center" value="3">ESTATUS: CALCULADO</option>
                  <option className="text-center" value="4">ESTATUS: FACTURADO</option>
                </Select>
              </div>
            </div>

            {/* Fecha */}
            <div className="col-span-3">

              <div className="relative">
                <Icon
                  icon="solar:calendar-outline"
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-lg text-blue-500 pointer-events-none"
                />

                <DatePicker
                  selectsRange
                  startDate={filters.fechaDesde}
                  endDate={filters.fechaHasta}
                  onChange={(dates) => {
                    const [start, end] = dates;

                    setFilters(prev => ({
                      ...prev,
                      fechaDesde: start,
                      fechaHasta: end,
                    }));
                  }}
                  dateFormat="dd/MM/yyyy"
                  placeholderText="Rango de fechas"
                  className="form-control-input !pl-10 w-full"
                  locale="es"
                />
              </div>
            </div>

          </div>
        </div>


        <div className="relative w-full max-w-full overflow-hidden rounded-xl border border-gray-200 shadow-sm">
          <div className="w-full overflow-x-auto">
            <table className="min-w-max w-full table-auto border-collapse">
              {/* ================= HEADER ================= */}
              <thead>
                {table.getHeaderGroups().map((headerGroup) => (
                  <tr key={headerGroup.id}>

                    {headerGroup.headers.map(
                      (header) => {

                        return (            
                        <th
                          key={header.id}
                          onClick={
                            header.column.getCanSort()
                                ? header.column.getToggleSortingHandler()
                                : undefined
                          }
                          className={`
                            h-12
                            px-3
                            py-2
                            text-[11px]
                            font-semibold
                            text-center
                            uppercase
                            tracking-wide
                            text-white
                            bg-orange-600
                            border
                            border-white
                            whitespace-nowrap
                            shadow-sm
                            hover:bg-[rgb(244,114,36)]
                            ${ header.column.getCanSort()
                              ? "cursor-pointer select-none"
                              : ""
                            }

                            ${header.column.id === "idSeguro"
                                      ? `
                                        sticky
                                        right-0
                                        z-1
                                        border-l-2
                                        border-white
                                        hover:bg-[rgb(244,114,36)]
                                        shadow-[-5px_0_10px_rgba(0,0,0,0.08)]
                                      `
                                      : ""
                                    }
                          `}
                        >
                          {header.isPlaceholder
                            ? null
                            : flexRender(
                              header.column.columnDef.header,
                              header.getContext()
                            )}
                          
                        </th>
                    )})}

                  </tr>
                ))}
              </thead>

              {/* ================= BODY ================= */}
              <tbody>

                {table.getRowModel().rows.map((row, rowIndex) => (

                  <tr
                    key={row.id}
                    className={`
                      group

                      ${rowIndex % 2 === 0
                                ? "bg-white"
                                : "bg-blue-50/60"
                              }

                      hover:bg-orange-100
                    `}
                  >

                    {row.getVisibleCells().map((cell) => (

                      <td
                        key={cell.id}
                        className={`
                          whitespace-nowrap
                          px-3
                          py-2
                          border
                          border-white
                          align-middle

                          ${cell.column.id === "idSeguro"
                                    ? `
                              sticky
                              right-0
                              bg-white
                              z-1
                              border-l-2
                              border-white
                              shadow-[-5px_0_10px_rgba(0,0,0,0.06)]
                              group-hover:bg-orange-100
                            `
                                    : ""
                                  }
                        `}
                      >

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
        </div>


        {/* ================= PAGINACIÓN ================= */}

        <div className="flex flex-col lg:flex-row gap-4 p-4 items-center justify-between border-t border-gray-100">

          {/* IZQUIERDA */}
          <div className="flex items-center gap-3">

            <button
              className="
                flex
                h-10
                w-10
                items-center
                justify-center
                rounded-lg
                bg-[rgb(244,114,36)]
               
                transition-colors
                shadow-sm
              "
              onClick={() => {
                handleActualizarTablaSolicitudes()
              }}
              title="Actualizar"
            >
              <Icon
                icon="solar:refresh-bold"
                className="text-white"
                width={18}
              />
            </button>

            <div className="flex flex-col">
              <span className="text-[10px] uppercase tracking-wide text-gray-400">
                Registros
              </span>

              <h1 className="text-sm font-semibold text-gray-700">
                {table.getPrePaginationRowModel().rows.length} Filas
              </h1>
            </div>

          </div>


          {/* DERECHA */}
          <div className="flex flex-wrap items-center justify-center gap-3">

            {/* PAGINA */}
            <div className="flex items-center gap-1 text-sm">

              <span className="text-gray-500">
                Página
              </span>

              <span className="font-semibold text-gray-800">
                {table.getState().pagination.pageIndex + 1}
              </span>

              <span className="text-gray-400">
                de
              </span>

              <span className="font-semibold text-gray-800">
                {table.getPageCount()}
              </span>

            </div>


            {/* IR A PAGINA */}
            <div className="flex items-center gap-2">

              <span className="text-xs text-gray-500">
                Ir a:
              </span>

              <input
                type="number"
                min="1"
                max={table.getPageCount()}
                defaultValue={
                  table.getState().pagination.pageIndex + 1
                }
                onChange={(e) => {

                  const page = e.target.value
                    ? Number(e.target.value) - 1
                    : 0;

                  table.setPageIndex(page);

                }}
                className="
          w-16
          h-9
          rounded-lg
          border
          border-gray-200
          bg-white
          px-2
          text-center
          text-sm
          text-gray-700
          outline-none
          focus:border-[rgb(244,114,36)]
          focus:ring-2
          focus:ring-orange-100
        "
              />

            </div>


            {/* REGISTROS POR PAGINA */}
            <select
              value={table.getState().pagination.pageSize}
              onChange={(e) => {
                table.setPageSize(Number(e.target.value));
              }}
              className="
        h-9
        w-20
        rounded-lg
        border
        border-gray-200
        bg-white
        px-2
        text-center
        text-sm
        text-gray-700
        outline-none
        focus:border-[rgb(244,114,36)]
        focus:ring-2
        focus:ring-orange-100
      "
            >
              {[10, 15, 20, 25].map((pageSize) => (
                <option
                  key={pageSize}
                  value={pageSize}
                >
                  {pageSize}
                </option>
              ))}
            </select>


            {/* BOTONES PAGINACION */}
            <div className="flex items-center gap-1">

              <Button
                size="small"
                onClick={() => table.setPageIndex(0)}
                disabled={!table.getCanPreviousPage()}
                className="
          !h-9
          !w-9
          !p-0
          !flex
          !items-center
          !justify-center
          !rounded-lg
          bg-gray-100
          hover:bg-orange-100
          disabled:opacity-40
          transition-colors
        "
              >
                <IconChevronsLeft
                  className="text-gray-600"
                  size={18}
                />
              </Button>

              <Button
                size="small"
                onClick={() => table.previousPage()}
                disabled={!table.getCanPreviousPage()}
                className="
          !h-9
          !w-9
          !p-0
          !flex
          !items-center
          !justify-center
          !rounded-lg
          bg-gray-100
          hover:bg-orange-100
          disabled:opacity-40
          transition-colors
        "
              >
                <IconChevronLeft
                  className="text-gray-600"
                  size={18}
                />
              </Button>

              <Button
                size="small"
                onClick={() => table.nextPage()}
                disabled={!table.getCanNextPage()}
                className="
          !h-9
          !w-9
          !p-0
          !flex
          !items-center
          !justify-center
          !rounded-lg
          bg-gray-100
          hover:bg-orange-100
          disabled:opacity-40
          transition-colors
        "
              >
                <IconChevronRight
                  className="text-gray-600"
                  size={18}
                />
              </Button>

              <Button
                size="small"
                onClick={() =>
                  table.setPageIndex(table.getPageCount() - 1)
                }
                disabled={!table.getCanNextPage()}
                className="
          !h-9
          !w-9
          !p-0
          !flex
          !items-center
          !justify-center
          !rounded-lg
          bg-gray-100
          hover:bg-orange-100
          disabled:opacity-40
          transition-colors
        "
              >
                <IconChevronsRight
                  className="text-gray-600"
                  size={18}
                />
              </Button>

            </div>

          </div>

        </div>

      </SectionCard>

      <button
        className={selectedIds.length > 0 ? 'fixed bottom-6 left-72 z-50 h-14 w-14 bg-[rgb(0,88,151)] hover:bg-[rgb(0,70,120)] rounded-full shadow-lg border border-white/10 text-white flex items-center justify-center' : 'hidden'}
        onClick={() => openDeleteModal(0, 5)}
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


      <div className="fixed bottom-6 right-6 z-50">
        <div
          className="
            flex h-14 w-36 overflow-hidden rounded-full
            bg-[rgb(0,88,151)]
            shadow-lg
            border border-white/10
          "
        >
          {/* BOTON CARGA */}
          <button
            className="
              flex-1
              rounded-l-full
              flex items-center justify-center
              text-white
              transition-all duration-300
              hover:bg-[rgb(244,114,36)]
              active:scale-95
            "
            title="Solicitud de carga"
            onClick={() => openModalSeleccion(17980)}
          >
            <Icon icon='ic:baseline-local-shipping' className="text-base me-1" width={26} />
          </button>

          <div className="w-px bg-white/20 self-stretch my-2" />

          {/* BOTON CONTENEDOR */}
          <button
            className="
              flex-1
              rounded-r-full
              flex items-center justify-center
              text-white
              transition-all duration-300
              hover:bg-[rgb(244,114,36)]
              active:scale-95
            "
            title="Solicitud de contenedor"
            onClick={() => openModalSeleccion(18018)}
          >
            <Icon icon='ph:shipping-container-fill' className="text-base me-1" width={26} />
          </button>

        </div>
      </div>

      {/* MODAL PARA AGREGAR SOLICITUD DE MERCANCIA*/}
      <Modal show={isModalOpenMercancia} size={'7xl'} onClose={closeModalMercancia} >
        <ModalHeader
          icon="ic:outline-local-shipping"
          title={editingSeguro ? 'Editar una solicitud de seguro de carga' : 'Agregar una solicitud de seguro de carga'}
          description="Capture los datos solicitados para generar una solicitud de seguro."
        />
        <Modal.Body>
          <FormSeguroMercanciaSafe idTipoSolicitud={idTipoSolicitud} seguroMerToEdit={editingSeguro} onClose={closeModalMercancia} />
        </Modal.Body>
      </Modal>

      {/* MODAL PARA AGREGAR SOLICITUD DE CONTENEDOR*/}
      <Modal show={isModalOpenContenedor} size={'7xl'} onClose={closeModalContenedor} >
        <ModalHeader
          icon="ph:shipping-container-fill"
          title={editingSeguro ? 'Editar una solicitud de seguro de contenedor' : 'Agregar una solicitud de seguro de contenedor'}
          description="Capture los datos solicitados para generar una solicitud de seguro."
        />
        <Modal.Body>
          <FormSeguroContenedorSafe idTipoSolicitud={idTipoSolicitud} seguroConToEdit={editingSeguro} onClose={closeModalContenedor} />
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
              {tipoPregunta === 1
                ? '¿Estás seguro que deseas eliminar el registro?'
                : tipoPregunta === 2
                  ? '¿Estás seguro que deseas enviar el certificado por correo?'
                  : tipoPregunta === 3
                    ? '¿Estás seguro que deseas enviar la solicitud a SafeLink?'
                    : tipoPregunta === 4
                      ? '¿Estás seguro que deseas certificar la solicitud con SafeLink?'
                      : '¿Estás seguro que deseas enviar la solicitud para facturar?'
              }
            </h3>

            {
              tipoPregunta == 2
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
            }


            <div className="flex justify-center gap-4">
              {tipoPregunta === 1
                ? <Button color="failure" onClick={confirmDelete} disabled={loading}>
                  Si, eliminar
                </Button>
                : tipoPregunta === 2
                  ? <Button color="success" onClick={confirmSendMail} disabled={loading}>
                    Si, enviar
                  </Button>
                  : tipoPregunta === 3
                    ? <Button color="success" onClick={confirmSendSolicitud} disabled={loading}>
                      Si, enviar
                    </Button>
                    : tipoPregunta === 4
                      ? <Button color="success" onClick={confirmCertificarSolicitud} disabled={loading}>
                        Si, certificar
                      </Button>
                      : <Button color="success" onClick={confirmSolicitudFacturar} disabled={loading}>
                        Si, enviar
                      </Button>
              }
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
            className="fixed inset-0 z-[40] bg-black/40 transition duration-300 data-[closed]:opacity-0"
            onClick={() => setOpenVistaRepContenedor(false)}
          />
        </TransitionChild>

        {/* Panel */}
        <TransitionChild>

          <div
            className="
                      fixed
                      inset-y-0
                      left-0
                      z-[50]
                      w-full
                      max-w-[1100px]
                      bg-white
                      shadow-2xl
                      transition
                      duration-300
                      data-[closed]:-translate-x-full
                      print:static
                      print:w-full
                      print:max-w-none
                      print:shadow-none
                  "
          >
            <VistaPreviaContenedor seguroDetalle={seguroDetalle} />

          </div>

        </TransitionChild>
      </Transition>

      {/* VISTA PREVIA SEGURO MERCANCIA */}
      <Transition show={openVistaRepMercancia}>
        {/* Backdrop */}
        <TransitionChild>
          <div
            className="fixed inset-0 z-[40] bg-black/40 transition duration-300 data-[closed]:opacity-0"
            onClick={() => setOpenVistaRepMercancia(false)}
          />
        </TransitionChild>

        {/* Panel */}
        <TransitionChild>

          <div
            className="
                      fixed
                      inset-y-0
                      left-0
                      z-[50]
                      w-full
                      max-w-[1100px]
                      bg-white
                      shadow-2xl
                      transition
                      duration-300
                      data-[closed]:-translate-x-full
                      print:static
                      print:w-full
                      print:max-w-none
                      print:shadow-none
                  "
          >
            <VistaPreviaMercancia
              seguroDetalle={seguroDetalle}
            />

          </div>

        </TransitionChild>
      </Transition>


      {/* ALERTAS DE ACCION */}
      <GlobalAlert />

      {/* MODAL LOADING */}
      <LoadingModal loading={loading} />
    </>
  );
}

export default page;