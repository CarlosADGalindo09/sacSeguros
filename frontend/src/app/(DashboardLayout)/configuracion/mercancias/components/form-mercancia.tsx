"use client";
import React, { useEffect, useState } from "react";
import {
  Modal,
  Button,
  TextInput,
  Label,
  Select,
} from "flowbite-react";
import { useMercanciaStore } from "../context"; 
import { tipoDataMercancia } from "../type/type-mercancia";
import { Icon } from "@iconify/react/dist/iconify.js";

interface MercanciaFormProp{
  mercanciaToEdit?:tipoDataMercancia | null;
  onClose:()=>void;
}

interface ErrorMessage {
    nomMercanciaErr: string;
    idTipoMercanciaMErr: string;
}
const errorMessage: ErrorMessage = {
    nomMercanciaErr: "",
    idTipoMercanciaMErr: "",
};

const FormMercancia:React.FC<MercanciaFormProp> = ({onClose,mercanciaToEdit}) => {
  const [nomMercancia,setNomMercancia]=useState(mercanciaToEdit?.nomMercancia || '');
  const [idTipoMercanciaM,setIdTipoMercanciaM]=useState(mercanciaToEdit?.idTipoMercanciaM || -1);
  const {addMercancia,updateMercancia,getTipoMercancia,tipoMercancia}=useMercanciaStore();
  const [errorMessages, setErrorMessages] = useState(errorMessage);


  const handleSubmit = async (e: { preventDefault: () => void }) => {
    e.preventDefault();
    
    const error: ErrorMessage = {
      nomMercanciaErr: "",
      idTipoMercanciaMErr: "",
    };

    if(!nomMercancia.trim()){
      error.nomMercanciaErr = "Campo obligatorio";
      setErrorMessages(error);
    } else if(idTipoMercanciaM===-1){
      error.idTipoMercanciaMErr = "Campo obligatorio";
      setErrorMessages(error);
    } else{

      const sinError: ErrorMessage = {
        nomMercanciaErr: "",
        idTipoMercanciaMErr: "",
      };

      setErrorMessages(sinError);

      const formMercancia={nomMercancia,idTipoMercanciaM}

      if(mercanciaToEdit?.idMercancia){
        await updateMercancia(mercanciaToEdit.idMercancia,formMercancia);
      }else{
        await addMercancia(formMercancia);
      }
      onClose();
    }
  };

  useEffect(()=>{
    /* CARGAMOS LA LISTA DE REGISTROS */
    getTipoMercancia();
  },[getTipoMercancia]);

  return (
    <>
        <div>
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-12 gap-6">
            <div className="md:col-span-6 col-span-12">
              <label htmlFor="" className="mb-2 block capitalize text-black">
                  <span className="text-red-500">*</span>Tipo de marcancia:
              </label>
              <TextInput
                  name="nomMercancia"
                  className="form-control"
                  type="text"
                  onChange={(e)=>setNomMercancia(e.target.value.toUpperCase())}
                  value={nomMercancia}
                  maxLength={200}
                  required
              />
              <span className="text-red-500">{errorMessages.nomMercanciaErr}</span>
            </div>
            <div className="md:col-span-12 col-span-12">
              <label htmlFor="" className="mb-2 block capitalize text-black">
                  <span className="text-red-500">*</span>Tipo de mercancia:
              </label>
              <Select
                  id="idTipoMercanciaM"
                  className="select-md"
                  name="idTipoMercanciaM"
                  onChange={(e)=>setIdTipoMercanciaM(Number(e.target.value))}
                  value={idTipoMercanciaM}
              >
                  <option value="-1">-Selecciona un tipo-</option>
                  {tipoMercancia.map((item) => [
                      <option key={item.idTipoMercancia} value={item.idTipoMercancia}>{item.nomTipoMercancia}</option>
                  ])}
              </Select>     
              <span className="text-red-500">{errorMessages.idTipoMercanciaMErr}</span>
            </div>
          </div>
            
          <div className="md:col-span-6 col-span-12 pt-3">
          Nota: Los campos señalados con el <span className="text-red-500">*</span> son obligatorios.
          </div>
          <Modal.Footer className="p-0 pt-6">
          <Button color={"primary"} className="bg-primary" type="submit">
              <Icon icon='ic:baseline-save' className="text-base me-1" width={24} /> {mercanciaToEdit ? 'Actualizar' : 'Agregar'}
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
export default FormMercancia;