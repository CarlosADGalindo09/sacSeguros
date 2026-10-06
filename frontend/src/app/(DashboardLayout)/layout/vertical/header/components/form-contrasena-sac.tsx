"use client";
import React, { useState } from "react";
import {
  Modal,
  Button,
  TextInput,
  Label,
  Select,
} from "flowbite-react";
import { useContrasenasStore } from "../context"; 
import { Icon } from "@iconify/react/dist/iconify.js";
import { useSessionStore } from "@/app/auth/context";
import ModalFooterActions from "@/app/components/modal-footer-button/modal-footer-button";

interface ContrasenaSacFormProp{
  onClose:()=>void;
}

interface ErrorMessage {
    passwordUErr: string;
}
const errorMessage: ErrorMessage = {
    passwordUErr: "",
};

const FormContrasenaSac:React.FC<ContrasenaSacFormProp> = ({onClose}) => {
    const [passwordU,setPasswordU]=useState('');
    const {updateContrasenaSac}=useContrasenasStore();
    const [errorMessages, setErrorMessages] = useState(errorMessage);
    const {user}=useSessionStore();

    const handleChangeContrasena = (valor:string) => {
        // Reemplaza todos los espacios en blanco (\s) de forma global (g)
        const result = valor.replace(/\s/g, '');
        setPasswordU(result);
    };


  const handleSubmit = async (e: { preventDefault: () => void }) => {
    e.preventDefault();

    if (!user) return;

    const errorMessage: ErrorMessage = {
      passwordUErr: "",
    };

    if(!passwordU.trim()){
      errorMessage.passwordUErr = "Campo obligatorio";
      setErrorMessages(errorMessage);
    } else if (passwordU.length<8){
        errorMessage.passwordUErr = "Faltan caracteres";
        setErrorMessages(errorMessage);
    } else{

      const errorMessage: ErrorMessage = {
        passwordUErr: "",
      };

      setErrorMessages(errorMessage);

    await updateContrasenaSac(user.idUsuario,passwordU);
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
              <TextInput
                  name="passwordU"
                  className="form-control"
                  type="password"
                  onChange={(e)=>handleChangeContrasena(e.target.value)}
                  value={passwordU}
                  maxLength={20}
                  required
              />
              <span className="text-red-500">{errorMessages.passwordUErr}</span>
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