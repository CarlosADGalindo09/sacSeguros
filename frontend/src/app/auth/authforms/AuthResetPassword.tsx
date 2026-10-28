"use client";
import { Alert, Button, Label, Spinner, TextInput } from "flowbite-react";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import { Icon } from "@iconify/react/dist/iconify.js";
import { useForgotPassStore } from "../context/forgotPassIndex";
import LoadingModal from "@/app/components/modal-loading/modal-loading";
import RequisitosPassword from "@/app/components/requisitos-password/requisitos-password";
import { LONGITUD_MAXIMA_PASSWORD as LONGITUD_MAXIMA, validarPassword } from "@/lib/password";
import { useEnfocarError } from "@/hooks/useEnfocarError";

type EstadoEnlace = "validando" | "valido" | "invalido" | "actualizado";

//FORMULARIO AL QUE LLEGA EL USUARIO DESDE EL ENLACE DEL CORREO DE RECUPERACION
const AuthResetPassword = () => {
  const { validarEnlace, restablecerPassword, alert, clearAlert, loading } = useForgotPassStore();

  const [token, setToken] = useState("");
  const [estado, setEstado] = useState<EstadoEnlace>("validando");
  const [mensajeEnlace, setMensajeEnlace] = useState("");
  const [passwordU, setPasswordU] = useState("");
  const [confirmacion, setConfirmacion] = useState("");
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [errores, setErrores] = useState<{ passwordU?: string; confirmacion?: string }>({});

  useEnfocarError(errores);

  //SE LEE EL TOKEN DE LA URL Y SE VALIDA AL ABRIR LA PAGINA PARA AVISAR DE INMEDIATO SI YA NO SIRVE
  useEffect(() => {
    const tokenUrl = new URLSearchParams(window.location.search).get("token") ?? "";
    setToken(tokenUrl);

    if (!tokenUrl) {
      setMensajeEnlace("El enlace no es válido. Solicita uno nuevo.");
      setEstado("invalido");
      return;
    }

    let cancelado = false;
    validarEnlace(tokenUrl).then((mensaje) => {
      if (cancelado) return;
      setMensajeEnlace(mensaje ?? "");
      setEstado(mensaje ? "invalido" : "valido");
    });

    return () => {
      cancelado = true;
    };
  }, [validarEnlace]);

  useEffect(() => {
    if (!alert) return;
    const timer = setTimeout(() => clearAlert(), 6000);
    return () => clearTimeout(timer);
  }, [alert, clearAlert]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const errorPassword = validarPassword(passwordU);

    if (errorPassword) {
      setErrores({ passwordU: errorPassword });
      return;
    }

    if (passwordU !== confirmacion) {
      setErrores({ confirmacion: "Las contraseñas no coinciden" });
      return;
    }

    setErrores({});

    if (await restablecerPassword(token, passwordU)) {
      setEstado("actualizado");
    }
  };

  if (estado === "validando") {
    return (
      <div className="flex justify-center py-8">
        <Spinner size="lg" />
      </div>
    );
  }

  if (estado === "invalido" || estado === "actualizado") {
    const actualizado = estado === "actualizado";
    return (
      <div className="space-y-4">
        <Alert
          color={actualizado ? "lightsuccess" : "lighterror"}
          icon={() => (
            <Icon icon={actualizado ? "solar:verified-check-bold" : "solar:info-circle-outline"} className="me-3" height={20} />
          )}
        >
          {actualizado ? "Tu contraseña se actualizó correctamente. Ya puedes iniciar sesión." : mensajeEnlace}
        </Alert>

        <Button as={Link} href={actualizado ? "/auth/login" : "/auth/forgot-password"} color="primary" className="w-full">
          {actualizado ? "Iniciar sesión" : "Solicitar un nuevo enlace"}
        </Button>
      </div>
    );
  }

  return (
    <>
      <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
        <div>
          <div className="mb-2 block">
            <Label htmlFor="passwordU" value="Nueva contraseña" />
          </div>
          <TextInput
            id="passwordU"
            name="passwordU"
            type={mostrarPassword ? "text" : "password"}
            autoComplete="new-password"
            sizing="md"
            className="form-control"
            value={passwordU}
            maxLength={LONGITUD_MAXIMA}
            onChange={(e) => setPasswordU(e.target.value.replace(/\s/g, ""))}
          />
          <RequisitosPassword password={passwordU} />
          {errores.passwordU && <span className="mt-1 block text-sm text-red-500">{errores.passwordU}</span>}
        </div>

        <div>
          <div className="mb-2 block">
            <Label htmlFor="confirmacion" value="Confirmar contraseña" />
          </div>
          <TextInput
            id="confirmacion"
            name="confirmacion"
            type={mostrarPassword ? "text" : "password"}
            autoComplete="new-password"
            sizing="md"
            className="form-control"
            value={confirmacion}
            maxLength={LONGITUD_MAXIMA}
            onChange={(e) => setConfirmacion(e.target.value.replace(/\s/g, ""))}
          />
          {errores.confirmacion && <span className="mt-1 block text-sm text-red-500">{errores.confirmacion}</span>}
        </div>

        <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-600">
          <input type="checkbox" checked={mostrarPassword} onChange={(e) => setMostrarPassword(e.target.checked)} />
          Mostrar contraseña
        </label>

        <Button color={"primary"} type="submit" className="w-full" disabled={loading}>
          Guardar contraseña
        </Button>
      </form>

      {alert && (
        <Alert
          color={alert.type}
          rounded
          className="fixed mx-auto start-0 end-0 top-3 w-fit z-50"
          icon={() => <Icon icon={alert.icon} className="text-green" height={25} />}
        >
          <span className="ms-2 font-medium">{alert.message}</span>
        </Alert>
      )}

      <LoadingModal loading={loading} />
    </>
  );
};

export default AuthResetPassword;
