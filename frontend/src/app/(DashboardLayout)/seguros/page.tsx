"use client";
import { useShallow } from 'zustand/react/shallow';
import React, { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import CargandoModal from "@/app/components/modal-loading/cargando-modal";
import { createColumnHelper } from "@tanstack/react-table";
import { Button, Modal, Select } from "flowbite-react";
import { IconInfoCircle } from "@tabler/icons-react";
import { Input, Transition, TransitionChild } from '@headlessui/react';
import DatePicker from 'react-datepicker';
import { registerLocale } from "react-datepicker";
import { es } from "date-fns/locale";
import { useListadoSeguros, useSeguroStore } from "./context";
import { tipoDataSeguro } from './type/type-seguro'
import ModalMonitoreoEspecializado from "./components/modal-monitoreo-especializado";
import { Icon } from "@/lib/iconos";
import { Omit } from "lodash";
import { redirect } from "next/navigation";
import { formatearComoPesos, formatToDate, formatToTime } from "@/app/api/globalFetcher";
import { useSessionStore } from "@/app/auth/context";
import LoadingModal from "@/app/components/modal-loading/modal-loading";
import GlobalAlert from "@/hooks/globalAlert";
import { useHomeStore } from "../home/context";
import ModalHeader from '../../components/modal-header/modal-header';
import SectionCard from "@/app/components/section-card-page/section-card";
import { PaginacionSac, TablaSac } from "@/app/components/tabla-sac/tabla-sac";
import { useBusquedaServidor, useTablaServidor } from "@/app/components/tabla-sac/use-tabla-servidor";
import { fechaParaConsulta } from "@/lib/listado-paginado";

//REN-03: LOS FORMULARIOS Y VISTAS PREVIAS SOLO APARECEN AL ABRIR UN MODAL: SE DESCARGAN HASTA ENTONCES
const FormSeguroMercanciaSafe = dynamic(() => import("./components/form-seguro-mercancia-safe"), { ssr: false, loading: CargandoModal });
const FormSeguroContenedorSafe = dynamic(() => import("./components/form-seguro-contenedor-safe"), { ssr: false, loading: CargandoModal });
const VistaPreviaMercancia = dynamic(() => import("./components/vista-previa-mercancia"), { ssr: false, loading: CargandoModal });
const VistaPreviaContenedor = dynamic(() => import("./components/vista-previa-contenedor"), { ssr: false, loading: CargandoModal });
const FormEnviarCertificado = dynamic(() => import("./components/form-enviar-certificado"), { ssr: false, loading: CargandoModal });
const FormDatosComplementarios = dynamic(() => import("./components/form-datos-complementarios"), { ssr: false, loading: CargandoModal });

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
  const { obtenerSeguroCompleto, deleteSeguro, descargarCertificadoPdfSafelink, fijarSeguro, descargarFormatoExcelCliente, enviarSeguroCertificarSafelink, certificarDraftSafelink, enviarSolicitudFactura, monitoreoSatelital } = useSeguroStore(useShallow((s) => ({ obtenerSeguroCompleto: s.obtenerSeguroCompleto, deleteSeguro: s.deleteSeguro, descargarCertificadoPdfSafelink: s.descargarCertificadoPdfSafelink, fijarSeguro: s.fijarSeguro, descargarFormatoExcelCliente: s.descargarFormatoExcelCliente, enviarSeguroCertificarSafelink: s.enviarSeguroCertificarSafelink, certificarDraftSafelink: s.certificarDraftSafelink, enviarSolicitudFactura: s.enviarSolicitudFactura, monitoreoSatelital: s.monitoreoSatelital })));
  //REN-02: SOLO LA PAGINA VISIBLE, CON LAS COLUMNAS DE LA TABLA; EL SERVIDOR FILTRA, PAGINA Y APLICA EL ALCANCE DEL PERFIL
  const listado = useListadoSeguros();
  const seguros = listado.filas;
  const { seguroMonitoreoEspecializado, setSeguroMonitoreoEspecializado } = useSeguroStore(useShallow((s) => ({ seguroMonitoreoEspecializado: s.seguroMonitoreoEspecializado, setSeguroMonitoreoEspecializado: s.setSeguroMonitoreoEspecializado })));

  const loading = useHomeStore((s) => s.loading);

  const user = useSessionStore((s) => s.user);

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
  //BUSQUEDA RAPIDA EN CERTIFICADO, BENEFICIARIO, GUIA, CONTENEDORES Y USUARIO (EN EL SERVIDOR)
  const [busquedaRapida, setBusquedaRapida] = useBusquedaServidor(listado.consultar);
  //EL RANGO SE GUARDA COMO Date PARA EL CALENDARIO; AL SERVIDOR SE MANDA AAAA-MM-DD
  const [rangoFechas, setRangoFechas] = useState<{ desde: Date | null; hasta: Date | null }>({ desde: null, hasta: null });
  //'' = CARGA Y CONTENEDOR, 'carga' (17980 Y 18013) O 'contenedor' (18018)
  const tipoSolicitud = String(listado.consulta.tipo ?? '');
  const idEstatus = String(listado.consulta.estatus ?? -1);

  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [idClienteFactura, setIdClienteFactura] = useState<number | null>(null);
  //SEGURO CUYO CERTIFICADO SE VA A MANDAR POR CORREO (null = MODAL CERRADO)
  const [seguroCorreo, setSeguroCorreo] = useState<tipoDataSeguro | null>(null);
  //SEGURO CERTIFICADO DEL QUE SOLO SE CORRIGEN LOS DATOS QUE NO AFECTAN LA POLIZA NI EL CALCULO
  const [seguroComplementos, setSeguroComplementos] = useState<tipoDataSeguro | null>(null);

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

      header: () => (
        <div
          className="w-full min-w-[230px] flex items-center justify-between gap-2 text-[11px] font-semibold text-white uppercase tracking-wide px-1"
        >
          <span>Beneficiario</span>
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

      header: () => (
        <div
          className="w-full min-w-[100px] flex items-center justify-center gap-2 text-[11px] font-semibold text-white uppercase tracking-wide"
        >
          <span>Certificado</span>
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

      header: () => (
        <div
          className="w-full min-w-[150px] flex items-center justify-center gap-2 text-[11px] font-semibold text-white uppercase tracking-wide"
        >
          <span>Documento | Contenedor</span>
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

      header: () => (
        <div
          className="w-full min-w-[100px] flex items-center justify-between gap-2 text-[11px] font-semibold text-white uppercase tracking-wide"
        >
          <span>Suma asegurada</span>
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

      header: () => (
        <div
          className="w-full min-w-[200px] flex items-center justify-between gap-2 text-[11px] font-semibold text-white uppercase tracking-wide"
        >
          <span>Cliente base | Usuario</span>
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

      header: () => (
        <div
          className="w-full min-w-[80px] flex items-center justify-center gap-2 text-[11px] font-semibold text-white uppercase tracking-wide"
        >
          <span>Creación</span>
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

      header: () => (
        <div
          className="w-full min-w-[80px] flex items-center justify-center gap-2 text-[11px] font-semibold text-white uppercase tracking-wide"
        >
          <span>Salida</span>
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

            {/* MONITOREO ESPECIALIZADO (SOLO SE ACTIVA SI LA SOLICITUD LO NECESITA) */}
            <button
              onClick={() => conSeguroCompleto(info.row.original.idSeguro, setSeguroMonitoreoEspecializado)}
              className={
                Boolean(Number(info.row.original.isMonitoreoEspecializadoSeg))
                  ? "text-red-500 hover:text-red-600 p-1"
                  : "text-gray-300 p-1 cursor-not-allowed"
              }
              title={
                Boolean(Number(info.row.original.isMonitoreoEspecializadoSeg))
                  ? "Necesita monitoreo especializado"
                  : "No necesita monitoreo especializado"
              }
              disabled={!Boolean(Number(info.row.original.isMonitoreoEspecializadoSeg))}
            >
              <Icon
                icon="mdi:alert-circle-outline"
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
                        icon="ic:baseline-check-circle"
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
                      onClick={() => conSeguroCompleto(info.row.original.idSeguro, setSeguroCorreo)}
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
                        //CERTIFICADO EN ADELANTE SOLO SE CORRIGEN VEHICULO, CHOFER Y SEGUNDO BENEFICIARIO
                        info.row.original.idEstatusSeg >= 2
                          ? conSeguroCompleto(info.row.original.idSeguro, setSeguroComplementos)
                          : openEditModal(info.getValue());
                      }}
                      className="text-gray-500 hover:text-primary transition-colors p-1"
                      title={info.row.original.idEstatusSeg >= 2 ? "Editar datos que no afectan la póliza" : "Editar"}
                    >
                      <Icon
                        icon="ic:baseline-border-color"
                        width={20}
                      />
                    </button>

                    {/* MONITOREO SATELITAL */}
                    <button
                      onClick={() =>
                        openDeleteModal(info.getValue(), 6)
                      }
                      className={
                        Boolean(Number(info.row.original.isMonitoreoSatelitalSeg))
                          ? "text-red-500 hover:text-red-600 p-1"
                          : "text-gray-500 hover:text-red-500 transition-colors p-1"
                      }
                      title={Boolean(Number(info.row.original.isMonitoreoSatelitalSeg)) ? "Con monitoreo satelital" : "Monitoreo satelital"}
                      //SOLO SEGUROS DE CARGA (17980 Y 18013) CERTIFICADOS Y SIN CALCULAR
                      disabled={
                        !(info.row.original.idEstatusSeg === 2 && [17980, 18013].includes(Number(info.row.original.idTipoSolicitudSeg)))
                      }
                    >
                      <Icon
                        icon="mdi:satellite-variant"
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

  /* DEFINIMOS DATOS DE LA TABLA (PAGINADA EN EL SERVIDOR) */
  const table = useTablaServidor(listado, columns);

  //IGUAL QUE ANTES: CON SOLO LA PRIMERA FECHA YA FILTRA "DESDE"; AL ELEGIR LA SEGUNDA SE COMPLETA EL RANGO
  const cambiarRangoFechas = (desde: Date | null, hasta: Date | null) => {
    setRangoFechas({ desde, hasta });
    listado.consultar({ desde: fechaParaConsulta(desde), hasta: fechaParaConsulta(hasta) });
  };

  //LA FILA DEL LISTADO SOLO TRAE LAS COLUMNAS DE LA TABLA: EDITAR, VISTA PREVIA, CORREO, CERTIFICAR Y LOS AVISOS USAN EL REGISTRO COMPLETO
  const conSeguroCompleto = async (idSeguro: number, accion: (seguro: tipoDataSeguro) => void | Promise<void>) => {
    const seguro = await obtenerSeguroCompleto(idSeguro);
    if (seguro) await accion(seguro);
  };

  /* ABRIMOS LA PANTALLA DE VISTA PREVIO Y OBTENEMOS LOS DATOS DEL SEGURO CONTENEDOR*/
  const openVistaPrevioSeguroContenedor = (idSeguro: number) => conSeguroCompleto(idSeguro, (seguro) => {
    setSeguroDetalle(seguro);
    setOpenVistaRepContenedor(true);
  });

  /* ABRIMOS LA PANTALLA DE VISTA PREVIO Y OBTENEMOS LOS DATOS DEL SEGURO MERCANCIA*/
  const openVistaPrevioSeguroMercancia = (idSeguro: number) => conSeguroCompleto(idSeguro, (seguro) => {
    setSeguroDetalle(seguro);
    setOpenVistaRepMercancia(true);
  });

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
  const openEditModal = (id: number) => conSeguroCompleto(id, (seguroEdit) => {
    setEditingSeguro(seguroEdit)

    //CONTENEDOR
    if (seguroEdit.idTipoSolicitudSeg == 18018) {
      setIsModalOpenContenedor(true);
      //MERCANCIA
    } else {
      setIsModalOpenMercancia(true);
    }
  });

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
    if (tipoProceso != 5) {
      setSeguroToDelete(id);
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
    if (seguroToDelete !== null) {
      //SE MANDA EL REGISTRO COMPLETO, COMO ANTES
      await conSeguroCompleto(seguroToDelete, async (seguro) => { await certificarDraftSafelink(seguro); });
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

  /* CONFIRMAMOS QUE TIENE MONITOREO SATELITAL CON SAFELINK*/
  const confirmMonitoreoSatelital = async () => {
    if (seguroToDelete !== null) {
      await monitoreoSatelital(seguroToDelete);
      closeDeleteModal();
    }
  };

  //ACTUALIZAMOS LA TABLA DE SOLICITUDES (LA MISMA PAGINA CON LOS MISMOS FILTROS)
  const handleActualizarTablaSolicitudes = () => listado.recargar();

  useEffect(() => {
    if (!user) return;

    //AL ENTRAR SE EMPIEZA SIN FILTROS EN LA PRIMERA PAGINA
    listado.reiniciar();
    listado.consultar({});
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.idUsuario]);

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
            <div className="col-span-12 md:col-span-4">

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
                  value={busquedaRapida}
                  onChange={(e) => setBusquedaRapida(e.target.value)}
                  className="form-control-input !pl-10"
                />
              </div>
            </div>

            {/* Carga Contenedor */}
            <div className="col-span-12 md:col-span-2">
              <div className="inline-flex rounded-lg overflow-hidden border border-gray-300">

                <button
                  type="button"
                  title="Carga"
                  onClick={() => listado.consultar({ tipo: tipoSolicitud === 'carga' ? undefined : 'carga' })}
                  className={`px-5 py-1.5 min-w-20 text-sm font-medium transition-colors flex items-center justify-center
      ${tipoSolicitud === "carga"
                      ? "bg-primary text-white"
                      : "bg-white text-gray-600 hover:bg-blue-100"
                    }
    `}
                >
                  <Icon
                    icon='ic:baseline-local-shipping'
                    className={
                      tipoSolicitud === "carga"
                        ? "text-white"
                        : "text-blue-500"
                    }
                    width={24}
                  />
                </button>

                <button
                  type="button"
                  title="Contenedor"
                  onClick={() => listado.consultar({ tipo: tipoSolicitud === 'contenedor' ? undefined : 'contenedor' })}
                  className={`px-5 py-1.5 min-w-20 text-sm font-medium border-l border-gray-300 transition-colors flex items-center justify-center
      ${tipoSolicitud === "contenedor"
                      ? "bg-primary text-white"
                      : "bg-white text-gray-600 hover:bg-blue-100"
                    }
    `}
                >
                  <Icon
                    icon='ph:shipping-container-fill'
                    className={
                      tipoSolicitud === "contenedor"
                        ? "text-white"
                        : "text-blue-500"
                    }
                    width={24}
                  />
                </button>

              </div>
            </div>

            {/* Estatus */}
            <div className="col-span-12 md:col-span-3">

              <div className="relative">
                <Icon
                  icon="solar:checklist-linear"
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-lg text-blue-500 pointer-events-none"
                />

                <Select
                  id="idEstatus"
                  className="select-md"
                  name="idEstatus"
                  value={idEstatus}
                  onChange={(e) => listado.consultar({ estatus: Number(e.target.value) })}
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
            <div className="col-span-12 md:col-span-3">

              <div className="relative">
                <Icon
                  icon="solar:calendar-outline"
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-lg text-blue-500 pointer-events-none"
                />

                <DatePicker
                  selectsRange
                  startDate={rangoFechas.desde}
                  endDate={rangoFechas.hasta}
                  onChange={([desde, hasta]) => cambiarRangoFechas(desde, hasta)}
                  dateFormat="dd/MM/yyyy"
                  placeholderText="Rango de fechas"
                  className="form-control-input !pl-10 w-full"
                  locale="es"
                />
              </div>
            </div>

          </div>
        </div>


        <TablaSac table={table} columnaAcciones="idSeguro" mostrarIconosOrden={false} cargando={listado.cargando} mensajeVacio={listado.cargado ? undefined : "Cargando..."} />

        <PaginacionSac table={table} onRefresh={() => handleActualizarTablaSolicitudes()} />

      </SectionCard>

      <button
        className={selectedIds.length > 0 ? 'fixed bottom-6 left-72 z-50 h-14 w-14 bg-[rgb(0,88,151)] hover:bg-[rgb(0,70,120)] rounded-full shadow-lg border border-white/10 text-white flex items-center justify-center' : 'hidden'}
        onClick={() => openDeleteModal(0, 5)}
      >
        <Icon
          icon="fluent:arrow-sync-checkmark-24-regular"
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

      {/* MODAL PARA ENVIAR EL CERTIFICADO POR CORREO */}
      {/* AVISO DE MONITOREO ESPECIALIZADO (AL GUARDAR LA SOLICITUD O DESDE LA TABLA) */}
      <ModalMonitoreoEspecializado
        seguro={seguroMonitoreoEspecializado}
        onClose={() => setSeguroMonitoreoEspecializado(null)}
      />

      <Modal show={!!seguroCorreo} size="2xl" onClose={() => setSeguroCorreo(null)}>
        <ModalHeader
          icon="solar:letter-outline"
          title="Enviar certificado por correo"
          description="Se envía al correo del cliente y a los correos que agregues."
        />
        <Modal.Body>
          {seguroCorreo && (
            //key: REINICIA LOS CORREOS AGREGADOS AL CAMBIAR DE SEGURO
            <FormEnviarCertificado key={seguroCorreo.idSeguro} seguro={seguroCorreo} onClose={() => setSeguroCorreo(null)} />
          )}
        </Modal.Body>
      </Modal>

      {/* MODAL PARA CORREGIR DATOS DE UN SEGURO CERTIFICADO */}
      <Modal show={!!seguroComplementos} size="3xl" onClose={() => setSeguroComplementos(null)}>
        <ModalHeader
          icon="ic:baseline-border-color"
          title="Editar datos del seguro certificado"
          description={Number(seguroComplementos?.idTipoSolicitudSeg) === 18018 ? "Segundo beneficiario." : "Vehículo, chofer y segundo beneficiario."}
        />
        <Modal.Body>
          {seguroComplementos && (
            <FormDatosComplementarios key={seguroComplementos.idSeguro} seguro={seguroComplementos} onClose={() => setSeguroComplementos(null)} />
          )}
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
                : tipoPregunta === 3
                    ? '¿Estás seguro que deseas enviar la solicitud a SafeLink?'
                    : tipoPregunta === 4
                      ? '¿Estás seguro que deseas certificar la solicitud con SafeLink?'
                      : tipoPregunta === 5
                        ? '¿Estás seguro que deseas enviar la solicitud para facturar?'
                        : Boolean(Number(seguros?.find(p => p.idSeguro === seguroToDelete)?.isMonitoreoSatelitalSeg))
                          ? '¿Estás seguro que deseas quitar el monitoreo satelital de esta solicitud?'
                          : '¿Estás seguro que esta solicitud lleva monitoreo satelital?'
              }
            </h3>



            <div className="flex justify-center gap-4">
              {tipoPregunta === 1
                ? <Button color="failure" onClick={confirmDelete} disabled={loading}>
                  Si, eliminar
                </Button>
                : tipoPregunta === 3
                    ? <Button color="success" onClick={confirmSendSolicitud} disabled={loading}>
                      Si, enviar
                    </Button>
                    : tipoPregunta === 4
                      ? <Button color="success" onClick={confirmCertificarSolicitud} disabled={loading}>
                        Si, certificar
                      </Button>
                      :  tipoPregunta === 5
                        ? <Button color="success" onClick={confirmSolicitudFacturar} disabled={loading}>
                          Si, enviar
                        </Button>
                        : <Button color="success" onClick={confirmMonitoreoSatelital} disabled={loading}>
                          Si, confirmo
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