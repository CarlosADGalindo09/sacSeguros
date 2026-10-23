import { uniqueId } from "lodash";
import { User, tienePermiso } from "@/app/auth/context";

export interface ChildItem {
  id?: number | string;
  name?: string;
  icon?: any;
  children?: ChildItem[];
  url?: any;
}

export interface MenuItem {
  heading?: string;
  children?: ChildItem[];
}

const ICONO_SUBMENU = "solar:home-angle-linear";

const item = (name: string, url: string, icon: string = ICONO_SUBMENU): ChildItem => ({
  name,
  id: uniqueId(),
  icon,
  url,
});

/**
 * MENU COMPLETO DEL SISTEMA (UNICA FUENTE PARA EL SIDEBAR DE ESCRITORIO Y EL MOVIL).
 * CADA OPCION SE MUESTRA SOLO SI SU url ESTA EN LOS PERMISOS DEL PERFIL (MODULO DE ROLES).
 * LAS url DEBEN COINCIDIR CON MODULOS_SISTEMA DEL BACKEND (perfiles/permisos.constants.ts).
 */
const MENU_SISTEMA: MenuItem[] = [
  {
    heading: "SAC - Seguros",
    children: [
      item("Inicio", "/", "ic:baseline-home"),
      item("Dashboard", "/dashboards", "solar:chart-bold"),
      item("Seguros", "/seguros", "solar:shield-check-bold"),
      item("Facturas", "/facturas", "solar:zip-file-bold"),
      item("Cotizaciones", "/cotizaciones", "solar:clipboard-list-bold"),
      {
        name: "Reportes",
        id: uniqueId(),
        icon: "solar:file-text-bold",
        children: [
          item("Cuentas por cobrar", "/reportes/rep-cuentas-cobrar"),
          item("Reporte de clientes", "/reportes/rep-clientes-facturas"),
          item("Facturación anual", "/reportes/rep-facturacion-anual"),
        ],
      },
      {
        name: "Catálogos",
        id: uniqueId(),
        icon: "solar:layers-bold",
        children: [
          item("Clientes base", "/catalogos/cliente-base"),
          item("Clientes", "/catalogos/clientes"),
          item("Distribuidores", "/catalogos/distribuidores"),
          item("Comisionistas", "/catalogos/comisionistas"),
          item("Beneficiarios", "/catalogos/beneficiarios"),
          item("Asegurados", "/catalogos/asegurados"),
        ],
      },
      {
        name: "Configuración",
        id: uniqueId(),
        icon: "solar:settings-bold",
        children: [
          item("Linea de transporte", "/configuracion/linea-transporte"),
          item("Vehículos", "/configuracion/vehiculos"),
          item("Traslados", "/configuracion/traslados"),
          item("Empaques", "/configuracion/empaques"),
          item("Home imagenes", "/configuracion/home-img"),
          item("Home Pdf", "/configuracion/home-pdf"),
          item("Usuarios", "/configuracion/usuarios"),
          item("Roles", "/configuracion/roles"),
          item("Bitacora", "/configuracion/bitacora"),
          item("Empresa", "/configuracion/empresa"),
        ],
      },
    ],
  },
];

const filtrarItems = (items: ChildItem[], user: User): ChildItem[] =>
  items.reduce<ChildItem[]>((resultado, actual) => {
    if (actual.children) {
      const hijos = filtrarItems(actual.children, user);
      //UN SUBMENU SIN OPCIONES PERMITIDAS NO SE MUESTRA
      if (hijos.length > 0) {
        resultado.push({ ...actual, children: hijos });
      }
    } else if (actual.url && tienePermiso(user, actual.url)) {
      resultado.push(actual);
    }
    return resultado;
  }, []);

//MENU QUE LE CORRESPONDE AL USUARIO SEGUN LOS PERMISOS DE SU PERFIL
export const getMenuUsuario = (user: User): MenuItem[] => {
  if (!user) return [];

  return MENU_SISTEMA.map((seccion) => ({
    ...seccion,
    children: filtrarItems(seccion.children ?? [], user),
  })).filter((seccion) => (seccion.children?.length ?? 0) > 0);
};

export default MENU_SISTEMA;
