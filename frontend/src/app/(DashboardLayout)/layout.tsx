"use client";
import React, { useContext, useEffect } from "react";
import Sidebar from "./layout/vertical/sidebar/Sidebar";
import Header from "./layout/vertical/header/Header";
import { Customizer } from "./layout/shared/customizer/Customizer";
import { CustomizerContext } from "../context/CustomizerContext";
import { useSessionStore } from "../auth/context";
import { useHomeStore } from "./home/context";


export default function Layout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { activeLayout, isLayout } = useContext(CustomizerContext);
  const idUsuario = useSessionStore((state) => state.user?.idUsuario);
  const cargarCatalogos = useHomeStore((state) => state.cargarCatalogos);

  //LOS CATALOGOS GENERALES (USADOS SOBRE TODO EN SEGUROS) SE CARGAN AQUI PARA QUE EXISTAN EN CUALQUIER
  //PAGINA A LA QUE SE ENTRE, NO SOLO DESPUES DE PASAR POR INICIO. SOLO SE PIDEN SI NO ESTAN VIGENTES (30 MIN)
  useEffect(() => {
    if (idUsuario) {
      cargarCatalogos();
    }
  }, [idUsuario, cargarCatalogos]);
  return (
    <>
      <div className="flex w-full min-h-screen">
        <div className="page-wrapper flex w-full">
          {/* Header/sidebar */}
          {activeLayout == "vertical" ? <Sidebar /> : null}
          <div className="body-wrapper w-full bg-lightgray dark:bg-dark">
            {/* Top Header  */}
            {activeLayout == "horizontal" ? (
              <Header layoutType="horizontal" />
            ) : (
              <Header layoutType="vertical" />
            )}

            {/* Body Content  */}
            <div
              className={` ${
                isLayout == "full"
                  ? "w-full py-[30px] md:px-[30px] px-5"
                  : "container mx-auto py-[30px]"
              } ${activeLayout == "horizontal" ? "xl:mt-3" : ""}
              `}
            >
              {children}
            </div>
            {/* <Customizer /> */}
          </div>
        </div>

      </div>
    </>
    
  );
}
