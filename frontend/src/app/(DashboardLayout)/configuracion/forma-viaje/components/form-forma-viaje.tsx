"use client";
import React, { useState } from "react";
import {
  Modal,
  Button,
  TextInput,
  Label,
} from "flowbite-react";
import { useFormaViajaStore } from "../context"; 
import { tipoDataFormaViaja } from "../type/type-forma-viaje";
import { Icon } from "@iconify/react/dist/iconify.js";

interface FormaViajaFormProp{
  formaViajaToEdit?:tipoDataFormaViaja | null;
  onClose:()=>void;
}

interface ErrorMessage {
    nomFormaViajaErr: string;
}

const errorMessage: ErrorMessage = {
    nomFormaViajaErr: "",
};

const FormFormaViaja:React.FC<FormaViajaFormProp> = ({onClose,formaViajaToEdit}) => {
  const [nomFormaViaja,setNomFormaViaja]=useState(formaViajaToEdit?.nomFormaViaja || '')
  const {addFormaViaja,updateFormaViaja}=useFormaViajaStore();
  const [errorMessages, setErrorMessages] = useState(errorMessage);

  const handleSubmit = async (e: { preventDefault: () => void }) => {
    e.preventDefault();

    const error: ErrorMessage = {
        nomFormaViajaErr: "",
    };

    if(!nomFormaViaja.trim()){
      error.nomFormaViajaErr = "Campo obligatorio";
      setErrorMessages(error);
    }else{

      const error: ErrorMessage = {
        nomFormaViajaErr: "",
      };

      setErrorMessages(error);
      
      if(formaViajaToEdit?.idFormaViaja){
        await updateFormaViaja(formaViajaToEdit.idFormaViaja,nomFormaViaja);
      }else{
        await addFormaViaja(nomFormaViaja);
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
                  <span className="text-red-500">*</span>Forma en que viaja:
              </label>
              <TextInput
                  name="nomFormaViaja"
                  className="form-control"
                  type="text"
                  onChange={(e)=>setNomFormaViaja(e.target.value.toUpperCase())}
                  value={nomFormaViaja}
                  maxLength={20}
                  required
              />
              <span className="text-red-500">{errorMessages.nomFormaViajaErr}</span>
            </div>
            <div className="md:col-span-6 col-span-12 pt-3">
            Nota: Los campos señalados con el <span className="text-red-500">*</span> son obligatorios.
            </div>
            <Modal.Footer className="p-0 pt-6">
            <Button color={"primary"} className="bg-primary" type="submit">
                <Icon icon='ic:baseline-save' className="text-base me-1" width={24} /> {formaViajaToEdit ? 'Actualizar' : 'Agregar'}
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
export default FormFormaViaja;