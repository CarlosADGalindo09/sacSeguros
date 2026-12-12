"use client";
import { useShallow } from 'zustand/react/shallow';
import React, { useState } from "react";
import {
  Modal,
  Button,
  TextInput,
} from "flowbite-react";
import { useLineaTransporteStore } from "../context"; 
import { tipoDataLineaTransporte } from "../type/type-linea-transporte";
import { Icon } from "@/lib/iconos";
import GlobalAlert from "@/hooks/globalAlert";
import ModalFooterActions from "@/app/components/modal-footer-button/modal-footer-button";
import { useEnfocarError } from "@/hooks/useEnfocarError";

interface LineaTransporteFormProp{
  lineaTransporteToEdit?:tipoDataLineaTransporte | null;
  onClose:()=>void;
}

interface ErrorMessage {
    nomLineaTransporteErr: string;
}

const errorMessage: ErrorMessage = {
    nomLineaTransporteErr: "",
};

const FormLineaTransporte:React.FC<LineaTransporteFormProp> = ({onClose,lineaTransporteToEdit}) => {
  const { addLineaTransporte, updateLineaTransporte } = useLineaTransporteStore(useShallow((s) => ({ addLineaTransporte: s.addLineaTransporte, updateLineaTransporte: s.updateLineaTransporte })));

  const [nomLineaTransporte,setNomLineaTransporte]=useState(lineaTransporteToEdit?.nomLineaTransporte || '')
  const [errorMessages, setErrorMessages] = useState(errorMessage);
  //AL HABER UN ERROR SE ENFOCA EL CAMPO PARA CORREGIRLO
  useEnfocarError(errorMessages);


  const handleSubmit = async (e: { preventDefault: () => void }) => {
    e.preventDefault();

    const error: ErrorMessage = {
        nomLineaTransporteErr: "",
    };

    if(!nomLineaTransporte.trim()){
      error.nomLineaTransporteErr = "Campo obligatorio";
      setErrorMessages(error);
    }else{

      const error: ErrorMessage = {
        nomLineaTransporteErr: "",
      };

      setErrorMessages(error);

      let result = false;
      if(lineaTransporteToEdit?.idLineaTransporte){
        result = await updateLineaTransporte(lineaTransporteToEdit.idLineaTransporte,nomLineaTransporte);
      }else{
        result = await addLineaTransporte(nomLineaTransporte);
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
                  <span className="text-red-500">*</span>Linea de transporte:
              </label>
              <TextInput
                  name="nomLineaTransporte"
                  className="form-control"
                  type="text"
                  onChange={(e)=>setNomLineaTransporte(e.target.value.toUpperCase())}
                  value={nomLineaTransporte}
                  maxLength={50}
              />
              <span className="text-red-500">{errorMessages.nomLineaTransporteErr}</span>
            </div>
            
            {/* =========================================================
                NOTA Y FOOTER
            ========================================================= */}
            <ModalFooterActions
                onClose={onClose}
                isEdit={!!lineaTransporteToEdit}
            />
        </form>
        </div>
                                                  
        {/* ALERTAS DE ACCION */}
        <GlobalAlert />
    </>
  );
};
export default FormLineaTransporte;