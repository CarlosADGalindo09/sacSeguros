"use client";
import React, { useState } from "react";
import {
  Modal,
  Button,
  TextInput,
  Label,
  Select,
} from "flowbite-react";
import { useSeguroStore } from "../context"; 
import { tipoDataCajaSeguroMer } from "../type/type-seguro";

interface CajaSeguroMerFormProp{
    cajaSeguroMerToEdit?:Omit<tipoDataCajaSeguroMer,'acciones'> | null;
    onClose:()=>void;
}

const FormCajaSeguroMer:React.FC<CajaSeguroMerFormProp> = ({onClose,cajaSeguroMerToEdit}) => {
  const {addCajaSeguroMer,updateCajaSeguroMer}=useSeguroStore();
  const [numCajaCSM,setNumCajaCSM]=useState(cajaSeguroMerToEdit?.numCajaCSM || '');
  const [tipoCajaCSM,setTipoCajaCSM]=useState(cajaSeguroMerToEdit?.tipoCajaCSM || '');
  

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const formCajaSeguroMer = {numCajaCSM,tipoCajaCSM}
      
    if(cajaSeguroMerToEdit?.idCajaSeguroMer){
      await updateCajaSeguroMer(cajaSeguroMerToEdit.idCajaSeguroMer,formCajaSeguroMer);
    }else{
      await addCajaSeguroMer(formCajaSeguroMer);
    }
    onClose();
  };

  return (
    <>
      <div>
        <form onSubmit={handleSubmit}>
            <div className="md:col-span-6 col-span-12">
                <label htmlFor="" className="mb-2 block capitalize text-black">
                  <span className="text-red-500">*</span>Número:
              </label>
                <TextInput
                    name="numCajaCSM"
                    className="form-control"
                    type="text"
                    onChange={(e)=>setNumCajaCSM(e.target.value.toUpperCase())}
                    value={numCajaCSM}
                    maxLength={60}
                    required
                />
            </div>
            <div className="md:col-span-6 col-span-12">
                <label htmlFor="" className="mb-2 block capitalize text-black">
                  <span className="text-red-500">*</span>Tipo:
              </label>
                <TextInput
                    name="tipoCajaCSM"
                    className="form-control"
                    type="text"
                    onChange={(e)=>setTipoCajaCSM(e.target.value.toUpperCase())}
                    value={tipoCajaCSM}
                    maxLength={60}
                    required
                />
            </div>
            <div className="md:col-span-6 col-span-12 pt-3">
            Nota: Los campos señalados con el <span className="text-red-500">*</span> son obligatorios.
            </div>
            <Modal.Footer className="p-0 pt-6">
            <Button color={"primary"} className="bg-primary" type="submit">
                {cajaSeguroMerToEdit ? 'Actualizar' : 'Agregar'}
            </Button>
            <Button color="error" onClick={onClose}>
                Cancelar
            </Button>
            </Modal.Footer>
        </form>
      </div>
    </>
  );
};
export default FormCajaSeguroMer;