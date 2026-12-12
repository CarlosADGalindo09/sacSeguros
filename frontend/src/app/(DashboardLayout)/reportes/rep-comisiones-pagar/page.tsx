"use client";
import { useShallow } from 'zustand/react/shallow';
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Button, Modal } from "flowbite-react";
import { Icon } from "@/lib/iconos";
import SectionCard from "@/app/components/section-card-page/section-card";
import { ColumnaFiltro, FiltrosSac } from "@/app/components/tabla-sac/filtro-sac";
import { RangoFechasSac } from "@/app/components/tabla-sac/rango-fechas-sac";
import LoadingModal from "@/app/components/modal-loading/modal-loading";
import ModalHeader from "@/app/components/modal-header/modal-header";
import GlobalAlert from "@/hooks/globalAlert";
import { formatearComoPesos } from "@/app/api/globalFetcher";
import { useHomeStore } from "../../home/context";
import { useComisionesPagarStore } from "./context";
import { ComboBeneficiarios, claveBeneficiario } from "./components/combo-beneficiarios";
import { TablaComisiones, tipoFilaComision } from "./components/tabla-comisiones";
import { TablaBeneficiarios, tipoGrupoBeneficiario } from "./components/tabla-beneficiarios";
import { TarjetaResumen } from "./components/tarjeta-resumen";

//FECHA LOCAL EN AAAA-MM-DD (toISOString LA PASARIA A UTC Y PODRIA CAMBIAR EL DIA)
const aTextoFecha = (fecha: Date) =>
  `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, "0")}-${String(fecha.getDate()).padStart(2, "0")}`;

function ComisionesPagarPage() {
  const { beneficiarios, reporte, filtrosReporte, getBeneficiarios, calcularComisiones, procesarComisiones, limpiarReporte } = useComisionesPagarStore(useShallow((s) => ({ beneficiarios: s.beneficiarios, reporte: s.reporte, filtrosReporte: s.filtrosReporte, getBeneficiarios: s.getBeneficiarios, calcularComisiones: s.calcularComisiones, procesarComisiones: s.procesarComisiones, limpiarReporte: s.limpiarReporte })));
  const loading = useHomeStore((s) => s.loading);

  const [seleccionados, setSeleccionados] = useState<string[]>([]);
  const [fechaDesde, setFechaDesde] = useState<Date | null>(null);
  const [fechaHasta, setFechaHasta] = useState<Date | null>(null);
  //PERSONA CUYAS SOLICITUDES SE MUESTRAN EN EL MODAL
  const [grupoModal, setGrupoModal] = useState<tipoGrupoBeneficiario | null>(null);
  const [confirmarProceso, setConfirmarProceso] = useState(false);

  useEffect(() => {
    getBeneficiarios();
    //AL SALIR DEL MODULO NO SE CONSERVA EL CALCULO ANTERIOR
    return () => limpiarReporte();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const puedeCalcular = seleccionados.length > 0 && !!fechaDesde && !!fechaHasta;

  const calcular = async () => {
    if (!fechaDesde || !fechaHasta) return;

    const elegidos = beneficiarios.filter((beneficiario) => seleccionados.includes(claveBeneficiario(beneficiario)));

    await calcularComisiones({
      fechaDesde: aTextoFecha(fechaDesde),
      fechaHasta: aTextoFecha(fechaHasta),
      idsDistribuidores: elegidos.filter((beneficiario) => beneficiario.tipo === "distribuidor").map((beneficiario) => beneficiario.id),
      idsComisionistas: elegidos.filter((beneficiario) => beneficiario.tipo === "comisionista").map((beneficiario) => beneficiario.id),
    });
  };

  const procesar = async () => {
    setConfirmarProceso(false);
    await procesarComisiones();
  };

  const limpiar = () => {
    setSeleccionados([]);
    setFechaDesde(null);
    setFechaHasta(null);
    setGrupoModal(null);
    limpiarReporte();
  };

  //LA VISTA DEPENDE DE CON CUANTOS SE CALCULO, NO DEL FILTRO ACTUAL
  const variosSeleccionados = (filtrosReporte?.idsDistribuidores.length ?? 0) + (filtrosReporte?.idsComisionistas.length ?? 0) > 1;

  //UNA SOLA PERSONA: CADA SEGURO CON SU COMISION
  const filasGenerales = useMemo<tipoFilaComision[]>(
    () => (reporte?.solicitudes ?? []).map((solicitud) => ({ ...solicitud, comisionFila: solicitud.comisionTotal })),
    [reporte],
  );

  //VARIAS PERSONAS: LOS SEGUROS DE CADA DISTRIBUIDOR / COMISIONISTA CON LA COMISION QUE LE TOCA Y SUS TOTALES
  const grupos = useMemo<tipoGrupoBeneficiario[]>(
    () =>
      (reporte?.beneficiarios ?? []).map((beneficiario) => {
        const filas = (reporte?.solicitudes ?? []).flatMap((solicitud): tipoFilaComision[] => {
          const comision = solicitud.comisiones.find((actual) => actual.tipo === beneficiario.tipo && actual.id === beneficiario.id);
          return comision ? [{ ...solicitud, comisionFila: comision.comision }] : [];
        });
        return {
          clave: claveBeneficiario(beneficiario),
          beneficiario,
          filas,
          totalProveedor: filas.reduce((total, fila) => total + fila.subtotalProveedorSeg, 0),
          totalSac: filas.reduce((total, fila) => total + fila.utilidadSac, 0),
        };
      }),
    [reporte],
  );

  const verSolicitudes = useCallback((grupo: tipoGrupoBeneficiario) => setGrupoModal(grupo), []);

  return (
    <>
      <SectionCard
        title="Comisiones a pagar"
        description="Comisiones pendientes de pagar a distribuidores y comisionistas por los seguros de sus clientes."
        icon="solar:hand-money-outline"
      >
        <FiltrosSac>
          <ColumnaFiltro>
            <ComboBeneficiarios beneficiarios={beneficiarios} seleccionados={seleccionados} onChange={setSeleccionados} />
          </ColumnaFiltro>
          <ColumnaFiltro>
            <RangoFechasSac
              desde={fechaDesde}
              hasta={fechaHasta}
              onChange={(desde, hasta) => {
                setFechaDesde(desde);
                setFechaHasta(hasta);
              }}
            />
          </ColumnaFiltro>
          <div className="flex shrink-0 items-start gap-2">
            <Button color="primary" onClick={calcular} disabled={!puedeCalcular || loading} title={puedeCalcular ? "Calcular comisiones" : "Selecciona al menos uno y el rango de fechas"}>
              <Icon icon="solar:calculator-minimalistic-linear" width={18} className="me-2" />
              Calcular
            </Button>
            <Button color="gray" onClick={limpiar}>
              <Icon icon="solar:eraser-linear" width={18} className="me-2" />
              Limpiar
            </Button>
          </div>
        </FiltrosSac>

        {!reporte ? (
          <div className="px-5 pb-8 pt-2 text-center text-sm text-gray-500">
            Selecciona uno o más distribuidores / comisionistas y el rango de fechas, después presiona <b>Calcular</b>.
          </div>
        ) : (
          <>
            {/* RESUMEN */}
            <div className="grid grid-cols-1 gap-4 px-3 pb-4 sm:grid-cols-2 xl:grid-cols-4">
              <TarjetaResumen titulo="Total de solicitudes" valor={String(reporte.resumen.totalSolicitudes)} icono="solar:document-text-bold" claseIcono="bg-blue-100 text-blue-700" />
              <TarjetaResumen titulo="Comisiones a pagar" valor={formatearComoPesos(reporte.resumen.totalComisiones)} icono="solar:hand-money-bold" claseIcono="bg-amber-100 text-[rgb(244,114,36)]" />
              <TarjetaResumen titulo="Pagado al proveedor" valor={formatearComoPesos(reporte.resumen.totalProveedor)} icono="solar:shield-check-bold" claseIcono="bg-gray-200 text-gray-700" />
              <TarjetaResumen titulo="Utilidad SAC" valor={formatearComoPesos(reporte.resumen.utilidadSac)} icono="solar:graph-up-bold" claseIcono="bg-emerald-100 text-emerald-700" />
            </div>

            {reporte.resumen.totalSolicitudes > 0 && (
              <div className="flex justify-end px-3 pb-4">
                <Button color="primary" onClick={() => setConfirmarProceso(true)} disabled={loading}>
                  <Icon icon="solar:check-read-linear" width={18} className="me-2" />
                  Procesar como pagadas
                </Button>
              </div>
            )}

            {variosSeleccionados ? (
              <TablaBeneficiarios grupos={grupos} onVerSolicitudes={verSolicitudes} />
            ) : (
              <TablaComisiones filas={filasGenerales} />
            )}
          </>
        )}
      </SectionCard>

      {/* MODAL CON LAS SOLICITUDES DE UN DISTRIBUIDOR / COMISIONISTA (MISMA TABLA QUE CUANDO SE CALCULA PARA UNO) */}
      <Modal show={!!grupoModal} size="7xl" onClose={() => setGrupoModal(null)}>
        <ModalHeader
          icon="solar:hand-money-outline"
          title={`Solicitudes · ${grupoModal?.beneficiario.nombre ?? ""}`}
          description={
            grupoModal
              ? `${grupoModal.beneficiario.tipo === "distribuidor" ? "Distribuidor" : "Comisionista"} · ${grupoModal.beneficiario.totalSolicitudes} solicitud${grupoModal.beneficiario.totalSolicitudes === 1 ? "" : "es"} · Comisión ${formatearComoPesos(grupoModal.beneficiario.totalComision)}`
              : ""
          }
        />
        <Modal.Body>
          {grupoModal && <TablaComisiones key={grupoModal.clave} filas={grupoModal.filas} />}
        </Modal.Body>
      </Modal>

      {/* CONFIRMACION PARA MARCAR COMO PAGADAS LAS COMISIONES DEL REPORTE */}
      <Modal show={confirmarProceso} size="md" onClose={() => setConfirmarProceso(false)} popup className="rounded-t-md">
        <Modal.Header />
        <Modal.Body>
          <div className="text-center">
            <Icon icon="solar:info-circle-linear" className="mx-auto mb-4 text-gray-400" width={56} />
            <h3 className="mb-2 text-lg font-normal text-gray-600">
              ¿Marcar como pagadas las comisiones de {reporte?.resumen.totalSolicitudes ?? 0} solicitud{reporte?.resumen.totalSolicitudes === 1 ? "" : "es"} por {formatearComoPesos(reporte?.resumen.totalComisiones ?? 0)}?
            </h3>
            <p className="mb-5 text-sm text-gray-500">
              Dejarán de aparecer aquí y pasarán a Comisiones pagadas. Esta acción no se puede deshacer.
            </p>
            <div className="flex justify-center gap-4">
              <Button color="primary" onClick={procesar}>
                Si, procesar
              </Button>
              <Button color="gray" onClick={() => setConfirmarProceso(false)}>
                No, cancelar
              </Button>
            </div>
          </div>
        </Modal.Body>
      </Modal>

      <GlobalAlert />
      <LoadingModal loading={loading} />
    </>
  );
}

export default ComisionesPagarPage;
