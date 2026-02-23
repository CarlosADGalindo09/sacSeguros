"use client";
import React, { useState } from "react";
import {
  Modal,
  Button,
  TextInput,
  Label,
  Select,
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
import { Icon } from "@iconify/react/dist/iconify.js";
import { tipoDataRangoComision } from "../type/type-comision";

interface TipoCambioFormProp{
  rangoComisionToEdit?:Omit<tipoDataRangoComision,'acciones'> | null;
  onClose:()=>void;
}

interface ErrorMessage {
    idTipoSeguroRCErr: string;
    vendidoUnoRCErr: string;
    vendidoDosRCErr: string;
    comisionRangoRCErr: string;
}
const errorMessage: ErrorMessage = {
    idTipoSeguroRCErr: "",
    vendidoUnoRCErr: "",
    vendidoDosRCErr: "",
    comisionRangoRCErr: "",
};

const FormTipoCambio:React.FC<TipoCambioFormProp> = ({onClose,rangoComisionToEdit}) => {
  const {addRangoComision,updateRangoComision,comisionEditar,addRangoComisionEdit}=useComisionStore();
  const [idTipoSeguroRC,setIdTipoSeguroRC]=useState(rangoComisionToEdit?.idTipoSeguroRC || -1);
  const [vendidoUnoRC,setVendidoUnoRC]=useState(rangoComisionToEdit?.vendidoUnoRC || '');
  const [vendidoDosRC,setVendidoDosRC]=useState(rangoComisionToEdit?.vendidoDosRC || '');
  const [comisionRangoRC,setComisionRangoRC]=useState(rangoComisionToEdit?.comisionRangoRC || '');
  const [porcentajeRangoRC,setPorcentajeRangoRC]=useState(rangoComisionToEdit?.porcentajeRangoRC || false);
  const [errorMessages, setErrorMessages] = useState(errorMessage);

  const handleSubmitRangoComision = async (e:React.FormEvent) => {
    e.preventDefault();    
    e.stopPropagation();

    const error: ErrorMessage = {
        idTipoSeguroRCErr: "",
        vendidoUnoRCErr: "",
        vendidoDosRCErr: "",
        comisionRangoRCErr: "",
    };

    if (idTipoSeguroRC==-1) {
        error.idTipoSeguroRCErr = "Campo obligatorio";
        setErrorMessages(error);
    } else if (!vendidoUnoRC){
        error.vendidoUnoRCErr = "Campo obligatorio";
        setErrorMessages(error);
    } else if (Number(vendidoUnoRC)<0){
        error.vendidoUnoRCErr = "No puede ser menor de 0";
        setErrorMessages(error);
    } else if (!vendidoDosRC){
        error.vendidoDosRCErr = "Campo obligatorio";
        setErrorMessages(error);
    } else if (Number(vendidoDosRC)<0){
        error.vendidoDosRCErr = "No puede ser menor de 0";
        setErrorMessages(error);
    } else if (!comisionRangoRC){
        error.comisionRangoRCErr = "Campo obligatorio";
        setErrorMessages(error);
    } else if (Number(comisionRangoRC)<0){
        error.comisionRangoRCErr = "No puede ser menor de 0";
        setErrorMessages(error);
    } else{

      const sinError: ErrorMessage = {
            idTipoSeguroRCErr: "",
            vendidoUnoRCErr: "",
            vendidoDosRCErr: "",
            comisionRangoRCErr: "",
        };

        setErrorMessages(sinError);

        const formTipoCambio = {idTipoSeguroRC,vendidoUnoRC,vendidoDosRC,comisionRangoRC,porcentajeRangoRC}
      
        if(rangoComisionToEdit?.idRangoComision){
            await updateRangoComision(rangoComisionToEdit.idRangoComision,formTipoCambio);
            
        }else{
            if(comisionEditar?.idComision){
                await addRangoComisionEdit(formTipoCambio,comisionEditar.idComision);
            }else{
                await addRangoComision(formTipoCambio);
            }            
        }
        
        onClose();
    
    }
  };
    
  return (
    <>
      <div>
        <form onSubmit={handleSubmitRangoComision}>
            <div className="grid grid-cols-12 gap-6">

                <div className="md:col-span-12 col-span-12">
                    <label htmlFor="" className="mb-2 block capitalize text-black">
                        <span className="text-red-500">*</span>Tipo de cobertura:
                    </label>
                    <Select
                        id="idTipoSeguroRC"
                        className="select-md"
                        name="idTipoSeguroRC"
                        onChange={(e)=>setIdTipoSeguroRC(Number(e.target.value))}
                        value={idTipoSeguroRC}
                    >
                        <option value="-1">-Selecciona una cobertura-</option>
                        <option value="1">BÁSICA NORMAL</option>
                        <option value="2">BÁSICA ESPECIAL</option>
                        <option value="3">BÁSICA ESPECIAL MOTOS</option>
                        <option value="4">BÁSICA ESPECIAL VIDRIO</option>
                        <option value="5">BÁSICA ESPECIAL MINERALES</option>
                        <option value="6">TODO RIESGO NORMAL</option>
                        <option value="7">TODO RIESGO ESPECIAL</option>
                        <option value="8">TODO RIESGO ESPECIAL MOTOS</option>
                        <option value="9">TODO RIESGO ESPECIAL VIDRIO</option>
                        <option value="10">TODO RIESGO ESPECIAL MINERALES</option>
                    </Select>     
                    <span className="text-red-500">{errorMessages.idTipoSeguroRCErr}</span>
                </div>

                <div className="md:col-span-12 col-span-12">
                    <Card className="w-full">
                        <CardHeader className="flex flex-row justify-between w-full items-center">
                            <div>
                            <CardTitle>Vendido</CardTitle>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-12 gap-6">
                                
                                <div className="md:col-span-6 col-span-12">
                                    <label htmlFor="" className="mb-2 block capitalize text-black">
                                        <span className="text-red-500">*</span>Entre:
                                    </label>
                                    <TextInput
                                        name="vendidoUnoRC"
                                        className="form-control"
                                        type="number"
                                        onChange={(e)=>setVendidoUnoRC(e.target.value)}
                                        value={vendidoUnoRC}
                                    />                                
                                    <span className="text-red-500">{errorMessages.vendidoUnoRCErr}</span>
                                </div>

                                <div className="md:col-span-6 col-span-12">
                                    <label htmlFor="" className="mb-2 block capitalize text-black">
                                        <span className="text-red-500">*</span>Hasta:
                                    </label>
                                    <TextInput
                                        name="vendidoDosRC"
                                        className="form-control"
                                        type="number"
                                        onChange={(e)=>setVendidoDosRC(e.target.value)}
                                        value={vendidoDosRC}
                                    />                                
                                    <span className="text-red-500">{errorMessages.vendidoDosRCErr}</span>
                                </div>

                            </div>
                        </CardContent>
                    </Card>
                </div>

                <div className="md:col-span-6 col-span-12">
                    <label htmlFor="" className="mb-2 block capitalize text-black">
                        <span className="text-red-500">*</span>Comisión:
                    </label>
                    <TextInput
                        name="comisionRangoRC"
                        className="form-control"
                        type="number"
                        onChange={(e)=>setComisionRangoRC(e.target.value)}
                        value={comisionRangoRC}
                    />                                
                    <span className="text-red-500">{errorMessages.comisionRangoRCErr}</span>
                </div>

                <div className="md:col-span-6 col-span-12">
                    <div className="flex items-center space-x-2 pt-9">
                        <Checkbox 
                            id="porcentajeRangoRC" 
                            onChange={(e)=>setPorcentajeRangoRC(e.target.checked)}
                            checked={porcentajeRangoRC}
                        />
                        <label htmlFor="porcentajeRangoRC" className="text-ld">
                        Valor en porcentaje
                        </label>
                    </div>
                </div>

            </div>
            
            <div className="md:col-span-6 col-span-12 pt-3">
            Nota: Los campos señalados con el <span className="text-red-500">*</span> son obligatorios.
            </div>
            <Modal.Footer className="p-0 pt-6">
            <Button color={"primary"} className="bg-primary" type="submit">
                <Icon icon='ic:baseline-save' className="text-base me-1" width={24} /> {rangoComisionToEdit ? 'Actualizar' : 'Agregar'}
            </Button>
            <Button color="error" onClick={onClose}>
                <Icon icon='ic:baseline-cancel' className="text-base me-1" width={24} /> Cancelar
            </Button>
            </Modal.Footer>
        </form>
      </div>

    </>
  );
};
export default FormTipoCambio;