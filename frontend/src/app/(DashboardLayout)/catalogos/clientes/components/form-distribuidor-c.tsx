"use client";
import React, { useState } from "react";
import {
  Modal,
  Button,
  TextInput,
  Label,
} from "flowbite-react";
import { useClienteStore } from "../context"; 
import { tipoDataDistribuidor } from "../../distribuidores/type/type-distribuidor";
import { Icon } from "@iconify/react/dist/iconify.js";

interface DistruibuidorFormProp{
    distribuidorToEdit?:Omit<tipoDataDistribuidor,'acciones'> | null;
    onClose:()=>void;
}

interface ErrorMessage {
    nomDistribuidorErr: string;
    cuotaBasicaNormalDErr: string;
    cuotaTodoRiesgoNormalDErr: string;
    costoMinimoBasicaDErr: string;
    costoMinimoTodoRiesgoDErr: string;
}

const errorMessage: ErrorMessage = {
    nomDistribuidorErr: "",
    cuotaBasicaNormalDErr: "",
    cuotaTodoRiesgoNormalDErr: "",
    costoMinimoBasicaDErr: "",
    costoMinimoTodoRiesgoDErr: "",
};

const FormDistribuidor:React.FC<DistruibuidorFormProp> = ({onClose,distribuidorToEdit}) => {
    const {addDistribuidorAdicional}=useClienteStore();
    const [nomDistribuidor,setNomDistribuidor]=useState(distribuidorToEdit?.nomDistribuidor || '');
      const [cuotaBasicaNormalD,setCuotaBasicaNormalD]=useState(distribuidorToEdit?.cuotaBasicaNormalD || 0);
      const [cuotaTodoRiesgoNormalD,setCuotaTodoRiesgoNormalD]=useState(distribuidorToEdit?.cuotaTodoRiesgoNormalD || 0);
      const [costoMinimoBasicaD,setCostoMinimoBasicaD]=useState(distribuidorToEdit?.costoMinimoBasicaD || 0);
      const [costoMinimoTodoRiesgoD,setCostoMinimoTodoRiesgoD]=useState(distribuidorToEdit?.costoMinimoTodoRiesgoD || 0);
    const [errorMessages, setErrorMessages] = useState(errorMessage);
  

    const handleSubmit = async (e: { preventDefault: () => void }) => {
        e.preventDefault();

        const error: ErrorMessage = {
            nomDistribuidorErr: "",
            cuotaBasicaNormalDErr: "",
            cuotaTodoRiesgoNormalDErr: "",
            costoMinimoBasicaDErr: "",
            costoMinimoTodoRiesgoDErr: "",
        };

        if (!nomDistribuidor.trim()) {
            error.nomDistribuidorErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (String(cuotaBasicaNormalD).length<1){
            error.cuotaBasicaNormalDErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(cuotaBasicaNormalD)<0){
            error.cuotaBasicaNormalDErr = "No puede ser menor a 0";
            setErrorMessages(error);
        } else if (Number(cuotaTodoRiesgoNormalD)<0){
            error.cuotaTodoRiesgoNormalDErr = "No puede ser menor a 0";
            setErrorMessages(error);
        } else if (String(costoMinimoBasicaD).length<1){
            error.costoMinimoBasicaDErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(costoMinimoBasicaD)<0){
            error.costoMinimoBasicaDErr = "No puede ser menor a 0";
            setErrorMessages(error);
        } else if (String(costoMinimoTodoRiesgoD).length<1){
            error.costoMinimoTodoRiesgoDErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(costoMinimoTodoRiesgoD)<0){
            error.costoMinimoTodoRiesgoDErr = "No puede ser menor a 0";
            setErrorMessages(error);
        } else{

            const sinError: ErrorMessage = {
                nomDistribuidorErr: "",
                cuotaBasicaNormalDErr: "",
                cuotaTodoRiesgoNormalDErr: "",
                costoMinimoBasicaDErr: "",
                costoMinimoTodoRiesgoDErr: "",
            };

            setErrorMessages(sinError);

            const formDistribuidor = {nomDistribuidor,cuotaBasicaNormalD,cuotaTodoRiesgoNormalD,costoMinimoBasicaD,costoMinimoTodoRiesgoD}
        
            await addDistribuidorAdicional(formDistribuidor);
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
                            <span className="text-red-500">*</span>Nombre completo:
                        </label>
                        <TextInput
                            name="nomDistribuidor"
                            className="form-control"
                            type="text"
                            onChange={(e)=>setNomDistribuidor(e.target.value.toUpperCase())}
                            value={nomDistribuidor}
                            maxLength={60}
                            required
                        />
                        <span className="text-red-500">{errorMessages.nomDistribuidorErr}</span>
                    </div>

                    <div className="md:col-span-6 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Cuota básica normal:
                        </label>
                        <TextInput
                            name="cuotaBasicaNormalD"
                            className="form-control"
                            type="number"
                            onChange={(e)=>setCuotaBasicaNormalD(e.target.value)}
                            value={cuotaBasicaNormalD}
                            maxLength={7}
                            required
                        />
                        <span className="text-red-500">{errorMessages.cuotaBasicaNormalDErr}</span>
                    </div>
    
                    <div className="md:col-span-6 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Cuota todo riesgo normal:
                        </label>
                        <TextInput
                            name="cuotaTodoRiesgoNormalD"
                            className="form-control"
                            type="number"
                            onChange={(e)=>setCuotaTodoRiesgoNormalD(e.target.value)}
                            value={cuotaTodoRiesgoNormalD}
                            maxLength={7}
                            required
                        />
                        <span className="text-red-500">{errorMessages.cuotaTodoRiesgoNormalDErr}</span>
                    </div>
                    
                    <div className="md:col-span-6 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Costo minimo de Basica:
                        </label>
                        <TextInput
                            name="costoMinimoBasicaD"
                            className="form-control"
                            type="number"
                            onChange={(e)=>setCostoMinimoBasicaD(e.target.value)}
                            value={costoMinimoBasicaD}
                            maxLength={7}
                            required
                        />
                        <span className="text-red-500">{errorMessages.costoMinimoBasicaDErr}</span>
                    </div>
    
                    <div className="md:col-span-6 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Costo minimo de Todo riesgo:
                        </label>
                        <TextInput
                            name="costoMinimoTodoRiesgoD"
                            className="form-control"
                            type="number"
                            onChange={(e)=>setCostoMinimoTodoRiesgoD(e.target.value)}
                            value={costoMinimoTodoRiesgoD}
                            maxLength={7}
                            required
                        />
                        <span className="text-red-500">{errorMessages.costoMinimoTodoRiesgoDErr}</span>
                    </div>

                </div>

                <div className="md:col-span-6 col-span-12 pt-3">
                Nota: Los campos señalados con el <span className="text-red-500">*</span> son obligatorios.
                </div>
                <Modal.Footer className="p-0 pt-6">
                <Button color={"primary"} className="bg-primary" type="submit">
                    <Icon icon='ic:baseline-save' className="text-base me-1" width={24} />{distribuidorToEdit ? 'Actualizar' : 'Agregar'}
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
export default FormDistribuidor;