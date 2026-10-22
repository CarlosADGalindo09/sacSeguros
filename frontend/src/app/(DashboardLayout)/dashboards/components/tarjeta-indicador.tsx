import { formatearComoPesos } from "@/app/api/globalFetcher";
import { tipoDataIndicadorDashboard } from "../type/type-indicador";

export default function TarjetaIndicador({
    indicador,
    icono: Icono,
}: {
    indicador: tipoDataIndicadorDashboard,
    icono: React.ElementType
    }
) {

  return (
    <div className="group rounded-2xl border border-gray-200/80 bg-white p-3 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
    
        <div className="min-w-0">
          <p className="text-sm font-medium text-gray-500">
            {indicador.titulo}
          </p>

          <p className="mt-6 text-xs font-medium text-gray-500">
            Asegurada
          </p>

          {/* Monto principal */}
          <p className="mt-1 text-lg font-bold tracking-tight text-gray-900">
            {formatearComoPesos(indicador.monto)}
          </p>

          {/* Segundo monto */}
          <div className="mt-3 border-t border-gray-200 pt-3">
            <p className="text-xs font-medium text-gray-500">
              Monto neto
            </p>

            <p className="mt-1 text-base text-lg font-semibold tracking-tight text-[rgb(244,114,36)]">
              {formatearComoPesos(indicador.neto)}
            </p>
          </div>
        </div>

        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-[rgb(244,114,36)] `}
        >
          <Icono size={22} strokeWidth={1.8} />
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-4">
        <span className="text-sm text-gray-500">
          Operaciones
        </span>

        <span className="rounded-lg bg-gray-100 px-2.5 py-1 text-sm font-semibold text-gray-700">
          {indicador.cantidad}
        </span>
      </div>
    </div>
  );
}