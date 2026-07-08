"use client";
import Image from "next/image";
import React from "react";
import Bgimg from "/public/images/logos/logoSacAuth.png";
import { Button } from "flowbite-react";

const LeftSidebarPart = () => {
  return (
    <>

      <div className="xl:col-span-4 lg:col-span-4 col-span-12 bg-dark lg:block hidden relative overflow-hidden bg-[url('/images/login/fondo.jpg')] bg-cover bg-center">
        <div className="flex flex-col justify-center items-center h-screen">
          <h2 className="text-white text-[30px] font-bold leading-[normal] text-center">
            Bienvenido a
            <br />
            SAC - Seguros
          </h2>
          <p className="opacity-75 text-white my-4 text-base font-medium text-center">
            Asesores en materia de Seguros y Fianzas.
          </p>
        </div>
      </div>
      
    </>
  );
};

export default LeftSidebarPart;
