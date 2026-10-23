import React from "react";
import LeftSidebarPart from "../LeftSidebarPart";
import AuthResetPassword from "../authforms/AuthResetPassword";
import { Button } from "flowbite-react";
import Link from "next/link";
import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "SAC - Seguros",
  description: "Restablecer contraseña",
};

//PAGINA A LA QUE LLEGA EL USUARIO DESDE EL ENLACE DEL CORREO DE RECUPERACION DE CONTRASEÑA
const ResetPassword = () => {
  return (
    <>
      <div className="relative overflow-hidden h-screen">
        <div className="grid grid-cols-12 gap-3 h-screen bg-white dark:bg-darkgray">
          <LeftSidebarPart />

          <div className="xl:col-span-8 lg:col-span-8 col-span-12 bg-slate-50 dark:bg-darkgray">
            <div className="flex h-screen items-center justify-center px-6">
              <div className="w-full max-w-md">

                <div className="bg-white dark:bg-dark rounded-3xl shadow-xl border border-gray-100 dark:border-gray-800 p-8">

                  <div className="text-center mb-8">

                    <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-[#005897]/10 flex items-center justify-center">
                      🔑
                    </div>

                    <h3 className="text-3xl font-bold text-gray-900 dark:text-white mb-3">
                      Nueva contraseña
                    </h3>

                    <p className="text-sm text-gray-500 leading-relaxed">
                      Captura la nueva contraseña para tu cuenta.
                    </p>

                  </div>

                  <AuthResetPassword />

                  <Button
                    as={Link}
                    href="/auth/login"
                    className="
                      w-full
                      mt-4
                      h-12
                      rounded-xl
                      bg-slate-800
                      hover:bg-slate-900
                      text-white
                      font-medium
                      transition-all
                      duration-200
                    "
                  >
                    Regresar al inicio de sesión
                  </Button>

                </div>

              </div>
            </div>
          </div>

        </div>
      </div>
    </>
  );
};

export default ResetPassword;
