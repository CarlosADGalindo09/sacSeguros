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
import { useSessionStore } from "@/app/auth/context";
import Logo from "/public/images/logos/logoSacIconoLogin.png";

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
import Image from "next/image";

const rol:{ [key: number]: any } = {
  1: [
      {
      heading: "SAC - Seguros",
      children: [
        {
          name: "Inicio",
          id: uniqueId(),
          icon: "ic:baseline-home",
          url: "/",
        },
        /* {
          name: "Dashboard",
          id: uniqueId(),
          icon: "solar:chart-bold",
          url: "/dashboards",
        }, */
        {
          name: "Seguros",
          id: uniqueId(),
          icon: "solar:shield-check-bold",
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
        /* {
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
        }, */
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
            /* {  NO SE USA
              name: "Proveedores",
              id: uniqueId(),
              icon: "solar:home-angle-linear",
              url: "/catalogos/proveedores",
            }, */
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
            /* {  NO SE USA
              name: "Tipo de cambio",
              id: uniqueId(),
              icon: "solar:home-angle-linear",
              url: "/configuracion/tipo-cambio",
            },
            {  NO SE USA
              name: "Monedas",
              id: uniqueId(),
              icon: "solar:home-angle-linear",
              url: "/configuracion/monedas",
            },
            {  NO SE USA
              name: "Contenedores",
              id: uniqueId(),
              icon: "solar:home-angle-linear",
              url: "/configuracion/contenedores",
            }, */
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
            /* {  NO SE USA
              name: "Mercancias",
              id: uniqueId(),
              icon: "solar:home-angle-linear",
              url: "/configuracion/mercancias",
            }, */
            {
              name: "Esquema de comisiones",
              id: uniqueId(),
              icon: "solar:home-angle-linear",
              url: "/configuracion/comisiones",
            },
            /* {  NO SE USA
              name: "Cuotas de proveedores",
              id: uniqueId(),
              icon: "solar:home-angle-linear",
              url: "/configuracion/cuotas-proveedor",
            }, */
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
              name: "Empresa",
              id: uniqueId(),
              icon: "solar:home-angle-linear",
              url: "/configuracion/empresa",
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
          name: "Inicio",
          id: uniqueId(),
          icon: "ic:baseline-home",
          url: "/",
        },
        {
          name: "Seguros",
          id: uniqueId(),
          icon: "solar:shield-check-bold",
          url: "/seguros",
        },
        /* {
          name: "Facturas",
          id: uniqueId(),
          icon: "solar:zip-file-bold",
          url: "/facturas",
        }, */
        {
          name: "Cotizaciones",
          id: uniqueId(),
          icon: "solar:clipboard-list-bold",
          url: "/cotizaciones",
        },
        /* {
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
        }, */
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
            /* {  NO SE USA
              name: "Proveedores",
              id: uniqueId(),
              icon: "solar:home-angle-linear",
              url: "/catalogos/proveedores",
            }, */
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
            /* {  NO SE USA
              name: "Tipo de cambio",
              id: uniqueId(),
              icon: "solar:home-angle-linear",
              url: "/configuracion/tipo-cambio",
            },
            {  NO SE USA
              name: "Monedas",
              id: uniqueId(),
              icon: "solar:home-angle-linear",
              url: "/configuracion/monedas",
            },
            {  NO SE USA
              name: "Contenedores",
              id: uniqueId(),
              icon: "solar:home-angle-linear",
              url: "/configuracion/contenedores",
            }, */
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
            /* {  NO SE USA
              name: "Mercancias",
              id: uniqueId(),
              icon: "solar:home-angle-linear",
              url: "/configuracion/mercancias",
            }, */
            /* {  NO SE USA
              name: "Cuotas de proveedores",
              id: uniqueId(),
              icon: "solar:home-angle-linear",
              url: "/configuracion/cuotas-proveedor",
            }, */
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
  ],
  3:[
      {
      heading: "SAC - Seguros",
      children: [
        {
          name: "Inicio",
          id: uniqueId(),
          icon: "ic:baseline-home",
          url: "/",
        },
        {
          name: "Seguros",
          id: uniqueId(),
          icon: "solar:shield-check-bold",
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
  4: [
      {
      heading: "SAC - Seguros",
      children: [
        {
          name: "Inicio",
          id: uniqueId(),
          icon: "ic:baseline-home",
          url: "/",
        },
        /* {
          name: "Dashboard",
          id: uniqueId(),
          icon: "solar:chart-bold",
          url: "/dashboards",
        }, */
        {
          name: "Seguros",
          id: uniqueId(),
          icon: "solar:shield-check-bold",
          url: "/seguros",
        },
        /* {
          name: "Facturas",
          id: uniqueId(),
          icon: "solar:zip-file-bold",
          url: "/facturas",
        }, */
        {
          name: "Cotizaciones",
          id: uniqueId(),
          icon: "solar:clipboard-list-bold",
          url: "/cotizaciones",
        },
        /* {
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
        }, */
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
            /* {  NO SE USA
              name: "Proveedores",
              id: uniqueId(),
              icon: "solar:home-angle-linear",
              url: "/catalogos/proveedores",
            }, */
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
            /* {  NO SE USA
              name: "Tipo de cambio",
              id: uniqueId(),
              icon: "solar:home-angle-linear",
              url: "/configuracion/tipo-cambio",
            },
            {  NO SE USA
              name: "Monedas",
              id: uniqueId(),
              icon: "solar:home-angle-linear",
              url: "/configuracion/monedas",
            },
            {  NO SE USA
              name: "Contenedores",
              id: uniqueId(),
              icon: "solar:home-angle-linear",
              url: "/configuracion/contenedores",
            }, */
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
            /* {  NO SE USA
              name: "Mercancias",
              id: uniqueId(),
              icon: "solar:home-angle-linear",
              url: "/configuracion/mercancias",
            }, */
            {
              name: "Esquema de comisiones",
              id: uniqueId(),
              icon: "solar:home-angle-linear",
              url: "/configuracion/comisiones",
            },
            /* {  NO SE USA
              name: "Cuotas de proveedores",
              id: uniqueId(),
              icon: "solar:home-angle-linear",
              url: "/configuracion/cuotas-proveedor",
            }, */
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
              name: "Empresa",
              id: uniqueId(),
              icon: "solar:home-angle-linear",
              url: "/configuracion/empresa",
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
};


const SidebarLayout = () => {

  const { user } = useSessionStore();

  const { selectedIconId, setSelectedIconId } =
    useContext(CustomizerContext) || {};

  const pathname = usePathname();

  // Calculamos el contenido del menú (puede ser undefined mientras no hay user)
  const SidebarContent: MenuItem[] | undefined = user
    ? rol[user.idPerfilU]
    : undefined;

  useEffect(() => {
    if (!SidebarContent || !setSelectedIconId) return;

    const result = findActiveUrl(SidebarContent, pathname);
    if (result) {
      setSelectedIconId(result);
    }
  }, [pathname, setSelectedIconId, SidebarContent]);

  // Ahora sí puedes hacer el early return
  if (!user || !SidebarContent) {
    return null;
  }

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

  return (
    <>
      <div className="xl:block hidden">
        <div className="flex">
          <Sidebar
            className="fixed menu-sidebar pt-6 bg-white dark:bg-darkgray z-[10]"
            aria-label="Sidebar with multi-level dropdown example"
          >
            <div className="mb-7 px-4 brand-logo">
              {/* <FullLogo /> */}
              <div className="flex w-[250px] h-[70px] items-center">
    
                <div className="w-[52px] h-[70px] flex items-center justify-center">
                    <Image
                        src={Logo}
                        alt="SAC"
                        className="w-[52px] h-[52px] object-contain"
                    />
                </div>

                <div className="w-[5px] h-[70px]"></div>

                <div className="w-[193px] h-[70px] flex flex-col justify-center">
    
                <div className="text-2xl font-bold leading-none tracking-wide text-center">
                    <span className="text-[rgb(0,88,151)]">S</span>
                    <span className="text-[rgb(246,169,26)]">A</span>
                    <span className="text-[rgb(0,88,151)]">C</span>
                </div>

                <div className="text-xs text-gray-500 mt-1 text-center">
                    seguros y asesorías 
                </div>

              </div>
            </div>

              
            </div>

            <SimpleBar className="h-[calc(100vh_-_85px)]">
              <Sidebar.Items className="px-4">
                <Sidebar.ItemGroup className="sidebar-nav">
                  {SidebarContent.map((item, index) => (
                    <React.Fragment key={index}>

                      {/* Encabezado de sección */}
                      <div className="mt-5 mb-2 px-3 first:mt-2">
                        <div className="flex items-center gap-2">

                          {/* Línea/acento */}
                          <span className="h-4 w-1 rounded-full bg-primary shrink-0 hide-menu" />

                          <h5 className="text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 hide-menu">
                            {item.heading}
                          </h5>

                        </div>
                      </div>

                      {/* Separador para menú colapsado */}
                      <Icon
                        icon="solar:menu-dots-bold"
                        className="text-gray-400 mx-auto my-4 leading-6 dark:text-gray-500 hide-icon"
                        height={18}
                      />

                      {/* Elementos del menú */}
                      <div className="space-y-1">
                        {item.children?.map((child, childIndex) => (
                          <React.Fragment key={child.id ?? childIndex}>

                            {child.children ? (
                              <div className="collpase-items">
                                <NavCollapse item={child} />
                              </div>
                            ) : (
                              <NavItems item={child} />
                            )}

                          </React.Fragment>
                        ))}
                      </div>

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