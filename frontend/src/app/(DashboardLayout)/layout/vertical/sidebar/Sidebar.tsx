"use client";

import React, { useMemo } from "react";
import { Sidebar } from "flowbite-react";
import NavItems from "./NavItems";
import NavCollapse from "./NavCollapse";
import SimpleBar from "simplebar-react";
import { Icon } from "@/lib/iconos";
import { useSessionStore } from "@/app/auth/context";
import Logo from "/public/images/logos/logoSacIconoLogin.png";
import Image from "next/image";
import { getMenuUsuario } from "./Sidebaritems";

const SidebarLayout = () => {

  const user = useSessionStore((s) => s.user);

  //EL MENU SE ARMA CON LOS PERMISOS DEL PERFIL (MODULO DE ROLES); ANTES ESTABA FIJO POR idPerfilU
  const SidebarContent = useMemo(() => getMenuUsuario(user), [user]);

  if (!user || SidebarContent.length === 0) {
    return null;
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
                  {/* ESPACIO AL FINAL PARA QUE LA ULTIMA OPCION NO QUEDE PEGADA AL BORDE */}
                  <div className="h-10" />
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