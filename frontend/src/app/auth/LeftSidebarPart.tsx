"use client";
import Image from "next/image";
import React from "react";
import Bgimg from "/public/images/logos/logoSacAuth.png";
import { Button } from "flowbite-react";

const LeftSidebarPart = () => {
  return (
    <>
      <div className="circle-top"></div>
      <div>
        <Image src={Bgimg} alt="materilm" className="circle-bottom" />
      </div>
      <div className="flex justify-center h-screen items-center z-10 relative">
        <div className="xl:w-7/12 xl:px-0 px-6">
          <h2 className="text-white text-[30px] font-bold leading-[normal]">
            Bienvenido a
            <br></br>
            SAC - Seguros
          </h2>
          <p className="opacity-75 text-white my-4 text-base font-medium">
            Asesores en materia de Seguros y Fianzas.
          </p>
          {/* <Button className="mt-6" color={"primary"}>Learn More</Button> */}
        </div>
      </div>
    </>
  );
};

export default LeftSidebarPart;
