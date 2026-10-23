"use client";
import { Badge } from "flowbite-react";
import { formatearComoPesos } from "@/app/api/globalFetcher";
import { tipoDataFacturaPendiente } from "../type/type-cuenta-cobrar";

//AAAA-MM-DD -> DD/MM/AAAA (SIN new Date PARA NO CORRER EL DIA POR LA ZONA HORARIA)
export const formatearFecha = (fecha: string | null | undefined) => (fecha ? fecha.split("-").reverse().join("/") : "—");

const textoDiasParaVencer = (dias: number) => {
  if (dias === 0) return "Vence hoy";
  if (dias === 1) return "Falta 1 día";
  return `Faltan ${dias} días`;
};

//FACTURAS PENDIENTES DE PAGO DE UN CLIENTE CON SU SALDO Y VENCIMIENTO
export default function TablaFacturasPendientes({ facturas }: { facturas: tipoDataFacturaPendiente[] }) {
  const totales = facturas.reduce(
    (total, factura) => ({
      total: total.total + factura.totalF,
      abonado: total.abonado + factura.abonadoF,
      resta: total.resta + factura.restaF,
    }),
    { total: 0, abonado: 0, resta: 0 },
  );

  return (
    <div className="max-h-[60vh] overflow-auto rounded-xl border border-gray-200">
      <table className="w-full min-w-[760px] text-left text-sm">
        <thead className="sticky top-0 z-[1] bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
          <tr>
            <th className="px-3 py-3 font-semibold">Fecha</th>
            <th className="px-3 py-3 font-semibold">Serie y folio</th>
            <th className="px-3 py-3 text-center font-semibold">Tipo</th>
            <th className="px-3 py-3 text-right font-semibold">Total</th>
            <th className="px-3 py-3 text-right font-semibold">Abonado</th>
            <th className="px-3 py-3 text-right font-semibold">Resta</th>
            <th className="px-3 py-3 font-semibold">Vencimiento</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-gray-100">
          {facturas.length === 0 ? (
            <tr>
              <td colSpan={7} className="px-3 py-6 text-center text-gray-500">
                El cliente no tiene facturas pendientes de pago
              </td>
            </tr>
          ) : (
            facturas.map((factura) => {
              const vencida = factura.diasParaVencer < 0;
              return (
                <tr key={factura.idFactura} className="hover:bg-gray-50">
                  <td className="whitespace-nowrap px-3 py-2.5">{formatearFecha(factura.fechaFactura)}</td>
                  <td className="whitespace-nowrap px-3 py-2.5 font-medium text-gray-800">
                    {[factura.serieLocalF, factura.folioLocalF].filter(Boolean).join(" ") || "—"}
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="flex justify-center">
                      <Badge color={factura.metodoPagoF === "PPD" ? "lightwarning" : "lightprimary"}>
                        {factura.metodoPagoF ?? "—"}
                      </Badge>
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5 text-right">{formatearComoPesos(factura.totalF)}</td>
                  <td className="whitespace-nowrap px-3 py-2.5 text-right text-green-700">{formatearComoPesos(factura.abonadoF)}</td>
                  <td className="whitespace-nowrap px-3 py-2.5 text-right font-semibold text-gray-900">{formatearComoPesos(factura.restaF)}</td>
                  <td className="whitespace-nowrap px-3 py-2.5">
                    <p className={vencida ? "font-medium text-red-600" : "text-gray-700"}>{formatearFecha(factura.fechaVencimiento)}</p>
                    <p className={`text-xs ${vencida ? "font-semibold text-red-600" : "text-gray-500"}`}>
                      {vencida ? "Vencido" : textoDiasParaVencer(factura.diasParaVencer)}
                    </p>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>

        {facturas.length > 0 && (
          <tfoot className="sticky bottom-0 bg-gray-50 text-sm font-semibold text-gray-900">
            <tr>
              <td colSpan={3} className="px-3 py-3 text-right">Totales</td>
              <td className="whitespace-nowrap px-3 py-3 text-right">{formatearComoPesos(totales.total)}</td>
              <td className="whitespace-nowrap px-3 py-3 text-right text-green-700">{formatearComoPesos(totales.abonado)}</td>
              <td className="whitespace-nowrap px-3 py-3 text-right text-[rgb(244,114,36)]">{formatearComoPesos(totales.resta)}</td>
              <td />
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  );
}
