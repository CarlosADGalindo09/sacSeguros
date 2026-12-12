"use client";
import { useShallow } from 'zustand/react/shallow';
import React, { useEffect, useState } from "react";
import {
    Modal,
    Select,
} from "flowbite-react";
import { useClienteStore } from "../context";
import { Icon } from "@/lib/iconos";
import { usePathname } from "next/navigation";
import FormDistribuidor from "../../distribuidores/components/form-distribuidor";
import GlobalAlert from "@/hooks/globalAlert";
import LoadingModal from "@/app/components/modal-loading/modal-loading";
import { useHomeStore } from "@/app/(DashboardLayout)/home/context";
import { useDistribuidorStore } from "../../distribuidores/context";
import ModalHeader from "@/app/components/modal-header/modal-header";
import ModalFooterActions from "@/app/components/modal-footer-button/modal-footer-button";
import { useEnfocarError } from "@/hooks/useEnfocarError";

interface DomicilioClienteFormProp {
    onClose: () => void;
}

interface ErrorMessage {
    idDistribuidorDCErr: string;
}
const errorMessage: ErrorMessage = {
    idDistribuidorDCErr: "",
};

const FormDistribuidorCliente: React.FC<DomicilioClienteFormProp> = ({ onClose, }) => {
    const pathName = usePathname();
    const idString = pathName.split("/").pop();
    const idClienteDC = Number(idString);

    const addDistribuidorC = useClienteStore((s) => s.addDistribuidorC);

    const { getDistribuidor, distribuidores } = useDistribuidorStore(useShallow((s) => ({ getDistribuidor: s.getDistribuidor, distribuidores: s.distribuidores })));

    const loading = useHomeStore((s) => s.loading);

    const [idDistribuidorDC, setIdDistribuidorDC] = useState(-1);
    const [errorMessages, setErrorMessages] = useState(errorMessage);
    //AL HABER UN ERROR SE ENFOCA EL CAMPO PARA CORREGIRLO
    useEnfocarError(errorMessages);
    const [isModalOpenDistribuidores, setIsModalOpenDistribuidores] = useState(false);

    /* CERRAMOS LA VENTANA MODAL DE MONEDA */
    const closeModal = () => {
        setIsModalOpenDistribuidores(false);
        //getDistribuidores();
    }

    /* CERRAMOS LA VENTANA MODAL DE ADD */
    const openAddModalDistribuidor = (e: React.FormEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsModalOpenDistribuidores(true);
    };


    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        e.stopPropagation();

        const error: ErrorMessage = {
            idDistribuidorDCErr: "",
        };

        if (idDistribuidorDC == -1) {
            error.idDistribuidorDCErr = "Campo obligatorio";
            setErrorMessages(error);
        } else {
            const sinError: ErrorMessage = {
                idDistribuidorDCErr: "",
            };

            setErrorMessages(sinError);

            const formDistribuidorCliente = { idClienteDC, idDistribuidorDC }

            let result = false;

            result = await addDistribuidorC(formDistribuidorCliente);

            if(result===false){
                //await getDistribuidorC(idClienteDC);

                onClose();
            }
        }
    };

    useEffect(() => {
        /* CARGAMOS LA LISTA DE REGISTROS */
        getDistribuidor()
    }, []);

    return (
        <>
            <div>
                <form onSubmit={handleSubmit}>

                    <div className="grid grid-cols-12 gap-6 pt-5">

                        <div className="md:col-span-11 col-span-12">
                            <label htmlFor="" className="mb-2 block capitalize text-black">
                                <span className="text-red-500">*</span>Distribuidor:
                            </label>
                            <Select
                                id="idDistribuidorDC"
                                className="select-md"
                                name="idDistribuidorDC"
                                onChange={(e) => setIdDistribuidorDC(Number(e.target.value))}
                                value={idDistribuidorDC}
                            >
                                <option value="-1">-Selecciona un distribuidor-</option>
                                {distribuidores.map((item) => [
                                    <option key={item.idDistribuidor} value={item.idDistribuidor}>{item.nomDistribuidor}</option>
                                ])}
                            </Select>
                            <span className="text-red-500">{errorMessages.idDistribuidorDCErr}</span>
                        </div>

                        <div className="sm:col-span-1 col-span-12">
                            <button title="Agregar un distribuidor" className="hover:text-primary pt-8" onClick={openAddModalDistribuidor}>
                                <Icon icon='ic:baseline-add-circle' className="text-base me-1" width={30} />
                            </button>
                        </div>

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

            {/* MODAL PARA AGREGAR O EDITAR */}
            <Modal show={isModalOpenDistribuidores} size="4xl" onClose={closeModal} >
                <ModalHeader 
                    icon="solar:users-group-rounded-outline"
                    title='Agregar un distribuidor'
                    description="Administra la información de los distribuidores." 
                />
                <Modal.Body>
                    <FormDistribuidor onClose={closeModal} />
                </Modal.Body>
            </Modal>

            {/* ALERTAS DE ACCION */}
            <GlobalAlert />

            {/* MODAL LOADING */}
            <LoadingModal loading={loading} />

        </>
    );
};
export default FormDistribuidorCliente;