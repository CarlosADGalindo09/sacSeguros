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
    comisionContenedorSecoUnoCErr: string;
    comisionContenedorSecoDosCErr: string;
    comisionContenedorRefrigeradoErr: string;
}

const errorMessage: ErrorMessage = {
    nomComisionCErr: "",
    idMonedaCErr: "",
    comisionContenedorSecoUnoCErr: "",
    comisionContenedorSecoDosCErr: "",
    comisionContenedorRefrigeradoErr: "",
};

const FormComisionCon:React.FC<ComisionConFormProp> = ({onClose,comisionToEdit}) => {
    const {addComision,updateComision,monedas,getMonedas,alert}=useComisionStore();
    const [nomComisionC,setNomComisionC]=useState(comisionToEdit?.nomComisionC || '');
    const [idMonedaC,setIdMonedaC]=useState(comisionToEdit?.idMonedaC || -1);
    const [comisionContenedorSecoUnoC,setComisionContenedorSecoUnoC]=useState(comisionToEdit?.comisionContenedorSecoUnoC || '');  
    const [porcentajeContenedorSecoUnoC,setPorcentajeContenedorSecoUnoC]=useState(comisionToEdit?.porcentajeContenedorSecoUnoC || false);  
    const [comisionContenedorSecoDosC,setComisionContenedorSecoDosC]=useState(comisionToEdit?.comisionContenedorSecoDosC || '');  
    const [porcentajeContenedorSecoDosC,setPorcentajeContenedorSecoDosC]=useState(comisionToEdit?.porcentajeContenedorSecoDosC || false);  
    const [comisionContenedorRefrigerado,setComisionContenedorRefrigerado]=useState(comisionToEdit?.comisionContenedorRefrigerado || '');  
    const [porcentajeContenedorRefrigerado,setPorcentajeContenedorRefrigerado]=useState(comisionToEdit?.porcentajeContenedorRefrigerado || false);      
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
        comisionContenedorSecoUnoCErr: "",
        comisionContenedorSecoDosCErr: "",
        comisionContenedorRefrigeradoErr: "",
    };

    if (!nomComisionC.trim()) {
        error.nomComisionCErr = "Campo obligatorio";
        setErrorMessages(error);
    } else if (idMonedaC==-1){
        error.idMonedaCErr = "Campo obligatorio";
        setErrorMessages(error);
    } else if (Number(comisionContenedorSecoUnoC)<0){
        error.comisionContenedorSecoUnoCErr = "La comisión no puede ser menos de 0";
        setErrorMessages(error);
    } else if (Number(comisionContenedorSecoDosC)<0){
        error.comisionContenedorSecoDosCErr = "La comisión no puede ser menos de 0";
        setErrorMessages(error);
    } else if (Number(comisionContenedorRefrigerado)<0){
        error.comisionContenedorRefrigeradoErr = "La comisión no puede ser menos de 0";
        setErrorMessages(error);
    } else{

        const sinError: ErrorMessage = {
            nomComisionCErr: "",
            idMonedaCErr: "",
            comisionContenedorSecoUnoCErr: "",
            comisionContenedorSecoDosCErr: "",
            comisionContenedorRefrigeradoErr: "",
        };

        setErrorMessages(sinError);

        const formComision = {nomComisionC,idMonedaC,comisionContenedorSecoUnoC,porcentajeContenedorSecoUnoC,comisionContenedorSecoDosC,porcentajeContenedorSecoDosC,comisionContenedorRefrigerado,porcentajeContenedorRefrigerado}
      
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
                            <option key={item.idMoneda} value={item.idMoneda}>{item.nomMoneda}</option>
                        ])}
                    </Select>
                    <span className="text-red-500">{errorMessages.idMonedaCErr}</span>
                </div>

                <div className="sm:col-span-1 col-span-12">
                    <button title="Agregar tipo moneda" className="hover:text-primary pt-8"  onClick={openAddModalMoneda}>
                    <Icon icon='ic:baseline-add-circle' className="text-base me-1" width={30} />
                    </button>
                </div>

                <div className="md:col-span-4 col-span-12">
                    <Card className="w-full">
                        <CardHeader className="flex flex-row justify-between w-full items-center">
                            <div>
                            <CardTitle>Comisión por contenedor seco 100K</CardTitle>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-12 gap-6">

                                <div className="md:col-span-6 col-span-12">
                                    <label htmlFor="" className="mb-2 block capitalize text-black">
                                        <span className="text-red-500">*</span>Comisión:
                                    </label>
                                    <TextInput
                                        name="comisionContenedorSecoUnoC"
                                        className="form-control"
                                        type="number"
                                        onChange={(e)=>setComisionContenedorSecoUnoC(Number(e.target.value))}
                                        value={comisionContenedorSecoUnoC}
                                    />                                
                                    <span className="text-red-500">{errorMessages.comisionContenedorSecoUnoCErr}</span>
                                </div>

                                <div className="md:col-span-6 col-span-12">
                                    <div className="flex items-center space-x-2 pt-9">
                                        <Checkbox 
                                            id="porcentajeContenedorSecoUnoC" 
                                            onChange={(e)=>setPorcentajeContenedorSecoUnoC(e.target.checked)}
                                            checked={porcentajeContenedorSecoUnoC}
                                        />
                                        <label htmlFor="porcentajeContenedorSecoUnoC" className="text-ld">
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
                            <CardTitle>Comisión por contenedor seco 150K</CardTitle>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-12 gap-6">

                                <div className="md:col-span-6 col-span-12">
                                    <label htmlFor="" className="mb-2 block capitalize text-black">
                                        <span className="text-red-500">*</span>Comisión:
                                    </label>
                                    <TextInput
                                        name="comisionContenedorSecoDosC"
                                        className="form-control"
                                        type="number"
                                        onChange={(e)=>setComisionContenedorSecoDosC(Number(e.target.value))}
                                        value={comisionContenedorSecoDosC}
                                    />                                
                                    <span className="text-red-500">{errorMessages.comisionContenedorSecoDosCErr}</span>
                                </div>

                                <div className="md:col-span-6 col-span-12">
                                    <div className="flex items-center space-x-2 pt-9">
                                        <Checkbox 
                                            id="porcentajeContenedorSecoDosC" 
                                            onChange={(e)=>setPorcentajeContenedorSecoDosC(e.target.checked)}
                                            checked={porcentajeContenedorSecoDosC}
                                        />
                                        <label htmlFor="porcentajeContenedorSecoDosC" className="text-ld">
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
                                        name="comisionContenedorRefrigerado"
                                        className="form-control"
                                        type="number"
                                        onChange={(e)=>setComisionContenedorRefrigerado(Number(e.target.value))}
                                        value={comisionContenedorRefrigerado}
                                    />                                
                                    <span className="text-red-500">{errorMessages.comisionContenedorRefrigeradoErr}</span>
                                </div>

                                <div className="md:col-span-6 col-span-12">
                                    <div className="flex items-center space-x-2 pt-9">
                                        <Checkbox 
                                            id="porcentajeContenedorRefrigerado" 
                                            onChange={(e)=>setPorcentajeContenedorRefrigerado(e.target.checked)}
                                            checked={porcentajeContenedorRefrigerado}
                                        />
                                        <label htmlFor="porcentajeContenedorRefrigerado" className="text-ld">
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