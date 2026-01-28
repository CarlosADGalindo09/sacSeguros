"use client";
import React, { useState } from "react";
import {
  Modal,
  Button,
  TextInput,
  Label,
  Select,
  FileInput,
} from "flowbite-react";
import { useHomeStore } from "../../../home/context"; 
import { Icon } from "@iconify/react/dist/iconify.js";

interface ImagenFormProp{
  onClose:()=>void;
}

interface ErrorMessage {
    nomImagenErr: string;
    fileImagenErr: string;
}
const errorMessage: ErrorMessage = {
    nomImagenErr: "",
    fileImagenErr: "",
};

const FormImagen:React.FC<ImagenFormProp> = ({onClose,}) => {
  const {addImagen,error}=useHomeStore();
  const [fileImagen,setFileImagen]=useState<File | null>(null);
  const [nomImagen,setNomImagen]=useState('');
  const [errorMessages, setErrorMessages] = useState(errorMessage);

  const handleSubmit = async (e: { preventDefault: () => void }) => {
    e.preventDefault();

    const tiposPermitidos=[
      'image/jpeg',
      'image/jpg',
      'image/png',
    ]

    const error: ErrorMessage = {
        nomImagenErr: "",
        fileImagenErr: "",
    };

    if(!nomImagen.trim()){
      error.nomImagenErr = "Campo obligatorio";
      setErrorMessages(error);
    }else if(!fileImagen){
      error.fileImagenErr = "Campo obligatorio";
      setErrorMessages(error);
    } else if(!tiposPermitidos.includes(fileImagen.type)){
      error.fileImagenErr = "Solo se permiten archivos jpg, jpeg o png";
      setErrorMessages(error);
    } else if(fileImagen.size>1*1024*1024){
      error.fileImagenErr = "El tamaño de la imagen es mayor a 1mb";
      setErrorMessages(error);
    } else{

      const sinError: ErrorMessage = {
        nomImagenErr: "",
        fileImagenErr: "",
      };

      setErrorMessages(sinError);
      const formImagen = {fileImagen,nomImagen}
      
      await addImagen(formImagen);

      onClose();  
    }    
    
  };

  return (
    <>
      <div>
        <form onSubmit={handleSubmit}>
            <div className="md:col-span-6 col-span-12">
              <label htmlFor="" className="mb-2 block capitalize text-black">
                  <span className="text-red-500">*</span>Nombre de imagen:
              </label>
              <TextInput
                  name="nomImagen"
                  className="form-control"
                  type="text"
                  onChange={(e)=>setNomImagen(e.target.value.toUpperCase())}
                  value={nomImagen}
                  maxLength={50}
                  required
              />
              <span className="text-red-500">{errorMessages.nomImagenErr}</span>
            </div>
            <div id="fileUpload" className="md:col-span-6 col-span-12 pt-3">
                <div className="mb-2 block">
                    <label htmlFor="" className="mb-2 block capitalize text-black">
                        <span className="text-red-500">*</span>Subir imagen:
                    </label>
                </div>
                <FileInput
                    id="file"
                    onChange={(e:any)=>setFileImagen(e.target.files[0])}
                    accept="image/*"
                    helperText="La imagen debe pesar menos de 1mb"
                />
                <span className="text-red-500">{errorMessages.fileImagenErr}</span>
            </div>
            <div className="md:col-span-6 col-span-12 pt-3">
            Nota: Los campos señalados con el <span className="text-red-500">*</span> son obligatorios.
            </div>
            <Modal.Footer className="p-0 pt-6">
            <Button color={"primary"} className="bg-primary" type="submit">
                <Icon icon='ic:baseline-save' className="text-base me-1" width={24} /> Agregar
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
export default FormImagen;