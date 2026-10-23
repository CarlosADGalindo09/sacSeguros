"use client";

import React from "react";
import { Icon } from "@iconify/react";

interface TipoCambioProps {
  //null CUANDO SAFELINK NO RESPONDIO; YA NO SE BLOQUEA LA SESION POR ESO
  tipoCambio?: number | null;
}

const TipoCambio = ({ tipoCambio }: TipoCambioProps) => {
  return (
    <div
      className="
        flex items-center gap-3
        px-3 py-2
        rounded-xl
        bg-white
        dark:bg-dark
        border border-gray-200
        dark:border-gray-700
        shadow-sm
      "
    >
      <div
        className="
          h-9 w-9
          rounded-full
          flex items-center justify-center
          bg-amber-100
          text-[rgb(244,114,36)]
          shrink-0
        "
      >
        <Icon
          icon="solar:dollar-minimalistic-line-duotone"
          width="20"
          height="20"
        />
      </div>

      <div className="leading-tight">
        <p className="text-xs text-gray-500 dark:text-gray-400">
          Tipo de cambio actual
        </p>

        <p className="text-sm font-semibold text-dark dark:text-white">
          {typeof tipoCambio === "number"
            ? `$${tipoCambio.toFixed(4)} MXN / USD`
            : "No disponible"}
        </p>
      </div>
    </div>
  );
};

export default TipoCambio;