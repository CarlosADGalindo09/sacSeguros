"use client";

import React from "react";
import { Icon } from "@iconify/react";
import { Select } from "flowbite-react";

export const claseIcono = "absolute left-3 top-1/2 -translate-y-1/2 text-lg text-blue-500 pointer-events-none z-[1]";

interface FiltroSacProps {
  id: string;
  value: string;
  onChange: (valor: string) => void;
  placeholder?: string;
  type?: "text" | "date";
  //POR DEFECTO LUPA PARA TEXTO Y CALENDARIO PARA FECHAS
  icon?: string;
}

//INPUT DE FILTRO CON EL DISEÑO DEL MODULO DE SEGUROS (ICONO AZUL A LA IZQUIERDA)
export function FiltroSac({ id, value, onChange, placeholder, type = "text", icon }: FiltroSacProps) {
  const iconoFinal = icon ?? (type === "date" ? "solar:calendar-outline" : "solar:magnifer-outline");

  return (
    <div className="relative">
      <Icon icon={iconoFinal} className={claseIcono} />
      <input
        id={id}
        name={id}
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="form-control-input !pl-10 w-full"
      />
    </div>
  );
}

//BUSQUEDA RAPIDA: UN SOLO CAMPO QUE BUSCA EN VARIAS COLUMNAS (VER coincideBusqueda)
export function BusquedaRapidaSac({ value, onChange, placeholder = "Busqueda rápida" }: { value: string; onChange: (valor: string) => void; placeholder?: string }) {
  return <FiltroSac id="busquedaRapida" value={value} onChange={onChange} placeholder={placeholder} />;
}

interface SelectFiltroSacProps {
  id: string;
  value: string;
  onChange: (valor: string) => void;
  opciones: { valor: string; texto: string }[];
  icon?: string;
}

//SELECT DE FILTRO CON EL DISEÑO DE SEGUROS (ICONO A LA IZQUIERDA)
export function SelectFiltroSac({ id, value, onChange, opciones, icon = "solar:checklist-linear" }: SelectFiltroSacProps) {
  return (
    <div className="relative">
      <Icon icon={icon} className={claseIcono} />
      <Select id={id} name={id} className="select-md" value={value} onChange={(e) => onChange(e.target.value)}>
        {opciones.map((opcion) => (
          <option key={opcion.valor} className="text-center" value={opcion.valor}>
            {opcion.texto}
          </option>
        ))}
      </Select>
    </div>
  );
}

//CONTENEDOR DE FILTROS CON EL MISMO ESPACIADO QUE SEGUROS.
//TODOS LOS FILTROS VAN EN UNA SOLA FILA (SE REPARTEN EL ANCHO); EN MOVIL QUEDAN UNO DEBAJO DE OTRO
export function FiltrosSac({ children }: { children: React.ReactNode }) {
  return (
    <div className="p-3">
      <div className="flex flex-col gap-4 md:flex-row md:gap-6">{children}</div>
    </div>
  );
}

//min-w-0 PERMITE QUE EL FILTRO SE ANGOSTE SIN DESBORDAR LA FILA
export function ColumnaFiltro({ children }: { children: React.ReactNode }) {
  return <div className="min-w-0 md:flex-1">{children}</div>;
}

/**
 * INDICA SI ALGUNO DE LOS VALORES CONTIENE EL TEXTO BUSCADO (SIN DISTINGUIR MAYUSCULAS NI ACENTOS).
 * SI NO HAY TEXTO, TODO COINCIDE.
 */
export const coincideBusqueda = (texto: string, valores: unknown[]): boolean => {
  const normalizar = (valor: unknown) =>
    String(valor ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

  const buscado = normalizar(texto).trim();
  if (!buscado) return true;

  return valores.some((valor) => normalizar(valor).includes(buscado));
};

//LAS FECHAS "AAAA-MM-DD" SE TOMAN EN HORA LOCAL (new Date() LAS TOMA EN UTC Y PODIAN QUEDAR UN DIA ANTES)
const parsearFecha = (valor: unknown): Date | null => {
  if (!valor) return null;
  const texto = String(valor);
  const soloFecha = /^(\d{4})-(\d{2})-(\d{2})$/.exec(texto);
  const fecha = soloFecha ? new Date(Number(soloFecha[1]), Number(soloFecha[2]) - 1, Number(soloFecha[3])) : new Date(texto);
  return Number.isNaN(fecha.getTime()) ? null : fecha;
};

//INDICA SI LA FECHA ESTA DENTRO DEL RANGO (AMBOS EXTREMOS INCLUIDOS). SIN RANGO, TODO COINCIDE
export const enRangoFechas = (valor: unknown, desde: Date | null, hasta: Date | null): boolean => {
  if (!desde && !hasta) return true;

  const fecha = parsearFecha(valor);
  if (!fecha) return false;

  if (desde) {
    const inicio = new Date(desde);
    inicio.setHours(0, 0, 0, 0);
    if (fecha < inicio) return false;
  }

  if (hasta) {
    const fin = new Date(hasta);
    fin.setHours(23, 59, 59, 999);
    if (fecha > fin) return false;
  }

  return true;
};
