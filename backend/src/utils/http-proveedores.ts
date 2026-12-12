import axios from 'axios';

//TIEMPO MAXIMO DE ESPERA PARA SAFELINK Y SICOFI (ANTES ESPERABAN SIN LIMITE). SE PUEDE AJUSTAR CON TIEMPO_LIMITE_PROVEEDOR_MS
const TIEMPO_LIMITE_POR_DEFECTO_MS = 60_000;

export const tiempoLimiteProveedor = () =>
  Number(process.env.TIEMPO_LIMITE_PROVEEDOR_MS) ||
  TIEMPO_LIMITE_POR_DEFECTO_MS;

//CLIENTE HTTP DE LOS PROVEEDORES EXTERNOS. EL LIMITE SE LEE EN CADA PETICION PORQUE EL .env SE CARGA DESPUES DE IMPORTAR ESTE ARCHIVO.
//NO REINTENTA: REPETIR UNA OPERACION QUE CREA (TIMBRAR, CERTIFICAR) PODRIA DUPLICARLA
export const httpProveedor = axios.create();

httpProveedor.interceptors.request.use((config) => {
  config.timeout = config.timeout || tiempoLimiteProveedor();
  return config;
});
