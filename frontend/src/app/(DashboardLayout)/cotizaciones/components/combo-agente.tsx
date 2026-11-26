"use client";

import React, { useMemo, useState } from "react";
import { Combobox, ComboboxButton, ComboboxInput, ComboboxOption, ComboboxOptions } from "@headlessui/react";
import { Icon } from "@iconify/react";
import clsx from "clsx";
import { claseIcono, coincideBusqueda } from "@/app/components/tabla-sac/filtro-sac";
import { formatearComoPesos } from "@/app/api/globalFetcher";
import { tipoDataAgenteCotizacion } from "../type/type-cotizacion";

//MAXIMO DE OPCIONES EN PANTALLA; CON MUCHOS CLIENTES SE SIGUE BUSCANDO POR TEXTO
const MAX_OPCIONES = 100;

const ETIQUETA_TIPO: Record<tipoDataAgenteCotizacion["tipo"], { texto: string; clase: string }> = {
  cliente: { texto: "Cliente", clase: "bg-blue-100 text-blue-700" },
  agente: { texto: "Agente", clase: "bg-amber-100 text-amber-700" },
};

const claveAgente = (agente: tipoDataAgenteCotizacion) =>
  agente.tipo === "cliente" ? `cliente-${agente.idCliente}` : `agente-${agente.nombre}`;

interface ComboAgenteProps {
  agentes: tipoDataAgenteCotizacion[];
  nombre: string;
  idCliente: number | null;
  //SE ESCRIBIO UN NOMBRE A MANO (DEJA DE ESTAR LIGADO A UN CLIENTE REGISTRADO)
  onEscribir: (nombre: string) => void;
  //SE ELIGIO UN CLIENTE REGISTRADO O UN AGENTE YA GUARDADO
  onSeleccionar: (agente: tipoDataAgenteCotizacion) => void;
}

//COMBO CON BUSQUEDA: PERMITE ELEGIR UN CLIENTE REGISTRADO, UN AGENTE CAPTURADO ANTES O ESCRIBIR UN NOMBRE NUEVO
export function ComboAgente({ agentes, nombre, idCliente, onEscribir, onSeleccionar }: ComboAgenteProps) {
  //TEXTO QUE SE ESTA ESCRIBIENDO; MIENTRAS ESTA VACIO SE MUESTRAN TODAS LAS OPCIONES
  const [query, setQuery] = useState("");

  const filtrados = useMemo(
    () => agentes.filter((agente) => coincideBusqueda(query, [agente.nombre, agente.contacto])).slice(0, MAX_OPCIONES),
    [agentes, query],
  );

  const seleccionado = useMemo(
    () =>
      agentes.find((agente) =>
        idCliente ? agente.tipo === "cliente" && agente.idCliente === idCliente : agente.tipo === "agente" && agente.nombre === nombre,
      ) ?? null,
    [agentes, idCliente, nombre],
  );

  return (
    <Combobox
      value={seleccionado}
      by={(a, b) => !!a && !!b && claveAgente(a) === claveAgente(b)}
      onChange={(agente: tipoDataAgenteCotizacion | null) => {
        if (agente) onSeleccionar(agente);
      }}
      onClose={() => setQuery("")}
      immediate
    >
      <div className="relative">
        <Icon icon={idCliente ? "solar:user-id-outline" : "solar:user-outline"} className={claseIcono} />
        <ComboboxInput
          id="nomClienteCot"
          className="form-control-input !pl-10 !pr-10 w-full"
          placeholder="Busca un cliente registrado o escribe un nombre nuevo"
          //EL INPUT SIEMPRE MUESTRA EL NOMBRE ACTUAL: LO ESCRITO A MANO O EL DE LA OPCION ELEGIDA
          displayValue={() => nombre}
          onChange={(event) => {
            const texto = event.target.value.toUpperCase();
            setQuery(texto);
            onEscribir(texto);
          }}
          maxLength={100}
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
        {filtrados.map((agente) => (
          <ComboboxOption
            key={claveAgente(agente)}
            value={agente}
            className="flex cursor-pointer items-center gap-2 px-4 py-2 text-gray-700 data-[focus]:bg-gray-50 data-[focus]:text-primary data-[selected]:font-semibold"
          >
            <div className="min-w-0 flex-1">
              <p className="truncate">{agente.nombre}</p>
              {agente.contacto && <p className="truncate text-xs font-normal text-gray-500">{agente.contacto}</p>}
            </div>
            <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${ETIQUETA_TIPO[agente.tipo].clase}`}>
              {ETIQUETA_TIPO[agente.tipo].texto}
            </span>
          </ComboboxOption>
        ))}

        {filtrados.length === 0 && (
          <div className="px-4 py-2.5 text-gray-500">
            {query.trim() ? "Sin coincidencias: se guardará como un agente nuevo." : "No hay clientes ni agentes registrados."}
          </div>
        )}
      </ComboboxOptions>
    </Combobox>
  );
}

const textoCosto = (valor?: number | null) => (valor === null || valor === undefined ? "Sin asignar" : formatearComoPesos(Number(valor)));

//DATOS DEL CLIENTE REGISTRADO SELECCIONADO: CUOTA Y COSTOS DE CONTENEDOR ASIGNADOS EN EL MODULO DE CLIENTES (SOLO LECTURA)
export function InfoClienteAgente({ agente }: { agente: tipoDataAgenteCotizacion }) {
  const datos = [
    {
      etiqueta: "Cuota asignada",
      valor: agente.cuotaAsignada === null || agente.cuotaAsignada === undefined ? "Sin asignar" : `${agente.cuotaAsignada}%`,
      icono: "solar:sale-outline",
    },
    { etiqueta: "Contenedor seco", valor: textoCosto(agente.costoContenedorSeco), icono: "solar:box-minimalistic-outline" },
    { etiqueta: "Contenedor refrigerado", valor: textoCosto(agente.costoContenedorRefrigerado), icono: "solar:snowflake-outline" },
    { etiqueta: "Isotanque", valor: textoCosto(agente.costoContenedorIsotanque), icono: "solar:database-outline" },
  ];

  return (
    <div className="mt-3 rounded-lg border border-blue-100 bg-blue-50/60 p-3">
      <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-blue-700">
        <Icon icon="solar:info-circle-outline" width={16} />
        Datos asignados al cliente
      </p>
      <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
        {datos.map((dato) => (
          <div key={dato.etiqueta} className="rounded-md bg-white px-3 py-2 shadow-sm">
            <p className="flex items-center gap-1 text-[11px] text-gray-500">
              <Icon icon={dato.icono} width={14} className="text-primary" />
              {dato.etiqueta}
            </p>
            <p className="mt-0.5 text-sm font-semibold text-gray-800">{dato.valor}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
