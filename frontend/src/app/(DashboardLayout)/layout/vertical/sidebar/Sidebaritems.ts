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
      item("Inicio", "/", "solar:home-2-bold"),
      item("Dashboard", "/dashboards", "solar:chart-bold"),
      item("Seguros", "/seguros", "solar:shield-check-bold"),
      item("Facturas", "/facturas", "solar:bill-list-bold"),
      item("Cotizaciones", "/cotizaciones", "solar:calculator-bold"),
      {
        name: "Reportes",
        id: uniqueId(),
        icon: "solar:pie-chart-2-bold",
        children: [
          item("Cuentas por cobrar", "/reportes/rep-cuentas-cobrar", "solar:wallet-money-linear"),
          item("Reporte de clientes", "/reportes/rep-clientes-facturas", "solar:users-group-rounded-linear"),
          item("Facturación anual", "/reportes/rep-facturacion-anual", "solar:graph-up-linear"),
          item("Comisiones a pagar", "/reportes/rep-comisiones-pagar", "solar:hand-money-linear"),
          item("Comisiones pagadas", "/reportes/rep-comisiones-pagadas", "solar:check-read-linear"),
        ],
      },
      {
        name: "Catálogos",
        id: uniqueId(),
        icon: "solar:layers-bold",
        children: [
          item("Clientes base", "/catalogos/cliente-base", "solar:buildings-2-linear"),
          item("Clientes", "/catalogos/clientes", "solar:user-id-linear"),
          item("Distribuidores", "/catalogos/distribuidores", "solar:delivery-linear"),
          item("Comisionistas", "/catalogos/comisionistas", "solar:hand-money-linear"),
          item("Beneficiarios", "/catalogos/beneficiarios", "solar:user-hand-up-linear"),
          item("Asegurados", "/catalogos/asegurados", "solar:shield-star-linear"),
        ],
      },
      {
        name: "Configuración",
        id: uniqueId(),
        icon: "solar:settings-bold",
        children: [
          item("Linea de transporte", "/configuracion/linea-transporte", "solar:routing-2-linear"),
          item("Transportistas", "/configuracion/transportistas", "solar:delivery-linear"),
          item("Vehículos", "/configuracion/vehiculos", "solar:bus-linear"),
          item("Traslados", "/configuracion/traslados", "solar:map-arrow-right-linear"),
          item("Empaques", "/configuracion/empaques", "solar:box-linear"),
          item("Home imagenes", "/configuracion/home-img", "solar:gallery-linear"),
          item("Home Pdf", "/configuracion/home-pdf", "solar:file-text-linear"),
          item("Usuarios", "/configuracion/usuarios", "solar:users-group-two-rounded-linear"),
          item("Roles", "/configuracion/roles", "solar:shield-keyhole-linear"),
          item("Bitacora", "/configuracion/bitacora", "solar:history-linear"),
          item("Empresa", "/configuracion/empresa", "solar:buildings-3-linear"),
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
