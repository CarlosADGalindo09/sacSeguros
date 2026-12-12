"use client";
import { useShallow } from 'zustand/react/shallow';
import React, { useState } from "react";
import {
  Modal,
  Button,
  TextInput,
} from "flowbite-react";
import { useTrasladoStore } from "../context"; 
import { tipoDataTraslado } from "../type/type-traslado";
import { Icon } from "@/lib/iconos";
import GlobalAlert from "@/hooks/globalAlert";
import ModalFooterActions from "@/app/components/modal-footer-button/modal-footer-button";
import { useEnfocarError } from "@/hooks/useEnfocarError";

interface TrasladoFormProp{
  trasladoToEdit?:tipoDataTraslado | null;
  onClose:()=>void;
}

interface ErrorMessage {
    nomTrasladoErr: string;
}

const errorMessage: ErrorMessage = {
    nomTrasladoErr: "",
};

const FormTraslado:React.FC<TrasladoFormProp> = ({onClose,trasladoToEdit}) => {
  const { addTraslado, updateTraslado } = useTrasladoStore(useShallow((s) => ({ addTraslado: s.addTraslado, updateTraslado: s.updateTraslado })));

  const [nomTraslado,setNomTraslado]=useState(trasladoToEdit?.nomTraslado || '');
  const [errorMessages, setErrorMessages] = useState(errorMessage);
  //AL HABER UN ERROR SE ENFOCA EL CAMPO PARA CORREGIRLO
  useEnfocarError(errorMessages);

  const handleSubmit = async (e: { preventDefault: () => void }) => {
    e.preventDefault();

    const error: ErrorMessage = {
        nomTrasladoErr: "",
    };

    if(!nomTraslado.trim()){
      error.nomTrasladoErr = "Campo obligatorio";
      setErrorMessages(error);
    }else{

      const error: ErrorMessage = {
        nomTrasladoErr: "",
      };

      setErrorMessages(error);

      let result = false;

      if(trasladoToEdit?.idTraslado){
        result = await updateTraslado(trasladoToEdit.idTraslado,nomTraslado);
      }else{
        result = await addTraslado(nomTraslado);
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
                  <span className="text-red-500">*</span>Tipo de traslado:
              </label>
              <TextInput
                  name="nomTraslado"
                  className="form-control"
                  type="text"
                  onChange={(e)=>setNomTraslado(e.target.value.toUpperCase())}
                  value={nomTraslado}
                  maxLength={100}
              />
              <span className="text-red-500">{errorMessages.nomTrasladoErr}</span>
            </div>
            
            {/* =========================================================
                NOTA Y FOOTER
            ========================================================= */}
            <ModalFooterActions
                onClose={onClose}
                isEdit={!!trasladoToEdit}
            />
        </form>
        </div>
                                                  
        {/* ALERTAS DE ACCION */}
        <GlobalAlert />
    </>
  );
};
export default FormTraslado;