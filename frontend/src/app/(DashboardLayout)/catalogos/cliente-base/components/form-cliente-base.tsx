"use client";
import { useShallow } from 'zustand/react/shallow';
import React, { useState } from "react";
import {
  Modal,
  Button,
  TextInput,
} from "flowbite-react";
import { useClienteBaseStore } from "../context"; 
import { tipoDataClienteBase } from "../type/type-cliente-base";
import { Icon } from "@/lib/iconos";
import GlobalAlert from "@/hooks/globalAlert";
import ModalFooterActions from "@/app/components/modal-footer-button/modal-footer-button";
import { useEnfocarError } from "@/hooks/useEnfocarError";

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
  const { addClienteBase, updateClienteBase } = useClienteBaseStore(useShallow((s) => ({ addClienteBase: s.addClienteBase, updateClienteBase: s.updateClienteBase })));
  const [nomClienteBase,setNomClienteBase]=useState(clienteBaseToEdit?.nomClienteBase || '');
  const [errorMessages, setErrorMessages] = useState(errorMessage);  
  //AL HABER UN ERROR SE ENFOCA EL CAMPO PARA CORREGIRLO
  useEnfocarError(errorMessages);

  const handleSubmit = async (e: { preventDefault: () => void }) => {
    e.preventDefault();

    const errorForm: ErrorMessage = {
        nomClienteBaseErr: "",
    };

    if (!nomClienteBase.trim()) {
        errorForm.nomClienteBaseErr = "Campo obligatorio";
        setErrorMessages(errorForm);
    } else{
        const sinError: ErrorMessage = {
            nomClienteBaseErr: "",
        };

        setErrorMessages(sinError);

        const formClienteBase = {nomClienteBase}

        let result = false;
    
        if(clienteBaseToEdit?.idClienteBase){
           await updateClienteBase(clienteBaseToEdit.idClienteBase,formClienteBase);
        }else{
           result = await addClienteBase(formClienteBase);
        }
        
        if(result===false) onClose();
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
                    />
                    <span className="text-red-500">{errorMessages.nomClienteBaseErr}</span>
                </div>

            </div>

            {/* =========================================================
                NOTA Y FOOTER
            ========================================================= */}
            <ModalFooterActions
                onClose={onClose}
                isEdit={!!clienteBaseToEdit}
            />
        </form>
      </div>
                                                
    {/* ALERTAS DE ACCION */}
    <GlobalAlert />
    </>
  );
};
export default FormClienteBase;