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
    const userNew=JSON.parse(user);

    const handleChangeContrasena = (valor:string) => {
        // Reemplaza todos los espacios en blanco (\s) de forma global (g)
        const result = valor.replace(/\s/g, '');
        setPasswordU(result);
    };


  const handleSubmit = async (e: { preventDefault: () => void }) => {
    e.preventDefault();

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

    await updateContrasenaSac(userNew.idUsuario,passwordU);
      onClose();

    }
  };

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
            
            <div className="md:col-span-6 col-span-12 pt-3">
            Nota: Los campos señalados con el <span className="text-red-500">*</span> son obligatorios.
            </div>
            <Modal.Footer className="p-0 pt-6">
            <Button color={"primary"} className="bg-primary" type="submit">
                <Icon icon='ic:baseline-save' className="text-base me-1" width={24} /> Modificar contraseña
            </Button>
            <Button color="error" onClick={onClose}>
                <Icon icon='ic:baseline-cancel' className="text-base me-1" width={24} /> Cancelar
            </Button>
            </Modal.Footer>
        </form>
        </div>
    </>
  );
};
export default FormContrasenaSac;