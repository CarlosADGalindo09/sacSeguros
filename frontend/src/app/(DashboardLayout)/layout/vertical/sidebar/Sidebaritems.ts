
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

import { uniqueId } from "lodash";

const SidebarContent: MenuItem[] = [
  {
    heading: "SAC - Seguros",
    children: [
      {
        name: "Dashboard",
        id: uniqueId(),
        icon: "solar:chart-bold",
        url: "/dashboards",
      },
      {
        name: "Seguros",
        id: uniqueId(),
        icon: "solar:document-add-bold",
        url: "/seguros",
      },
      {
        name: "Facturas",
        id: uniqueId(),
        icon: "solar:zip-file-bold",
        url: "/facturas",
      },
      {
        name: "Cotizaciones",
        id: uniqueId(),
        icon: "solar:clipboard-list-bold",
        url: "/cotizaciones",
      },
      {
        name: "Reportes",
        id: uniqueId(),
        icon: "solar:file-text-bold",
        children: [
          {
            name: "Cuentas por cobrar",
            id: uniqueId(),
            icon: "solar:home-angle-linear",
            url: "/reportes/rep-cuentas-cobrar",
          },
          {
            name: "Cuentas por pagar",
            id: uniqueId(),
            icon: "solar:home-angle-linear",
            url: "/reportes/rep-cuentas-pagar",
          },
          {
            name: "Ventas",
            id: uniqueId(),
            icon: "solar:home-angle-linear",
            url: "/reportes/rep-ventas",
          },
          {
            name: "Facturas",
            id: uniqueId(),
            icon: "solar:home-angle-linear",
            url: "/reportes/rep-facturas",
          },
        ],
      },
      {
        name: "Catálogos",
        id: uniqueId(),
        icon: "solar:layers-bold",
        children: [
          {
            name: "Clientes base",
            id: uniqueId(),
            icon: "solar:home-angle-linear",
            url: "/catalogos/cliente-base",
          },
          {
            name: "Clientes",
            id: uniqueId(),
            icon: "solar:home-angle-linear",
            url: "/catalogos/clientes",
          },
          {
            name: "Proveedores",
            id: uniqueId(),
            icon: "solar:home-angle-linear",
            url: "/catalogos/proveedores",
          },
          {
            name: "Distribuidores",
            id: uniqueId(),
            icon: "solar:home-angle-linear",
            url: "/catalogos/distribuidores",
          },
          {
            name: "Comisionistas",
            id: uniqueId(),
            icon: "solar:home-angle-linear",
            url: "/catalogos/comisionistas",
          },
          {
            name: "Beneficiarios",
            id: uniqueId(),
            icon: "solar:home-angle-linear",
            url: "/catalogos/beneficiarios",
          },
        ],
      },
      {
        name: "Configuración",
        id: uniqueId(),
        icon: "solar:settings-bold",
        children: [
          {
            name: "Tipo de cambio",
            id: uniqueId(),
            icon: "solar:home-angle-linear",
            url: "/configuracion/tipo-cambio",
          },
          {
            name: "Monedas",
            id: uniqueId(),
            icon: "solar:home-angle-linear",
            url: "/configuracion/monedas",
          },
          {
            name: "Forma de viaje",
            id: uniqueId(),
            icon: "solar:home-angle-linear",
            url: "/configuracion/forma-viaje",
          },
          {
            name: "Contenedores",
            id: uniqueId(),
            icon: "solar:home-angle-linear",
            url: "/configuracion/contenedores",
          },
          {
            name: "Linea de transporte",
            id: uniqueId(),
            icon: "solar:home-angle-linear",
            url: "/configuracion/linea-transporte",
          },
          {
            name: "Vehículos",
            id: uniqueId(),
            icon: "solar:home-angle-linear",
            url: "/configuracion/vehiculos",
          },
          {
            name: "Traslados",
            id: uniqueId(),
            icon: "solar:home-angle-linear",
            url: "/configuracion/traslados",
          },
          {
            name: "Empaques",
            id: uniqueId(),
            icon: "solar:home-angle-linear",
            url: "/configuracion/empaques",
          },
          {
            name: "Mercancias",
            id: uniqueId(),
            icon: "solar:home-angle-linear",
            url: "/configuracion/mercancias",
          },
          {
            name: "Comisiones",
            id: uniqueId(),
            icon: "solar:home-angle-linear",
            url: "/configuracion/comisiones",
          },
          {
            name: "Home imagenes",
            id: uniqueId(),
            icon: "solar:home-angle-linear",
            url: "/configuracion/home-img",
          },
          {
            name: "Home Pdf",
            id: uniqueId(),
            icon: "solar:home-angle-linear",
            url: "/configuracion/home-pdf",
          },
          {
            name: "Usuarios",
            id: uniqueId(),
            icon: "solar:home-angle-linear",
            url: "/configuracion/usuarios",
          },
          {
            name: "",
            id: uniqueId(),
            icon: "",
            url: "",
          },
        ],
      },
    ],
  },
];
  

  export default SidebarContent;