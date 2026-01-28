
import Image from "next/image";
import React from "react";
import ErrorImg from "/public/images/backgrounds/maintenance.svg";
import { Button } from "flowbite-react";
import Link from "next/link";
import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "SAC - Seguros",
  description: "Asesores en materia de Seguros y Fianzas.",
};
const Maintenance = () => {
  return (
    <>
      <div className="h-screen flex items-center  justify-center bg-white dark:bg-darkgray">
        <div className="text-center">
          <Image src={ErrorImg} alt="error"  className="mb-4"/>
            <h1 className="text-ld text-4xl mb-6">Modo mantenimiento!!!</h1>
            <h6 className="text-xl text-ld">El sitio web está en construcción. Vuelva más tarde.!</h6>
            <Button color={"primary"} as={Link} href="/" className="w-fit mt-6 mx-auto">
              Regresar
            </Button>
        </div>
      </div>
    </>
  );
};

export default Maintenance;
