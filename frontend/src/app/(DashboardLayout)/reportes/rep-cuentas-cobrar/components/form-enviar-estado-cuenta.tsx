"use client";
import React, { useState } from "react";
import { Button, Modal } from "flowbite-react";
import { Icon } from "@/lib/iconos";
import { useHomeStore } from "@/app/(DashboardLayout)/home/context";
import { formatearComoPesos } from "@/app/api/globalFetcher";
import DestinatariosCorreo from "@/app/components/destinatarios-correo/destinatarios-correo";
import { useCuentaCobrarStore } from "../context";
import { tipoDataCuentaCobrar } from "../type/type-cuenta-cobrar";

interface FormEnviarEstadoCuentaProps {
  cuenta: tipoDataCuentaCobrar;
  onClose: () => void;
}

//MANDA EL ESTADO DE CUENTA AL CORREO DEL CLIENTE Y A LOS CORREOS QUE SE AGREGUEN
export default function FormEnviarEstadoCuenta({ cuenta, onClose }: FormEnviarEstadoCuentaProps) {
  const enviarEstadoCuenta = useCuentaCobrarStore((s) => s.enviarEstadoCuenta);
  const loading = useHomeStore((s) => s.loading);

  const [correosAdicionales, setCorreosAdicionales] = useState<string[]>([]);
  const [pendiente, setPendiente] = useState("");
  const [error, setError] = useState("");

  const handleEnviar = async () => {
    //SI QUEDO UN CORREO ESCRITO SIN AGREGAR, SE AVISA PARA NO PERDERLO
    if (pendiente) {
      setError("Da clic en Agregar para incluir el correo que escribiste");
      return;
    }

    if (!cuenta.correoC?.trim() && correosAdicionales.length === 0) {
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

      <DestinatariosCorreo
        correoPrincipal={cuenta.correoC}
        adicionales={correosAdicionales}
        onChange={(correos) => { setCorreosAdicionales(correos); setError(""); }}
        onPendienteChange={(valor) => { setPendiente(valor); setError(""); }}
        error={error}
      />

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
