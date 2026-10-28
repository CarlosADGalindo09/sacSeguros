import  { create } from 'zustand';
import axios from 'axios';
import { host } from '@/app/(DashboardLayout)/host.constants';
import { useHomeStore } from '@/app/(DashboardLayout)/home/context';
import { getErrorMessage } from '@/lib/http';

//null = SE GUARDO; TEXTO = MENSAJE DE ERROR PARA MOSTRAR EN EL MODAL
type ResultadoCambio = string | null;

// DEFINIMOS EL TIPO DE CONTEXTO
export type ContrasenasStore = {
    loading: boolean;
    //SIEMPRE ES LA CONTRASEÑA DEL USUARIO DE LA SESION (EL BACKEND LO TOMA DEL TOKEN)
    updateContrasenaSac:(passwordActual: string, passwordNueva: string) => Promise<ResultadoCambio>;
    updateContrasenaSafe:(contrasenaSafelinkU: string) => Promise<ResultadoCambio>;
};

const guardar = async (set: (estado: Partial<ContrasenasStore>) => void, ruta: string, datos: Record<string, string>): Promise<ResultadoCambio> => {
    set({ loading: true });
    try {
        const response = await axios.patch<{ message: string }>(`${host.secret}/usuarios/${ruta}`, datos, { withCredentials: true });
        set({ loading: false });
        useHomeStore.setState({ alert: { icon: 'solar:verified-check-bold', type: 'success', message: response.data.message } });
        return null;
    } catch (error) {
        set({ loading: false });
        return getErrorMessage(error);
    }
};

//CREAMOS EL STORE CON ZUSTAND
export const useContrasenasStore=create<ContrasenasStore>((set)=>({
    loading:false,
    updateContrasenaSac: (passwordActual, passwordNueva) => guardar(set, 'mi-contrasena', { passwordActual, passwordNueva }),
    updateContrasenaSafe: (contrasenaSafelinkU) => guardar(set, 'mi-contrasena-safelink', { contrasenaSafelinkU: contrasenaSafelinkU.trim() }),
}))
