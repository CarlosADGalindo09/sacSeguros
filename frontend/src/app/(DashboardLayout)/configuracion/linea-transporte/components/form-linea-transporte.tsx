"use client";
import React, { useState } from "react";
import {
  Modal,
  Button,
  TextInput,
  Label,
} from "flowbite-react";
import { useLineaTransporteStore } from "../context"; 
import { tipoDataLineaTransporte } from "../type/type-linea-transporte";
import { Icon } from "@iconify/react/dist/iconify.js";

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
  const [nomLineaTransporte,setNomLineaTransporte]=useState(lineaTransporteToEdit?.nomLineaTransporte || '')
  const {addLineaTransporte,updateLineaTransporte}=useLineaTransporteStore();
  const [errorMessages, setErrorMessages] = useState(errorMessage);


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

      if(lineaTransporteToEdit?.idLineaTransporte){
        await updateLineaTransporte(lineaTransporteToEdit.idLineaTransporte,nomLineaTransporte);
      }else{
        await addLineaTransporte(nomLineaTransporte);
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
                  <span className="text-red-500">*</span>Linea de transporte:
              </label>
              <TextInput
                  name="nomLineaTransporte"
                  className="form-control"
                  type="text"
                  onChange={(e)=>setNomLineaTransporte(e.target.value.toUpperCase())}
                  value={nomLineaTransporte}
                  maxLength={50}
                  required
              />
              <span className="text-red-500">{errorMessages.nomLineaTransporteErr}</span>
            </div>
            <div className="md:col-span-6 col-span-12 pt-3">
            Nota: Los campos señalados con el <span className="text-red-500">*</span> son obligatorios.
            </div>
            <Modal.Footer className="p-0 pt-6">
            <Button color={"primary"} className="bg-primary" type="submit">
                <Icon icon='ic:baseline-save' className="text-base me-1" width={24} /> {lineaTransporteToEdit ? 'Actualizar' : 'Agregar'}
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
export default FormLineaTransporte;