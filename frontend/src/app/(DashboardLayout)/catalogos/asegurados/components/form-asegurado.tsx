"use client";
import React, { useState } from "react";
import {
  Modal,
  Button,
  TextInput,
  Label,
  Checkbox,
} from "flowbite-react";
import { useAseguradoStore } from "../context"; 
import { tipoDataAsegurado } from "../type/type-asegurado";
import { Omit } from "lodash";
import { Icon } from "@iconify/react/dist/iconify.js";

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
  const [defaultA,setDefaultA]=useState(aseguradoToEdit?.defaultA || false)
  const {addAsegurado,updateAsegurado}=useAseguradoStore();
  const [errorMessages, setErrorMessages] = useState(errorMessage);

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

      const formAsegurado = {nomAsegurado,defaultA}

      if(aseguradoToEdit?.idAsegurado){
        await updateAsegurado(aseguradoToEdit.idAsegurado,formAsegurado);
      }else{
        await addAsegurado(formAsegurado);
      }
      onClose();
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
                  required
              />
              <span className="text-red-500">{errorMessages.nomAseguradoErr}</span>
            </div>
            <div className="md:col-span-2 col-span-12">
                <div className="flex items-center space-x-2 pt-9">
                    <Checkbox 
                        id="defaultA" 
                        onChange={(e)=>setDefaultA(e.target.checked)}
                        checked={defaultA}
                    />
                    <label htmlFor="defaultA" className="text-ld">
                    Default
                    </label>
                </div>
            </div>
            <div className="md:col-span-6 col-span-12 pt-3">
            Nota: Los campos señalados con el <span className="text-red-500">*</span> son obligatorios.
            </div>
            <Modal.Footer className="p-0 pt-6">
            <Button color={"primary"} className="bg-primary" type="submit">
                <Icon icon='ic:baseline-save' className="text-base me-1" width={24} /> {aseguradoToEdit ? 'Actualizar' : 'Agregar'}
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
export default FormAsegurado;