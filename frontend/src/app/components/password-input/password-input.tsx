"use client";
import React, { forwardRef, useState } from "react";
import { TextInput, TextInputProps } from "flowbite-react";
import { Icon } from "@iconify/react";

//CAMPO DE CONTRASEÑA CON EL ICONO DEL OJO PARA MOSTRAR U OCULTAR LO QUE SE ESTA ESCRIBIENDO.
//RECIBE LAS MISMAS PROPIEDADES QUE EL TextInput DE FLOWBITE (EXCEPTO type).
const PasswordInput = forwardRef<HTMLInputElement, Omit<TextInputProps, "type">>(
  ({ className, disabled, ...props }, ref) => {
    const [mostrar, setMostrar] = useState(false);

    return (
      <div className={`relative ${className ?? ""}`}>
        <TextInput
          {...props}
          ref={ref}
          disabled={disabled}
          type={mostrar ? "text" : "password"}
          //ESPACIO A LA DERECHA PARA QUE EL TEXTO NO QUEDE DEBAJO DEL ICONO
          theme={{ field: { input: { withRightIcon: { on: "pe-11", off: "pe-11" } } } }}
        />
        <button
          type="button"
          tabIndex={-1}
          disabled={disabled}
          onClick={() => setMostrar((valor) => !valor)}
          className="absolute inset-y-0 end-0 flex items-center px-3 text-gray-500 hover:text-primary disabled:cursor-not-allowed disabled:opacity-50"
          title={mostrar ? "Ocultar contraseña" : "Mostrar contraseña"}
          aria-label={mostrar ? "Ocultar contraseña" : "Mostrar contraseña"}
        >
          <Icon icon={mostrar ? "solar:eye-closed-linear" : "solar:eye-linear"} width={20} />
        </button>
      </div>
    );
  },
);

PasswordInput.displayName = "PasswordInput";

export default PasswordInput;
