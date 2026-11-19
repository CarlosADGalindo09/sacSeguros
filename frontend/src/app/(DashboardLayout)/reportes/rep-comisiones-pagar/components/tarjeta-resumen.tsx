"use client";

import React from "react";
import { Icon } from "@iconify/react";

interface TarjetaResumenProps {
  titulo: string;
  valor: string;
  icono: string;
  claseIcono: string;
}

export function TarjetaResumen({ titulo, valor, icono, claseIcono }: TarjetaResumenProps) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 p-4">
      <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg ${claseIcono}`}>
        <Icon icon={icono} width={24} />
      </div>
      <div className="min-w-0">
        <p className="text-[11px] font-medium uppercase tracking-wide text-gray-500">{titulo}</p>
        <p className="truncate text-lg font-bold text-gray-800">{valor}</p>
      </div>
    </div>
  );
}
