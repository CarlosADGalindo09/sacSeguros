"use client";
import { useShallow } from 'zustand/react/shallow';
import React, { useState } from "react";
import {
  Modal,
  Button,
  TextInput,
  Checkbox,
} from "flowbite-react";
import { useAseguradoStore } from "../context"; 
import { tipoDataAsegurado } from "../type/type-asegurado";
import { Omit } from "lodash";
import { Icon } from "@/lib/iconos";
import GlobalAlert from "@/hooks/globalAlert";
import ModalFooterActions from "@/app/components/modal-footer-button/modal-footer-button";
import { useEnfocarError } from "@/hooks/useEnfocarError";

interface AseguradoFormProp{
  aseguradoToEdit?:Omit<tipoDataAsegurado,'acciones'> | null;
  onClose:()=>void;
}

interface ErrorMessage {
    nomAseguradoErr: string;
}

const errorMessage: ErrorMessage = {
    nomAseguradoErr: "",
};

const FormAsegurado:React.FC<AseguradoFormProp> = ({onClose,aseguradoToEdit}) => {
  const [nomAsegurado,setNomAsegurado]=useState(aseguradoToEdit?.nomAsegurado || '')
  const [isDefaultA,setIsDefaultA]=useState(aseguradoToEdit?.isDefaultA || false)
  const { addAsegurado, updateAsegurado } = useAseguradoStore(useShallow((s) => ({ addAsegurado: s.addAsegurado, updateAsegurado: s.updateAsegurado })));
  const [errorMessages, setErrorMessages] = useState(errorMessage);
  //AL HABER UN ERROR SE ENFOCA EL CAMPO PARA CORREGIRLO
  useEnfocarError(errorMessages);

  const handleSubmit = async (e: { preventDefault: () => void }) => {
    e.preventDefault();

    const error: ErrorMessage = {
        nomAseguradoErr: "",
    };

    if(!nomAsegurado.trim()){
      error.nomAseguradoErr = "Campo obligatorio";
      setErrorMessages(error);
    }else{

      const error: ErrorMessage = {
        nomAseguradoErr: "",
      };

      setErrorMessages(error);

      const formAsegurado = {nomAsegurado,isDefaultA}

      let result = false;

      if(aseguradoToEdit?.idAsegurado){
        result = await updateAsegurado(aseguradoToEdit.idAsegurado,formAsegurado);
      }else{
        result = await addAsegurado(formAsegurado);
      }
      
      if(result===false) onClose();
    }
    
  };

  return (
    <>
        <div>
        <form onSubmit={handleSubmit}>
            <div className="md:col-span-10 col-span-12">
              <label htmlFor="" className="mb-2 block capitalize text-black">
                  <span className="text-red-500">*</span>Asegurado:
              </label>
              <TextInput
                  name="nomAsegurado"
                  className="form-control"
                  type="text"
                  onChange={(e)=>setNomAsegurado(e.target.value.toUpperCase())}
                  value={nomAsegurado}
                  maxLength={50}
              />
              <span className="text-red-500">{errorMessages.nomAseguradoErr}</span>
            </div>
            <div className="md:col-span-2 col-span-12">
                <div className="flex items-center space-x-2 pt-9">
                    <Checkbox 
                        id="isDefaultA" 
                        onChange={(e)=>setIsDefaultA(e.target.checked)}
                        checked={isDefaultA}
                    />
                    <label htmlFor="isDefaultA" className="text-ld">
                    Default
                    </label>
                </div>
            </div>
            
            {/* =========================================================
                NOTA Y FOOTER
            ========================================================= */}
            <ModalFooterActions
                onClose={onClose}
                isEdit={!!aseguradoToEdit}
            />
        </form>
        </div>

        <GlobalAlert />
    </>
  );
};
export default FormAsegurado;