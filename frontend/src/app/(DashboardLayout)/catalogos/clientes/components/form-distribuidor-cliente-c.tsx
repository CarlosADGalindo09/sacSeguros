"use client";
import React, { useEffect, useState } from "react";
import {
  Modal,
  Button,
  TextInput,
  Label,
  Select,
  Checkbox,
  Alert,
} from "flowbite-react";
import { useClienteStore } from "../context"; 
import { tipoDataDomicilioCliente } from "@/app/(DashboardLayout)/types/domicilio-cliente/type-domicilio-cliente";
import { Icon } from "@iconify/react/dist/iconify.js";
import { usePathname } from "next/navigation";
import FormDistribuidor from "./form-distribuidor-c";

interface DomicilioClienteFormProp{
    onClose:()=>void;
}

interface ErrorMessage {
    idDistribuidorDCErr: string;
}
const errorMessage: ErrorMessage = {
    idDistribuidorDCErr: "",
};

const FormDistribuidorCliente:React.FC<DomicilioClienteFormProp> = ({onClose,}) => {
    const pathName = usePathname();
    const idString = pathName.split("/").pop();
    const idClienteDC=Number(idString);
    const {addDistribuidorC,distribuidores,getDistribuidores,getDistribuidorC,distribuidoresClientes,alert}=useClienteStore();
    const [idDistribuidorDC,setIdDistribuidorDC]=useState(-1);
    const [errorMessages, setErrorMessages] = useState(errorMessage);
    const [isModalOpenDistribuidores,setIsModalOpenDistribuidores]=useState(false);
    
    /* CERRAMOS LA VENTANA MODAL DE MONEDA */
    const closeModal=()=>{
        setIsModalOpenDistribuidores(false);
        getDistribuidores();
    }
    
    /* CERRAMOS LA VENTANA MODAL DE ADD */
    const openAddModalDistribuidor = (e:React.FormEvent) => {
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

        if (idDistribuidorDC==-1){
            error.idDistribuidorDCErr = "Campo obligatorio";
            setErrorMessages(error);
        } else{
            const sinError: ErrorMessage = {
                idDistribuidorDCErr: "",
            };

            setErrorMessages(sinError);

            const formDistribuidorCliente = {idClienteDC,idDistribuidorDC}

            await addDistribuidorC(formDistribuidorCliente);

            await getDistribuidorC(idClienteDC);

            onClose();
        }    
    };

    useEffect(()=>{
        /* CARGAMOS LA LISTA DE REGISTROS */
        getDistribuidores()
    },[getDistribuidores]);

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
                            onChange={(e)=>setIdDistribuidorDC(Number(e.target.value))}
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
                        <button title="Agregar un distribuidor" className="hover:text-primary pt-8"  onClick={openAddModalDistribuidor}>
                        <Icon icon='ic:baseline-add-circle' className="text-base me-1" width={30} />
                        </button>
                    </div>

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

        {/* MODAL PARA AGREGAR O EDITAR */}
        <Modal show={isModalOpenDistribuidores} size="4xl" onClose={closeModal} >
            <Modal.Header className="pb-0">{'Agregar un cliente base'}</Modal.Header>
            <Modal.Body>
            <FormDistribuidor onClose={closeModal} />
            </Modal.Body>
        </Modal>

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
export default FormDistribuidorCliente;