import axios, { AxiosResponse } from "axios";

const MENSAJE_SIN_CONEXION = "No fue posible conectar con el servidor. Revisa tu conexión e intenta de nuevo.";
const MENSAJE_GENERICO = "Ocurrió un error inesperado. Intenta de nuevo.";

/**
 * OBTIENE UN MENSAJE LEGIBLE DE CUALQUIER ERROR (AXIOS, JS O DESCONOCIDO).
 * ANTES SE USABA error.response.data.message DIRECTAMENTE, LO QUE TRONABA CON ERRORES DE RED
 * (NO HAY response) Y MOSTRABA "undefined" CUANDO EL BACKEND MANDABA UN ARREGLO DE VALIDACIONES.
 */
export const getErrorMessage = (error: unknown, fallback: string = MENSAJE_GENERICO): string => {
  if (axios.isAxiosError(error)) {
    if (!error.response) {
      return MENSAJE_SIN_CONEXION;
    }

    //EL PROXY (NGINX) RECHAZA EL ARCHIVO ANTES DE LLEGAR AL BACKEND
    if (error.response.status === 413) {
      return "El archivo es demasiado grande para enviarlo al servidor.";
    }

    const data = error.response.data as { message?: unknown } | string | undefined;
    //UNA PAGINA HTML DE ERROR (DEL PROXY) NO SE MUESTRA AL USUARIO
    const esHtml = typeof data === "string" && /^\s*</.test(data);
    const mensaje = typeof data === "string" ? (esHtml ? undefined : data) : data?.message;

    if (Array.isArray(mensaje)) {
      return mensaje.join(", ");
    }

    if (typeof mensaje === "string" && mensaje.trim()) {
      return mensaje;
    }

    return fallback;
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallback;
};

/**
 * IGUAL QUE getErrorMessage PERO PARA PETICIONES CON responseType 'blob':
 * EL BACKEND MANDA EL ERROR COMO JSON DENTRO DE UN Blob Y HAY QUE LEERLO.
 */
export const getBlobErrorMessage = async (error: unknown, fallback: string = MENSAJE_GENERICO): Promise<string> => {
  if (axios.isAxiosError(error) && error.response?.data instanceof Blob) {
    try {
      const json = JSON.parse(await error.response.data.text());
      const mensaje = json?.message;
      if (Array.isArray(mensaje)) return mensaje.join(", ");
      if (typeof mensaje === "string" && mensaje.trim()) return mensaje;
    } catch {
      //NO ERA JSON, SE USA EL MENSAJE GENERICO
    }
    return fallback;
  }

  return getErrorMessage(error, fallback);
};

//OBTIENE EL NOMBRE DEL ARCHIVO DEL HEADER Content-Disposition
const getNombreArchivo = (response: AxiosResponse, nombrePorDefecto: string): string => {
  const disposition: string | undefined = response.headers["content-disposition"];
  const match = disposition?.match(/filename="?([^"]+)"?/);
  return match?.[1] ?? nombrePorDefecto;
};

/**
 * DESCARGA EN EL NAVEGADOR UNA RESPUESTA DE AXIOS CON responseType 'blob'.
 * SE LIBERA LA URL TEMPORAL Y EL ELEMENTO <a> PARA NO DEJAR MEMORIA RETENIDA.
 */
export const descargarArchivo = (response: AxiosResponse<BlobPart>, nombrePorDefecto: string, tipo?: string) => {
  const blob = response.data instanceof Blob && !tipo ? response.data : new Blob([response.data], { type: tipo });
  const url = window.URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = getNombreArchivo(response, nombrePorDefecto);
  document.body.appendChild(link);
  link.click();
  link.remove();

  //SE LIBERA DESPUES DEL CLICK PARA QUE ALGUNOS NAVEGADORES ALCANCEN A INICIAR LA DESCARGA
  setTimeout(() => window.URL.revokeObjectURL(url), 0);
};
