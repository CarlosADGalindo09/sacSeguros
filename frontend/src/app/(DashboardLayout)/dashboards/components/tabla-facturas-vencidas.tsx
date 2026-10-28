import { formatearComoPesos } from "@/app/api/globalFetcher";
import { tipoDataFacturaVencidaDashboard } from "../type/type-factura-vencida";
import { IconCalendarCancel } from "@tabler/icons-react";

export default function TablaFacturaVencida({
  titulo,
  subtitulo,
  registros,
  icono: Icono,
}: {
  titulo: string;
  subtitulo: string;
  registros: tipoDataFacturaVencidaDashboard[];
  icono: React.ElementType;
}) {

  return (
    <section className="min-w-0 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
      <div className="flex items-start justify-between gap-3 border-b border-gray-100 px-5 py-4">
        <div className="flex min-w-0 items-start gap-3">
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-700`}
          >
            <Icono size={20} />
          </div>

          <div className="min-w-0">
            <h3 className="font-semibold text-gray-900">{titulo}</h3>
            <p className="mt-1 text-xs text-gray-500">{subtitulo}</p>
          </div>
        </div>

        <div
          className={`flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold  bg-red-50 text-red-700`}
        >
          <IconCalendarCancel size={14} />
          {"Vencidas"}
        </div>
      </div>

      <div className="max-h-80 overflow-x-auto overflow-y-auto">
        <table className="w-full min-w-[400px] text-left text-sm">
          <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
            <tr>
              <th className="px-2 py-3 font-semibold">Folio</th>
              <th className=" py-3 text-center font-semibold">
                fecha
              </th>
              <th className=" py-3 text-center font-semibold">
                Cliente
              </th>
              <th className="px-2 py-3 text-right font-semibold">
                Monto
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {registros.map((registro, indice) => (
              <tr
                key={indice + 1}
                className="transition-colors hover:bg-gray-50"
              >
                <td className="max-w-[220px] px-2 py-2.5">
                  <div className="flex items-center gap-3">
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                        indice === 0
                          ? 'bg-red-50 text-red-700'
                          : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      {indice + 1}
                    </span>

                    <span className="truncate font-medium text-gray-700">
                      {registro.folio}
                    </span>
                  </div>
                </td>

                <td className="py-3.5 text-center tabular-nums text-gray-500">
                  {registro.fecha}
                </td>

                <td className="py-3.5 text-center tabular-nums text-gray-500">
                  {registro.nombre}
                </td>

                <td className="whitespace-nowrap px-2 py-3.5 text-right font-semibold tabular-nums text-gray-800">
                  {formatearComoPesos(registro.monto)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="border-t border-gray-100 bg-gray-50/70 px-5 py-3">
        <p className="text-xs text-gray-500">
          {registros.length} registros · Ordenados por monto
        </p>
      </div>
    </section>
  );
}