"use client";
import React, { useState } from "react";
import {
  Modal,
  Button,
  TextInput,
  Label,
  Select,
  Checkbox,
} from "flowbite-react";
import { useClienteBaseStore } from "../context"; 
import { tipoDataClienteBase } from "../type/type-cliente-base";
import { Icon } from "@iconify/react/dist/iconify.js";

interface ClienteBaseFormProp{
    clienteBaseToEdit?:Omit<tipoDataClienteBase,'acciones'> | null;
    onClose:()=>void;
}

interface ErrorMessage {
    nomClienteBaseErr: string;
}
const errorMessage: ErrorMessage = {
    nomClienteBaseErr: "",
};

const FormClienteBase:React.FC<ClienteBaseFormProp> = ({onClose,clienteBaseToEdit}) => {
  const {addClienteBase,updateClienteBase}=useClienteBaseStore();
  const [nomClienteBase,setNomClienteBase]=useState(clienteBaseToEdit?.nomClienteBase || '');
  const [errorMessages, setErrorMessages] = useState(errorMessage);
  

  const handleSubmit = async (e: { preventDefault: () => void }) => {
    e.preventDefault();

    const error: ErrorMessage = {
        nomClienteBaseErr: "",
    };

    if (!nomClienteBase.trim()) {
        error.nomClienteBaseErr = "Campo obligatorio";
        setErrorMessages(error);
    } else{
        const sinError: ErrorMessage = {
            nomClienteBaseErr: "",
        };

        setErrorMessages(sinError);

        const formClienteBase = {nomClienteBase}
    
        if(clienteBaseToEdit?.idClienteBase){
        await updateClienteBase(clienteBaseToEdit.idClienteBase,formClienteBase);
        }else{
        await addClienteBase(formClienteBase);
        }
        onClose();
    }    
  };

  return (
    <>
      <div>
        <form onSubmit={handleSubmit}>

            <div className="grid grid-cols-12 gap-6">

                <div className="md:col-span-12 col-span-12">
                    <label htmlFor="" className="mb-2 block capitalize text-black">
                        <span className="text-red-500">*</span>Cliente base:
                    </label>
                    <TextInput
                        name="nomClienteBase"
                        className="form-control"
                        type="text"
                        onChange={(e)=>setNomClienteBase(e.target.value.toUpperCase())}
                        value={nomClienteBase}
                        maxLength={60}
                        required
                    />
                    <span className="text-red-500">{errorMessages.nomClienteBaseErr}</span>
                </div>

            </div>

            <div className="md:col-span-6 col-span-12 pt-3">
            Nota: Los campos señalados con el <span className="text-red-500">*</span> son obligatorios.
            </div>
            <Modal.Footer className="p-0 pt-6">
            <Button color={"primary"} className="bg-primary" type="submit">
                <Icon icon='ic:baseline-save' className="text-base me-1" width={24} /> {clienteBaseToEdit ? 'Actualizar' : 'Agregar'}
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
export default FormClienteBase;