"use client";
import React, { useState } from "react";
import {
  Modal,
  Button,
} from "flowbite-react";
import PasswordInput from "@/app/components/password-input/password-input";
import { useContrasenasStore } from "../context"; 
import { Icon } from "@/lib/iconos";
import { useSessionStore } from "@/app/auth/context";
import ModalFooterActions from "@/app/components/modal-footer-button/modal-footer-button";
import { useEnfocarError } from "@/hooks/useEnfocarError";

interface ContrasenaSafeFormProp{
  onClose:()=>void;
}

interface ErrorMessage {
    contrasenaSafeLinkUErr: string;
}
const errorMessage: ErrorMessage = {
    contrasenaSafeLinkUErr: "",
};

const FormContrasenaSac:React.FC<ContrasenaSafeFormProp> = ({onClose}) => {
    const [contrasenaSafeLinkU,setContrasenaSafeLinkU]=useState('');
    const updateContrasenaSafe = useContrasenasStore((s) => s.updateContrasenaSafe);
    const [errorMessages, setErrorMessages] = useState(errorMessage);
    //AL HABER UN ERROR SE ENFOCA EL CAMPO PARA CORREGIRLO
    useEnfocarError(errorMessages);
    const user = useSessionStore((s) => s.user);

    const handleChangeContrasena = (valor:string) => {
        // Reemplaza todos los espacios en blanco (\s) de forma global (g)
        const result = valor.replace(/\s/g, '');
        setContrasenaSafeLinkU(result);
    };


  const handleSubmit = async (e: { preventDefault: () => void }) => {
    e.preventDefault();

    if (!user) return;

    const errorMessage: ErrorMessage = {
      contrasenaSafeLinkUErr: "",
    };

    if(!contrasenaSafeLinkU.trim()){
      errorMessage.contrasenaSafeLinkUErr = "Campo obligatorio";
      setErrorMessages(errorMessage);
    } else if (contrasenaSafeLinkU.length<8){
        errorMessage.contrasenaSafeLinkUErr = "Faltan caracteres";
        setErrorMessages(errorMessage);
    } else{

      const errorMessage: ErrorMessage = {
        contrasenaSafeLinkUErr: "",
      };

      setErrorMessages(errorMessage);

      const error = await updateContrasenaSafe(contrasenaSafeLinkU);

      if (error) {
        setErrorMessages({ contrasenaSafeLinkUErr: error });
        return;
      }

      onClose();

    }
  };

  if (!user) return null;

  return (
    <>
        <div>
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-12 gap-6">
            <div className="md:col-span-12 col-span-12">
              <label htmlFor="" className="mb-2 block capitalize text-black">
                  <span className="text-red-500">*</span>Contraseña nueva:
              </label>
              <PasswordInput
                  name="contrasenaSafeLinkU"
                  className="form-control"
                  onChange={(e)=>handleChangeContrasena(e.target.value)}
                  value={contrasenaSafeLinkU}
                  maxLength={20}
              />
              <span className="text-red-500">{errorMessages.contrasenaSafeLinkUErr}</span>
            </div>

          </div>
            
          {/* =========================================================
              NOTA Y FOOTER
          ========================================================= */}
          <ModalFooterActions
              onClose={onClose}
              isEdit={!!false}
              createText="Actualizar"
          />
        </form>
        </div>
    </>
  );
};
export default FormContrasenaSac;