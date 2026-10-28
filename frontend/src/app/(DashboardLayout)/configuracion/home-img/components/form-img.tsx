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
import GlobalAlert from "@/hooks/globalAlert";
import ModalFooterActions from "@/app/components/modal-footer-button/modal-footer-button";
import { useEnfocarError } from "@/hooks/useEnfocarError";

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
  const {addImagen}=useHomeStore();
  const [fileImagen,setFileImagen]=useState<File | null>(null);
  const [nomImagen,setNomImagen]=useState('');
  const [errorMessages, setErrorMessages] = useState(errorMessage);
  //AL HABER UN ERROR SE ENFOCA EL CAMPO PARA CORREGIRLO
  useEnfocarError(errorMessages);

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
      
      let result = false;

      result = await addImagen(formImagen);

      if(result===false) onClose();  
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
                    id="fileImagen"
                    onChange={(e:any)=>setFileImagen(e.target.files[0])}
                    accept="image/*"
                    helperText="La imagen debe pesar menos de 1mb"
                />
                <span className="text-red-500">{errorMessages.fileImagenErr}</span>
            </div>
            
            {/* =========================================================
                NOTA Y FOOTER
            ========================================================= */}
            <ModalFooterActions
                onClose={onClose}
                isEdit={!!false}
            />
        </form>
      </div>
                                                
      {/* ALERTAS DE ACCION */}
      <GlobalAlert />
    </>
  );
};
export default FormImagen;