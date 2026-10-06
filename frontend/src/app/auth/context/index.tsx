import { create } from "zustand";
import { persist } from "zustand/middleware";

type User = {
  idUsuario: number;
  idPerfilU: number;
  primeraVezU: number;
  nomUsuario: string;
  idRol: string;
  nomPerfil: string;
  correoU: string;
  tipoCambio:number;
  token?: string;
} | null;

interface SessionStore {
  user: User;
  login: (userData: any) => void;
  logout: () => void;
  setUser: (user: any | null) => void;
}

export const useSessionStore = create<SessionStore>()(
  persist(
    (set) => ({
      user: null,

      login: (userData) => set({ user: userData }),
      logout: () => set({ user: null }),
      setUser: (user) => set({ user }),
    }),
    {
      name: "session-storage", // clave en localStorage
    }
  )
);