"use client";
import { useShallow } from 'zustand/react/shallow';
import React, { useState } from "react";
import {TextInput} from "flowbite-react";
import { useDistribuidorStore } from "../context"; 
import { tipoDataDistribuidor } from "../type/type-distribuidor";
import GlobalAlert from "@/hooks/globalAlert";
import ModalFooterActions from "@/app/components/modal-footer-button/modal-footer-button";
import { useEnfocarError } from "@/hooks/useEnfocarError";

interface DistruibuidorFormProp{
    distribuidorToEdit?:Omit<tipoDataDistribuidor,'acciones'> | null;
    onClose:()=>void;
}

interface ErrorMessage {
    nomDistribuidorErr: string;
    cuotaAsignadaDErr: string;
    costoMinimoSafelinkDErr: string;
}

const errorMessage: ErrorMessage = {
    nomDistribuidorErr: "",
    cuotaAsignadaDErr: "",
    costoMinimoSafelinkDErr: "",
};

const FormDistribuidor:React.FC<DistruibuidorFormProp> = ({onClose,distribuidorToEdit}) => {
    const { addDistribuidor, updateDistribuidor } = useDistribuidorStore(useShallow((s) => ({ addDistribuidor: s.addDistribuidor, updateDistribuidor: s.updateDistribuidor })));
    const [nomDistribuidor,setNomDistribuidor]=useState(distribuidorToEdit?.nomDistribuidor || '');
    const [cuotaAsignadaD,setCuotaAsignadaD]=useState(distribuidorToEdit?.cuotaAsignadaD || 0);
    const [costoMinimoSafelinkD,setCostoMinimoSafelinkD]=useState(distribuidorToEdit?.costoMinimoSafelinkD || 0);
    const [errorMessages, setErrorMessages] = useState(errorMessage);
    //AL HABER UN ERROR SE ENFOCA EL CAMPO PARA CORREGIRLO
    useEnfocarError(errorMessages);
  

    const handleSubmit = async (e: { preventDefault: () => void }) => {
        e.preventDefault();

        const error: ErrorMessage = {
            nomDistribuidorErr: "",
            cuotaAsignadaDErr: "",
            costoMinimoSafelinkDErr: "",
        };

        if (!nomDistribuidor.trim()) {
            error.nomDistribuidorErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (String(cuotaAsignadaD).length<1){
            error.cuotaAsignadaDErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(cuotaAsignadaD)<0){
            error.cuotaAsignadaDErr = "No puede ser menor a 0";
            setErrorMessages(error);
        } else if (String(costoMinimoSafelinkD).length<1){
            error.costoMinimoSafelinkDErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(costoMinimoSafelinkD)<0){
            error.costoMinimoSafelinkDErr = "No puede ser menor a 0";
            setErrorMessages(error);
        } else{

            const sinError: ErrorMessage = {
                nomDistribuidorErr: "",
                cuotaAsignadaDErr: "",
                costoMinimoSafelinkDErr: "",
            };

            setErrorMessages(sinError);

            const formDistribuidor = {nomDistribuidor,cuotaAsignadaD,costoMinimoSafelinkD}

            let result = false;
        
            if(distribuidorToEdit?.idDistribuidor){
            result = await updateDistribuidor(distribuidorToEdit.idDistribuidor,formDistribuidor);
            }else{
            result = await addDistribuidor(formDistribuidor);
            }

            if(result===false) onClose();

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
                    />
                    <span className="text-red-500">{errorMessages.nomDistribuidorErr}</span>
                </div>

                <div className="md:col-span-6 col-span-12">
                    <label htmlFor="" className="mb-2 block capitalize text-black">
                        <span className="text-red-500">*</span>Cuota asignada:
                    </label>
                    <TextInput
                        name="cuotaAsignadaD"
                        className="form-control"
                        type="number"
                        onChange={(e)=>setCuotaAsignadaD(e.target.value)}
                        value={cuotaAsignadaD}
                        maxLength={7}
                    />
                    <span className="text-red-500">{errorMessages.cuotaAsignadaDErr}</span>
                </div>

                <div className="md:col-span-6 col-span-12">
                    <label htmlFor="" className="mb-2 block capitalize text-black">
                        <span className="text-red-500">*</span>Costo minimo:
                    </label>
                    <TextInput
                        name="costoMinimoSafelinkD"
                        className="form-control"
                        type="number"
                        onChange={(e)=>setCostoMinimoSafelinkD(e.target.value)}
                        value={costoMinimoSafelinkD}
                        maxLength={7}
                    />
                    <span className="text-red-500">{errorMessages.costoMinimoSafelinkDErr}</span>
                </div>

            </div>

            
            {/* =========================================================
                NOTA Y FOOTER
            ========================================================= */}
            <ModalFooterActions
                onClose={onClose}
                isEdit={!!distribuidorToEdit}
            />
        </form>
      </div>
                                                
    {/* ALERTAS DE ACCION */}
    <GlobalAlert />
    </>
  );
};
export default FormDistribuidor;