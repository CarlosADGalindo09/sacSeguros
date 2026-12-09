"use client";
import React from "react";
import { Button, Modal } from "flowbite-react";
import { Icon } from "@iconify/react";
import ModalHeader from "@/app/components/modal-header/modal-header";
import { formatearComoPesos, formatearComoPesosTipoCambio } from "@/app/api/globalFetcher";
import { tipoDataSeguro } from "../type/type-seguro";

//EMPRESAS AUTORIZADAS PARA REALIZAR EL MONITOREO ESPECIALIZADO
const EMPRESAS_MONITOREO_ESPECIALIZADO = ["Numaris", "Assist Cargo", "AI 27", "Log Risk", "Over-haul"];

//MONTO MINIMO EN DOLARES (DEBE COINCIDIR CON EL BACKEND: seguros/utils/monitoreo-especializado.ts)
const MONTO_MINIMO_USD = 25000;

const formateadorDolares = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
});

interface ModalMonitoreoEspecializadoProps {
  seguro: tipoDataSeguro | null;
  onClose: () => void;
}

const Dato = ({ label, value }: { label: string; value: React.ReactNode }) => (
  <div className="rounded-lg border border-gray-200 bg-gray-50 px-4 py-3">
    <p className="text-xs font-medium uppercase tracking-wide text-gray-500">{label}</p>
    <p className="mt-1 text-sm font-semibold text-gray-800">{value || "-"}</p>
  </div>
);

//AVISO DE QUE UNA SOLICITUD DE CARGA NECESITA MONITOREO ESPECIALIZADO
const ModalMonitoreoEspecializado: React.FC<ModalMonitoreoEspecializadoProps> = ({ seguro, onClose }) => {
  const costoMxn = Number(seguro?.costoMercanciaMxnSeg) || 0;
  const tipoCambio = Number(seguro?.tipoCambioMxnSeg) || 0;
  const costoUsd = tipoCambio > 0 ? costoMxn / tipoCambio : 0;

  return (
    <Modal show={!!seguro} size="3xl" onClose={onClose}>
      <ModalHeader
        icon="mdi:alert-circle-outline"
        iconColor="rgb(220,38,38)"
        title="Monitoreo especializado requerido"
        description="La solicitud cumple con las condiciones para requerir monitoreo especializado."
      />
      <Modal.Body>
        <div className="space-y-5">
          <div className="flex gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            <Icon icon="mdi:alert-circle" className="mt-0.5 shrink-0" width={20} />
            <p>
              La solicitud con número de operación{" "}
              <strong>{seguro?.numOperacionSafelinkSeg || "SIN NÚMERO"}</strong> y número de seguridad{" "}
              <strong>{seguro?.numSeguridadSafelinkSeg || "SIN NÚMERO"}</strong> necesita{" "}
              <strong>monitoreo especializado</strong> por transportar{" "}
              <strong>{seguro?.nomComodity || "-"}</strong> con un valor igual o mayor a{" "}
              <strong>{formateadorDolares.format(MONTO_MINIMO_USD)} USD</strong>.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div className="md:col-span-2">
              <Dato label="Beneficiario" value={seguro?.nomBeneficiario} />
            </div>
            <Dato label="Comodity" value={seguro?.nomComodity} />
            <Dato label="Línea transportista" value={seguro?.nomTransportista} />
            <Dato
              label="Costo de la mercancía"
              value={
                <>
                  {formatearComoPesos(costoMxn)}
                  {costoUsd > 0 && (
                    <span className="ms-2 font-normal text-gray-500">({formateadorDolares.format(costoUsd)} USD)</span>
                  )}
                </>
              }
            />
            <Dato
              label="Tipo de cambio SafeLink del día"
              value={tipoCambio > 0 ? formatearComoPesosTipoCambio(tipoCambio) : "-"}
            />
          </div>

          <div>
            <p className="mb-2 text-sm font-semibold text-gray-800">
              Empresas autorizadas para realizar el monitoreo especializado:
            </p>
            <ul className="space-y-1.5">
              {EMPRESAS_MONITOREO_ESPECIALIZADO.map((empresa) => (
                <li key={empresa} className="flex items-center gap-2 text-sm text-gray-700">
                  <Icon icon="solar:check-circle-bold" className="text-primary" width={18} />
                  {empresa}
                </li>
              ))}
            </ul>
            <p className="mt-3 text-sm italic text-gray-600">
              O con un proveedor que cumpla con los requisitos enlistados en el comunicado.
            </p>
          </div>

          <div className="flex justify-end">
            <Button color="primary" onClick={onClose}>
              Entendido
            </Button>
          </div>
        </div>
      </Modal.Body>
    </Modal>
  );
};

export default ModalMonitoreoEspecializado;
