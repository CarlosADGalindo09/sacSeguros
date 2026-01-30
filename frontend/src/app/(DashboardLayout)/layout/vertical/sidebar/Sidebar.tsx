"use client";

import React, { useContext, useEffect } from "react";
import { Sidebar } from "flowbite-react";
//import SidebarContent from "./Sidebaritems";
import NavItems from "./NavItems";
import NavCollapse from "./NavCollapse";
import SimpleBar from "simplebar-react";
import FullLogo from "../../shared/logo/FullLogo";
import { Icon } from "@iconify/react";
import { usePathname } from "next/navigation";
import { CustomizerContext } from "@/app/context/CustomizerContext";
//NEW
import { useSessionStore } from "@/app/auth/context";
import { redirect } from "next/navigation";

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

/* const rol:{ [key: number]: any } = {
  1: [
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
            {
              name: "Asegurados",
              id: uniqueId(),
              icon: "solar:home-angle-linear",
              url: "/catalogos/asegurados",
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
              name: "Esquema de comisiones",
              id: uniqueId(),
              icon: "solar:home-angle-linear",
              url: "/configuracion/comisiones",
            },
            {
              name: "Cuotas de proveedores",
              id: uniqueId(),
              icon: "solar:home-angle-linear",
              url: "/configuracion/cuotas-proveedor",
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
              name: "Bitacora",
              id: uniqueId(),
              icon: "solar:home-angle-linear",
              url: "/configuracion/bitacora",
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
  ],
  2: [
      {
      heading: "SAC - Seguros",
      children: [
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
            {
              name: "Asegurados",
              id: uniqueId(),
              icon: "solar:home-angle-linear",
              url: "/catalogos/asegurados",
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
              name: "Esquema de comisiones",
              id: uniqueId(),
              icon: "solar:home-angle-linear",
              url: "/configuracion/comisiones",
            },
            {
              name: "Cuotas de proveedores",
              id: uniqueId(),
              icon: "solar:home-angle-linear",
              url: "/configuracion/cuotas-proveedor",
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
              name: "Bitacora",
              id: uniqueId(),
              icon: "solar:home-angle-linear",
              url: "/configuracion/bitacora",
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
  ],
  3:[
      {
      heading: "SAC - Seguros",
      children: [
        {
          name: "Seguros",
          id: uniqueId(),
          icon: "solar:document-add-bold",
          url: "/seguros",
        },
        {
          name: "Catálogos",
          id: uniqueId(),
          icon: "solar:layers-bold",
          children: [
            {
              name: "Clientes",
              id: uniqueId(),
              icon: "solar:home-angle-linear",
              url: "/catalogos/clientes",
            },
            {
              name: "Beneficiarios",
              id: uniqueId(),
              icon: "solar:home-angle-linear",
              url: "/catalogos/beneficiarios",
            },
          ],
        },
      ],
    },
  ],
}; */

const rol:{ [key: number]: any } = {
  1: [
      {
      heading: "SAC - Seguros",
      children: [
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
            {
              name: "Asegurados",
              id: uniqueId(),
              icon: "solar:home-angle-linear",
              url: "/catalogos/asegurados",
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
              name: "Esquema de comisiones",
              id: uniqueId(),
              icon: "solar:home-angle-linear",
              url: "/configuracion/comisiones",
            },
            {
              name: "Cuotas de proveedores",
              id: uniqueId(),
              icon: "solar:home-angle-linear",
              url: "/configuracion/cuotas-proveedor",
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
              name: "Bitacora",
              id: uniqueId(),
              icon: "solar:home-angle-linear",
              url: "/configuracion/bitacora",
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
  ],
  2: [
      {
      heading: "SAC - Seguros",
      children: [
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
            {
              name: "Asegurados",
              id: uniqueId(),
              icon: "solar:home-angle-linear",
              url: "/catalogos/asegurados",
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
              name: "Esquema de comisiones",
              id: uniqueId(),
              icon: "solar:home-angle-linear",
              url: "/configuracion/comisiones",
            },
            {
              name: "Cuotas de proveedores",
              id: uniqueId(),
              icon: "solar:home-angle-linear",
              url: "/configuracion/cuotas-proveedor",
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
              name: "Bitacora",
              id: uniqueId(),
              icon: "solar:home-angle-linear",
              url: "/configuracion/bitacora",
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
  ],
  3:[
      {
      heading: "SAC - Seguros",
      children: [
        {
          name: "Catálogos",
          id: uniqueId(),
          icon: "solar:layers-bold",
          children: [
            {
              name: "Clientes",
              id: uniqueId(),
              icon: "solar:home-angle-linear",
              url: "/catalogos/clientes",
            },
            {
              name: "Beneficiarios",
              id: uniqueId(),
              icon: "solar:home-angle-linear",
              url: "/catalogos/beneficiarios",
            },
          ],
        },
      ],
    },
  ],
};

//NEW

const SidebarLayout = () => {
  const {user}=useSessionStore();
  const userNew=JSON.parse(user);

if(!userNew){
  redirect('/auth/login');
}

const SidebarContent: MenuItem[] = rol[userNew.idPerfilU]; 
//new

  const { selectedIconId, setSelectedIconId } =
    useContext(CustomizerContext) || {};
  const selectedContent = SidebarContent.find(
    (data:any) => data.id === selectedIconId
  );

  const pathname = usePathname();

  function findActiveUrl(narray: any, targetUrl: any) {
    for (const item of narray) {
      // Check if the `items` array exists in the top-level object
      if (item.items) {
        // Iterate through each item in the `items` array
        for (const section of item.items) {
          // Check if `children` array exists and search through it
          if (section.children) {
            for (const child of section.children) {
              if (child.url === targetUrl) {
                return item.id; // Return the ID of the first-level object
              }
            }
          }
        }
      }
    }
    return null; // URL not found
  }

  useEffect(() => {

    const result = findActiveUrl(SidebarContent, pathname);
    if (result) {
      setSelectedIconId(result);
    }
  }, [pathname, setSelectedIconId]);

  return (
    <>
      <div className="xl:block hidden">
        <div className="flex">
          <Sidebar
            className="fixed menu-sidebar pt-6 bg-white dark:bg-darkgray z-[10]"
            aria-label="Sidebar with multi-level dropdown example"
          >
            <div className="mb-7 px-4 brand-logo">
              <FullLogo />
            </div>

            <SimpleBar className="h-[calc(100vh_-_85px)]">
              <Sidebar.Items className="px-4">
                <Sidebar.ItemGroup className="sidebar-nav">
                  {SidebarContent.map((item, index) => (
                    <React.Fragment key={index}>
                      <h5 className="text-link font-semibold text-sm caption">
                        <span className="hide-menu">{item.heading}</span>
                      </h5>
                      <Icon
                        icon="solar:menu-dots-bold"
                        className="text-ld block mx-auto mt-6 leading-6 dark:text-opacity-60 hide-icon"
                        height={18}
                      />

                      {item.children?.map((child, index) => (
                        <React.Fragment key={child.id && index}>
                          {child.children ? (
                            <div className="collpase-items">
                              <NavCollapse item={child} />
                            </div>
                          ) : (
                            <NavItems item={child} />
                          )}
                        </React.Fragment>
                      ))}
                    </React.Fragment>
                  ))}
                </Sidebar.ItemGroup>
              </Sidebar.Items>
            </SimpleBar>
          </Sidebar>
        </div>
      </div>
    </>
  );
};

export default SidebarLayout;