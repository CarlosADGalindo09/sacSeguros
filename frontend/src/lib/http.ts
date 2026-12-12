import axios, { AxiosResponse } from "axios";

const MENSAJE_SIN_CONEXION = "No fue posible conectar con el servidor. Revisa tu conexión e intenta de nuevo.";
const MENSAJE_GENERICO = "Ocurrió un error inesperado. Intenta de nuevo.";
const MENSAJE_TIEMPO_AGOTADO = "El servidor tardó demasiado en responder. Actualiza la pantalla para revisar si la operación se completó antes de intentarla de nuevo.";

//ERR-01: LAS RUTAS /api/v1 RESPONDEN { error: { code, message, details, requestId } }; LAS ANTERIORES { message }
type CuerpoError = { message?: unknown; error?: { message?: unknown; requestId?: string } };
const mensajeDelCuerpo = (data: CuerpoError | undefined): unknown => {
  const v1 = data?.error;
  if (v1 && typeof v1 === "object" && typeof v1.message === "string") {
    return v1.requestId && !v1.message.includes(v1.requestId) ? `${v1.message} (seguimiento: ${v1.requestId})` : v1.message;
  }
  return data?.message;
};

/**
 * OBTIENE UN MENSAJE LEGIBLE DE CUALQUIER ERROR (AXIOS, JS O DESCONOCIDO).
 * ANTES SE USABA error.response.data.message DIRECTAMENTE, LO QUE TRONABA CON ERRORES DE RED
 * (NO HAY response) Y MOSTRABA "undefined" CUANDO EL BACKEND MANDABA UN ARREGLO DE VALIDACIONES.
 */
export const getErrorMessage = (error: unknown, fallback: string = MENSAJE_GENERICO): string => {
  if (axios.isAxiosError(error)) {
    //SE ACABO EL TIEMPO LIMITE: LA OPERACION PUDO TERMINAR EN EL SERVIDOR, POR ESO NO SE INVITA A REPETIRLA SIN REVISAR
    if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT") {
      return MENSAJE_TIEMPO_AGOTADO;
    }

    if (!error.response) {
      return MENSAJE_SIN_CONEXION;
    }

    //EL PROXY (NGINX) RECHAZA EL ARCHIVO ANTES DE LLEGAR AL BACKEND
    if (error.response.status === 413) {
      return "El archivo es demasiado grande para enviarlo al servidor.";
    }

    const data = error.response.data as CuerpoError | string | undefined;
    //UNA PAGINA HTML DE ERROR (DEL PROXY) NO SE MUESTRA AL USUARIO
    const esHtml = typeof data === "string" && /^\s*</.test(data);
    const mensaje = typeof data === "string" ? (esHtml ? undefined : data) : mensajeDelCuerpo(data);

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
      const mensaje = mensajeDelCuerpo(json);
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

/**
 * MEM-02: UNA SOLA PETICION VIGENTE DE UN MISMO TIPO (EJ. EL DETALLE QUE SE ESTA VIENDO).
 * AL PEDIR OTRA, O AL SALIR DE LA PANTALLA, SE CANCELA LA ANTERIOR: ASI UNA RESPUESTA TARDIA NO PISA DATOS MAS NUEVOS.
 */
export const crearPeticionCancelable = () => {
  let actual: AbortController | null = null;
  return {
    nueva: (): AbortSignal => {
      actual?.abort();
      actual = new AbortController();
      return actual.signal;
    },
    cancelar: () => {
      actual?.abort();
      actual = null;
    },
  };
};

export const esCancelacion = (error: unknown): boolean => axios.isCancel(error);

/**
 * ARQ-03 / MEM-02: VALORES COMUNES DE TODAS LAS PETICIONES DE LA WEB.
 * - withCredentials: LA SESION VIAJA EN LA COOKIE (CADA LLAMADA LO REPETIA).
 * - timeout: ANTES SE ESPERABA SIN LIMITE. EL BACKEND ESPERA HASTA 60 s A CADA PROVEEDOR Y UNA OPERACION PUEDE ENCADENAR VARIOS
 *   (CERTIFICAR, TIMBRAR, GENERAR PDF), POR ESO EL LIMITE DE LA WEB ES MAYOR.
 */
export const TIEMPO_LIMITE_PETICION_MS = 180_000;
axios.defaults.withCredentials = true;
axios.defaults.timeout = TIEMPO_LIMITE_PETICION_MS;
