"use client";
import React, { useState } from "react";
import {
  Modal,
  Button,
  TextInput,
  Label,
} from "flowbite-react";
import { useEmpaqueStore } from "../context"; 
import { tipoDataEmpaque } from "../type/type-empaque";
import { Icon } from "@iconify/react/dist/iconify.js";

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
  const [nomEmpaque,setNomEmpaque]=useState(empaqueToEdit?.nomEmpaque || '')
  const {addEmpaque,updateEmpaque}=useEmpaqueStore();
  const [errorMessages, setErrorMessages] = useState(errorMessage);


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

      if(empaqueToEdit?.idEmpaque){
        await updateEmpaque(empaqueToEdit.idEmpaque,nomEmpaque.trim());
      }else{
        await addEmpaque(nomEmpaque.trim());
      }
      onClose();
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
                  required
              />
              <span className="text-red-500">{errorMessages.nomEmpaqueErr}</span>
            </div>
            <div className="md:col-span-6 col-span-12 pt-3">
            Nota: Los campos señalados con el <span className="text-red-500">*</span> son obligatorios.
            </div>
            <Modal.Footer className="p-0 pt-6">
            <Button color={"primary"} className="bg-primary" type="submit">
                <Icon icon='ic:baseline-save' className="text-base me-1" width={24} /> {empaqueToEdit ? 'Actualizar' : 'Agregar'}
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
export default FormEmpaque;