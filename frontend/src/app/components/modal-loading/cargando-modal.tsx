"use client";
import { Loader2 } from "lucide-react";

//REN-03: SE MUESTRA DENTRO DEL MODAL MIENTRAS SE DESCARGA EL FORMULARIO (SOLO LA PRIMERA VEZ QUE SE ABRE)
export default function CargandoModal() {
  return (
    <div className="flex items-center justify-center gap-2 py-10 text-sm text-gray-500" role="status">
      <Loader2 className="h-5 w-5 animate-spin text-blue-600" />
      Cargando...
    </div>
  );
}
