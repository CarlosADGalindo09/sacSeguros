"use client";
import { useShallow } from 'zustand/react/shallow';
import React, { useState } from "react";
import {
  Modal,
  Button,
  TextInput,
} from "flowbite-react";
import { useEmpaqueStore } from "../context"; 
import { tipoDataEmpaque } from "../type/type-empaque";
import { Icon } from "@/lib/iconos";
import GlobalAlert from "@/hooks/globalAlert";
import ModalFooterActions from "@/app/components/modal-footer-button/modal-footer-button";
import { useEnfocarError } from "@/hooks/useEnfocarError";

interface EmpaqueFormProp{
  empaqueToEdit?:tipoDataEmpaque | null;
  onClose:()=>void;
}

interface ErrorMessage {
    nomEmpaqueErr: string;
}

const errorMessage: ErrorMessage = {
    nomEmpaqueErr: "",
};

const FormEmpaque:React.FC<EmpaqueFormProp> = ({onClose,empaqueToEdit}) => {

  const { addEmpaque, updateEmpaque } = useEmpaqueStore(useShallow((s) => ({ addEmpaque: s.addEmpaque, updateEmpaque: s.updateEmpaque })));

  const [nomEmpaque,setNomEmpaque]=useState(empaqueToEdit?.nomEmpaque || '');
  const [errorMessages, setErrorMessages] = useState(errorMessage);
  //AL HABER UN ERROR SE ENFOCA EL CAMPO PARA CORREGIRLO
  useEnfocarError(errorMessages);


  const handleSubmit = async (e: { preventDefault: () => void }) => {
    e.preventDefault();

    const error: ErrorMessage = {
        nomEmpaqueErr: "",
    };

    if(!nomEmpaque.trim()){
      error.nomEmpaqueErr = "Campo obligatorio";
      setErrorMessages(error);
    }else{

      const error: ErrorMessage = {
        nomEmpaqueErr: "",
      };

      setErrorMessages(error);

      let result = false;

      if(empaqueToEdit?.idEmpaque){
         result = await updateEmpaque(empaqueToEdit.idEmpaque,nomEmpaque.trim());
      }else{
         result = await addEmpaque(nomEmpaque.trim());
      }
      
      if(result===false) onClose();
    }
  }

  return (
    <>
        <div>
        <form onSubmit={handleSubmit}>
            <div className="md:col-span-6 col-span-12">
              <label htmlFor="" className="mb-2 block capitalize text-black">
                  <span className="text-red-500">*</span>Tipo de empaque:
              </label>
              <TextInput
                  name="nomEmpaque"
                  className="form-control"
                  type="text"
                  onChange={(e)=>setNomEmpaque(e.target.value.toUpperCase())}
                  value={nomEmpaque}
                  maxLength={100}
              />
              <span className="text-red-500">{errorMessages.nomEmpaqueErr}</span>
            </div>
            
            {/* =========================================================
                NOTA Y FOOTER
            ========================================================= */}
            <ModalFooterActions
                onClose={onClose}
                isEdit={!!empaqueToEdit}
            />
        </form>
        </div>
                                                  
        {/* ALERTAS DE ACCION */}
        <GlobalAlert />
    </>
  );
};
export default FormEmpaque;