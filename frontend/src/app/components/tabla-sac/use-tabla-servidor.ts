"use client";

import { useEffect, useRef, useState } from "react";
import { ColumnDef, getCoreRowModel, PaginationState, Updater, useReactTable } from "@tanstack/react-table";
import { useDebounce } from "@/hooks/useDebounce";
import { ConsultaListado, EstadoListado } from "@/lib/listado-paginado";

/**
 * REN-02: TABLA CUYA PAGINA LA DECIDE EL SERVIDOR. LAS FILAS SON SOLO LAS DE LA PAGINA ACTUAL; EL TOTAL VIENE EN meta.total.
 * NO SE ORDENA POR COLUMNA: ORDENAR SOLO LA PAGINA VISIBLE SERIA ENGAÑOSO (EL SERVIDOR YA REGRESA EL ORDEN DE LA PANTALLA).
 */
export function useTablaServidor<T>(
  listado: Pick<EstadoListado<T>, "filas" | "total" | "consulta" | "consultar">,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  columns: ColumnDef<T, any>[],
) {
  const { filas, total, consulta, consultar } = listado;
  const pagination: PaginationState = { pageIndex: consulta.page - 1, pageSize: consulta.pageSize };

  const onPaginationChange = (updater: Updater<PaginationState>) => {
    const siguiente = typeof updater === "function" ? updater(pagination) : updater;
    if (siguiente.pageSize !== pagination.pageSize) {
      consultar({ pageSize: siguiente.pageSize });
    } else if (siguiente.pageIndex !== pagination.pageIndex) {
      consultar({ page: siguiente.pageIndex + 1 });
    }
  };

  return useReactTable({
    data: filas,
    columns,
    rowCount: total,
    manualPagination: true,
    enableSorting: false,
    state: { pagination },
    onPaginationChange,
    getCoreRowModel: getCoreRowModel(),
  });
}

/**
 * TEXTO DE BUSQUEDA QUE SE MANDA AL SERVIDOR CUANDO EL USUARIO DEJA DE ESCRIBIR (NO EN CADA TECLA).
 * REGRESA EL VALOR DEL INPUT Y SU SETTER.
 */
export function useBusquedaServidor(consultar: (cambios: Partial<ConsultaListado>) => Promise<void>, espera = 400) {
  const [texto, setTexto] = useState("");
  const textoFinal = useDebounce(texto.trim(), espera);
  //LA PRIMERA CONSULTA LA HACE LA PANTALLA AL ENTRAR; AQUI SOLO SE RESPONDE CUANDO CAMBIA LO QUE ESCRIBE EL USUARIO
  const textoConsultado = useRef(textoFinal);

  useEffect(() => {
    if (textoFinal === textoConsultado.current) return;
    textoConsultado.current = textoFinal;
    consultar({ q: textoFinal || undefined });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [textoFinal]);

  return [texto, setTexto] as const;
}
