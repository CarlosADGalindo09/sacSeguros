"use client";

import React, { useMemo, useState } from "react";
import { Combobox, ComboboxButton, ComboboxInput, ComboboxOption, ComboboxOptions } from "@headlessui/react";
import { Icon } from "@/lib/iconos";
import clsx from "clsx";
import { claseIcono, coincideBusqueda } from "@/app/components/tabla-sac/filtro-sac";
import { tipoDataBeneficiarioComision } from "../type/type-comisiones-pagar";

//CLAVE UNICA: LOS DISTRIBUIDORES Y COMISIONISTAS VIENEN DE TABLAS DIFERENTES Y SUS IDS SE PUEDEN REPETIR
export const claveBeneficiario = (beneficiario: { tipo: string; id: number }) => `${beneficiario.tipo}-${beneficiario.id}`;

const OPCION_TODOS = "__todos__";

const ETIQUETA_TIPO: Record<tipoDataBeneficiarioComision["tipo"], { texto: string; clase: string }> = {
  distribuidor: { texto: "Distribuidor", clase: "bg-blue-100 text-blue-700" },
  comisionista: { texto: "Comisionista", clase: "bg-amber-100 text-amber-700" },
};

export function EtiquetaTipoBeneficiario({ tipo }: { tipo: tipoDataBeneficiarioComision["tipo"] }) {
  return (
    <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${ETIQUETA_TIPO[tipo].clase}`}>
      {ETIQUETA_TIPO[tipo].texto}
    </span>
  );
}

interface ComboBeneficiariosProps {
  beneficiarios: tipoDataBeneficiarioComision[];
  //CLAVES (claveBeneficiario) SELECCIONADAS
  seleccionados: string[];
  onChange: (claves: string[]) => void;
  mensajeSinBeneficiarios?: string;
}

//COMBOBOX CON BUSQUEDA POR TEXTO; PERMITE ELEGIR UNO, VARIOS O TODOS LOS DISTRIBUIDORES Y COMISIONISTAS
export function ComboBeneficiarios({ beneficiarios, seleccionados, onChange, mensajeSinBeneficiarios = "No hay distribuidores ni comisionistas activos." }: ComboBeneficiariosProps) {
  const [query, setQuery] = useState("");

  const filtrados = useMemo(
    () => beneficiarios.filter((beneficiario) => coincideBusqueda(query, [beneficiario.nombre, ETIQUETA_TIPO[beneficiario.tipo].texto])),
    [beneficiarios, query],
  );

  const todosSeleccionados = beneficiarios.length > 0 && seleccionados.length === beneficiarios.length;

  const seleccionar = (claves: string[]) => {
    if (claves.includes(OPCION_TODOS)) {
      onChange(todosSeleccionados ? [] : beneficiarios.map(claveBeneficiario));
      return;
    }
    onChange(claves);
  };

  const quitar = (clave: string) => onChange(seleccionados.filter((actual) => actual !== clave));

  const textoSeleccion =
    seleccionados.length === 0
      ? ""
      : todosSeleccionados
        ? "Todos los distribuidores y comisionistas"
        : `${seleccionados.length} seleccionado${seleccionados.length === 1 ? "" : "s"}`;

  const seleccionadosDetalle = beneficiarios.filter((beneficiario) => seleccionados.includes(claveBeneficiario(beneficiario)));

  return (
    <div>
      <Combobox multiple value={seleccionados} onChange={seleccionar} onClose={() => setQuery("")} immediate>
        <div className="relative">
          <Icon icon="solar:users-group-rounded-outline" className={claseIcono} />
          <ComboboxInput
            id="beneficiariosComision"
            className="form-control-input !pl-10 !pr-10 w-full"
            placeholder={textoSeleccion || "Buscar distribuidor o comisionista"}
            //AL ELEGIR SE CONSERVA EL TEXTO BUSCADO PARA SEGUIR SELECCIONANDO; AL CERRAR SE LIMPIA
            displayValue={() => query}
            onChange={(event) => setQuery(event.target.value)}
            autoComplete="off"
          />
          <ComboboxButton className="group absolute inset-y-0 right-0 z-[1] px-3">
            <Icon icon="solar:alt-arrow-down-outline" height={20} className="text-gray-500 group-hover:text-primary" />
          </ComboboxButton>
        </div>

        <ComboboxOptions
          anchor="bottom"
          transition
          className={clsx(
            "z-50 mt-1 max-h-72 w-[var(--input-width)] overflow-auto rounded-lg bg-white py-1 text-sm shadow-lg ring-1 ring-gray-200 focus:outline-none empty:invisible",
            "transition duration-100 ease-in data-[leave]:data-[closed]:opacity-0",
          )}
        >
          {!query && beneficiarios.length > 0 && (
            <ComboboxOption
              value={OPCION_TODOS}
              className="flex cursor-pointer items-center gap-2 border-b border-gray-100 px-4 py-2.5 font-semibold text-gray-700 data-[focus]:bg-gray-50 data-[focus]:text-primary"
            >
              <Icon icon={todosSeleccionados ? "solar:check-square-bold" : "mdi:checkbox-blank-outline"} width={18} className="text-[rgb(244,114,36)]" />
              Todos
            </ComboboxOption>
          )}

          {filtrados.map((beneficiario) => {
            const clave = claveBeneficiario(beneficiario);
            const marcado = seleccionados.includes(clave);
            return (
              <ComboboxOption
                key={clave}
                value={clave}
                className="flex cursor-pointer items-center gap-2 px-4 py-2 text-gray-700 data-[focus]:bg-gray-50 data-[focus]:text-primary"
              >
                <Icon icon={marcado ? "solar:check-square-bold" : "mdi:checkbox-blank-outline"} width={18} className="shrink-0 text-[rgb(244,114,36)]" />
                <span className="min-w-0 flex-1 truncate">{beneficiario.nombre}</span>
                <EtiquetaTipoBeneficiario tipo={beneficiario.tipo} />
              </ComboboxOption>
            );
          })}

          {filtrados.length === 0 && (
            <div className="px-4 py-2.5 text-gray-500">{beneficiarios.length === 0 ? mensajeSinBeneficiarios : "Sin coincidencias."}</div>
          )}
        </ComboboxOptions>
      </Combobox>

      {/* SELECCIONADOS (CON TODOS SOLO SE MUESTRA EL TEXTO PARA NO LLENAR LA PANTALLA) */}
      {seleccionadosDetalle.length > 0 && !todosSeleccionados && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {seleccionadosDetalle.map((beneficiario) => (
            <span key={claveBeneficiario(beneficiario)} className="flex items-center gap-1.5 rounded-full border border-gray-200 bg-gray-50 py-0.5 pl-2.5 pr-1 text-xs text-gray-700">
              {beneficiario.nombre}
              <EtiquetaTipoBeneficiario tipo={beneficiario.tipo} />
              <button type="button" onClick={() => quitar(claveBeneficiario(beneficiario))} className="rounded-full p-0.5 hover:bg-gray-200" title="Quitar">
                <Icon icon="solar:close-circle-linear" width={14} />
              </button>
            </span>
          ))}
        </div>
      )}
      {todosSeleccionados && <p className="mt-2 text-xs font-medium text-gray-600">{textoSeleccion}</p>}
    </div>
  );
}
