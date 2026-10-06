"use client";
import React, { useState } from "react";
import {
  TextInput,
  Select,
  Checkbox,
} from "flowbite-react";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/app/components/shadcn-ui/Default-Ui/card"
import { useComisionStore } from "../context"; 
import { tipoDataRangoComision } from "../type/type-comision";
import GlobalAlert from "@/hooks/globalAlert";
import ModalFooterActions from "@/app/components/modal-footer-button/modal-footer-button";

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

const RangoComision:React.FC<TipoCambioFormProp> = ({onClose,rangoComisionToEdit}) => {
  const {addRangoComision,updateRangoComision,comisionEditar,addRangoComisionEdit,getRangoComision,getRangoComisionAdd}=useComisionStore();

  const [idTipoSeguroRC,setIdTipoSeguroRC]=useState(rangoComisionToEdit?.idTipoSeguroRC || -1);
  const [vendidoUnoRC,setVendidoUnoRC]=useState(rangoComisionToEdit?.vendidoUnoRC || '');
  const [vendidoDosRC,setVendidoDosRC]=useState(rangoComisionToEdit?.vendidoDosRC || '');
  const [comisionRangoRC,setComisionRangoRC]=useState(rangoComisionToEdit?.comisionRangoRC || '');
  const [isPorcentajeRangoRC,setIsPorcentajeRangoRC]=useState(rangoComisionToEdit?.isPorcentajeRangoRC || false);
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
    } else if (Number(comisionRangoRC)<0){
        error.comisionRangoRCErr = "No puede ser menor de 0";
        setErrorMessages(error);
    } else if (Number(comisionRangoRC)>100 && isPorcentajeRangoRC){
        error.comisionRangoRCErr = "No puede ser mayor de 100 en %";
        setErrorMessages(error);
    } else{

      const sinError: ErrorMessage = {
            idTipoSeguroRCErr: "",
            vendidoUnoRCErr: "",
            vendidoDosRCErr: "",
            comisionRangoRCErr: "",
        };

        setErrorMessages(sinError);

        const rangoComision = {idTipoSeguroRC,vendidoUnoRC,vendidoDosRC,comisionRangoRC,isPorcentajeRangoRC}

        let result = false;
      
        if(rangoComisionToEdit?.idRangoComision){
            result = await updateRangoComision(rangoComisionToEdit.idRangoComision,rangoComision);
            
        }else{
            if(comisionEditar?.idComision){
                result = await addRangoComisionEdit(rangoComision,comisionEditar.idComision);
            }else{
                result = await addRangoComision(rangoComision);
            }            
        }
        
        if(result===false){

            if(rangoComisionToEdit?.idRangoComision){
                    getRangoComision(rangoComisionToEdit?.idComisionRC);
            }else{
                if(comisionEditar?.idComision){
                    getRangoComision(comisionEditar?.idComision);
                }else{
                    getRangoComisionAdd();
                }            
            }

            onClose();
        } 
    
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
                        <option value="1">SAFELINK</option>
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
                                        required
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
                                        required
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
                        required
                    />                                
                    <span className="text-red-500">{errorMessages.comisionRangoRCErr}</span>
                </div>

                <div className="md:col-span-6 col-span-12">
                    <div className="flex items-center space-x-2 pt-9">
                        <Checkbox 
                            id="isPorcentajeRangoRC" 
                            onChange={(e)=>setIsPorcentajeRangoRC(e.target.checked)}
                            checked={isPorcentajeRangoRC}
                        />
                        <label htmlFor="isPorcentajeRangoRC" className="text-ld">
                        Valor en porcentaje
                        </label>
                    </div>
                </div>

            </div>
            
            
            {/* =========================================================
                NOTA Y FOOTER
            ========================================================= */}
            <ModalFooterActions
                onClose={onClose}
                isEdit={!!rangoComisionToEdit}
            />
        </form>
      </div>
                                                
    {/* ALERTAS DE ACCION */}
    <GlobalAlert />

    </>
  );
};
export default RangoComision;