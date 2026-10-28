"use client";
import React from "react";
import { Icon } from "@iconify/react";
import { REQUISITOS_PASSWORD } from "@/lib/password";

//LISTA DE REQUISITOS QUE SE VAN MARCANDO MIENTRAS SE ESCRIBE LA CONTRASEÑA
export default function RequisitosPassword({ password }: { password: string }) {
  return (
    <ul className="mt-2 space-y-1 text-xs">
      {REQUISITOS_PASSWORD.map((requisito) => {
        const cumple = requisito.cumple(password);
        return (
          <li key={requisito.texto} className={`flex items-center gap-1.5 ${cumple ? "text-green-600" : "text-gray-500"}`}>
            <Icon icon={cumple ? "solar:check-circle-bold" : "solar:close-circle-linear"} width={14} />
            {requisito.texto}
          </li>
        );
      })}
    </ul>
  );
}
