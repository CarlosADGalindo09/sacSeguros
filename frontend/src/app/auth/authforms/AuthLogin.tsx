'use client';
import { Alert, Button, Checkbox, Label, TextInput } from "flowbite-react";
import PasswordInput from "@/app/components/password-input/password-input";
import Link from "next/link";
import React,{ useEffect, useState } from "react";
import axios from "axios";
import { Icon } from "@iconify/react/dist/iconify.js";
import { useSessionStore } from "../context"; 
import { host } from '@/app/(DashboardLayout)/host.constants';
import { getErrorMessage } from "@/lib/http";
import { useEnfocarError } from "@/hooks/useEnfocarError";

//SOLO SE GUARDA EL CORREO: LA CONTRASEÑA LA RECUERDA EL GESTOR DE CONTRASEÑAS DEL NAVEGADOR
//(GUARDARLA EN localStorage LA DEJARIA EXPUESTA A CUALQUIER SCRIPT DE LA PAGINA)
const CLAVE_CORREO_RECORDADO = "sac_correo_recordado";

const leerCorreoRecordado = (): string => {
  try {
    return localStorage.getItem(CLAVE_CORREO_RECORDADO) ?? "";
  } catch {
    return "";
  }
};

const guardarCorreoRecordado = (correo: string | null) => {
  try {
    if (correo) {
      localStorage.setItem(CLAVE_CORREO_RECORDADO, correo);
    } else {
      localStorage.removeItem(CLAVE_CORREO_RECORDADO);
    }
  } catch {
    //NAVEGADOR SIN ACCESO A localStorage (MODO PRIVADO): SOLO NO SE RECUERDA
  }
};

const AuthLogin = () => {
  const [error, setError] = useState("");
  const [errorMessages, setErrorMessages] = useState({ correoUErr: "", passwordUErr: "" });
  //AL HABER UN ERROR SE ENFOCA EL CAMPO PARA CORREGIRLO
  useEnfocarError(errorMessages);
  const [isLoading, setIsLoading] = useState(false);
  
  const {login}=useSessionStore();

  const [avisoSesion, setAvisoSesion] = useState(false);
  const [recordarme, setRecordarme] = useState(false);

  //SI SE LLEGO AL LOGIN PORQUE EL SERVIDOR CERRO LA SESION (TOKEN EXPIRADO O USUARIO DESACTIVADO)
  useEffect(() => {
    setAvisoSesion(new URLSearchParams(window.location.search).get("sesion") === "finalizada");

    //SE LLENA EL CORREO SI EL USUARIO MARCO "RECORDARME" LA VEZ ANTERIOR
    const correoRecordado = leerCorreoRecordado();
    if (correoRecordado) {
      setRecordarme(true);
      setCredenciales((actuales) => ({ ...actuales, correoU: correoRecordado }));
    }
  }, []);

  const [credenciales,setCredenciales]=useState({
    correoU:'',
    passwordU:'' 
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>)=>{
    setCredenciales({
      ...credenciales,
      [e.target.name]:e.target.value
    })
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (isLoading) return;

    if (!credenciales.correoU.trim()) {
      setError("Captura tu correo electrónico");
      setErrorMessages({ correoUErr: "Campo obligatorio", passwordUErr: "" });
      return;
    }

    if (!credenciales.passwordU) {
      setError("Captura tu contraseña");
      setErrorMessages({ correoUErr: "", passwordUErr: "Campo obligatorio" });
      return;
    }

    setErrorMessages({ correoUErr: "", passwordUErr: "" });
    setIsLoading(true);
    setError("");

    try {
      const response = await axios.post(`${host.secret}/auth/login`, credenciales, { withCredentials: true });

      login(response.data);

      guardarCorreoRecordado(recordarme ? credenciales.correoU.trim().toLowerCase() : null);

      //NAVEGACION COMPLETA (NO router.push): ASI EL MIDDLEWARE YA RECIBE LA COOKIE NUEVA Y NO SE
      //REUTILIZA LA CACHE DEL ROUTER (QUE GUARDABA LA REDIRECCION A /auth/login DE ANTES DE INICIAR SESION).
      //ESTO ERA LO QUE OBLIGABA A REFRESCAR E INICIAR SESION DOS VECES EN PRODUCCION
      window.location.replace("/");

    } catch (error) {
      setError(getErrorMessage(error, "Correo o contraseña incorrectos"));
      setIsLoading(false);
    } 
  };

  return (
    <>
      {avisoSesion && !error ? (
        <div className="mt-4">
          <Alert
            color={"lightwarning"}
            icon={() => (
              <Icon
                icon="solar:info-circle-outline"
                className="me-3"
                height={20}
              />
            )}
          >
            Tu sesión finalizó. Si tu usuario fue desactivado, contacta al administrador.
          </Alert>
        </div>
      ) : null}
      {error ? (
        <div className="mt-4">
          <Alert
            color={"lighterror"}
            icon={() => (
              <Icon
                icon="solar:info-circle-outline"
                className="me-3"
                height={20}
              />
            )}
          >
            {error}
          </Alert>
        </div>
      ) : (
        ""
      )}
      <form onSubmit={handleSubmit} className="mt-8 space-y-5" method="post">

        {/* Correo */}
        <div>
          <div className="mb-2 block">
            <Label
              htmlFor="correoU"
              value="Correo electrónico"
              className="font-medium"
            />
          </div>

          <TextInput
            id="correoU"
            name="correoU"
            type="email"
            autoComplete="username"
            sizing="lg"
            className="form-control"
            placeholder="nombre@empresa.com"
            value={credenciales.correoU}
            onChange={handleChange}
          />
        </div>

        {/* Contraseña */}
        <div>
          <div className="mb-2 block">
            <Label
              htmlFor="passwordU"
              value="Contraseña"
              className="font-medium"
            />
          </div>

          <PasswordInput
            id="passwordU"
            name="passwordU"
            autoComplete="current-password"
            sizing="lg"
            className="form-control"
            placeholder="Ingresa tu contraseña"
            value={credenciales.passwordU}
            onChange={handleChange}
          />
        </div>

        {/* Opciones */}
        <div className="flex items-center justify-between pt-1">
          <div className="flex items-center gap-2">
            <Checkbox
              id="recordarme"
              className="checkbox"
              checked={recordarme}
              onChange={(e) => setRecordarme(e.target.checked)}
            />

            <Label
              htmlFor="recordarme"
              className="cursor-pointer text-sm text-gray-600 dark:text-gray-300"
            >
              Recordarme
            </Label>
          </div>

          <Link
            href="/auth/forgot-password"
            className="text-sm font-medium text-[#005897] hover:text-[#f47224] transition-colors"
          >
            ¿Olvidaste tu contraseña?
          </Link>
        </div>

        {/* Botón */}
        <Button
          color="primary"
          type="submit"
          disabled={isLoading}
          className="
            w-full
            h-12
            rounded-xl
            font-semibold
            shadow-md
            transition-all
            duration-200
            hover:shadow-lg
            disabled:opacity-70
          "
          style={{
            cursor: isLoading ? "not-allowed" : "pointer"
          }}
        >
          {isLoading ? (
            <div className="flex items-center justify-center gap-2">
              <svg
                className="w-4 h-4 animate-spin"
                viewBox="0 0 24 24"
                fill="none"
              >
                <circle
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                  opacity="0.25"
                />
                <path
                  d="M22 12a10 10 0 00-10-10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
              </svg>

              <span>Accediendo...</span>
            </div>
          ) : (
            "Iniciar sesión"
          )}
        </Button>

      </form>
    </>
  );
};

export default AuthLogin;
