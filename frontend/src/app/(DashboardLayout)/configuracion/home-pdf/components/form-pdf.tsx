"use client";
import React, { useState } from "react";
import {
  Modal,
  Button,
  TextInput,
  FileInput,
} from "flowbite-react";
import { useHomeStore } from "../../../home/context"; 
import { Icon } from "@iconify/react/dist/iconify.js";
import GlobalAlert from "@/hooks/globalAlert";
import ModalFooterActions from "@/app/components/modal-footer-button/modal-footer-button";
import { useEnfocarError } from "@/hooks/useEnfocarError";

interface PdfFormProp{
  onClose:()=>void;
}

interface ErrorMessage {
    nomPdfErr: string;
    filePdfErr: string;
}

const errorMessage: ErrorMessage = {
    nomPdfErr: "",
    filePdfErr: "",
};

const FormPdf:React.FC<PdfFormProp> = ({onClose,}) => {
  const {addPdf}=useHomeStore();
  const [filePdf,setFilePdf]=useState<File | null>(null);
  const [nomPdf,setNomPdf]=useState('');
  const [errorMessages, setErrorMessages] = useState(errorMessage);
  //AL HABER UN ERROR SE ENFOCA EL CAMPO PARA CORREGIRLO
  useEnfocarError(errorMessages);

  const handleSubmit = async (e: { preventDefault: () => void }) => {
    e.preventDefault();

    const error: ErrorMessage = {
        nomPdfErr: "",
        filePdfErr: "",
    };

    if(!nomPdf.trim()){
      error.nomPdfErr = "Campo obligatorio";
      setErrorMessages(error);
    }else if(!filePdf){
      error.filePdfErr = "Campo obligatorio";
      setErrorMessages(error);
    } else if(filePdf.type !== 'application/pdf'){
      error.filePdfErr = "Solo se permiten archivos pdf";
      setErrorMessages(error);
    } else if(filePdf.size > 1*1024*1024){
      error.filePdfErr = "El tamaño del PDF es mayor a 1mb";
      setErrorMessages(error);
    } else{

      const sinError: ErrorMessage = {
        nomPdfErr: "",
        filePdfErr: "",
      };

      setErrorMessages(sinError);

      const formPdf = {filePdf,nomPdf}

      let result = false;

      result = await addPdf(formPdf);

      if(result===false) onClose();
    }  
  };

  return (
    <>
      <div>
        <form onSubmit={handleSubmit}>
            <div className="md:col-span-6 col-span-12">
              <label htmlFor="" className="mb-2 block capitalize text-black">
                  <span className="text-red-500">*</span>Nombre del PDF:
              </label>
              <TextInput
                  name="nomPdf"
                  className="form-control"
                  type="text"
                  onChange={(e)=>setNomPdf(e.target.value.toUpperCase())}
                  value={nomPdf}
                  maxLength={50}
              />
              <span className="text-red-500">{errorMessages.nomPdfErr}</span>
            </div>
            <div id="fileUpload" className="md:col-span-6 col-span-12 pt-3">
                <div className="mb-2 block">
                    <label htmlFor="" className="mb-2 block capitalize text-black">
                        <span className="text-red-500">*</span>Subir PDF:
                    </label>
                </div>
                <FileInput
                    id="filePdf"
                    onChange={(e:any)=>setFilePdf(e.target.files[0])}
                    accept=".pdf"
                    helperText="La imagen debe pesar menos de 1mb"
                />
                <span className="text-red-500">{errorMessages.filePdfErr}</span>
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
export default FormPdf;