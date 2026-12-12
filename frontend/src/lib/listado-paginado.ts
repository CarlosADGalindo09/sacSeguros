import axios from "axios";
import { create } from "zustand";
import { host } from "@/app/(DashboardLayout)/host.constants";
import { useHomeStore } from "@/app/(DashboardLayout)/home/context";
import { getErrorMessage } from "@/lib/http";

/**
 * REN-02: LISTADOS PAGINADOS EN EL SERVIDOR (GET /api/<modulo>/listado).
 * LA TABLA YA NO DESCARGA TODOS LOS REGISTROS: PIDE UNA PAGINA CON LOS FILTROS Y EL SERVIDOR REGRESA { data, meta: { page, pageSize, total } }.
 * EL ALCANCE POR PERFIL (EL PERFIL 3 SOLO VE LO SUYO) LO DECIDE EL SERVIDOR CON LA SESION.
 */
export type ConsultaListado = {
  page: number;
  pageSize: number;
  q?: string;
  /** SIN VALOR O -1 = TODOS */
  estatus?: number;
  /** AAAA-MM-DD */
  desde?: string;
  hasta?: string;
  /** FILTROS PROPIOS DE CADA LISTADO (EJ. tipo EN SEGUROS, origen EN FACTURAS) */
  [filtro: string]: string | number | undefined;
};

type RespuestaPaginada<T> = { data: T[]; meta: { page: number; pageSize: number; total: number } };

export type EstadoListado<T> = {
  filas: T[];
  total: number;
  consulta: ConsultaListado;
  /** HAY UNA CONSULTA EN CURSO (LA TABLA SE ATENUA; NO SE USA LA PANTALLA DE CARGA PARA NO TAPAR LA BUSQUEDA) */
  cargando: boolean;
  /** YA SE RECIBIO AL MENOS UNA RESPUESTA (PARA NO MOSTRAR "SIN REGISTROS" ANTES DE TIEMPO) */
  cargado: boolean;
  /** CAMBIA LA CONSULTA Y LA PIDE. SI CAMBIA ALGO DISTINTO A LA PAGINA, SE REGRESA A LA PAGINA 1 */
  consultar: (cambios: Partial<ConsultaListado>) => Promise<void>;
  /** VUELVE A PEDIR LA PAGINA ACTUAL (DESPUES DE GUARDAR, ELIMINAR, FIJAR, ETC.), CON LOS MISMOS FILTROS */
  recargar: () => Promise<void>;
  /** REGRESA A LA CONSULTA INICIAL SIN FILAS (AL ENTRAR A LA PANTALLA) */
  reiniciar: () => void;
};

export const TAMANO_PAGINA_INICIAL = 10;

//LOS VALORES VACIOS NO SE MANDAN (EL SERVIDOR RECHAZA PARAMETROS CON FORMATO INVALIDO, COMO desde="")
const limpiarConsulta = (consulta: ConsultaListado) =>
  Object.fromEntries(Object.entries(consulta).filter(([, valor]) => valor !== undefined && valor !== "" && valor !== null));

const consultaInicial = (): ConsultaListado => ({ page: 1, pageSize: TAMANO_PAGINA_INICIAL });

export function crearListadoPaginado<T>(modulo: string) {
  //SOLO SE APLICA LA RESPUESTA DE LA ULTIMA PETICION (AL ESCRIBIR RAPIDO PUEDEN LLEGAR DESORDENADAS)
  let ultimaPeticion = 0;

  return create<EstadoListado<T>>((set, get) => {
    const pedir = async (consulta: ConsultaListado): Promise<void> => {
      const peticion = ++ultimaPeticion;
      set({ consulta, cargando: true });

      try {
        const { data } = await axios.get<RespuestaPaginada<T>>(`${host.secret}/${modulo}/listado`, {
          params: limpiarConsulta(consulta),
          withCredentials: true,
        });
        if (peticion !== ultimaPeticion) return;

        //SI SE ELIMINO EL ULTIMO REGISTRO DE LA ULTIMA PAGINA, SE PASA A LA PAGINA ANTERIOR QUE SI TIENE DATOS
        const ultimaPagina = Math.max(1, Math.ceil(data.meta.total / consulta.pageSize));
        if (!data.data.length && consulta.page > ultimaPagina) {
          return pedir({ ...consulta, page: ultimaPagina });
        }

        set({ filas: data.data, total: data.meta.total, cargando: false, cargado: true });
      } catch (error) {
        if (peticion !== ultimaPeticion) return;
        set({ cargando: false, cargado: true });
        useHomeStore.setState({
          alert: { icon: "ic:baseline-cancel", type: "failure", message: getErrorMessage(error) },
        });
      }
    };

    return {
      filas: [],
      total: 0,
      consulta: consultaInicial(),
      cargando: false,
      cargado: false,
      consultar: (cambios) => {
        const actual = get().consulta;
        const soloPagina = Object.keys(cambios).every((clave) => clave === "page");
        return pedir({ ...actual, ...cambios, page: soloPagina ? cambios.page ?? actual.page : 1 });
      },
      //SI LA TABLA NO SE HA ABIERTO (EJ. SE GUARDO DESDE OTRA PANTALLA) NO HAY NADA QUE RECARGAR: AL ENTRAR SE PIDE DE NUEVO
      recargar: async () => {
        if (get().cargado) await pedir(get().consulta);
      },
      reiniciar: () => {
        ultimaPeticion++;
        set({ filas: [], total: 0, consulta: consultaInicial(), cargando: false, cargado: false });
      },
    };
  });
}

//FECHA DEL DATEPICKER (HORA LOCAL) A AAAA-MM-DD; toISOString LA PASARIA A UTC Y PODRIA QUEDAR UN DIA ANTES
export const fechaParaConsulta = (fecha: Date | null | undefined): string | undefined => {
  if (!fecha) return undefined;
  const dos = (n: number) => String(n).padStart(2, "0");
  return `${fecha.getFullYear()}-${dos(fecha.getMonth() + 1)}-${dos(fecha.getDate())}`;
};
