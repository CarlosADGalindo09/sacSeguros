"use client";
import Image from "next/image";
import React from "react";
import Bgimg from "/public/images/logos/logoSacAuth.png";
import { Button } from "flowbite-react";

const LeftSidebarPart = () => {
  return (
    <>

      <div className="xl:col-span-4 lg:col-span-4 col-span-12 bg-dark lg:block hidden relative overflow-hidden bg-[url('/images/login/fondo.jpg')] bg-cover bg-center">

<div className="flex h-screen flex-col items-center justify-center px-6 text-center">

  {/* Etiqueta superior */}
  <div className="mb-2 flex items-center gap-3">
    <span className="h-px w-10 bg-white/50" />

    <span className="text-[11px] font-semibold uppercase tracking-[0.35em] text-white/85">
      Seguros & Logística internacional
    </span>

    <span className="h-px w-10 bg-white/50" />
  </div>

  {/* Título */}
  <h2 className="text-white text-[40px] font-extrabold leading-[1.08] tracking-[-0.02em] sm:text-[50px] lg:text-[56px] drop-shadow-[0_4px_10px_rgba(0,0,0,0.55)]">

    <span className="font-extrabold">
      S  A  C
    </span>

  </h2>

  {/* Separador */}
  <div className="my-6 flex items-center gap-3">
    <div className="h-[2px] w-10 bg-[rgb(244,114,36)]" />
    <div className="h-[5px] w-[5px] rounded-full bg-[rgb(244,114,36)]" />
    <div className="h-[2px] w-10 bg-[rgb(244,114,36)]" />
  </div>

  {/* Descripción */}
  <p className="max-w-[600px] text-[16px] font-normal leading-[1.8] text-white/90 sm:text-[18px] drop-shadow-[0_2px_6px_rgba(0,0,0,0.5)]">

    Protección especializada para

    <span className="mx-1 font-semibold text-white">
      carga, contenedores
    </span>

    y

    <span className="mx-1 font-semibold text-white">
      operaciones logísticas internacionales.
    </span>

  </p>

  {/* Texto inferior */}
  <div className="mt-8">
    <span className="text-[11px] font-medium uppercase tracking-[0.25em] text-white/60">
      Seguridad que acompaña cada operación
    </span>
  </div>

</div>
      </div>
      
    </>
  );
};

export default LeftSidebarPart;
