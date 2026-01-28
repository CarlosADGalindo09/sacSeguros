"use client";
import React, { useState } from "react";
import {
  Modal,
  Button,
  TextInput,
  Label,
} from "flowbite-react";
import { useMonedaStore } from "../context"; 
import { tipoDataMoneda } from "../type/type-moneda";
import { Omit } from "lodash";
import { Icon } from "@iconify/react/dist/iconify.js";

interface MonedaFormProp{
  monedaToEdit?:Omit<tipoDataMoneda,'acciones'> | null;
  onClose:()=>void;
}

interface ErrorMessage {
    nomMonedaErr: string;
    codigoMErr: string;
}

const errorMessage: ErrorMessage = {
    nomMonedaErr: "",
    codigoMErr: "",
};

const FormMoneda:React.FC<MonedaFormProp> = ({onClose,monedaToEdit}) => {
  const [nomMoneda,setNomMoneda]=useState(monedaToEdit?.nomMoneda || '')
  const [codigoM,setCodigoM]=useState(monedaToEdit?.codigoM || '')
  const {addMoneda,updateMoneda}=useMonedaStore();
  const [errorMessages, setErrorMessages] = useState(errorMessage);

  const handleSubmit = async (e: { preventDefault: () => void }) => {
    e.preventDefault();
    
    const error: ErrorMessage = {
      nomMonedaErr: "",
      codigoMErr: "",
    };

    if(!nomMoneda.trim()){
      error.nomMonedaErr = "Campo obligatorio";
      setErrorMessages(error);
    } else if(!codigoM.trim()){
      error.codigoMErr = "Campo obligatorio";
      setErrorMessages(error);
    } else{

      const sinError: ErrorMessage = {
        nomMonedaErr: "",
        codigoMErr: "",
      };

      setErrorMessages(sinError);

      const formMoneda = {nomMoneda,codigoM}

      if(monedaToEdit?.idMoneda){
        await updateMoneda(monedaToEdit.idMoneda,formMoneda);
      }else{
        await addMoneda(formMoneda);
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
                  <span className="text-red-500">*</span>Moneda:
              </label>
              <TextInput
                  name="nomMoneda"
                  className="form-control"
                  type="text"
                  onChange={(e)=>setNomMoneda(e.target.value.toUpperCase())}
                  value={nomMoneda}
                  maxLength={20}
                  required
              />
              <span className="text-red-500">{errorMessages.nomMonedaErr}</span>
            </div>
            <div className="md:col-span-6 col-span-12">
              <label htmlFor="" className="mb-2 block capitalize text-black">
                  <span className="text-red-500">*</span>Código:
              </label>
              <TextInput
                  name="codigoM"
                  className="form-control"
                  type="text"
                  onChange={(e)=>setCodigoM(e.target.value.toUpperCase())}
                  value={codigoM}
                  maxLength={5}
                  required
              />
              <span className="text-red-500">{errorMessages.codigoMErr}</span>
            </div>
            <div className="md:col-span-6 col-span-12 pt-3">
            Nota: Los campos señalados con el <span className="text-red-500">*</span> son obligatorios.
            </div>
            <Modal.Footer className="p-0 pt-6">
            <Button color={"primary"} className="bg-primary" type="submit">
                <Icon icon='ic:baseline-save' className="text-base me-1" width={24} /> {monedaToEdit ? 'Actualizar' : 'Agregar'}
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
export default FormMoneda;