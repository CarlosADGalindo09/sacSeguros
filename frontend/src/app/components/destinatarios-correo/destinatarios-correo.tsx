"use client";
import React, { useMemo, useState } from "react";
import { Button, TextInput } from "flowbite-react";
import { Icon } from "@iconify/react/dist/iconify.js";
import { useEnfocarError } from "@/hooks/useEnfocarError";

export const MAXIMO_CORREOS_ADICIONALES = 20;
const PATRON_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface DestinatariosCorreoProps {
  //CORREO FIJO (EL DEL CLIENTE); null SI NO TIENE
  correoPrincipal: string | null | undefined;
  adicionales: string[];
  onChange: (adicionales: string[]) => void;
  //EL FORMULARIO LO USA PARA AVISAR QUE QUEDO UN CORREO ESCRITO SIN AGREGAR
  onPendienteChange?: (pendiente: string) => void;
  error?: string;
}

//CORREO DEL CLIENTE MAS LOS CORREOS QUE SE AGREGUEN (MISMO DISEÑO EN CUENTAS POR COBRAR Y EN SEGUROS)
export default function DestinatariosCorreo({ correoPrincipal, adicionales, onChange, onPendienteChange, error }: DestinatariosCorreoProps) {
  const [correo, setCorreo] = useState("");
  const [errorLocal, setErrorLocal] = useState("");

  //AL HABER UN ERROR SE ENFOCA EL CAMPO PARA CORREGIRLO
  const errores = useMemo(() => ({ correoAdicionalErr: error || errorLocal }), [error, errorLocal]);
  useEnfocarError(errores);

  const principal = (correoPrincipal ?? "").trim().toLowerCase();

  const cambiarCorreo = (valor: string) => {
    setCorreo(valor);
    setErrorLocal("");
    onPendienteChange?.(valor.trim());
  };

  const agregarCorreo = () => {
    const nuevo = correo.trim().toLowerCase();

    if (!nuevo) return;

    if (!PATRON_CORREO.test(nuevo)) {
      setErrorLocal("El correo no es válido");
      return;
    }

    if (nuevo === principal || adicionales.includes(nuevo)) {
      setErrorLocal("El correo ya está en la lista");
      return;
    }

    if (adicionales.length >= MAXIMO_CORREOS_ADICIONALES) {
      setErrorLocal(`Puedes agregar máximo ${MAXIMO_CORREOS_ADICIONALES} correos`);
      return;
    }

    onChange([...adicionales, nuevo]);
    cambiarCorreo("");
  };

  //ENTER O COMA AGREGAN EL CORREO EN LUGAR DE ENVIAR EL FORMULARIO
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      agregarCorreo();
    }
  };

  const mensajeError = errorLocal || error;

  return (
    <div className="space-y-5">
      <div>
        <p className="mb-2 text-sm font-medium text-gray-700">Destinatarios</p>
        <div className="flex flex-wrap gap-2">
          {principal ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary" title="Correo del cliente">
              <Icon icon="solar:user-outline" width={14} />
              {principal}
            </span>
          ) : (
            <span className="text-xs text-amber-700">El cliente no tiene correo registrado.</span>
          )}

          {adicionales.map((adicional) => (
            <span key={adicional} className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700">
              {adicional}
              <button
                type="button"
                onClick={() => onChange(adicionales.filter((item) => item !== adicional))}
                className="text-gray-400 hover:text-red-500"
                title="Quitar"
              >
                <Icon icon="solar:close-circle-bold" width={16} />
              </button>
            </span>
          ))}
        </div>
      </div>

      <div>
        <label htmlFor="correoAdicional" className="mb-2 block text-sm font-medium text-gray-700">
          Agregar otro correo
        </label>
        <div className="flex gap-2">
          <TextInput
            id="correoAdicional"
            type="email"
            className="form-control flex-1"
            placeholder="correo@empresa.com"
            value={correo}
            onChange={(e) => cambiarCorreo(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <Button type="button" color="light" onClick={agregarCorreo}>
            Agregar
          </Button>
        </div>
        {mensajeError && <span className="mt-1 block text-sm text-red-500">{mensajeError}</span>}
      </div>
    </div>
  );
}
