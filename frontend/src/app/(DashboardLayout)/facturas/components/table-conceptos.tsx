"use client";
import React from "react";
import { formatearComoPesos } from "@/app/api/globalFetcher";
import { tipoDataConceptoFactura } from "../type/type-factura";

export const textoTasaIva = (tasa: string) => (tasa === "EXENTO" ? "Exento" : `${Number(tasa) * 100}%`);

const porcentaje = (tasa: number) => `${Number((tasa * 100).toFixed(4))}%`;

//RENGLONES DE UNA FACTURA DE CONCEPTOS LIBRES CON SUS TOTALES
export default function TableConceptos({ conceptos }: { conceptos: tipoDataConceptoFactura[] }) {
  const totales = conceptos.reduce(
    (total, concepto) => ({
      subtotal: total.subtotal + Number(concepto.importe),
      iva: total.iva + Number(concepto.iva),
      retIva: total.retIva + Number(concepto.retIva),
      retIsr: total.retIsr + Number(concepto.retIsr),
    }),
    { subtotal: 0, iva: 0, retIva: 0, retIsr: 0 },
  );
  const total = totales.subtotal + totales.iva - totales.retIva - totales.retIsr;

  return (
    <div className="overflow-x-auto rounded-xl border border-gray-200">
      <table className="w-full min-w-[820px] text-left text-sm">
        <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
          <tr>
            <th className="px-3 py-3 font-semibold">Clave SAT</th>
            <th className="px-3 py-3 font-semibold">Descripción</th>
            <th className="px-3 py-3 text-right font-semibold">Cantidad</th>
            <th className="px-3 py-3 text-right font-semibold">P. unitario</th>
            <th className="px-3 py-3 text-right font-semibold">Importe</th>
            <th className="px-3 py-3 text-right font-semibold">IVA</th>
            <th className="px-3 py-3 text-right font-semibold">Retenciones</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {conceptos.length === 0 ? (
            <tr>
              <td colSpan={7} className="px-3 py-6 text-center text-gray-500">Sin conceptos</td>
            </tr>
          ) : (
            conceptos.map((concepto, indice) => (
              <tr key={concepto.idFacturaConcepto ?? indice}>
                <td className="whitespace-nowrap px-3 py-2.5">
                  <p className="font-medium">{concepto.claveProdServ}</p>
                  <p className="text-xs text-gray-500">{concepto.claveUnidad} · {concepto.unidad}</p>
                </td>
                <td className="px-3 py-2.5">{concepto.descripcion}</td>
                <td className="whitespace-nowrap px-3 py-2.5 text-right">{Number(concepto.cantidad)}</td>
                <td className="whitespace-nowrap px-3 py-2.5 text-right">{formatearComoPesos(Number(concepto.valorUnitario))}</td>
                <td className="whitespace-nowrap px-3 py-2.5 text-right">{formatearComoPesos(Number(concepto.importe))}</td>
                <td className="whitespace-nowrap px-3 py-2.5 text-right">
                  <p>{formatearComoPesos(Number(concepto.iva))}</p>
                  <p className="text-xs text-gray-500">{textoTasaIva(concepto.tasaIva)}</p>
                </td>
                <td className="whitespace-nowrap px-3 py-2.5 text-right text-xs">
                  {Number(concepto.tasaRetIva) > 0 && <p>IVA {porcentaje(Number(concepto.tasaRetIva))}: {formatearComoPesos(Number(concepto.retIva))}</p>}
                  {Number(concepto.tasaRetIsr) > 0 && <p>ISR {porcentaje(Number(concepto.tasaRetIsr))}: {formatearComoPesos(Number(concepto.retIsr))}</p>}
                  {!(Number(concepto.tasaRetIva) > 0) && !(Number(concepto.tasaRetIsr) > 0) && <span className="text-gray-400">—</span>}
                </td>
              </tr>
            ))
          )}
        </tbody>
        {conceptos.length > 0 && (
          <tfoot className="bg-gray-50 text-sm">
            <tr><td colSpan={6} className="px-3 pt-3 text-right text-gray-600">Subtotal</td><td className="px-3 pt-3 text-right">{formatearComoPesos(totales.subtotal)}</td></tr>
            <tr><td colSpan={6} className="px-3 text-right text-gray-600">IVA trasladado</td><td className="px-3 text-right">{formatearComoPesos(totales.iva)}</td></tr>
            {totales.retIva > 0 && <tr><td colSpan={6} className="px-3 text-right text-gray-600">IVA retenido</td><td className="px-3 text-right">-{formatearComoPesos(totales.retIva)}</td></tr>}
            {totales.retIsr > 0 && <tr><td colSpan={6} className="px-3 text-right text-gray-600">ISR retenido</td><td className="px-3 text-right">-{formatearComoPesos(totales.retIsr)}</td></tr>}
            <tr><td colSpan={6} className="px-3 pb-3 text-right font-semibold">Total</td><td className="px-3 pb-3 text-right font-semibold text-[rgb(244,114,36)]">{formatearComoPesos(total)}</td></tr>
          </tfoot>
        )}
      </table>
    </div>
  );
}
