"use client";
import { Badge } from "flowbite-react";
import { formatToDate } from "@/app/api/globalFetcher";
import { tipoDataBitacora } from "../type/type-bitacora";

const TITULOS_SECCION: Record<string, string> = {
  body: "Datos enviados",
  params: "Parámetros de la ruta",
  query: "Filtros",
  archivo: "Archivo",
};

const leerDetalle = (detalle: string | null | undefined): Record<string, unknown> | null => {
  if (!detalle) return null;
  try {
    const valor = JSON.parse(detalle);
    return valor && typeof valor === "object" ? valor : { valor };
  } catch {
    return { valor: detalle };
  }
};

const mostrarValor = (valor: unknown) => {
  if (valor === null || valor === undefined || valor === "") return "—";
  if (typeof valor === "object") return JSON.stringify(valor, null, 2);
  return String(valor);
};

const Dato = ({ etiqueta, valor }: { etiqueta: string; valor: React.ReactNode }) => (
  <div>
    <p className="text-[11px] uppercase tracking-wide text-gray-500">{etiqueta}</p>
    <p className="break-words text-sm text-gray-900">{valor || "—"}</p>
  </div>
);

//TODO LO QUE SE GUARDO DE UN MOVIMIENTO: QUIEN, CUANDO, DESDE DONDE Y CON QUE DATOS
export default function DetalleBitacora({ registro }: { registro: tipoDataBitacora }) {
  const detalle = leerDetalle(registro.detalleB);
  //SECCIONES CONOCIDAS (body, params...) O, SI EL DETALLE ES PLANO (EVENTOS DE SESION), UNA SOLA SECCION
  const secciones = detalle
    ? Object.keys(detalle).some((clave) => clave in TITULOS_SECCION)
      ? Object.entries(detalle)
      : [["detalle", detalle] as [string, unknown]]
    : [];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <Badge color={registro.resultadoB === "ERROR" ? "lighterror" : "lightsuccess"}>{registro.resultadoB ?? "EXITO"}</Badge>
        <span className="text-sm font-semibold text-gray-900">{registro.nomConceptoBitacora}</span>
      </div>

      {registro.descripcionB && <p className="rounded-lg bg-gray-50 px-4 py-3 text-sm text-gray-800">{registro.descripcionB}</p>}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Dato etiqueta="Usuario" valor={registro.nomUsuario ? `${registro.nomUsuario} (${registro.correoU})` : "No identificado"} />
        <Dato etiqueta="Fecha y hora" valor={`${formatToDate(registro.fechaB)} ${registro.horaB ?? ""}`} />
        <Dato etiqueta="Módulo / tabla" valor={`${registro.nomTablaB ?? ""}${registro.idRegistroB ? ` · ID ${registro.idRegistroB}` : ""}`} />
        <Dato etiqueta="IP" valor={registro.ipB} />
        <Dato etiqueta="Navegador" valor={registro.navegadorB} />
        <Dato etiqueta="Ruta" valor={registro.rutaB && <code className="text-xs">{registro.rutaB}</code>} />
      </div>

      {secciones.length === 0 ? (
        <p className="text-sm text-gray-500">
          {registro.rutaB ? "La acción no envió datos." : "Registro anterior a la bitácora detallada: no tiene más información."}
        </p>
      ) : (
        secciones.map(([seccion, contenido]) => (
          <div key={seccion}>
            <p className="mb-2 text-sm font-semibold text-gray-800">{TITULOS_SECCION[seccion] ?? "Detalle"}</p>
            <div className="overflow-hidden rounded-lg border border-gray-200">
              <table className="w-full text-left text-sm">
                <tbody className="divide-y divide-gray-100">
                  {contenido && typeof contenido === "object" && !Array.isArray(contenido) ? (
                    Object.entries(contenido as Record<string, unknown>).map(([campo, valor]) => (
                      <tr key={campo}>
                        <td className="w-1/3 bg-gray-50 px-3 py-2 align-top font-medium text-gray-600">{campo}</td>
                        <td className="whitespace-pre-wrap break-all px-3 py-2 text-gray-900">{mostrarValor(valor)}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td className="whitespace-pre-wrap break-all px-3 py-2 text-gray-900">{mostrarValor(contenido)}</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
