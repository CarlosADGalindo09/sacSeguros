"use client";
import { useShallow } from 'zustand/react/shallow';
import React, { useState } from "react";
import {
  TextInput,
  Checkbox,
} from "flowbite-react";
import { useTransportistaStore } from "../context";
import { tipoDataTransportista } from "../type/type-transportista";
import GlobalAlert from "@/hooks/globalAlert";
import ModalFooterActions from "@/app/components/modal-footer-button/modal-footer-button";
import { useEnfocarError } from "@/hooks/useEnfocarError";

interface TransportistaFormProp{
  transportistaToEdit?:tipoDataTransportista | null;
  onClose:()=>void;
}

interface ErrorMessage {
    nomTransportistaErr: string;
}

const errorMessage: ErrorMessage = {
    nomTransportistaErr: "",
};

const FormTransportista:React.FC<TransportistaFormProp> = ({onClose,transportistaToEdit}) => {
  const { addTransportista, updateTransportista } = useTransportistaStore(useShallow((s) => ({ addTransportista: s.addTransportista, updateTransportista: s.updateTransportista })));

  const [nomTransportista,setNomTransportista]=useState(transportistaToEdit?.nomTransportista || '');
  const [isMonitoreoEspecializadoT,setIsMonitoreoEspecializadoT]=useState(Boolean(transportistaToEdit?.isMonitoreoEspecializadoT));
  const [errorMessages, setErrorMessages] = useState(errorMessage);
  //AL HABER UN ERROR SE ENFOCA EL CAMPO PARA CORREGIRLO
  useEnfocarError(errorMessages);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    //EL FORMULARIO SE PUEDE ABRIR DENTRO DEL FORMULARIO DE SEGUROS, NO DEBE ENVIAR EL FORMULARIO PADRE
    e.stopPropagation();

    if(!nomTransportista.trim()){
      setErrorMessages({ nomTransportistaErr: "Campo obligatorio" });
      return;
    }

    setErrorMessages({ nomTransportistaErr: "" });

    let result = false;

    if(transportistaToEdit?.idTransportista){
      result = await updateTransportista(transportistaToEdit.idTransportista,nomTransportista,isMonitoreoEspecializadoT);
    }else{
      result = await addTransportista(nomTransportista,isMonitoreoEspecializadoT);
    }

    if(result===false) onClose();
  };

  return (
    <>
        <div>
        <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-12 gap-6">
              <div className="md:col-span-8 col-span-12">
                <label htmlFor="nomTransportista" className="mb-2 block capitalize text-black">
                    <span className="text-red-500">*</span>Nombre de la línea transportista:
                </label>
                <TextInput
                    id="nomTransportista"
                    name="nomTransportista"
                    className="form-control"
                    type="text"
                    onChange={(e)=>setNomTransportista(e.target.value.toUpperCase())}
                    value={nomTransportista}
                    maxLength={65}
                />
                <span className="text-red-500">{errorMessages.nomTransportistaErr}</span>
              </div>
              <div className="md:col-span-4 col-span-12">
                <div className="flex items-center space-x-2 md:pt-9">
                    <Checkbox
                        id="isMonitoreoEspecializadoT"
                        onChange={(e)=>setIsMonitoreoEspecializadoT(e.target.checked)}
                        checked={isMonitoreoEspecializadoT}
                    />
                    <label htmlFor="isMonitoreoEspecializadoT" className="text-ld">
                      Necesita monitoreo especializado
                    </label>
                </div>
              </div>
            </div>

            {/* =========================================================
                NOTA Y FOOTER
            ========================================================= */}
            <ModalFooterActions
                onClose={onClose}
                isEdit={!!transportistaToEdit}
            />
        </form>
        </div>

        {/* ALERTAS DE ACCION */}
        <GlobalAlert />
    </>
  );
};
export default FormTransportista;
