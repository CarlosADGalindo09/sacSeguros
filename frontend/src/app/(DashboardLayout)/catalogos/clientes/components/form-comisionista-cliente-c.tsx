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
import FormComisionista from "./form-comisionista-c";

interface DomicilioClienteFormProp{
    onClose:()=>void;
}

interface ErrorMessage {
    idComisionistaCCErr: string;
    idEsquemaComisionCCErr: string;
}
const errorMessage: ErrorMessage = {
    idComisionistaCCErr: "",
    idEsquemaComisionCCErr: "",
};

const FormDistribuidorCliente:React.FC<DomicilioClienteFormProp> = ({onClose,}) => {
    const pathName = usePathname();
    const idString = pathName.split("/").pop();
    const idClienteCC=Number(idString);
    const {addComisionistaC,comisionistas,getComisionistas,esquemasComisiones,getEsquemasComisiones,getComisionistaC,alert}=useClienteStore();
    const [idComisionistaCC,setIdComisionistaCC]=useState(-1);
    const [idEsquemaComisionCC,setIdEsquemaComisionCC]=useState(-1);
    const [errorMessages, setErrorMessages] = useState(errorMessage);     
    const [isModalOpenComisionistas,setIsModalOpenComisionistas]=useState(false);
    
    /* CERRAMOS LA VENTANA MODAL DE MONEDA */
    const closeModal=()=>{
        setIsModalOpenComisionistas(false);
        getComisionistas();
    }
    
    /* CERRAMOS LA VENTANA MODAL DE ADD */
    const openAddModalComisionista = (e:React.FormEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsModalOpenComisionistas(true);
    };
  

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        e.stopPropagation();

        const error: ErrorMessage = {
            idComisionistaCCErr: "",
            idEsquemaComisionCCErr: "",
        };

        if (idComisionistaCC==-1){
            error.idComisionistaCCErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (idEsquemaComisionCC==-1){
            error.idEsquemaComisionCCErr = "Campo obligatorio";
            setErrorMessages(error);
        } else{
            const sinError: ErrorMessage = {
                idComisionistaCCErr: "",
                idEsquemaComisionCCErr: "",
            };

            setErrorMessages(sinError);

            const formDistribuidorCliente = {idClienteCC,idComisionistaCC,idEsquemaComisionCC}

            await addComisionistaC(formDistribuidorCliente);

            await getComisionistaC(idClienteCC);

            onClose();
        }    
    };

    useEffect(()=>{
        /* CARGAMOS LA LISTA DE REGISTROS */
        getComisionistas();
        getEsquemasComisiones();
    },[getComisionistas,getEsquemasComisiones]);

  return (
    <>
      <div>
        <form onSubmit={handleSubmit}>

            <div className="grid grid-cols-12 gap-6 pt-5">

                <div className="md:col-span-11 col-span-12">
                    <label htmlFor="" className="mb-2 block capitalize text-black">
                        <span className="text-red-500">*</span>Comisionista:
                    </label>
                    <Select
                        id="idComisionistaCC"
                        className="select-md"
                        name="idComisionistaCC"
                        onChange={(e)=>setIdComisionistaCC(Number(e.target.value))}
                        value={idComisionistaCC}
                    >
                        <option value="-1">-Selecciona un comisionista-</option>
                        {comisionistas.map((item) => [
                            <option key={item.idComisionista} value={item.idComisionista}>{item.nomComisionista}</option>
                        ])}
                    </Select>
                    <span className="text-red-500">{errorMessages.idComisionistaCCErr}</span>
                </div> 

                <div className="sm:col-span-1 col-span-12">
                    <button title="Agregar un comisionista" className="hover:text-primary pt-8"  onClick={openAddModalComisionista}>
                    <Icon icon='ic:baseline-add-circle' className="text-base me-1" width={30} />
                    </button>
                </div>

                <div className="md:col-span-12 col-span-12">
                    <label htmlFor="" className="mb-2 block capitalize text-black">
                        <span className="text-red-500">*</span>Esquema de comisión:
                    </label>
                    <Select
                        id="idEsquemaComisionCC"
                        className="select-md"
                        name="idEsquemaComisionCC"
                        onChange={(e)=>setIdEsquemaComisionCC(Number(e.target.value))}
                        value={idEsquemaComisionCC}
                    >
                        <option value="-1">-Selecciona una comisión-</option>
                        {esquemasComisiones.map((item) => [
                            <option key={item.idComision} value={item.idComision}>{item.nomComisionC}</option>
                        ])}
                    </Select>
                    <span className="text-red-500">{errorMessages.idEsquemaComisionCCErr}</span>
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
        <Modal show={isModalOpenComisionistas} size="4xl" onClose={closeModal} >
            <Modal.Header className="pb-0">{'Agregar un cliente base'}</Modal.Header>
            <Modal.Body>
            <FormComisionista onClose={closeModal} />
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