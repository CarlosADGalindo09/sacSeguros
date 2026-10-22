import { formatearComoPesos } from "@/app/api/globalFetcher";
import { Boxes, Wallet } from "lucide-react";

export default function TarjetaTotal({ monto, neto, cantidad }: { monto: number, neto:number, cantidad: number }) {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-800 to-blue-950 p-3 text-white shadow-sm">

      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-blue-100">
            Total carga
          </p>

          <p className="mt-8 text-lg font-bold">
            {formatearComoPesos(monto)}
          </p>

          {/* Segundo monto */}
          <div className="mt-3 border-t border-gray-200 pt-3">
            <p className="text-xs font-medium text-blue-100">
              Total neto
            </p>

            <p className="mt-1 text-base text-lg font-semibold">
              {formatearComoPesos(neto)}
            </p>
          </div>
        </div>

        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/15`}
        >
          <Wallet size={22} strokeWidth={1.8} />
        </div>
      </div>

      <div className="relative mt-5 flex items-center gap-2 border-t border-white/15 pt-4 text-sm text-blue-100">
        <Boxes size={17} />
        <span>Total</span>
        <span className="rounded-lg bg-gray-100 px-2.5 py-1 text-sm font-semibold text-gray-700">
          {cantidad}
        </span>
      </div>
    </div>
  );
}