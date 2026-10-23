"use client";

import React from "react";
import { Icon } from "@iconify/react";
import DatePicker, { registerLocale } from "react-datepicker";
import { es } from "date-fns/locale";
import { claseIcono } from "./filtro-sac";

registerLocale("es", es);

//ARCHIVO SEPARADO PARA QUE react-datepicker SOLO SE EMPAQUETE EN LAS PAGINAS QUE USAN RANGO DE FECHAS
interface RangoFechasSacProps {
  desde: Date | null;
  hasta: Date | null;
  onChange: (desde: Date | null, hasta: Date | null) => void;
}

//RANGO DE FECHAS CON EL MISMO COMPONENTE QUE SEGUROS
export function RangoFechasSac({ desde, hasta, onChange }: RangoFechasSacProps) {
  return (
    <div className="relative">
      <Icon icon="solar:calendar-outline" className={claseIcono} />
      <DatePicker
        selectsRange
        startDate={desde}
        endDate={hasta}
        onChange={([inicio, fin]) => onChange(inicio, fin)}
        dateFormat="dd/MM/yyyy"
        placeholderText="Rango de fechas"
        className="form-control-input !pl-10 w-full"
        wrapperClassName="w-full"
        isClearable
        locale="es"
      />
    </div>
  );
}

