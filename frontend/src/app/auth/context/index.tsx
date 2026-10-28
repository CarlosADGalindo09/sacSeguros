import { create } from "zustand";
import { persist } from "zustand/middleware";

//PERFILES BASE DEL SISTEMA (VER perfiles/permisos.constants.ts EN EL BACKEND)
export const PERFIL_ADMINISTRADOR = 1;

//PERFIL DEL PERSONAL DEL CLIENTE: ES EL UNICO QUE VE SOLO LA INFORMACION DE SU CLIENTE
export const PERFIL_CLIENTE = 3;

export type User = {
  idUsuario: number;
  idPerfilU: number;
  primeraVezU: number;
  nomUsuario: string;
  nomPerfil: string;
  //CLAVES DE LOS MODULOS (RUTAS) A LOS QUE TIENE ACCESO EL PERFIL
  permisos: string[];
  correoU: string;
  tipoCambio: number | null;
} | null;

interface SessionStore {
  user: User;
  //SE ACTIVA AL INICIAR SESION PARA MOSTRAR UNA SOLA VEZ EL AVISO DE CLIENTES SIN ASEGURAR
  //(O, PARA EL PERSONAL DEL CLIENTE, EL DE FACTURAS PENDIENTES DE PAGO)
  avisoClientesPendiente: boolean;
  login: (userData: NonNullable<User>) => void;
  logout: () => void;
  setUser: (user: User) => void;
  marcarAvisoClientesVisto: () => void;
}

export const useSessionStore = create<SessionStore>()(
  persist(
    (set) => ({
      user: null,
      avisoClientesPendiente: false,

      login: (userData) => set({ user: userData, avisoClientesPendiente: true }),
      logout: () => set({ user: null, avisoClientesPendiente: false }),
      setUser: (user) => set({ user }),
      marcarAvisoClientesVisto: () => set({ avisoClientesPendiente: false }),
    }),
    {
      name: "session-storage", // clave en localStorage
    }
  )
);

//INDICA SI EL USUARIO TIENE ACCESO A UNA RUTA. "/" (INICIO) SIEMPRE ESTA PERMITIDO
export const tienePermiso = (user: User, ruta: string): boolean => {
  if (!user) return false;
  if (ruta === "/") return true;

  return (user.permisos ?? []).some(
    (permiso) => ruta === permiso || ruta.startsWith(`${permiso}/`)
  );
};
