"use client";
import React, { useState } from "react";
import {
  Modal,
  Button,
  TextInput,
  Label,
  Select,
} from "flowbite-react";
import { useContenedorStore } from "../context"; 
import { tipoDataContenedor } from "../type/type-contenedor";
import { Icon } from "@iconify/react/dist/iconify.js";

interface ContenedorFormProp{
  contenedorToEdit?:tipoDataContenedor | null;
  onClose:()=>void;
}

interface ErrorMessage {
    nomContenedorErr: string;
    idTipoContenedorCErr: string;
}
const errorMessage: ErrorMessage = {
    nomContenedorErr: "",
    idTipoContenedorCErr: "",
};

const FormContenedor:React.FC<ContenedorFormProp> = ({onClose,contenedorToEdit}) => {
  const [nomContenedor,setNomContenedor]=useState(contenedorToEdit?.nomContenedor || '');
  const [idTipoContenedorC,setIdTipoContenedorC]=useState(contenedorToEdit?.idTipoContenedorC || -1);
  const {addContenedor,updateContenedor}=useContenedorStore();
  const [errorMessages, setErrorMessages] = useState(errorMessage);


  const handleSubmit = async (e: { preventDefault: () => void }) => {
    e.preventDefault();

    const errorMessage: ErrorMessage = {
      nomContenedorErr: "",
      idTipoContenedorCErr: "",
    };

    

    if(!nomContenedor.trim()){
      errorMessage.nomContenedorErr = "Campo obligatorio";
      setErrorMessages(errorMessage);
    } else if(idTipoContenedorC===-1){
      errorMessage.idTipoContenedorCErr = "Campo obligatorio";
      setErrorMessages(errorMessage);
    } else{

      const errorMessage: ErrorMessage = {
        nomContenedorErr: "",
        idTipoContenedorCErr: "",
      };

      setErrorMessages(errorMessage);

      const formContenedor={
        nomContenedor,idTipoContenedorC
      }

      if(contenedorToEdit?.idContenedor){
        await updateContenedor(contenedorToEdit.idContenedor,formContenedor);
      }else{
        await addContenedor(formContenedor);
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
                  <span className="text-red-500">*</span>Contenedor:
              </label>
              <TextInput
                  name="nomContenedor"
                  className="form-control"
                  type="text"
                  onChange={(e)=>setNomContenedor(e.target.value.toUpperCase())}
                  value={nomContenedor}
                  maxLength={50}
                  required
              />
              <span className="text-red-500">{errorMessages.nomContenedorErr}</span>
            </div>

            <div className="md:col-span-12 col-span-12">
              <label htmlFor="" className="mb-2 block capitalize text-black">
                  <span className="text-red-500">*</span>Tipo de contenedor:
              </label>
              <Select
                  id="idTipoContenedorC"
                  className="select-md"
                  name="idTipoContenedorC"
                  onChange={(e)=>setIdTipoContenedorC(Number(e.target.value))}
                  value={idTipoContenedorC}
              >
                  <option value="-1">-Selecciona un tipo-</option>
                  <option value="1">SECO</option>
                  <option value="2">REFRIGERADO</option>
              </Select>     
              <span className="text-red-500">{errorMessages.idTipoContenedorCErr}</span>
            </div>
          </div>
            
            <div className="md:col-span-6 col-span-12 pt-3">
            Nota: Los campos señalados con el <span className="text-red-500">*</span> son obligatorios.
            </div>
            <Modal.Footer className="p-0 pt-6">
            <Button color={"primary"} className="bg-primary" type="submit">
                <Icon icon='ic:baseline-save' className="text-base me-1" width={24} /> {contenedorToEdit ? 'Actualizar' : 'Agregar'}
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
export default FormContenedor;