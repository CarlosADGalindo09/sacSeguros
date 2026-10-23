import { create } from 'zustand';
import axios from 'axios';
import { host } from '@/app/(DashboardLayout)/host.constants';
import { useHomeStore } from '@/app/(DashboardLayout)/home/context';
import { getErrorMessage } from '@/lib/http';
import { tipoDataModulo, tipoDataRol, tipoFormRol } from '../type/type-rol';

// DEFINIMOS EL TIPO DE CONTEXTO
export type RolStore = {
    roles: tipoDataRol[];
    modulos: tipoDataModulo[];
    //mostrarCarga=false SE USA EN EL FORMULARIO DE USUARIOS PARA NO BLOQUEAR LA PANTALLA
    getRoles: (mostrarCarga?: boolean) => Promise<void>;
    getModulos: () => Promise<void>;
    addRol: (formRol: tipoFormRol) => Promise<boolean>;
    updateRol: (id: number, formRol: Partial<tipoFormRol>) => Promise<boolean>;
    deleteRol: (id: number) => Promise<boolean>;
};

const alertaError = (error: unknown) => {
    useHomeStore.setState({
        loading: false,
        alert: { icon: 'ic:baseline-cancel', type: 'failure', message: getErrorMessage(error) },
    });
};

const alertaExito = (message: string) => {
    useHomeStore.setState({
        loading: false,
        alert: { icon: 'solar:verified-check-bold', type: 'success', message },
    });
};

//CREAMOS EL STORE CON ZUSTAND
//LAS FUNCIONES DE GUARDADO REGRESAN true SI HUBO ERROR (MISMA CONVENCION QUE EL RESTO DE STORES)
export const useRolStore = create<RolStore>((set, get) => ({
    roles: [],
    modulos: [],
    getRoles: async (mostrarCarga = true) => {
        if (mostrarCarga) useHomeStore.setState({ loading: true });

        try {
            const response = await axios.get<tipoDataRol[]>(`${host.secret}/perfiles`, { withCredentials: true });
            set({ roles: response.data });
            if (mostrarCarga) useHomeStore.setState({ loading: false });
        } catch (error) {
            alertaError(error);
        }
    },
    getModulos: async () => {
        try {
            const response = await axios.get<tipoDataModulo[]>(`${host.secret}/perfiles/modulos`, { withCredentials: true });
            set({ modulos: response.data });
        } catch (error) {
            alertaError(error);
        }
    },
    addRol: async (formRol) => {
        useHomeStore.setState({ loading: true });

        try {
            await axios.post(`${host.secret}/perfiles`, formRol, { withCredentials: true });
            alertaExito('Rol agregado con exito!');
            await get().getRoles();
            return false;
        } catch (error) {
            alertaError(error);
            return true;
        }
    },
    updateRol: async (id, formRol) => {
        useHomeStore.setState({ loading: true });

        try {
            await axios.patch(`${host.secret}/perfiles/${id}`, formRol, { withCredentials: true });
            alertaExito('Rol actualizado con exito!');
            await get().getRoles();
            return false;
        } catch (error) {
            alertaError(error);
            return true;
        }
    },
    deleteRol: async (id) => {
        useHomeStore.setState({ loading: true });

        try {
            await axios.delete(`${host.secret}/perfiles/${id}`, { withCredentials: true });
            alertaExito('Rol eliminado con exito!');
            await get().getRoles();
            return false;
        } catch (error) {
            alertaError(error);
            return true;
        }
    },
}));
