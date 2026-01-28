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
import { useSeguroStore } from "../../context"; 
import { tipoDataClienteBase } from "@/app/(DashboardLayout)/catalogos/cliente-base/type/type-cliente-base";
import { Icon } from "@iconify/react/dist/iconify.js";

interface ClienteBaseFormProp{
    clienteBaseToEdit?:Omit<tipoDataClienteBase,'acciones'> | null;
    onClose:()=>void;
}

interface ErrorMessage {
    nomClienteBaseErr: string;
    diasVencimientoCBErr: string;
    cuotaBasicaCBErr: string;
    cuotaTodoRiesgoCBErr: string;
    cuotaContenedorSecoCBErr: string;
    cuotaContenedorRefrigeradoCBErr: string;
    cuotaContenedorUnoCBErr: string;
    cuotaContenedorDosCBErr: string;
}
const errorMessage: ErrorMessage = {
    nomClienteBaseErr: "",
    diasVencimientoCBErr: "",
    cuotaBasicaCBErr: "",
    cuotaTodoRiesgoCBErr: "",
    cuotaContenedorSecoCBErr: "",
    cuotaContenedorRefrigeradoCBErr: "",
    cuotaContenedorUnoCBErr: "",
    cuotaContenedorDosCBErr: "",
};

const FormClienteBase:React.FC<ClienteBaseFormProp> = ({onClose,clienteBaseToEdit}) => {
  const {addClienteBaseAdicional}=useSeguroStore();
  const [nomClienteBase,setNomClienteBase]=useState(clienteBaseToEdit?.nomClienteBase || '');
  const [diasVencimientoCB,setDiasVencimientoCB]=useState(clienteBaseToEdit?.diasVencimientoCB || '');
  const [cuotaBasicaCB,setCuotaBasicaCB]=useState(clienteBaseToEdit?.cuotaBasicaCB || '');
  const [cuotaTodoRiesgoCB,setCuotaTodoRiesgoCB]=useState(clienteBaseToEdit?.cuotaTodoRiesgoCB || '');
  const [cuotaContenedorSecoCB,setCuotaContenedorSecoCB]=useState(clienteBaseToEdit?.cuotaContenedorSecoCB || '');
  const [cuotaContenedorRefrigeradoCB,setCuotaContenedorRefrigeradoCB]=useState(clienteBaseToEdit?.cuotaContenedorRefrigeradoCB || '');
  const [cuotaContenedorUnoCB,setCuotaContenedorUnoCB]=useState(clienteBaseToEdit?.cuotaContenedorUnoCB || '');
  const [cuotaContenedorDosCB,setCuotaContenedorDosCB]=useState(clienteBaseToEdit?.cuotaContenedorDosCB || '');
  const [calculoCuotaBasicaCB,setCalculoCuotaBasicaCB]=useState(clienteBaseToEdit?.calculoCuotaBasicaCB || false);
  const [errorMessages, setErrorMessages] = useState(errorMessage);
  

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const error: ErrorMessage = {
        nomClienteBaseErr: "",
        diasVencimientoCBErr: "",
        cuotaBasicaCBErr: "",
        cuotaTodoRiesgoCBErr: "",
        cuotaContenedorSecoCBErr: "",
        cuotaContenedorRefrigeradoCBErr: "",
        cuotaContenedorUnoCBErr: "",
        cuotaContenedorDosCBErr: "",
    };

    if (!nomClienteBase) {
        error.nomClienteBaseErr = "Campo obligatorio";
        setErrorMessages(error);
    } else if (!diasVencimientoCB){
        error.diasVencimientoCBErr = "Campo obligatorio";
        setErrorMessages(error);
    } else if (Number(diasVencimientoCB)<0){
        error.diasVencimientoCBErr = "No puede ser menor a 0";
        setErrorMessages(error);
    } else if (!cuotaBasicaCB){
        error.cuotaBasicaCBErr = "Campo obligatorio";
        setErrorMessages(error);
    } else if (Number(cuotaBasicaCB)<0){
        error.cuotaBasicaCBErr = "No puede ser menor a 0";
        setErrorMessages(error);
    } else if (!cuotaTodoRiesgoCB){
        error.cuotaTodoRiesgoCBErr = "Campo obligatorio";
        setErrorMessages(error);
    } else if (Number(cuotaTodoRiesgoCB)<0){
        error.cuotaTodoRiesgoCBErr = "No puede ser menor a 0";
        setErrorMessages(error);
    } else if (!cuotaContenedorSecoCB){
        error.cuotaContenedorSecoCBErr = "Campo obligatorio";
        setErrorMessages(error);
    } else if (Number(cuotaContenedorSecoCB)<0){
        error.cuotaContenedorSecoCBErr = "No puede ser menor a 0";
        setErrorMessages(error);
    } else if (!cuotaContenedorRefrigeradoCB){
        error.cuotaContenedorRefrigeradoCBErr = "Campo obligatorio";
        setErrorMessages(error);
    } else if (Number(cuotaContenedorRefrigeradoCB)<0){
        error.cuotaContenedorRefrigeradoCBErr = "No puede ser menor a 0";
        setErrorMessages(error);
    } else if (!cuotaContenedorUnoCB){
        error.cuotaContenedorUnoCBErr = "Campo obligatorio";
        setErrorMessages(error);
    } else if (Number(cuotaContenedorUnoCB)<0){
        error.cuotaContenedorUnoCBErr = "No puede ser menor a 0";
        setErrorMessages(error);
    } else if (!cuotaContenedorDosCB){
        error.cuotaContenedorDosCBErr = "Campo obligatorio";
        setErrorMessages(error);
    } else if (Number(cuotaContenedorDosCB)<0){
        error.cuotaContenedorDosCBErr = "No puede ser menor a 0";
        setErrorMessages(error);
    } else{
        const sinError: ErrorMessage = {
            nomClienteBaseErr: "",
            diasVencimientoCBErr: "",
            cuotaBasicaCBErr: "",
            cuotaTodoRiesgoCBErr: "",
            cuotaContenedorSecoCBErr: "",
            cuotaContenedorRefrigeradoCBErr: "",
            cuotaContenedorUnoCBErr: "",
            cuotaContenedorDosCBErr: "",
        };

        setErrorMessages(sinError);

        const formClienteBase = {nomClienteBase,diasVencimientoCB,cuotaBasicaCB,cuotaTodoRiesgoCB,cuotaContenedorSecoCB,cuotaContenedorRefrigeradoCB,cuotaContenedorUnoCB,cuotaContenedorDosCB,calculoCuotaBasicaCB}
    
        await addClienteBaseAdicional(formClienteBase);
        
        onClose();
    }    
  };

  return (
    <>
      <div>
        <form onSubmit={handleSubmit}>

            <div className="grid grid-cols-12 gap-6">

                <div className="md:col-span-9 col-span-12">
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

                <div className="md:col-span-3 col-span-12">
                    <div className="flex items-center space-x-2 pt-9">
                        <Checkbox 
                            id="calculoCuotaBasicaCB" 
                            onChange={(e)=>setCalculoCuotaBasicaCB(e.target.checked)}
                            checked={calculoCuotaBasicaCB}
                        />
                        <label htmlFor="calculoCuotaBasicaCB" className="text-ld">
                        Calcular con cuota básica
                        </label>
                    </div>
                </div>

                <div className="md:col-span-4 col-span-12">
                    <label htmlFor="" className="mb-2 block capitalize text-black">
                        <span className="text-red-500">*</span>Dias de vencimiento:
                    </label>
                    <TextInput
                        name="diasVencimientoCB"
                        className="form-control"
                        type="number"
                        onChange={(e)=>setDiasVencimientoCB(e.target.value)}
                        value={diasVencimientoCB}
                        maxLength={7}
                        required
                    />
                    <span className="text-red-500">{errorMessages.diasVencimientoCBErr}</span>
                </div>

                <div className="md:col-span-4 col-span-12">
                    <label htmlFor="" className="mb-2 block capitalize text-black">
                        <span className="text-red-500">*</span>Cuota básica:
                    </label>
                    <TextInput
                        name="cuotaBasicaCB"
                        className="form-control"
                        type="number"
                        onChange={(e)=>setCuotaBasicaCB(e.target.value)}
                        value={cuotaBasicaCB}
                        maxLength={7}
                        required
                    />
                    <span className="text-red-500">{errorMessages.cuotaBasicaCBErr}</span>
                </div>

                <div className="md:col-span-4 col-span-12">
                    <label htmlFor="" className="mb-2 block capitalize text-black">
                        <span className="text-red-500">*</span>Cuota todo riesgo:
                    </label>
                    <TextInput
                        name="cuotaTodoRiesgoCB"
                        className="form-control"
                        type="number"
                        onChange={(e)=>setCuotaTodoRiesgoCB(e.target.value)}
                        value={cuotaTodoRiesgoCB}
                        maxLength={7}
                        required
                    />
                    <span className="text-red-500">{errorMessages.cuotaTodoRiesgoCBErr}</span>
                </div>

                <div className="md:col-span-4 col-span-12">
                    <label htmlFor="" className="mb-2 block capitalize text-black">
                        <span className="text-red-500">*</span>Cuota contenedor seco:
                    </label>
                    <TextInput
                        name="cuotaContenedorSecoCB"
                        className="form-control"
                        type="number"
                        onChange={(e)=>setCuotaContenedorSecoCB(e.target.value)}
                        value={cuotaContenedorSecoCB}
                        maxLength={7}
                        required
                    />
                    <span className="text-red-500">{errorMessages.cuotaContenedorSecoCBErr}</span>
                </div>

                <div className="md:col-span-4 col-span-12">
                    <label htmlFor="" className="mb-2 block capitalize text-black">
                        <span className="text-red-500">*</span>Cuota contenedor refrigerado:
                    </label>
                    <TextInput
                        name="cuotaContenedorRefrigeradoCB"
                        className="form-control"
                        type="number"
                        onChange={(e)=>setCuotaContenedorRefrigeradoCB(e.target.value)}
                        value={cuotaContenedorRefrigeradoCB}
                        maxLength={7}
                        required
                    />
                    <span className="text-red-500">{errorMessages.cuotaContenedorRefrigeradoCBErr}</span>
                </div>

                <div className="md:col-span-4 col-span-12">
                    <label htmlFor="" className="mb-2 block capitalize text-black">
                        <span className="text-red-500">*</span>Cuota final contenedor uno:
                    </label>
                    <TextInput
                        name="cuotaContenedorUnoCB"
                        className="form-control"
                        type="number"
                        onChange={(e)=>setCuotaContenedorUnoCB(e.target.value)}
                        value={cuotaContenedorUnoCB}
                        maxLength={7}
                        required
                    />
                    <span className="text-red-500">{errorMessages.cuotaContenedorUnoCBErr}</span>
                </div>
                
                <div className="md:col-span-4 col-span-12">
                    <label htmlFor="" className="mb-2 block capitalize text-black">
                        <span className="text-red-500">*</span>Cuota final contenedor dos:
                    </label>
                    <TextInput
                        name="cuotaContenedorDosCB"
                        className="form-control"
                        type="number"
                        onChange={(e)=>setCuotaContenedorDosCB(e.target.value)}
                        value={cuotaContenedorDosCB}
                        maxLength={7}
                        required
                    />
                    <span className="text-red-500">{errorMessages.cuotaContenedorDosCBErr}</span>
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