"use client";
import React, { useState } from "react";
import { Button, Modal, TextInput } from "flowbite-react";
import { Icon } from "@iconify/react/dist/iconify.js";
import { useHomeStore } from "@/app/(DashboardLayout)/home/context";
import { formatearComoPesos } from "@/app/api/globalFetcher";
import { useCuentaCobrarStore } from "../context";
import { tipoDataCuentaCobrar } from "../type/type-cuenta-cobrar";

const MAXIMO_CORREOS = 20;
const PATRON_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface FormEnviarEstadoCuentaProps {
  cuenta: tipoDataCuentaCobrar;
  onClose: () => void;
}

//MANDA EL ESTADO DE CUENTA AL CORREO DEL CLIENTE Y A LOS CORREOS QUE SE AGREGUEN
export default function FormEnviarEstadoCuenta({ cuenta, onClose }: FormEnviarEstadoCuentaProps) {
  const { enviarEstadoCuenta } = useCuentaCobrarStore();
  const { loading } = useHomeStore();

  const [correo, setCorreo] = useState("");
  const [correosAdicionales, setCorreosAdicionales] = useState<string[]>([]);
  const [error, setError] = useState("");

  const correoCliente = (cuenta.correoC ?? "").trim().toLowerCase();

  const agregarCorreo = () => {
    const nuevo = correo.trim().toLowerCase();

    if (!nuevo) return;

    if (!PATRON_CORREO.test(nuevo)) {
      setError("El correo no es válido");
      return;
    }

    if (nuevo === correoCliente || correosAdicionales.includes(nuevo)) {
      setError("El correo ya está en la lista");
      return;
    }

    if (correosAdicionales.length >= MAXIMO_CORREOS) {
      setError(`Puedes agregar máximo ${MAXIMO_CORREOS} correos`);
      return;
    }

    setCorreosAdicionales((actuales) => [...actuales, nuevo]);
    setCorreo("");
    setError("");
  };

  //ENTER AGREGA EL CORREO EN LUGAR DE ENVIAR EL FORMULARIO
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      agregarCorreo();
    }
  };

  const handleEnviar = async () => {
    //SI QUEDO UN CORREO ESCRITO SIN AGREGAR, SE AVISA PARA NO PERDERLO
    if (correo.trim()) {
      setError("Da clic en Agregar para incluir el correo que escribiste");
      return;
    }

    if (!correoCliente && correosAdicionales.length === 0) {
      setError("El cliente no tiene correo registrado, agrega al menos un correo");
      return;
    }

    if (await enviarEstadoCuenta(cuenta.idCliente, correosAdicionales)) {
      onClose();
    }
  };

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3">
        <p className="text-sm font-semibold text-gray-900">{cuenta.nomCliente}</p>
        <p className="text-xs text-gray-500">
          {cuenta.facturasPendientes} {cuenta.facturasPendientes === 1 ? "factura pendiente" : "facturas pendientes"} · {formatearComoPesos(cuenta.montoPendiente)} (con IVA)
        </p>
      </div>

      <div>
        <p className="mb-2 text-sm font-medium text-gray-700">Destinatarios</p>
        <div className="flex flex-wrap gap-2">
          {correoCliente ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary" title="Correo del cliente">
              <Icon icon="solar:user-outline" width={14} />
              {correoCliente}
            </span>
          ) : (
            <span className="text-xs text-amber-700">El cliente no tiene correo registrado.</span>
          )}

          {correosAdicionales.map((adicional) => (
            <span key={adicional} className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700">
              {adicional}
              <button
                type="button"
                onClick={() => setCorreosAdicionales((actuales) => actuales.filter((item) => item !== adicional))}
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
            onChange={(e) => {
              setCorreo(e.target.value);
              setError("");
            }}
            onKeyDown={handleKeyDown}
          />
          <Button type="button" color="light" onClick={agregarCorreo}>
            Agregar
          </Button>
        </div>
        {error && <span className="mt-1 block text-sm text-red-500">{error}</span>}
      </div>

      <Modal.Footer className="-mx-6 -mb-6 justify-end gap-2 border-t border-gray-200 bg-white px-6 py-4">
        <Button color="gray" onClick={onClose}>
          Cancelar
        </Button>
        <Button color="primary" onClick={handleEnviar} disabled={loading}>
          <Icon icon="solar:letter-outline" width={18} className="me-2" />
          Enviar estado de cuenta
        </Button>
      </Modal.Footer>
    </div>
  );
}
