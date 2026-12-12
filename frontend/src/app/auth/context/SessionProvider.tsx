"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

import axios from 'axios';
import { usePathname, useRouter } from "next/navigation";
import { tienePermiso, useSessionStore } from "./index";
import { host } from "@/app/(DashboardLayout)/host.constants";
import { useHomeStore } from "@/app/(DashboardLayout)/home/context";

//ARQ-06: AL TERMINAR LA SESION NO QUEDA NADA GUARDADO EN EL NAVEGADOR (NI SESION NI CATALOGOS)
const limpiarAlmacenamiento = () => {
  useSessionStore.persist.clearStorage();
  useHomeStore.persist.clearStorage();
};

interface SessionContextType {
  loadingSession: boolean;
}

const SessionContext = createContext<SessionContextType>({
  loadingSession: true,
});

export const useSession = () => useContext(SessionContext);

const RUTA_LOGIN = "/auth/login";
const TIMEOUT_LOGOUT_MS = 5000;

//PETICIONES DE AUTENTICACION QUE NO DEBEN DISPARAR LA REDIRECCION POR 401
const esPeticionDeAuth = (url?: string) =>
  !!url && (url.includes("/auth/login") || url.includes("/auth/me") || url.includes("/auth/logout"));

/**
 * CIERRA LA SESION. LA SESION LOCAL SE LIMPIA SIEMPRE, AUNQUE EL SERVIDOR NO RESPONDA,
 * Y SE HACE UNA NAVEGACION COMPLETA PARA QUE NO QUEDE NINGUN DATO EN MEMORIA NI EN LA CACHE DEL ROUTER.
 */
export const cerrarSesion = async () => {
  try {
    await axios.post(`${host.secret}/auth/logout`, {}, { withCredentials: true, timeout: TIMEOUT_LOGOUT_MS });
  } catch {
    //SI FALLA EL SERVIDOR IGUAL SE CIERRA LA SESION LOCAL; LA COOKIE EXPIRA SOLA
  } finally {
    //SOLO SE BORRA EL ALMACENAMIENTO PERSISTIDO; EL ESTADO EN MEMORIA SE CONSERVA PARA QUE LA UI (Y EL MODAL)
    //NO SE DESMONTE MIENTRAS NAVEGA. LA NAVEGACION COMPLETA DESCARTA LA MEMORIA Y EL LOGIN VUELVE A LIMPIAR EL STORE
    limpiarAlmacenamiento();
    window.location.replace(RUTA_LOGIN);
  }
};

export default function SessionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [loadingSession, setLoadingSession] = useState(true);
  const verificado = useRef(false);
  const pathname = usePathname();
  const router = useRouter();
  const user = useSessionStore((state) => state.user);

  //SI EL BACKEND RESPONDE 401 (TOKEN EXPIRADO O INVALIDO) SE MANDA AL LOGIN.
  //EL INTERCEPTOR SE REMUEVE AL DESMONTAR PARA NO DUPLICARLO NI RETENER REFERENCIAS
  useEffect(() => {
    const interceptor = axios.interceptors.response.use(
      (response) => response,
      (error) => {
        const enLogin = window.location.pathname.startsWith("/auth");

        if (axios.isAxiosError(error) && error.response?.status === 401 && !esPeticionDeAuth(error.config?.url) && !enLogin) {
          useSessionStore.getState().logout();
          limpiarAlmacenamiento();
          //EL LOGIN MUESTRA EL MOTIVO (SESION EXPIRADA O USUARIO DESACTIVADO)
          window.location.replace(`${RUTA_LOGIN}?sesion=finalizada`);
        }

        return Promise.reject(error);
      }
    );

    return () => axios.interceptors.response.eject(interceptor);
  }, []);

  useEffect(() => {
    const verifySession = async () => {
      //EVITA DOBLE PETICION SI LA HIDRATACION Y hasHydrated COINCIDEN
      if (verificado.current) return;
      verificado.current = true;

      //EN LAS PANTALLAS DE AUTENTICACION NO HAY SESION QUE VERIFICAR
      if (window.location.pathname.startsWith("/auth")) {
        useSessionStore.getState().logout();
        setLoadingSession(false);
        return;
      }

      try {
        const response = await axios.get(`${host.secret}/auth/me`,{withCredentials:true});
        useSessionStore.getState().setUser(response.data); // sobrescribe con datos frescos del servidor
      } catch (error) {
        useSessionStore.getState().logout();

        //TOKEN INVALIDO O USUARIO DESACTIVADO: SE MANDA AL LOGIN (EL MIDDLEWARE SOLO VALIDA LA FIRMA DEL TOKEN)
        if (axios.isAxiosError(error) && error.response?.status === 401) {
          limpiarAlmacenamiento();
          window.location.replace(`${RUTA_LOGIN}?sesion=finalizada`);
          return;
        }
      } finally {
        setLoadingSession(false);
      }
    };

    // Esperar a que termine la rehidratación de Zustand
    const unsub = useSessionStore.persist.onFinishHydration(() => {
      verifySession();
    });

    // Si ya está hidratado
    if (useSessionStore.persist.hasHydrated()) {
      verifySession();
    }

    return unsub;
  }, []);

  //SI EL PERFIL NO TIENE ACCESO A LA RUTA ACTUAL SE REGRESA AL INICIO
  useEffect(() => {
    if (loadingSession || !user || pathname.startsWith("/auth")) return;

    if (!tienePermiso(user, pathname)) {
      router.replace("/");
    }
  }, [loadingSession, user, pathname, router]);

  return (
    <SessionContext.Provider value={{ loadingSession }}>
      {children}
    </SessionContext.Provider>
  );
}
