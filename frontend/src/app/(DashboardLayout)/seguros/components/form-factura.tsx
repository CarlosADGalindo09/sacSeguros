"use client";
import React, { useState } from "react";
import {
    Select,
} from "flowbite-react";
import { useSeguroStore } from "../context";
import { tipoDataFormaPago } from "../../types/forma-pago/type-forma-pago";
import { useHomeStore } from "../../home/context";
import GlobalAlert from "@/hooks/globalAlert";
import ModalFooterActions from "@/app/components/modal-footer-button/modal-footer-button";

interface FacturaFormProp {
    onCloseFactura: () => void;
}

interface ErrorMessage {
    metodoPagoFErr: string;
    idClaveConceptoFErr: string;
    idUsoCfdiFErr: string;
    idFormaPagoFErr: string;
}

const errorMessage: ErrorMessage = {
    metodoPagoFErr: "",
    idClaveConceptoFErr: "",
    idUsoCfdiFErr: "",
    idFormaPagoFErr: ""
};

const FormFactura: React.FC<FacturaFormProp> = ({onCloseFactura }) => {
    const { seguroDetalle, facturarSeguro, getSeguroDetalle } = useSeguroStore();

    const { formasPago, usoCfdi, clavesServicios } = useHomeStore();

    const [metodoPagoF, setMetodoPagoF] = useState('-1');
    const [idUsoCfdiF, setIdUsoCfdiF] = useState(-1);
    const [idClaveConceptoF, setIdClaveConceptoF] = useState(-1);
    const [idFormaPagoF, setIdFormaPagoF] = useState(-1);
    const [formasPagoVar, setFormasPagoVar] = useState<tipoDataFormaPago[] | null>(null);
    const [errorMessages, setErrorMessages] = useState(errorMessage);
    const idClienteSeg = Number(seguroDetalle?.idClienteSeg)
    const idSeguro = Number(seguroDetalle?.idSeguro)

    const handleMetodoPago = (valor: string) => {
        setMetodoPagoF(valor)

        if (valor == '-1') {
            setFormasPagoVar(null)
        } else if (valor == 'PUE') {
            const formasPagoArray = formasPago.filter(
                (item) => item.claveFormaPago !== '99'
            )

            setFormasPagoVar(formasPagoArray)
        } else if (valor == 'PPD') {
            const formasPagoArray = formasPago.filter(
                (item) => item.claveFormaPago === '99'
            )

            setFormasPagoVar(formasPagoArray)
        }
    }

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.stopPropagation();
        e.preventDefault();

        const error: ErrorMessage = {
            metodoPagoFErr: "",
            idClaveConceptoFErr: "",
            idUsoCfdiFErr: "",
            idFormaPagoFErr: ""
        };

        if (metodoPagoF == '-1') {
            error.metodoPagoFErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (idFormaPagoF == -1) {
            error.idFormaPagoFErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (idClaveConceptoF == -1) {
            error.idClaveConceptoFErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (idUsoCfdiF == -1) {
            error.idUsoCfdiFErr = "Campo obligatorio";
            setErrorMessages(error);
        } else {

            const sinError: ErrorMessage = {
                metodoPagoFErr: "",
                idClaveConceptoFErr: "",
                idUsoCfdiFErr: "",
                idFormaPagoFErr: ""
            };

            setErrorMessages(sinError);

            const formFactura = {
                metodoPagoF,
                idFormaPagoF,
                idClaveConceptoF,
                idUsoCfdiF,
                idSeguro,
                idClienteSeg,
            }

            let result = false;

            result = await facturarSeguro(formFactura);

            await getSeguroDetalle(idSeguro);

            if(result===false) onCloseFactura();

        }
    };

    return (
        <>
            <div>
                <form onSubmit={handleSubmit}>

                    <div className="grid grid-cols-12 gap-6 mt-4 mb-4">

                        <div className="md:col-span-6 col-span-12">
                            <label htmlFor="" className="mb-2 block capitalize text-black">
                                <span className="text-red-500">*</span>Metodo de pago:
                            </label>
                            <Select
                                id="metodoPagoF"
                                className="select-md"
                                name="metodoPagoF"
                                onChange={(e) => handleMetodoPago(e.target.value)}
                                value={metodoPagoF}
                            >
                                <option value="-1">-Selecciona metodo de pago-</option>
                                <option value="PUE">(PUE) PAGO EN UNA SOLA EXIBICION</option>
                                <option value="PPD">(PPD) PAGO EN PARCIALIDADES O DIFERIDO</option>
                            </Select>
                            <span className="text-red-500">{errorMessages.metodoPagoFErr}</span>
                        </div>

                        <div className="md:col-span-6 col-span-12">
                            <label htmlFor="" className="mb-2 block capitalize text-black">
                                <span className="text-red-500">*</span>Forma de pago:
                            </label>
                            <Select
                                id="idFormaPagoF"
                                className="select-md"
                                name="idFormaPagoF"
                                onChange={(e) => setIdFormaPagoF(Number(e.target.value))}
                                value={idFormaPagoF}
                            >
                                <option value="-1">-Selecciona una forma de pago-</option>
                                {formasPagoVar?.map((item) => [
                                    <option key={item.idFormaPago} value={item.idFormaPago}>{item.claveFormaPago + ` - ` + item.nomFormaPago}</option>
                                ])}
                            </Select>
                            <span className="text-red-500">{errorMessages.idFormaPagoFErr}</span>
                        </div>

                        <div className="md:col-span-6 col-span-12">
                            <label htmlFor="" className="mb-2 block capitalize text-black">
                                <span className="text-red-500">*</span>Concepto:
                            </label>
                            <Select
                                id="idClaveConceptoF"
                                className="select-md"
                                name="idClaveConceptoF"
                                onChange={(e) => setIdClaveConceptoF(Number(e.target.value))}
                                value={idClaveConceptoF}
                            >
                                <option value="-1">-Selecciona un concepto-</option>
                                {clavesServicios.map((item) => [
                                    <option key={item.idClaveProductoSat} value={item.idClaveProductoSat}>{item.claveCPS + ` - ` + item.descripcionCPS}</option>
                                ])}
                            </Select>
                            <span className="text-red-500">{errorMessages.idClaveConceptoFErr}</span>
                        </div>

                        <div className="md:col-span-6 col-span-12">
                            <label htmlFor="" className="mb-2 block capitalize text-black">
                                <span className="text-red-500">*</span>Uso del CFDI:
                            </label>
                            <Select
                                id="idUsoCfdiF"
                                className="select-md"
                                name="idUsoCfdiF"
                                onChange={(e) => setIdUsoCfdiF(Number(e.target.value))}
                                value={idUsoCfdiF}
                            >
                                <option value="-1">-Selecciona uso del CFDI-</option>
                                {usoCfdi.map((item) => [
                                    <option key={item.idUsoCfdi} value={item.idUsoCfdi}>{item.claveCfdi + ` - ` + item.conceptoCfdi}</option>
                                ])}
                            </Select>
                            <span className="text-red-500">{errorMessages.idUsoCfdiFErr}</span>
                        </div>

                    </div>

                    {/* =========================================================
                        NOTA Y FOOTER
                    ========================================================= */}
                    <ModalFooterActions
                        onClose={onCloseFactura}
                        isEdit={!!false}
                        createText="Generar"
                    />
                </form>
            </div>
                                                      
            {/* ALERTAS DE ACCION */}
            <GlobalAlert />

        </>
    );
};
export default FormFactura;
