"use client";
import { useShallow } from 'zustand/react/shallow';
import React, { useEffect, useState } from "react";
import { Button } from "flowbite-react";
import { Icon } from "@/lib/iconos";
import SectionCard from "@/app/components/section-card-page/section-card";
import { ColumnaFiltro, FiltrosSac } from "@/app/components/tabla-sac/filtro-sac";
import { RangoFechasSac } from "@/app/components/tabla-sac/rango-fechas-sac";
import LoadingModal from "@/app/components/modal-loading/modal-loading";
import GlobalAlert from "@/hooks/globalAlert";
import { formatearComoPesos } from "@/app/api/globalFetcher";
import { useHomeStore } from "../../home/context";
import { ComboBeneficiarios, claveBeneficiario } from "../rep-comisiones-pagar/components/combo-beneficiarios";
import { TarjetaResumen } from "../rep-comisiones-pagar/components/tarjeta-resumen";
import { useComisionesPagadasStore } from "./context";
import { TablaComisionesPagadas } from "./components/tabla-comisiones-pagadas";

//FECHA LOCAL EN AAAA-MM-DD (toISOString LA PASARIA A UTC Y PODRIA CAMBIAR EL DIA)
const aTextoFecha = (fecha: Date) =>
  `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, "0")}-${String(fecha.getDate()).padStart(2, "0")}`;

function ComisionesPagadasPage() {
  const { beneficiarios, reporte, getBeneficiarios, consultarPagos, limpiarReporte } = useComisionesPagadasStore(useShallow((s) => ({ beneficiarios: s.beneficiarios, reporte: s.reporte, getBeneficiarios: s.getBeneficiarios, consultarPagos: s.consultarPagos, limpiarReporte: s.limpiarReporte })));
  const loading = useHomeStore((s) => s.loading);

  const [seleccionados, setSeleccionados] = useState<string[]>([]);
  const [fechaDesde, setFechaDesde] = useState<Date | null>(null);
  const [fechaHasta, setFechaHasta] = useState<Date | null>(null);

  useEffect(() => {
    getBeneficiarios();
    //AL SALIR DEL MODULO NO SE CONSERVA LA CONSULTA ANTERIOR
    return () => limpiarReporte();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const puedeConsultar = seleccionados.length > 0 && !!fechaDesde && !!fechaHasta;

  const consultar = () => {
    if (!fechaDesde || !fechaHasta) return;

    const elegidos = beneficiarios.filter((beneficiario) => seleccionados.includes(claveBeneficiario(beneficiario)));

    consultarPagos({
      fechaDesde: aTextoFecha(fechaDesde),
      fechaHasta: aTextoFecha(fechaHasta),
      idsDistribuidores: elegidos.filter((beneficiario) => beneficiario.tipo === "distribuidor").map((beneficiario) => beneficiario.id),
      idsComisionistas: elegidos.filter((beneficiario) => beneficiario.tipo === "comisionista").map((beneficiario) => beneficiario.id),
    });
  };

  const limpiar = () => {
    setSeleccionados([]);
    setFechaDesde(null);
    setFechaHasta(null);
    limpiarReporte();
  };

  return (
    <>
      <SectionCard
        title="Comisiones pagadas"
        description="Historial de comisiones ya pagadas a distribuidores y comisionistas, por fecha de pago."
        icon="solar:check-read-linear"
      >
        <FiltrosSac>
          <ColumnaFiltro>
            <ComboBeneficiarios
              beneficiarios={beneficiarios}
              seleccionados={seleccionados}
              onChange={setSeleccionados}
              mensajeSinBeneficiarios="Todavía no hay comisiones pagadas."
            />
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
            <Button color="primary" onClick={consultar} disabled={!puedeConsultar || loading} title={puedeConsultar ? "Consultar comisiones pagadas" : "Selecciona al menos uno y el rango de fechas"}>
              <Icon icon="solar:magnifer-linear" width={18} className="me-2" />
              Consultar
            </Button>
            <Button color="gray" onClick={limpiar}>
              <Icon icon="solar:eraser-linear" width={18} className="me-2" />
              Limpiar
            </Button>
          </div>
        </FiltrosSac>

        {!reporte ? (
          <div className="px-5 pb-8 pt-2 text-center text-sm text-gray-500">
            Selecciona uno o más distribuidores / comisionistas y el rango de fechas de pago, después presiona <b>Consultar</b>.
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 px-3 pb-4 sm:grid-cols-3">
              <TarjetaResumen titulo="Comisiones pagadas" valor={String(reporte.resumen.totalRegistros)} icono="solar:document-text-bold" claseIcono="bg-blue-100 text-blue-700" />
              <TarjetaResumen titulo="Total pagado" valor={formatearComoPesos(reporte.resumen.totalComisiones)} icono="solar:hand-money-bold" claseIcono="bg-emerald-100 text-emerald-700" />
              <TarjetaResumen titulo="Distribuidores / comisionistas" valor={String(reporte.resumen.totalBeneficiarios)} icono="solar:users-group-rounded-bold" claseIcono="bg-amber-100 text-[rgb(244,114,36)]" />
            </div>

            <TablaComisionesPagadas pagos={reporte.pagos} />
          </>
        )}
      </SectionCard>

      <GlobalAlert />
      <LoadingModal loading={loading} />
    </>
  );
}

export default ComisionesPagadasPage;
