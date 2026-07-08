"use client";
import React, { useEffect, useState } from "react";
import {
  Modal,
  Button,
  TextInput,
  Label,
  Select,
  Alert,
  Checkbox,
} from "flowbite-react";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/app/components/shadcn-ui/Default-Ui/card"
import { useComisionStore } from "../context"; 
import { tipoDataComision,tipoDataRangoComision } from "../type/type-comision";
import TableRangoComision from "./table-rango-comision";
import { HiInformationCircle } from "react-icons/hi";
import { Icon } from "@iconify/react/dist/iconify.js";
import FormMoneda from "./form-monedas-c";

interface ComisionConFormProp{
    comisionToEdit?:Omit<tipoDataComision,'acciones'> | null;
    onClose:()=>void;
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

const FormComisionCon:React.FC<ComisionConFormProp> = ({onClose,comisionToEdit}) => {
    const {addComision,updateComision,monedas,getMonedas,alert}=useComisionStore();
    const [nomComisionC,setNomComisionC]=useState(comisionToEdit?.nomComisionC || '');
    const [idMonedaC,setIdMonedaC]=useState(comisionToEdit?.idMonedaC || -1);
    const [comisionContenedorSecoC,setComisionContenedorSecoC]=useState(comisionToEdit?.comisionContenedorSecoC || '');  
    const [porcentajeContenedorSecoC,setPorcentajeContenedorSecoC]=useState(comisionToEdit?.porcentajeContenedorSecoC || false);  
    const [comisionContenedorRefrigeradoC,setComisionContenedorRefrigeradoC]=useState(comisionToEdit?.comisionContenedorRefrigeradoC || '');  
    const [porcentajeContenedorRefrigeradoC,setPorcentajeContenedorRefrigeradoC]=useState(comisionToEdit?.porcentajeContenedorRefrigeradoC || false);  
    const [comisionContenedorIsotanqueC,setComisionContenedorIsotanqueC]=useState(comisionToEdit?.comisionContenedorIsotanqueC || '');  
    const [porcentajeContenedorIsotanqueC,setPorcentajeContenedorIsotanqueC]=useState(comisionToEdit?.porcentajeContenedorIsotanqueC || false);      
    const [isModalOpenMonedas,setIsModalOpenMonedas]=useState(false);
    const [errorMessages, setErrorMessages] = useState(errorMessage);
    
    /* CERRAMOS LA VENTANA MODAL DE MONEDA */
    const closeModal=()=>{
        setIsModalOpenMonedas(false);
        getMonedas();
    }
    
    /* CERRAMOS LA VENTANA MODAL DE ADD */
    const openAddModalMoneda = (e:React.FormEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsModalOpenMonedas(true);
    };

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
    } else if (idMonedaC==-1){
        error.idMonedaCErr = "Campo obligatorio";
        setErrorMessages(error);
    } else if (Number(comisionContenedorSecoC)<0){
        error.comisionContenedorSecoCErr = "La comisión no puede ser menos de 0";
        setErrorMessages(error);
    } else if (Number(comisionContenedorSecoC)>100 && porcentajeContenedorSecoC){
        error.comisionContenedorSecoCErr = "La comisión no puede ser mayor de 100 en %";
        setErrorMessages(error);
    } else if (Number(comisionContenedorRefrigeradoC)<0){
        error.comisionContenedorRefrigeradoCErr = "La comisión no puede ser menos de 0";
        setErrorMessages(error);
    } else if (Number(comisionContenedorRefrigeradoC)>100 && porcentajeContenedorRefrigeradoC){
        error.comisionContenedorRefrigeradoCErr = "La comisión no puede ser mayor de 100 en %";
        setErrorMessages(error);
    } else if (Number(comisionContenedorIsotanqueC)<0){
        error.comisionContenedorIsotanqueCErr = "La comisión no puede ser menos de 0";
        setErrorMessages(error);
    } else if (Number(comisionContenedorIsotanqueC)>100 && porcentajeContenedorIsotanqueC){
        error.comisionContenedorIsotanqueCErr = "La comisión no puede ser mayor de 100 en %";
        setErrorMessages(error);
    } else{

        const sinError: ErrorMessage = {
            nomComisionCErr: "",
            idMonedaCErr: "",
            comisionContenedorSecoCErr: "",
            comisionContenedorRefrigeradoCErr: "",
            comisionContenedorIsotanqueCErr: "",
        };

        setErrorMessages(sinError);

        const formComision = {nomComisionC,idMonedaC,comisionContenedorSecoC,porcentajeContenedorSecoC,comisionContenedorRefrigeradoC,porcentajeContenedorRefrigeradoC,comisionContenedorIsotanqueC,porcentajeContenedorIsotanqueC}
      
        if(comisionToEdit?.idComision){
        await updateComision(comisionToEdit.idComision,formComision);
        }else{
        await addComision(formComision);
        }
        onClose();
    }
  };

    useEffect(()=>{
        /* CARGAMOS LA LISTA DE REGISTROS */
        getMonedas();
    },[getMonedas]);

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
                        onChange={(e)=>setNomComisionC(e.target.value.toUpperCase())}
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
                        onChange={(e)=>setIdMonedaC(Number(e.target.value))}
                        value={idMonedaC}
                    >
                        <option value="-1">-Selecciona la moneda-</option>
                        {monedas.map((item) => [
                            item.idMoneda==1
                            ? <option key={item.idMoneda} value={item.idMoneda}>{item.nomMoneda}</option>
                            : null
                        ])}
                    </Select>
                    <span className="text-red-500">{errorMessages.idMonedaCErr}</span>
                </div>

                {/* <div className="sm:col-span-1 col-span-12">
                    <button title="Agregar tipo moneda" className="hover:text-primary pt-8"  onClick={openAddModalMoneda}>
                    <Icon icon='ic:baseline-add-circle' className="text-base me-1" width={30} />
                    </button>
                </div> */}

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
                                        onChange={(e)=>setComisionContenedorSecoC(Number(e.target.value))}
                                        value={comisionContenedorSecoC}
                                        required
                                    />                                
                                    <span className="text-red-500">{errorMessages.comisionContenedorSecoCErr}</span>
                                </div>

                                <div className="md:col-span-6 col-span-12">
                                    <div className="flex items-center space-x-2 pt-9">
                                        <Checkbox 
                                            id="porcentajeContenedorSecoC" 
                                            onChange={(e)=>setPorcentajeContenedorSecoC(e.target.checked)}
                                            checked={porcentajeContenedorSecoC}
                                        />
                                        <label htmlFor="porcentajeContenedorSecoC" className="text-ld">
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
                                        onChange={(e)=>setComisionContenedorRefrigeradoC(Number(e.target.value))}
                                        value={comisionContenedorRefrigeradoC}
                                        required
                                    />                                
                                    <span className="text-red-500">{errorMessages.comisionContenedorRefrigeradoCErr}</span>
                                </div>

                                <div className="md:col-span-6 col-span-12">
                                    <div className="flex items-center space-x-2 pt-9">
                                        <Checkbox 
                                            id="porcentajeContenedorRefrigeradoC" 
                                            onChange={(e)=>setPorcentajeContenedorRefrigeradoC(e.target.checked)}
                                            checked={porcentajeContenedorRefrigeradoC}
                                        />
                                        <label htmlFor="porcentajeContenedorRefrigeradoC" className="text-ld">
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
                                        onChange={(e)=>setComisionContenedorIsotanqueC(Number(e.target.value))}
                                        value={comisionContenedorIsotanqueC}
                                        required
                                    />                                
                                    <span className="text-red-500">{errorMessages.comisionContenedorIsotanqueCErr}</span>
                                </div>

                                <div className="md:col-span-6 col-span-12">
                                    <div className="flex items-center space-x-2 pt-9">
                                        <Checkbox 
                                            id="porcentajeContenedorIsotanqueC" 
                                            onChange={(e)=>setPorcentajeContenedorIsotanqueC(e.target.checked)}
                                            checked={porcentajeContenedorIsotanqueC}
                                        />
                                        <label htmlFor="porcentajeContenedorIsotanqueC" className="text-ld">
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


            <div className="md:col-span-6 col-span-12 pt-3">
            Nota: Los campos señalados con el <span className="text-red-500">*</span> son obligatorios.
            </div>
            <Modal.Footer className="p-0 pt-6">
            <Button color={"primary"} className="bg-primary" type="submit">
                <Icon icon='ic:baseline-save' className="text-base me-1" width={24} /> {comisionToEdit ? 'Actualizar' : 'Agregar'}
            </Button>
            <Button color="error" onClick={onClose}>
                <Icon icon='ic:baseline-cancel' className="text-base me-1" width={24} /> Cancelar
            </Button>
            </Modal.Footer>
        </form>
      </div>

      {/* MODAL PARA AGREGAR O EDITAR */}
      <Modal show={isModalOpenMonedas} size="4xl" onClose={closeModal} >
        <Modal.Header className="pb-0">{'Agregar un cliente base'}</Modal.Header>
        <Modal.Body>
          <FormMoneda onClose={closeModal} />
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
export default FormComisionCon;