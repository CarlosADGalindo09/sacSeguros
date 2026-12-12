"use client";
import React, { useMemo } from "react";
import { Sidebar } from "flowbite-react";
import NavItems from "./NavItems";
import NavCollapse from "./NavCollapse";
import SimpleBar from "simplebar-react";
import FullLogo from "../../shared/logo/FullLogo";
import { Icon } from "@/lib/iconos";
import { useSessionStore } from "@/app/auth/context";
import { getMenuUsuario } from "./Sidebaritems";

const MobileSidebar = () => {

  const user = useSessionStore((s) => s.user);

  //MISMO MENU QUE EL SIDEBAR DE ESCRITORIO, FILTRADO POR LOS PERMISOS DEL PERFIL
  const SidebarContent = useMemo(() => getMenuUsuario(user), [user]);

  if (!user || SidebarContent.length === 0) {
    return null;
  }
  
  return (
    <>
     <div className="flex">
          <Sidebar
            className="fixed menu-sidebar pt-6 bg-white dark:bg-darkgray z-[10]"
            aria-label="Sidebar with multi-level dropdown example"
          >
            <div className="mb-1 px-4 brand-logo">
              <FullLogo /> 
            </div>

            <SimpleBar className="h-[calc(100vh_-_85px)]">
              <Sidebar.Items className="px-4">
                <Sidebar.ItemGroup className="sidebar-nav">
                  {SidebarContent.map((item, index) => (
                    <React.Fragment key={index}>

                      {/* Encabezado de sección */}
                      <div className="mt-5 mb-2 px-3 first:mt-2">
                        <div className="flex items-center gap-2">

                          {/* Acento lateral */}
                          <span className="h-4 w-1 rounded-full bg-primary shrink-0 hide-menu" />

                          <h5 className="text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 hide-menu">
                            {item.heading}
                          </h5>

                        </div>
                      </div>

                      {/* Indicador cuando el menú está colapsado */}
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
                  <div className="h-10" />
                </Sidebar.ItemGroup>
              </Sidebar.Items>
            </SimpleBar>
          </Sidebar>
        </div>
    </>
  );
};

export default MobileSidebar;
