"use client";
import React, { useState } from "react";
import {
  Modal,
  Button,
  TextInput,
  Label,
} from "flowbite-react";
import { useComisionistaStore } from "../context"; 
import { tipoDataComisionista } from "../type/type-comisionista";
import { Icon } from "@iconify/react/dist/iconify.js";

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
  const {addComisionista,updateComisionista}=useComisionistaStore();
  const [errorMessages, setErrorMessages] = useState(errorMessage);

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

      if(comisionistaToEdit?.idComisionista){
        await updateComisionista(comisionistaToEdit.idComisionista,nomComisionista);
      }else{
        await addComisionista(nomComisionista);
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
                  <span className="text-red-500">*</span>Comisionista:
              </label>
              <TextInput
                  name="nomComisionista"
                  className="form-control"
                  type="text"
                  onChange={(e)=>setNomComisionista(e.target.value.toUpperCase())}
                  value={nomComisionista}
                  maxLength={60}
                  required
              />
              <span className="text-red-500">{errorMessages.nomComisionistaErr}</span>
            </div>
            <div className="md:col-span-6 col-span-12 pt-3">
            Nota: Los campos señalados con el <span className="text-red-500">*</span> son obligatorios.
            </div>
            <Modal.Footer className="p-0 pt-6">
            <Button color={"primary"} className="bg-primary" type="submit">
                <Icon icon='ic:baseline-save' className="text-base me-1" width={24} /> {comisionistaToEdit ? 'Actualizar' : 'Agregar'}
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
export default FormComisionista;