"use client";
import { useShallow } from 'zustand/react/shallow';
import React, { useEffect, useMemo, useState } from "react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";
import SectionCard from "@/app/components/section-card-page/section-card";
import { ColumnaFiltro, FiltrosSac, SelectFiltroSac } from "@/app/components/tabla-sac/filtro-sac";
import LoadingModal from "@/app/components/modal-loading/modal-loading";
import GlobalAlert from "@/hooks/globalAlert";
import { formatearComoPesos } from "@/app/api/globalFetcher";
import { useHomeStore } from "../../home/context";
import { useFacturacionAnualStore } from "./context";

type tipoIva = "con" | "sin";

const OPCIONES_IVA: { valor: tipoIva; texto: string }[] = [
  { valor: "con", texto: "Montos con IVA" },
  { valor: "sin", texto: "Montos sin IVA" },
];

const formatearEje = (valor: number) =>
  valor >= 1000000 ? `$${(valor / 1000000).toFixed(1)} M` : `$${(valor / 1000).toFixed(0)} mil`;

function FacturacionAnualPage() {
  const { reporte, getFacturacionAnual } = useFacturacionAnualStore(useShallow((s) => ({ reporte: s.reporte, getFacturacionAnual: s.getFacturacionAnual })));
  const loading = useHomeStore((s) => s.loading);

  const [anio, setAnio] = useState(() => new Date().getFullYear());
  const [iva, setIva] = useState<tipoIva>("con");

  useEffect(() => {
    getFacturacionAnual(anio);
  }, [anio, getFacturacionAnual]);

  //EL CAMBIO DE CON/SIN IVA NO VUELVE A CONSULTAR: EL BACKEND YA MANDA AMBOS MONTOS
  const meses = useMemo(
    () => (reporte?.meses ?? []).map((mes) => ({ ...mes, monto: iva === "con" ? mes.total : mes.subtotal })),
    [reporte, iva],
  );

  const totales = useMemo(
    () => meses.reduce((total, mes) => ({ cantidad: total.cantidad + mes.cantidad, monto: total.monto + mes.monto }), { cantidad: 0, monto: 0 }),
    [meses],
  );

  const opcionesAnio = useMemo(
    () => (reporte?.anios ?? [anio]).map((valor) => ({ valor: String(valor), texto: String(valor) })),
    [reporte, anio],
  );

  const etiquetaMonto = iva === "con" ? "Monto con IVA" : "Monto sin IVA";

  return (
    <>
      <SectionCard
        title="Facturación anual"
        description="Monto facturado por mes del año seleccionado."
        icon="solar:chart-2-outline"
        actions={
          <div className="text-right">
            <p className="text-[11px] uppercase tracking-wide text-gray-500">Total {anio} ({iva === "con" ? "con" : "sin"} IVA)</p>
            <p className="text-base font-bold text-[rgb(244,114,36)]">{formatearComoPesos(totales.monto)}</p>
          </div>
        }
      >
        <FiltrosSac>
          <ColumnaFiltro>
            <SelectFiltroSac id="anio" value={String(anio)} onChange={(valor) => setAnio(Number(valor))} opciones={opcionesAnio} icon="solar:calendar-outline" />
          </ColumnaFiltro>
          <ColumnaFiltro>
            <SelectFiltroSac id="iva" value={iva} onChange={(valor) => setIva(valor as tipoIva)} opciones={OPCIONES_IVA} icon="solar:tag-price-outline" />
          </ColumnaFiltro>
        </FiltrosSac>

        {/* GRAFICA DE MESES */}
        <div className="px-5 pb-2">
          <div className="h-[320px] w-full sm:h-[360px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={meses} margin={{ top: 10, right: 8, left: 8, bottom: 0 }} barCategoryGap="25%">
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis
                  dataKey="nombre"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#6B7280", fontSize: 12 }}
                  tickFormatter={(nombre: string) => nombre.slice(0, 3)}
                  dy={10}
                />
                <YAxis axisLine={false} tickLine={false} width={75} tick={{ fill: "#6B7280", fontSize: 11 }} tickFormatter={formatearEje} />
                <Tooltip
                  cursor={{ fill: "#F3F4F6" }}
                  formatter={(valor) => [formatearComoPesos(Number(valor)), etiquetaMonto]}
                  labelFormatter={(nombre) => `${nombre} ${anio}`}
                  contentStyle={{
                    borderRadius: 12,
                    border: "1px solid #E5E7EB",
                    boxShadow: "0 8px 25px rgba(0,0,0,0.08)",
                    padding: "12px 16px",
                  }}
                />
                <Bar dataKey="monto" name={etiquetaMonto} fill="#1D4ED8" radius={[5, 5, 0, 0]} maxBarSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* LISTADO DE MESES */}
        <div className="overflow-x-auto px-5 pb-6 pt-4">
          <table className="w-full min-w-[420px] text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Mes</th>
                <th className="px-4 py-3 text-center font-semibold">Facturas</th>
                <th className="px-4 py-3 text-right font-semibold">{etiquetaMonto}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {meses.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-4 py-6 text-center text-gray-500">No hay información para el año seleccionado.</td>
                </tr>
              ) : (
                meses.map((mes) => (
                  <tr key={mes.mes} className="hover:bg-gray-50">
                    <td className="px-4 py-2.5 font-medium text-gray-800">{mes.nombre}</td>
                    <td className="px-4 py-2.5 text-center">{mes.cantidad}</td>
                    <td className="whitespace-nowrap px-4 py-2.5 text-right">{formatearComoPesos(mes.monto)}</td>
                  </tr>
                ))
              )}
            </tbody>
            <tfoot className="border-t-2 border-gray-200 bg-gray-50 font-semibold text-gray-900">
              <tr>
                <td className="px-4 py-3">Total {iva === "con" ? "con" : "sin"} IVA</td>
                <td className="px-4 py-3 text-center">{totales.cantidad}</td>
                <td className="whitespace-nowrap px-4 py-3 text-right text-[rgb(244,114,36)]">{formatearComoPesos(totales.monto)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </SectionCard>

      <GlobalAlert />
      <LoadingModal loading={loading} />
    </>
  );
}

export default FacturacionAnualPage;
