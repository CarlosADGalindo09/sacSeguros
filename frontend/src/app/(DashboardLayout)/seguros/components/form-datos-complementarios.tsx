"use client";
import React, { useState } from "react";
import { Button, Modal, TextInput } from "flowbite-react";
import { Icon } from "@/lib/iconos";
import { useHomeStore } from "@/app/(DashboardLayout)/home/context";
import { useSeguroStore } from "../context";
import { tipoDataSeguro } from "../type/type-seguro";

interface FormDatosComplementariosProps {
  seguro: tipoDataSeguro;
  onClose: () => void;
}

type Campo = { nombre: keyof tipoDataSeguro; etiqueta: string; maximo: number };

//DATOS QUE SOLO SE GUARDAN EN SAC: NO SE MANDAN A SAFELINK, NO CAMBIAN EL TIPO DE SEGURO NI EL CALCULO
const CAMPOS_CONTENEDOR: Campo[] = [
  { nombre: "nomBeneficiarioDosSeg", etiqueta: "Segundo beneficiario", maximo: 65 },
];

const CAMPOS_CARGA: Campo[] = [
  ...CAMPOS_CONTENEDOR,
  { nombre: "placasSeg", etiqueta: "Placas", maximo: 25 },
  { nombre: "marcaSeg", etiqueta: "Marca", maximo: 25 },
  { nombre: "colorSeg", etiqueta: "Color", maximo: 25 },
  { nombre: "serieSeg", etiqueta: "Serie", maximo: 25 },
  { nombre: "modeloSeg", etiqueta: "Modelo", maximo: 25 },
  { nombre: "motorSeg", etiqueta: "Motor", maximo: 35 },
  { nombre: "nomChoferSeg", etiqueta: "Nombre del chofer", maximo: 65 },
];

//EDICION DE UN SEGURO YA CERTIFICADO: SOLO LOS DATOS QUE NO AFECTAN LA POLIZA NI LOS IMPORTES
export default function FormDatosComplementarios({ seguro, onClose }: FormDatosComplementariosProps) {
  const updateDatosComplementarios = useSeguroStore((s) => s.updateDatosComplementarios);
  const loading = useHomeStore((s) => s.loading);

  const campos = Number(seguro.idTipoSolicitudSeg) === 18018 ? CAMPOS_CONTENEDOR : CAMPOS_CARGA;

  const [valores, setValores] = useState<Record<string, string>>(() =>
    Object.fromEntries(campos.map(({ nombre }) => [nombre, String(seguro[nombre] ?? "")]))
  );

  const handleGuardar = async () => {
    const datos = Object.fromEntries(Object.entries(valores).map(([campo, valor]) => [campo, valor.trim()]));
    if (await updateDatosComplementarios(Number(seguro.idSeguro), datos)) {
      onClose();
    }
  };

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3">
        <p className="text-sm font-semibold text-gray-900">Certificado {seguro.numOperacionSafelinkSeg ?? ""}</p>
        <p className="text-xs text-gray-500">{seguro.nomCliente}</p>
      </div>

      <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
        <Icon icon="solar:info-circle-outline" width={20} className="mt-0.5 shrink-0" />
        <p>
          El seguro ya está certificado. Solo se pueden corregir los datos que no cambian la póliza ni los importes.
          Los cambios se guardan en SAC; el certificado de Safelink no se modifica.
        </p>
      </div>

      <div className="grid grid-cols-12 gap-4">
        {campos.map(({ nombre, etiqueta, maximo }) => (
          <div key={nombre} className={nombre === "nomBeneficiarioDosSeg" || nombre === "nomChoferSeg" ? "col-span-12" : "col-span-12 md:col-span-6"}>
            <label htmlFor={nombre} className="mb-2 block text-sm font-medium text-gray-700">
              {etiqueta}:
            </label>
            <TextInput
              id={nombre}
              name={nombre}
              type="text"
              maxLength={maximo}
              value={valores[nombre]}
              onChange={(e) => setValores((previos) => ({ ...previos, [nombre]: e.target.value.toUpperCase() }))}
            />
          </div>
        ))}
      </div>

      <Modal.Footer className="-mx-6 -mb-6 justify-end gap-2 border-t border-gray-200 bg-white px-6 py-4">
        <Button color="gray" onClick={onClose}>
          Cancelar
        </Button>
        <Button color="primary" onClick={handleGuardar} disabled={loading}>
          <Icon icon="solar:diskette-outline" width={18} className="me-2" />
          Guardar
        </Button>
      </Modal.Footer>
    </div>
  );
}
