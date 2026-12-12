"use client";
import { useShallow } from 'zustand/react/shallow';
import React, { useEffect, useState } from "react";
import {
  Modal,
  Button,
  Select,
} from "flowbite-react";
import { useClienteStore } from "../context"; 
import { Icon } from "@/lib/iconos";
import { usePathname } from "next/navigation";
import FormComisionista from "../../comisionistas/components/form-comisionista";
import GlobalAlert from "@/hooks/globalAlert";
import LoadingModal from "@/app/components/modal-loading/modal-loading";
import { useHomeStore } from "@/app/(DashboardLayout)/home/context";
import { useComisionistaStore } from "../../comisionistas/context";
import ModalHeader from "@/app/components/modal-header/modal-header";
import ModalFooterActions from "@/app/components/modal-footer-button/modal-footer-button";
import { useEnfocarError } from "@/hooks/useEnfocarError";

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

    const { addComisionistaC, getComisionistaC } = useClienteStore(useShallow((s) => ({ addComisionistaC: s.addComisionistaC, getComisionistaC: s.getComisionistaC })));

    const { getComisionista, comisionistas } = useComisionistaStore(useShallow((s) => ({ getComisionista: s.getComisionista, comisionistas: s.comisionistas })));

    const loading = useHomeStore((s) => s.loading);

    const [idComisionistaCC,setIdComisionistaCC]=useState(-1);
    const [idEsquemaComisionCC,setIdEsquemaComisionCC]=useState(-1);
    const [errorMessages, setErrorMessages] = useState(errorMessage);     
    //AL HABER UN ERROR SE ENFOCA EL CAMPO PARA CORREGIRLO
    useEnfocarError(errorMessages);
    const [isModalOpenComisionistas,setIsModalOpenComisionistas]=useState(false);
    
    /* CERRAMOS LA VENTANA MODAL DE MONEDA */
    const closeModal=()=>{
        setIsModalOpenComisionistas(false);
        //getComisionistas();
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
        //(SE QUITO LA VALIDACION DE idEsquemaComisionCC: NO HAY CAMPO PARA CAPTURARLO NI EXISTE EN EL BACKEND,
        //SIEMPRE ERA -1 Y EL FORMULARIO NUNCA SE PODIA GUARDAR)
        } else{
            const sinError: ErrorMessage = {
                idComisionistaCCErr: "",
                idEsquemaComisionCCErr: "",
            };

            setErrorMessages(sinError);

            const formDistribuidorCliente = {idClienteCC,idComisionistaCC,idEsquemaComisionCC}

            let result = false;

            result = await addComisionistaC(formDistribuidorCliente);

            if(result===false){
                //await getComisionistaC(idClienteCC);

                onClose();
            }            
        }    
    };

    useEffect(()=>{
        /* CARGAMOS LA LISTA DE REGISTROS */
        getComisionista();
    },[]);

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
        <Modal show={isModalOpenComisionistas} size="4xl" onClose={closeModal} >
            <ModalHeader 
                icon="solar:users-group-rounded-outline"
                title='Agregar un comisionista'
                description="Administra la información de los comisionistas." 
            />
            <Modal.Body>
            <FormComisionista onClose={closeModal} />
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