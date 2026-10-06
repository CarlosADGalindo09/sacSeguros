"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import { getAxios } from "@/app/api/globalFetcher";
import axios from 'axios';
import { useSessionStore } from "./index";
import { host } from "@/app/(DashboardLayout)/host.constants";

interface SessionContextType {
  loadingSession: boolean;
}

const SessionContext = createContext<SessionContextType>({
  loadingSession: true,
});

export const useSession = () => useContext(SessionContext);

export default function SessionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { setUser, logout } = useSessionStore();
  const [loadingSession, setLoadingSession] = useState(true);

  useEffect(() => {
    const verifySession = async () => {
      try {
      
        const response = await axios.get(`${host.secret}/auth/me`,{withCredentials:true});

        if (response) {
          setUser(response.data); // sobrescribe con datos frescos del servidor
        } else {
          logout();
        }
      } catch (error) {
        logout();
      } finally {
        setLoadingSession(false);
      }
    };

    // Esperar a que termine la rehidratación de Zustand
    const unsub = useSessionStore.persist.onFinishHydration(() => {
      verifySession();
    });

    // Si ya está hidratado (caso raro pero posible)
    if (useSessionStore.persist.hasHydrated()) {
      verifySession();
    }

    return unsub;
  }, [setUser, logout]);

  return (
    <SessionContext.Provider value={{ loadingSession }}>
      {children}
    </SessionContext.Provider>
  );
} 