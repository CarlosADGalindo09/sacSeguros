import { Loader2 } from "lucide-react";

interface LoadingProp{
  loading:Boolean | undefined;
}

export default function LoadingModal({loading=false}:LoadingProp) {

  if (!loading) return null;

  return (
    <>
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60">
      <div className="max-w-sm rounded-2xl bg-white p-8 shadow-2xl">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-12 w-12 animate-spin text-blue-600" />

          <h3 className="text-lg font-semibold">
            Procesando solicitud
          </h3>

          <p className="text-center text-sm text-gray-500">
            Estamos obteniendo la información. Por favor espere...
          </p>
        </div>
      </div>
    </div>
    </>
    
  );
}