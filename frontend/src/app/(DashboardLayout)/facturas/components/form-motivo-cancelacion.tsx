"use client";
import { useShallow } from 'zustand/react/shallow';
import React, { useState } from "react";
import {
    Select,
} from "flowbite-react";
import { useFacturaStore } from "../context";
import { useHomeStore } from "../../home/context";
import GlobalAlert from "@/hooks/globalAlert";
import ModalFooterActions from "@/app/components/modal-footer-button/modal-footer-button";
import { useEnfocarError } from "@/hooks/useEnfocarError";

interface FacturaFormProp {
    idFactura: number | null;
    onCloseMotivoCancelacion: () => void;
}

interface ErrorMessage {
    idMotivoCancelacionFErr: string;
}
const errorMessage: ErrorMessage = {
    idMotivoCancelacionFErr: "",
};

const FormMotivoCancelacion: React.FC<FacturaFormProp> = ({ idFactura, onCloseMotivoCancelacion }) => {
    const cancelFactura = useFacturaStore((s) => s.cancelFactura);

    const { loading, motivosCancelacion } = useHomeStore(useShallow((s) => ({ loading: s.loading, motivosCancelacion: s.motivosCancelacion })));

    const [idMotivoCancelacionF, setIdMotivoCancelacionF] = useState(-1);
    const [errorMessages, setErrorMessages] = useState(errorMessage);
    //AL HABER UN ERROR SE ENFOCA EL CAMPO PARA CORREGIRLO
    useEnfocarError(errorMessages);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.stopPropagation();
        e.preventDefault();

        const error: ErrorMessage = {
            idMotivoCancelacionFErr: "",
        };

        if (idMotivoCancelacionF == -1) {
            error.idMotivoCancelacionFErr = "Campo obligatorio";
            setErrorMessages(error);
        } else {

            const sinError: ErrorMessage = {
                idMotivoCancelacionFErr: "",
            };

            setErrorMessages(sinError);

            const formFactura = {
                idMotivoCancelacionF,
                idFactura,
            }

            let result = false;

            result = await cancelFactura(formFactura);

            if(result===false) onCloseMotivoCancelacion();

        }
    };

    return (
        <>
            <div>
                <form onSubmit={handleSubmit}>

                    <div className="grid grid-cols-12 gap-6 mt-4 mb-4">

                        <div className="md:col-span-12 col-span-12">
                            <label htmlFor="" className="mb-2 block capitalize text-black">
                                <span className="text-red-500">*</span>Motivo:
                            </label>
                            <Select
                                id="idMotivoCancelacionF"
                                className="select-md"
                                name="idMotivoCancelacionF"
                                onChange={(e) => setIdMotivoCancelacionF(Number(e.target.value))}
                                value={idMotivoCancelacionF}
                            >
                                <option value="-1">-Selecciona un motivo-</option>
                                {motivosCancelacion.map((item) => [
                                    <option key={item.idMotivoCancelacion} value={item.idMotivoCancelacion}>{item.codigoMC + ` - ` + item.motivoCancelacion}</option>
                                ])}
                            </Select>
                            <span className="text-red-500">{errorMessages.idMotivoCancelacionFErr}</span>
                        </div>

                    </div>

                    
                    {/* =========================================================
                        NOTA Y FOOTER
                    ========================================================= */}
                    <ModalFooterActions
                        onClose={onCloseMotivoCancelacion}
                        isEdit={!!false}
                        createText="Cancelar"
                        cancelText="Cerrar"
                    />
                </form>
            </div>
                                          
            {/* ALERTAS DE ACCION */}
            <GlobalAlert />

        </>
    );
};
export default FormMotivoCancelacion;