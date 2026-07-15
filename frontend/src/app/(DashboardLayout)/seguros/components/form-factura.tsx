"use client";
import React, { useEffect, useState } from "react";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/app/components/shadcn-ui/Default-Ui/card"
import {
  Modal,
  Button,
  TextInput,
  Label,
  Select,
  FileInput,
  Alert,
  Radio,
} from "flowbite-react";
import { useSeguroStore } from "../context"; 
import { Icon } from "@iconify/react/dist/iconify.js";
import Image from "next/image";
import { useSessionStore } from "@/app/auth/context";
import FormSeguroMercancia from "../components/form-seguro-mercancia";
import FormSeguroMercanciaSafe from "../components/form-seguro-mercancia-safe";
import FormSeguroContenedor from "../components/form-seguro-contenedor";
import FormSeguroContenedorSafe from "../components/form-seguro-contenedor-safe";
import { tipoDataFormaPago } from "../../types/forma-pago/type-forma-pago";

interface FacturaFormProp{
    idSeguroCertificado:number;
    onCloseFactura:()=>void;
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
    idFormaPagoFErr:""
};

const FormFactura:React.FC<FacturaFormProp> = ({idSeguroCertificado,onCloseFactura}) => {
    const {seguroFactura,formasPago,getFormasPago,usoCfdi,getUsoCfdi,clavesServicios,getClavesServicios,facturarSeguro,alert,clearAlert}=useSeguroStore();
    const [metodoPagoF, setMetodoPagoF] = useState('-1');
    const [idUsoCfdiF, setIdUsoCfdiF] = useState(-1);
    const [idClaveConceptoF, setIdClaveConceptoF] = useState(-1);
    const [idFormaPagoF, setIdFormaPagoF] = useState(-1);
    const [formasPagoVar, setFormasPagoVar] = useState<tipoDataFormaPago[] | null>(null);
    const [errorMessages, setErrorMessages] = useState(errorMessage);
    const idClienteSeg=Number(seguroFactura?.idClienteSeg)
    const idSeguro=Number(seguroFactura?.idSeguro)
    const {user}=useSessionStore();
    const userNew=JSON.parse(user);

    const handleMetodoPago = (valor:string) => {
        setMetodoPagoF(valor)

        if(valor=='-1'){
            setFormasPagoVar(null)
        }else if(valor=='PUE'){
            const formasPagoArray = formasPago.filter(
                (item) => item.claveFormaPago !== '99'
            )

            setFormasPagoVar(formasPagoArray)
        }else if(valor=='PPD'){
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
            idFormaPagoFErr:""
        };

        if(metodoPagoF=='-1'){
            error.metodoPagoFErr = "Campo obligatorio";
            setErrorMessages(error);
        }else if(idFormaPagoF==-1){
            error.idFormaPagoFErr = "Campo obligatorio";
            setErrorMessages(error);
        }else if(idClaveConceptoF==-1){
            error.idClaveConceptoFErr = "Campo obligatorio";
            setErrorMessages(error);
        }else if(idUsoCfdiF==-1){
            error.idUsoCfdiFErr = "Campo obligatorio";
            setErrorMessages(error);
        }else{

            const sinError: ErrorMessage = {
                metodoPagoFErr: "",
                idClaveConceptoFErr: "",
                idUsoCfdiFErr: "",
                idFormaPagoFErr:""
            };

            setErrorMessages(sinError);

            const formFactura={
                metodoPagoF,
                idFormaPagoF,
                idClaveConceptoF,
                idUsoCfdiF,
                idSeguro,
                idClienteSeg,
            }

            facturarSeguro(formFactura)

            onCloseFactura()
            
        }  
    };

    useEffect(() => {
        getFormasPago()
        getClavesServicios()
        getUsoCfdi()
    }, []);

    useEffect(() => {
        //ACTIVAN LAS ALERTAS DE MENSAJES DE ACCION 
        if(alert){
        const timer=setTimeout(() => {
        clearAlert();
        }, 3000);
        return ()=> clearTimeout(timer);
        }
    }, [alert, clearAlert]);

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
                            onChange={(e)=>handleMetodoPago(e.target.value)}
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
                            onChange={(e)=>setIdFormaPagoF(Number(e.target.value))}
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
                            onChange={(e)=>setIdClaveConceptoF(Number(e.target.value))}
                            value={idClaveConceptoF}
                        >
                            <option value="-1">-Selecciona un concepto-</option>
                            {clavesServicios.map((item) => [
                                <option key={item.idClaveProductoSat} value={item.idClaveProductoSat}>{item.claveCPS + ` - ` + item.servicioCPS}</option>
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
                            onChange={(e)=>setIdUsoCfdiF(Number(e.target.value))}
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
                
                <div className="md:col-span-6 col-span-12 pt-3">
                Nota: Los campos señalados con el <span className="text-red-500">*</span> son obligatorios.
                </div>
                <Modal.Footer className="p-0 pt-6">
                <Button color={"primary"} className="bg-primary" type="submit">
                    <Icon icon='ic:baseline-save' className="text-base me-1" width={24} /> Generar factura sin timbrar
                </Button>
                <Button color="error" onClick={onCloseFactura}>
                    <Icon icon='ic:baseline-cancel' className="text-base me-1" width={24} /> Cancelar
                </Button>
                </Modal.Footer>
            </form>
        </div>

        </>
    );
};
export default FormFactura;
