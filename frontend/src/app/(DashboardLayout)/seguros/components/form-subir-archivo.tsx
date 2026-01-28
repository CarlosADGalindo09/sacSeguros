"use client";
import React, { useEffect, useState } from "react";
import {
  Modal,
  Button,
  TextInput,
  Label,
  Select,
  FileInput,
  Alert,
} from "flowbite-react";
import { useSeguroStore } from "../context"; 
import { Icon } from "@iconify/react/dist/iconify.js";

interface PdfFormProp{
    idCertificadoSeguro?:number | null;
    onClose:()=>void;
}

interface ErrorMessage {
    archivoUnoCSErr: string;
    certificadoUnoCSErr: string;
}
const errorMessage: ErrorMessage = {
    archivoUnoCSErr: "",
    certificadoUnoCSErr: "",
};

const FormPdf:React.FC<PdfFormProp> = ({onClose,idCertificadoSeguro}) => {
  const {updateCertificadoSeguro,verifyCertificadoSeguro,clearAlert,alert}=useSeguroStore();
  const [archivoUnoCS,setArchivoUnoCS]=useState<File | null>(null);
  const [certificadoUnoCS,setCertificadoUnoCS]=useState('');
  const [archivoDosCS,setArchivoDosCS]=useState<File | null>(null);
  const [certificadoDosCS,setCertificadoDosCS]=useState('');
  const [archivoTresCS,setArchivoTresCS]=useState<File | null>(null);
  const [certificadoTresCS,setCertificadoTresCS]=useState('');
  const [errorMessages, setErrorMessages] = useState(errorMessage);

    const verifyCertificado = async (certificadoSeguro:string) => {
        await verifyCertificadoSeguro(certificadoSeguro);
    };

  const handleSubmit = async (e: { preventDefault: () => void }) => {
    e.preventDefault();

    const error: ErrorMessage = {
        archivoUnoCSErr: "",
        certificadoUnoCSErr: "",
    };

    if(!archivoUnoCS){
      error.archivoUnoCSErr = "Campo obligatorio";
      setErrorMessages(error);
    } else if(archivoUnoCS.type !== 'application/pdf'){
      error.archivoUnoCSErr = "Solo se permiten archivos pdf";
      setErrorMessages(error);
    } else if(archivoUnoCS.size > 5*1024*1024){
      error.archivoUnoCSErr = "El tamaño del PDF es mayor a 5mb";
      setErrorMessages(error);
    } else{

      const sinError: ErrorMessage = {
        archivoUnoCSErr: "",
        certificadoUnoCSErr: "",
      };

      setErrorMessages(sinError);

      const formPdf = {archivoUnoCS,certificadoUnoCS}
      await updateCertificadoSeguro(Number(idCertificadoSeguro),formPdf);
      onClose();
    }  
  };

  useEffect(()=>{
        /* ACTIVAN LAS ALERTAS DE MENSAJES DE ACCION */
        if(alert){
        const timer=setTimeout(() => {
        clearAlert();
        }, 3000);
        return ()=> clearTimeout(timer);
        }
    },[alert,clearAlert]);

  return (
    <>
      <div>
        <form onSubmit={handleSubmit}>
            <div className="md:col-span-6 col-span-12">
              <label htmlFor="" className="mb-2 block capitalize text-black">
                  <span className="text-red-500">*</span>Número de certificado 1:
              </label>
              <TextInput
                  name="certificadoUnoCS"
                  className="form-control"
                  type="text"
                  onChange={(e)=>setCertificadoUnoCS(e.target.value.toUpperCase())}
                  onBlur={(e)=>verifyCertificado(String(e.target.value.toUpperCase()))}
                  value={certificadoUnoCS}
                  maxLength={50}
                  required
              />
              <span className="text-red-500">{errorMessages.certificadoUnoCSErr}</span>
            </div>
            <div id="fileUpload" className="md:col-span-6 col-span-12 pt-3">
                <div className="mb-2 block">
                    <label htmlFor="" className="mb-2 block capitalize text-black">
                        <span className="text-red-500">*</span>Archivo de certificado 1:
                    </label>
                </div>
                <FileInput
                    id="file"
                    onChange={(e:any)=>setArchivoUnoCS(e.target.files[0])}
                    accept=".pdf"
                    helperText="La imagen debe pesar menos de 5mb"
                />
                <span className="text-red-500">{errorMessages.archivoUnoCSErr}</span>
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

        {/* ALERTAS DE ACCION */}
        {alert && (
            <Alert
            color={alert.type}
            rounded
            className="fixed mx-auto start-0 end-0 top-3 w-fit z-50"
            icon={() => (
                <Icon
                icon={alert.icon}
                className="text-green"
                height={25}
                />
            )}
            >
            <span className="ms-2 font-medium">{alert.message}</span>
            </Alert>
        )}
    </>
  );
};
export default FormPdf;