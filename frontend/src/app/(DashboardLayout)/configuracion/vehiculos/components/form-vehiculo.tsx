"use client";
import { useShallow } from 'zustand/react/shallow';
import React, { useState } from "react";
import {
  Modal,
  Button,
  TextInput,
} from "flowbite-react";
import { useVehiculoStore } from "../context"; 
import { tipoDataTipoVehiculo } from "../type/type-vehiculo";
import { Icon } from "@/lib/iconos";
import GlobalAlert from "@/hooks/globalAlert";
import ModalFooterActions from "@/app/components/modal-footer-button/modal-footer-button";
import { useEnfocarError } from "@/hooks/useEnfocarError";

interface VehiculoFormProp{
  vehiculoToEdit?:tipoDataTipoVehiculo | null;
  onClose:()=>void;
}

interface ErrorMessage {
    nomVehiculoErr: string;
}

const errorMessage: ErrorMessage = {
    nomVehiculoErr: "",
};

const FormVehiculo:React.FC<VehiculoFormProp> = ({onClose,vehiculoToEdit}) => {
  const { addVehiculo, updateVehiculo } = useVehiculoStore(useShallow((s) => ({ addVehiculo: s.addVehiculo, updateVehiculo: s.updateVehiculo })));

  const [nomVehiculo,setNomVehiculo]=useState(vehiculoToEdit?.nomVehiculo || '');
  const [errorMessages, setErrorMessages] = useState(errorMessage);
  //AL HABER UN ERROR SE ENFOCA EL CAMPO PARA CORREGIRLO
  useEnfocarError(errorMessages);

  const handleSubmit = async (e: { preventDefault: () => void }) => {
    e.preventDefault();

    const error: ErrorMessage = {
        nomVehiculoErr: "",
    };

    if(!nomVehiculo.trim()){
      error.nomVehiculoErr = "Campo obligatorio";
      setErrorMessages(error);
    }else{

      const error: ErrorMessage = {
        nomVehiculoErr: "",
      };

      setErrorMessages(error);

      let result = false;

      if(vehiculoToEdit?.idVehiculo){
        result = await updateVehiculo(vehiculoToEdit.idVehiculo,nomVehiculo);
      }else{
        result = await addVehiculo(nomVehiculo);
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
                  <span className="text-red-500">*</span>Tipo de vehículo:
              </label>
              <TextInput
                  name="nomVehiculo"
                  className="form-control"
                  type="text"
                  onChange={(e)=>setNomVehiculo(e.target.value.toUpperCase())}
                  value={nomVehiculo}
                  maxLength={50}
              />
              <span className="text-red-500">{errorMessages.nomVehiculoErr}</span>
            </div>
            
            {/* =========================================================
                NOTA Y FOOTER
            ========================================================= */}
            <ModalFooterActions
                onClose={onClose}
                isEdit={!!vehiculoToEdit}
            />
        </form>
        </div>
                                                  
        {/* ALERTAS DE ACCION */}
        <GlobalAlert />
    </>
  );
};
export default FormVehiculo;