import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

// Tipo para el usuario (ajusta según tu backend)
type User = {
  id: number;
  nombre: string;
  idRol: string;
  nomPerfil: string;
  correo: string;
  token?: string;
} | null;

// Interfaz del store
interface SessionStore {
  user: any;
  login: (userData: any) => void;
  logout: () => void;
  setUser: (user: User) => void;
}

// Crea el store con persistencia
export const useSessionStore = create<SessionStore>()(
  persist(
    (set) => ({
      user: null,

      login: (userData) =>
        set({
          user: userData,
        }),

      logout: () =>
        set({
          user: null,
        }),

      setUser: (user) =>
        set({
          user,
        }),
    }),
    {
      name: 'session-storage', // clave en el storage
      storage: createJSONStorage(() => sessionStorage), // Usa sessionStorage (cambia a localStorage si quieres que dure más)
      // storage: createJSONStorage(() => localStorage), // alternativa
    }
  )
);