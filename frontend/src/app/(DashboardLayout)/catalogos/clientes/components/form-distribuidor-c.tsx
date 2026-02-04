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
    cuotaBasicaVariosDErr: string;
    cuotaBasicaMotoDErr: string;
    cuotaBasicaVidrioDErr: string;
    cuotaBasicaMineralesDErr: string;
    cuotaTodoRiesgoNormalDErr: string;
    cuotaTodoRiesgoVariosDErr: string;
    cuotaTodoRiesgoMotoDErr: string;
    cuotaTodoRiesgoVidrioDErr: string;
    cuotaTodoRiesgoMineralesDErr: string;
}

const errorMessage: ErrorMessage = {
    nomDistribuidorErr: "",
    cuotaBasicaNormalDErr: "",
    cuotaBasicaVariosDErr: "",
    cuotaBasicaMotoDErr: "",
    cuotaBasicaVidrioDErr: "",
    cuotaBasicaMineralesDErr: "",
    cuotaTodoRiesgoNormalDErr: "",
    cuotaTodoRiesgoVariosDErr: "",
    cuotaTodoRiesgoMotoDErr: "",
    cuotaTodoRiesgoVidrioDErr: "",
    cuotaTodoRiesgoMineralesDErr: "",
};

const FormDistribuidor:React.FC<DistruibuidorFormProp> = ({onClose,distribuidorToEdit}) => {
    const {addDistribuidorAdicional}=useClienteStore();
    const [nomDistribuidor,setNomDistribuidor]=useState(distribuidorToEdit?.nomDistribuidor || '');
    const [cuotaBasicaNormalD,setCuotaBasicaNormalD]=useState(distribuidorToEdit?.cuotaBasicaNormalD || 0);
    const [cuotaBasicaVariosD,setCuotaBasicaVariosD]=useState(distribuidorToEdit?.cuotaBasicaVariosD || 0);
    const [cuotaBasicaMotoD,setCuotaBasicaMotoD]=useState(distribuidorToEdit?.cuotaBasicaMotoD || 0);
    const [cuotaBasicaVidrioD,setCuotaBasicaVidrioD]=useState(distribuidorToEdit?.cuotaBasicaVidrioD || 0);
    const [cuotaBasicaMineralesD,setCuotaBasicaMineralesD]=useState(distribuidorToEdit?.cuotaBasicaMineralesD || 0);
    const [cuotaTodoRiesgoNormalD,setCuotaTodoRiesgoNormalD]=useState(distribuidorToEdit?.cuotaTodoRiesgoNormalD || 0);
    const [cuotaTodoRiesgoVariosD,setCuotaTodoRiesgoVariosD]=useState(distribuidorToEdit?.cuotaTodoRiesgoVariosD || 0);
    const [cuotaTodoRiesgoMotoD,setCuotaTodoRiesgoMotoD]=useState(distribuidorToEdit?.cuotaTodoRiesgoMotoD || 0);
    const [cuotaTodoRiesgoVidrioD,setCuotaTodoRiesgoVidrioD]=useState(distribuidorToEdit?.cuotaTodoRiesgoVidrioD || 0);
    const [cuotaTodoRiesgoMineralesD,setCuotaTodoRiesgoMineralesD]=useState(distribuidorToEdit?.cuotaTodoRiesgoMineralesD || 0);
    const [errorMessages, setErrorMessages] = useState(errorMessage);
  

    const handleSubmit = async (e: { preventDefault: () => void }) => {
        e.preventDefault();

        const error: ErrorMessage = {
            nomDistribuidorErr: "",
            cuotaBasicaNormalDErr: "",
            cuotaBasicaVariosDErr: "",
            cuotaBasicaMotoDErr: "",
            cuotaBasicaVidrioDErr: "",
            cuotaBasicaMineralesDErr: "",
            cuotaTodoRiesgoNormalDErr: "",
            cuotaTodoRiesgoVariosDErr: "",
            cuotaTodoRiesgoMotoDErr: "",
            cuotaTodoRiesgoVidrioDErr: "",
            cuotaTodoRiesgoMineralesDErr: "",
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
        } else if (String(cuotaBasicaVariosD).length<1){
            error.cuotaBasicaVariosDErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(cuotaBasicaVariosD)<0){
            error.cuotaBasicaVariosDErr = "No puede ser menor a 0";
            setErrorMessages(error);
        } else if (String(cuotaBasicaMotoD).length<1){
            error.cuotaBasicaMotoDErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(cuotaBasicaMotoD)<0){
            error.cuotaBasicaMotoDErr = "No puede ser menor a 0";
            setErrorMessages(error);
        } else if (String(cuotaBasicaVidrioD).length<1){
            error.cuotaBasicaVidrioDErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(cuotaBasicaVidrioD)<0){
            error.cuotaBasicaVidrioDErr = "No puede ser menor a 0";
            setErrorMessages(error);
        } else if (String(cuotaBasicaMineralesD).length<1){
            error.cuotaBasicaMineralesDErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(cuotaBasicaMineralesD)<0){
            error.cuotaBasicaMineralesDErr = "No puede ser menor a 0";
            setErrorMessages(error);
        } else if (String(cuotaTodoRiesgoNormalD).length<1){
            error.cuotaTodoRiesgoNormalDErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(cuotaTodoRiesgoNormalD)<0){
            error.cuotaTodoRiesgoNormalDErr = "No puede ser menor a 0";
            setErrorMessages(error);
        } else if (String(cuotaTodoRiesgoVariosD).length<1){
            error.cuotaTodoRiesgoVariosDErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(cuotaTodoRiesgoVariosD)<0){
            error.cuotaTodoRiesgoVariosDErr = "No puede ser menor a 0";
            setErrorMessages(error);
        } else if (String(cuotaTodoRiesgoMotoD).length<1){
            error.cuotaTodoRiesgoMotoDErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(cuotaTodoRiesgoMotoD)<0){
            error.cuotaTodoRiesgoMotoDErr = "No puede ser menor a 0";
            setErrorMessages(error);
        } else if (String(cuotaTodoRiesgoVidrioD).length<1){
            error.cuotaTodoRiesgoVidrioDErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(cuotaTodoRiesgoVidrioD)<0){
            error.cuotaTodoRiesgoVidrioDErr = "No puede ser menor a 0";
            setErrorMessages(error);
        } else if (String(cuotaTodoRiesgoMineralesD).length<1){
            error.cuotaTodoRiesgoMineralesDErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(cuotaTodoRiesgoMineralesD)<0){
            error.cuotaTodoRiesgoMineralesDErr = "No puede ser menor a 0";
            setErrorMessages(error);
        } else{

            const sinError: ErrorMessage = {
                nomDistribuidorErr: "",
                cuotaBasicaNormalDErr: "",
                cuotaBasicaVariosDErr: "",
                cuotaBasicaMotoDErr: "",
                cuotaBasicaVidrioDErr: "",
                cuotaBasicaMineralesDErr: "",
                cuotaTodoRiesgoNormalDErr: "",
                cuotaTodoRiesgoVariosDErr: "",
                cuotaTodoRiesgoMotoDErr: "",
                cuotaTodoRiesgoVidrioDErr: "",
                cuotaTodoRiesgoMineralesDErr: "",
            };

            setErrorMessages(sinError);

            const formDistribuidor = {nomDistribuidor,cuotaBasicaNormalD,cuotaBasicaVariosD,cuotaBasicaMotoD,cuotaBasicaVidrioD,cuotaBasicaMineralesD,cuotaTodoRiesgoNormalD,cuotaTodoRiesgoVariosD,cuotaTodoRiesgoMotoD,cuotaTodoRiesgoVidrioD,cuotaTodoRiesgoMineralesD}
        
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
                            <span className="text-red-500">*</span>Cuota básica especial:
                        </label>
                        <TextInput
                            name="cuotaBasicaVariosD"
                            className="form-control"
                            type="number"
                            onChange={(e)=>setCuotaBasicaVariosD(e.target.value)}
                            value={cuotaBasicaVariosD}
                            maxLength={7}
                            required
                        />
                        <span className="text-red-500">{errorMessages.cuotaBasicaVariosDErr}</span>
                    </div>
    
                    <div className="md:col-span-6 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Cuota básica especial motos:
                        </label>
                        <TextInput
                            name="cuotaBasicaMotoD"
                            className="form-control"
                            type="number"
                            onChange={(e)=>setCuotaBasicaMotoD(e.target.value)}
                            value={cuotaBasicaMotoD}
                            maxLength={7}
                            required
                        />
                        <span className="text-red-500">{errorMessages.cuotaBasicaMotoDErr}</span>
                    </div>
    
                    <div className="md:col-span-6 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Cuota básica especial vidrio:
                        </label>
                        <TextInput
                            name="cuotaBasicaVidrioD"
                            className="form-control"
                            type="number"
                            onChange={(e)=>setCuotaBasicaVidrioD(e.target.value)}
                            value={cuotaBasicaVidrioD}
                            maxLength={7}
                            required
                        />
                        <span className="text-red-500">{errorMessages.cuotaBasicaVidrioDErr}</span>
                    </div>
    
                    <div className="md:col-span-6 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Cuota básica especial minerales:
                        </label>
                        <TextInput
                            name="cuotaBasicaMineralesD"
                            className="form-control"
                            type="number"
                            onChange={(e)=>setCuotaBasicaMineralesD(e.target.value)}
                            value={cuotaBasicaMineralesD}
                            maxLength={7}
                            required
                        />
                        <span className="text-red-500">{errorMessages.cuotaBasicaMineralesDErr}</span>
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
                            <span className="text-red-500">*</span>Cuota todo riesgo especial:
                        </label>
                        <TextInput
                            name="cuotaTodoRiesgoVariosD"
                            className="form-control"
                            type="number"
                            onChange={(e)=>setCuotaTodoRiesgoVariosD(e.target.value)}
                            value={cuotaTodoRiesgoVariosD}
                            maxLength={7}
                            required
                        />
                        <span className="text-red-500">{errorMessages.cuotaTodoRiesgoVariosDErr}</span>
                    </div>
    
                    <div className="md:col-span-6 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Cuota todo riesgo especial motos:
                        </label>
                        <TextInput
                            name="cuotaTodoRiesgoMotoD"
                            className="form-control"
                            type="number"
                            onChange={(e)=>setCuotaTodoRiesgoMotoD(e.target.value)}
                            value={cuotaTodoRiesgoMotoD}
                            maxLength={7}
                            required
                        />
                        <span className="text-red-500">{errorMessages.cuotaTodoRiesgoMotoDErr}</span>
                    </div>
    
                    <div className="md:col-span-6 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Cuota todo riesgo especial vidrios:
                        </label>
                        <TextInput
                            name="cuotaTodoRiesgoVidrioD"
                            className="form-control"
                            type="number"
                            onChange={(e)=>setCuotaTodoRiesgoVidrioD(e.target.value)}
                            value={cuotaTodoRiesgoVidrioD}
                            maxLength={7}
                            required
                        />
                        <span className="text-red-500">{errorMessages.cuotaTodoRiesgoVidrioDErr}</span>
                    </div>
    
                    <div className="md:col-span-6 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Cuota todo riesgo especial minerales:
                        </label>
                        <TextInput
                            name="cuotaTodoRiesgoMineralesD"
                            className="form-control"
                            type="number"
                            onChange={(e)=>setCuotaTodoRiesgoMineralesD(e.target.value)}
                            value={cuotaTodoRiesgoMineralesD}
                            maxLength={7}
                            required
                        />
                        <span className="text-red-500">{errorMessages.cuotaTodoRiesgoMineralesDErr}</span>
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