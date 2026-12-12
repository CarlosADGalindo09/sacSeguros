"use client";
import { useShallow } from 'zustand/react/shallow';
import React, { useState } from "react";
import {
  Modal,
  Button,
  TextInput,
} from "flowbite-react";
import { useComisionistaStore } from "../context"; 
import { tipoDataComisionista } from "../type/type-comisionista";
import { Icon } from "@/lib/iconos";
import GlobalAlert from "@/hooks/globalAlert";
import ModalFooterActions from "@/app/components/modal-footer-button/modal-footer-button";
import { useEnfocarError } from "@/hooks/useEnfocarError";

interface ComisionistaFormProp{
  comisionistaToEdit?:tipoDataComisionista | null;
  onClose:()=>void;
}

interface ErrorMessage {
    nomComisionistaErr: string;
}

const errorMessage: ErrorMessage = {
    nomComisionistaErr: "",
};

const FormComisionista:React.FC<ComisionistaFormProp> = ({onClose,comisionistaToEdit}) => {
  const [nomComisionista,setNomComisionista]=useState(comisionistaToEdit?.nomComisionista || '')
  const { addComisionista, updateComisionista } = useComisionistaStore(useShallow((s) => ({ addComisionista: s.addComisionista, updateComisionista: s.updateComisionista })));
  const [errorMessages, setErrorMessages] = useState(errorMessage);
  //AL HABER UN ERROR SE ENFOCA EL CAMPO PARA CORREGIRLO
  useEnfocarError(errorMessages);

  const handleSubmit = async (e: { preventDefault: () => void }) => {
    e.preventDefault();

    const error: ErrorMessage = {
        nomComisionistaErr: "",
    };

    if(!nomComisionista.trim()){
      error.nomComisionistaErr = "Campo obligatorio";
      setErrorMessages(error);
    }else{

      const error: ErrorMessage = {
        nomComisionistaErr: "",
      };

      setErrorMessages(error);

      let result=false;

      if(comisionistaToEdit?.idComisionista){
        result = await updateComisionista(comisionistaToEdit.idComisionista,nomComisionista);
      }else{
        result = await addComisionista(nomComisionista);
      }
      if(result===false) onClose();
    }
  };

  return (
    <>
        <div>
        <form onSubmit={handleSubmit}>
            <div className="md:col-span-6 col-span-12">
              <label htmlFor="" className="mb-2 block capitalize text-black">
                  <span className="text-red-500">*</span>Comisionista:
              </label>
              <TextInput
                  name="nomComisionista"
                  className="form-control"
                  type="text"
                  onChange={(e)=>setNomComisionista(e.target.value.toUpperCase())}
                  value={nomComisionista}
                  maxLength={60}
              />
              <span className="text-red-500">{errorMessages.nomComisionistaErr}</span>
            </div>
            
            {/* =========================================================
                NOTA Y FOOTER
            ========================================================= */}
            <ModalFooterActions
                onClose={onClose}
                isEdit={!!comisionistaToEdit}
            />
        </form>
        </div>
                                                  
        {/* ALERTAS DE ACCION */}
        <GlobalAlert />
    </>
  );
};
export default FormComisionista;