import { useEffect, useState } from "react";
import axios from "axios";
import { host } from "@/app/(DashboardLayout)/host.constants";
import { tipoDataCodigoPostal } from "@/app/(DashboardLayout)/types/codigo-postal/type-codigo-postal";
import { useDebounce } from "./useDebounce";

/**
 * REN-01: BUSCA EN EL SERVIDOR LAS COLONIAS DE LOS CODIGOS POSTALES QUE EMPIEZAN CON LO ESCRITO (DESDE 3 DIGITOS).
 * ANTES CADA FORMULARIO DESCARGABA EL CATALOGO COMPLETO (156,836 FILAS, UNOS 20 MB) Y LO FILTRABA EN EL NAVEGADOR.
 * ESPERA 250 ms DESPUES DE LA ULTIMA TECLA Y CANCELA LA BUSQUEDA ANTERIOR SI SE SIGUE ESCRIBIENDO.
 */
export function useBusquedaCodigoPostal(query: string): tipoDataCodigoPostal[] {
  const texto = useDebounce((query ?? "").trim(), 250);
  const [resultados, setResultados] = useState<tipoDataCodigoPostal[]>([]);

  useEffect(() => {
    if (!/^\d{3,5}$/.test(texto)) {
      setResultados([]);
      return;
    }

    const control = new AbortController();
    axios
      .get<tipoDataCodigoPostal[]>(`${host.secret}/codigo-postal/buscar`, { params: { q: texto }, withCredentials: true, signal: control.signal })
      .then((respuesta) => setResultados(respuesta.data))
      .catch(() => {
        //BUSQUEDA CANCELADA O SIN CONEXION: SIN OPCIONES (SE PUEDE ESCRIBIR LA COLONIA A MANO, COMO ANTES)
        if (!control.signal.aborted) setResultados([]);
      });

    return () => control.abort();
  }, [texto]);

  return resultados;
}
