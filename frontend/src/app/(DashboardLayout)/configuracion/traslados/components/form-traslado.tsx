"use client";
import React, { useState } from "react";
import {
  Modal,
  Button,
  TextInput,
  Label,
} from "flowbite-react";
import { useTrasladoStore } from "../context"; 
import { tipoDataTraslado } from "../type/type-traslado";
import { Icon } from "@iconify/react/dist/iconify.js";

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
  const [nomTraslado,setNomTraslado]=useState(trasladoToEdit?.nomTraslado || '')
  const {addTraslado,updateTraslado}=useTrasladoStore();
  const [errorMessages, setErrorMessages] = useState(errorMessage);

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

      if(trasladoToEdit?.idTraslado){
        await updateTraslado(trasladoToEdit.idTraslado,nomTraslado);
      }else{
        await addTraslado(nomTraslado);
      }
      onClose();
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
                  required
              />
              <span className="text-red-500">{errorMessages.nomTrasladoErr}</span>
            </div>
            <div className="md:col-span-6 col-span-12 pt-3">
            Nota: Los campos señalados con el <span className="text-red-500">*</span> son obligatorios.
            </div>
            <Modal.Footer className="p-0 pt-6">
            <Button color={"primary"} className="bg-primary" type="submit">
                <Icon icon='ic:baseline-save' className="text-base me-1" width={24} /> {trasladoToEdit ? 'Actualizar' : 'Agregar'}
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
export default FormTraslado;