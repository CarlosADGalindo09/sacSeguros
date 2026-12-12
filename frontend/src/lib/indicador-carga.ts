import axios, { InternalAxiosRequestConfig } from "axios";
import { create } from "zustand";
import { useHomeStore } from "@/app/(DashboardLayout)/home/context";

/**
 * REN-05: EL INDICADOR DE CARGA ES UN SOLO BOOLEANO (useHomeStore.loading): LA PRIMERA PETICION QUE TERMINA LO APAGA AUNQUE
 * OTRAS SIGAN EN CURSO, Y LOS BOTONES QUEDABAN DISPONIBLES ANTES DE TIEMPO.
 * AQUI SE CUENTAN LAS PETICIONES QUE EMPIEZAN MIENTRAS EL INDICADOR ESTA ENCENDIDO; LA PANTALLA DE CARGA SIGUE VISIBLE HASTA QUE
 * TERMINAN TODAS. LOS INTERCEPTORES DE AXIOS SIEMPRE SE BALANCEAN (EXITO, ERROR O CANCELACION), ASI QUE EL CONTADOR NO SE QUEDA
 * ATORADO. LAS PETICIONES EN SEGUNDO PLANO (SIN INDICADOR ENCENDIDO) NO SE CUENTAN: SE COMPORTAN COMO ANTES.
 */
type ConfigConIndicador = InternalAxiosRequestConfig & { conIndicadorCarga?: boolean };

export const useIndicadorCarga = create<{ pendientes: number }>(() => ({ pendientes: 0 }));

const cambiar = (delta: number) =>
  useIndicadorCarga.setState((estado) => ({ pendientes: Math.max(0, estado.pendientes + delta) }));

let instalado = false;

export const instalarIndicadorCarga = () => {
  if (instalado || typeof window === "undefined") return;
  instalado = true;

  axios.interceptors.request.use((config: ConfigConIndicador) => {
    if (useHomeStore.getState().loading) {
      config.conIndicadorCarga = true;
      cambiar(1);
    }
    return config;
  });

  const terminar = (config?: ConfigConIndicador) => {
    if (config?.conIndicadorCarga) {
      config.conIndicadorCarga = false;
      cambiar(-1);
    }
  };

  axios.interceptors.response.use(
    (respuesta) => {
      terminar(respuesta.config as ConfigConIndicador);
      return respuesta;
    },
    (error) => {
      terminar(error?.config as ConfigConIndicador | undefined);
      return Promise.reject(error);
    },
  );
};
