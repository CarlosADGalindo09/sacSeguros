"use client";
import React, { useState } from "react";
import {
    TextInput,
    Select,
    Alert,
    Checkbox,
} from "flowbite-react";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/app/components/shadcn-ui/Default-Ui/card"
import { useComisionStore } from "../context";
import { tipoDataComision } from "../type/type-comision";
import TableRangoComision from "./table-rango-comision";
import { HiInformationCircle } from "react-icons/hi";
import GlobalAlert from "@/hooks/globalAlert";
import LoadingModal from "@/app/components/modal-loading/modal-loading";
import { useHomeStore } from "@/app/(DashboardLayout)/home/context";
import ModalFooterActions from "@/app/components/modal-footer-button/modal-footer-button";

interface ComisionConFormProp {
    comisionToEdit?: Omit<tipoDataComision, 'acciones'> | null;
    onClose: () => void;
}

interface ErrorMessage {
    nomComisionCErr: string;
    idMonedaCErr: string;
    comisionContenedorSecoCErr: string;
    comisionContenedorRefrigeradoCErr: string;
    comisionContenedorIsotanqueCErr: string;
}

const errorMessage: ErrorMessage = {
    nomComisionCErr: "",
    idMonedaCErr: "",
    comisionContenedorSecoCErr: "",
    comisionContenedorRefrigeradoCErr: "",
    comisionContenedorIsotanqueCErr: "",
};

const FormComisionCon: React.FC<ComisionConFormProp> = ({ onClose, comisionToEdit }) => {
    const { addComision, updateComision } = useComisionStore();

    const { loading, monedas } = useHomeStore();

    const [nomComisionC, setNomComisionC] = useState(comisionToEdit?.nomComisionC || '');
    const [idMonedaC, setIdMonedaC] = useState(comisionToEdit?.idMonedaC || -1);
    const [comisionContenedorSecoC, setComisionContenedorSecoC] = useState(comisionToEdit?.comisionContenedorSecoC || '');
    const [isPorcentajeContenedorSecoC, setIsPorcentajeContenedorSecoC] = useState(comisionToEdit?.isPorcentajeContenedorSecoC || false);
    const [comisionContenedorRefrigeradoC, setComisionContenedorRefrigeradoC] = useState(comisionToEdit?.comisionContenedorRefrigeradoC || '');
    const [isPorcentajeContenedorRefrigeradoC, setIsPorcentajeContenedorRefrigeradoC] = useState(comisionToEdit?.isPorcentajeContenedorRefrigeradoC || false);
    const [comisionContenedorIsotanqueC, setComisionContenedorIsotanqueC] = useState(comisionToEdit?.comisionContenedorIsotanqueC || '');
    const [isPorcentajeContenedorIsotanqueC, setIsPorcentajeContenedorIsotanqueC] = useState(comisionToEdit?.isPorcentajeContenedorIsotanqueC || false);
    const [errorMessages, setErrorMessages] = useState(errorMessage);

    const handleSubmit = async (e: { preventDefault: () => void }) => {
        e.preventDefault();

        const error: ErrorMessage = {
            nomComisionCErr: "",
            idMonedaCErr: "",
            comisionContenedorSecoCErr: "",
            comisionContenedorRefrigeradoCErr: "",
            comisionContenedorIsotanqueCErr: "",
        };

        if (!nomComisionC.trim()) {
            error.nomComisionCErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (idMonedaC == -1) {
            error.idMonedaCErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(comisionContenedorSecoC) < 0) {
            error.comisionContenedorSecoCErr = "La comisión no puede ser menos de 0";
            setErrorMessages(error);
        } else if (Number(comisionContenedorSecoC) > 100 && isPorcentajeContenedorSecoC) {
            error.comisionContenedorSecoCErr = "La comisión no puede ser mayor de 100 en %";
            setErrorMessages(error);
        } else if (Number(comisionContenedorRefrigeradoC) < 0) {
            error.comisionContenedorRefrigeradoCErr = "La comisión no puede ser menos de 0";
            setErrorMessages(error);
        } else if (Number(comisionContenedorRefrigeradoC) > 100 && isPorcentajeContenedorRefrigeradoC) {
            error.comisionContenedorRefrigeradoCErr = "La comisión no puede ser mayor de 100 en %";
            setErrorMessages(error);
        } else if (Number(comisionContenedorIsotanqueC) < 0) {
            error.comisionContenedorIsotanqueCErr = "La comisión no puede ser menos de 0";
            setErrorMessages(error);
        } else if (Number(comisionContenedorIsotanqueC) > 100 && isPorcentajeContenedorIsotanqueC) {
            error.comisionContenedorIsotanqueCErr = "La comisión no puede ser mayor de 100 en %";
            setErrorMessages(error);
        } else {

            const sinError: ErrorMessage = {
                nomComisionCErr: "",
                idMonedaCErr: "",
                comisionContenedorSecoCErr: "",
                comisionContenedorRefrigeradoCErr: "",
                comisionContenedorIsotanqueCErr: "",
            };

            setErrorMessages(sinError);

            const formComision = { nomComisionC, idMonedaC, comisionContenedorSecoC, isPorcentajeContenedorSecoC, comisionContenedorRefrigeradoC, isPorcentajeContenedorRefrigeradoC, comisionContenedorIsotanqueC, isPorcentajeContenedorIsotanqueC }

            let result = false;

            if (comisionToEdit?.idComision) {
                result = await updateComision(comisionToEdit.idComision, formComision);
            } else {
                result = await addComision(formComision);
            }

            if(result===false) onClose();
        }
    };

    return (
        <>
            <div>
                <form onSubmit={handleSubmit}>
                    <div className="grid grid-cols-12 gap-6 pb-3">

                        <div className="md:col-span-6 col-span-12">
                            <label htmlFor="" className="mb-2 block capitalize text-black">
                                <span className="text-red-500">*</span>Nombre:
                            </label>
                            <TextInput
                                name="nomComisionC"
                                className="form-control"
                                type="text"
                                onChange={(e) => setNomComisionC(e.target.value.toUpperCase())}
                                value={nomComisionC}
                                maxLength={60}
                                required
                            />
                            <span className="text-red-500">{errorMessages.nomComisionCErr}</span>
                        </div>

                        <div className="md:col-span-5 col-span-12">
                            <label htmlFor="" className="mb-2 block capitalize text-black">
                                <span className="text-red-500">*</span>Tipo de moneda:
                            </label>
                            <Select
                                id="idMonedaC"
                                className="select-md"
                                name="idMonedaC"
                                onChange={(e) => setIdMonedaC(Number(e.target.value))}
                                value={idMonedaC}
                            >
                                <option value="-1">-Selecciona la moneda-</option>
                                {monedas.map((item) => [
                                    item.idMoneda == 1
                                        ? <option key={item.idMoneda} value={item.idMoneda}>{item.nomMoneda}</option>
                                        : null
                                ])}
                            </Select>
                            <span className="text-red-500">{errorMessages.idMonedaCErr}</span>
                        </div>

                        <div className="md:col-span-4 col-span-12">
                            <Card className="w-full">
                                <CardHeader className="flex flex-row justify-between w-full items-center">
                                    <div>
                                        <CardTitle>Comisión por contenedor seco</CardTitle>
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <div className="grid grid-cols-12 gap-6">

                                        <div className="md:col-span-6 col-span-12">
                                            <label htmlFor="" className="mb-2 block capitalize text-black">
                                                <span className="text-red-500">*</span>Comisión:
                                            </label>
                                            <TextInput
                                                name="comisionContenedorSecoC"
                                                className="form-control"
                                                type="number"
                                                onChange={(e) => setComisionContenedorSecoC(Number(e.target.value))}
                                                value={comisionContenedorSecoC}
                                                required
                                            />
                                            <span className="text-red-500">{errorMessages.comisionContenedorSecoCErr}</span>
                                        </div>

                                        <div className="md:col-span-6 col-span-12">
                                            <div className="flex items-center space-x-2 pt-9">
                                                <Checkbox
                                                    id="isPorcentajeContenedorSecoC"
                                                    onChange={(e) => setIsPorcentajeContenedorSecoC(e.target.checked)}
                                                    checked={isPorcentajeContenedorSecoC}
                                                />
                                                <label htmlFor="isPorcentajeContenedorSecoC" className="text-ld">
                                                    Valor en porcentaje
                                                </label>
                                            </div>
                                        </div>

                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        <div className="md:col-span-4 col-span-12">
                            <Card className="w-full">
                                <CardHeader className="flex flex-row justify-between w-full items-center">
                                    <div>
                                        <CardTitle>Comisión por contenedor refrigerado</CardTitle>
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <div className="grid grid-cols-12 gap-6">

                                        <div className="md:col-span-6 col-span-12">
                                            <label htmlFor="" className="mb-2 block capitalize text-black">
                                                <span className="text-red-500">*</span>Comisión:
                                            </label>
                                            <TextInput
                                                name="comisionContenedorRefrigeradoC"
                                                className="form-control"
                                                type="number"
                                                onChange={(e) => setComisionContenedorRefrigeradoC(Number(e.target.value))}
                                                value={comisionContenedorRefrigeradoC}
                                                required
                                            />
                                            <span className="text-red-500">{errorMessages.comisionContenedorRefrigeradoCErr}</span>
                                        </div>

                                        <div className="md:col-span-6 col-span-12">
                                            <div className="flex items-center space-x-2 pt-9">
                                                <Checkbox
                                                    id="isPorcentajeContenedorRefrigeradoC"
                                                    onChange={(e) => setIsPorcentajeContenedorRefrigeradoC(e.target.checked)}
                                                    checked={isPorcentajeContenedorRefrigeradoC}
                                                />
                                                <label htmlFor="isPorcentajeContenedorRefrigeradoC" className="text-ld">
                                                    Valor en porcentaje
                                                </label>
                                            </div>
                                        </div>

                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        <div className="md:col-span-4 col-span-12">
                            <Card className="w-full">
                                <CardHeader className="flex flex-row justify-between w-full items-center">
                                    <div>
                                        <CardTitle>Comisión por contenedor Isotanque</CardTitle>
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <div className="grid grid-cols-12 gap-6">

                                        <div className="md:col-span-6 col-span-12">
                                            <label htmlFor="" className="mb-2 block capitalize text-black">
                                                <span className="text-red-500">*</span>Comisión:
                                            </label>
                                            <TextInput
                                                name="comisionContenedorIsotanqueC"
                                                className="form-control"
                                                type="number"
                                                onChange={(e) => setComisionContenedorIsotanqueC(Number(e.target.value))}
                                                value={comisionContenedorIsotanqueC}
                                                required
                                            />
                                            <span className="text-red-500">{errorMessages.comisionContenedorIsotanqueCErr}</span>
                                        </div>

                                        <div className="md:col-span-6 col-span-12">
                                            <div className="flex items-center space-x-2 pt-9">
                                                <Checkbox
                                                    id="isPorcentajeContenedorIsotanqueC"
                                                    onChange={(e) => setIsPorcentajeContenedorIsotanqueC(e.target.checked)}
                                                    checked={isPorcentajeContenedorIsotanqueC}
                                                />
                                                <label htmlFor="isPorcentajeContenedorIsotanqueC" className="text-ld">
                                                    Valor en porcentaje
                                                </label>
                                            </div>
                                        </div>

                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        <div className="md:col-span-12 col-span-12">
                            <Alert
                                color="primary"
                                icon={HiInformationCircle}
                                className="rounded-md"
                            >
                                <span className="font-medium">Rango de comisiones</span>
                            </Alert>
                        </div>

                    </div>


                    <TableRangoComision />
                    
                    {/* =========================================================
                        NOTA Y FOOTER
                    ========================================================= */}
                    <ModalFooterActions
                        onClose={onClose}
                        isEdit={!!comisionToEdit}
                    />
                </form>
            </div>

            {/* ALERTAS DE ACCION */}
            <GlobalAlert />

            {/* MODAL LOADING */}
            <LoadingModal loading={loading} />

        </>
    );
};
export default FormComisionCon;