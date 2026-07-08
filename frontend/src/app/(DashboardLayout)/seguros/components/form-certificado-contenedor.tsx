"use client";
import React, { useEffect, useRef, useState } from "react";
import {
  Modal,
  Button,
  TextInput,
  Select,
  Alert,
  Tabs,
  TabsRef,
} from "flowbite-react";
import { useSeguroStore } from "../context"; 
import { Icon } from '@iconify/react/dist/iconify.js';
import { tipoDataSeguro } from "../type/type-seguro";
import { HiInformationCircle } from "react-icons/hi";
import { formatearComoPesos } from "@/app/api/globalFetcher";
import VistaPreviaContenedor from "./vista-previa-contenedor";

interface CertificadoContenedorFormProp{
    updateData:React.Dispatch<React.SetStateAction<any>>;
    seguroDetalles?:Omit<tipoDataSeguro,'acciones'> | null;
    onClose:()=>void;
}

interface ErrorMessage {
    idMonedaCSErr: string;
}
const errorMessage: ErrorMessage = {
    idMonedaCSErr: "",
};

const FormCertificado:React.FC<CertificadoContenedorFormProp> = ({updateData,onClose,seguroDetalles}) => {
    const {addCertificadoSeguro,getMonedas,monedas,tipoCambio,getTipoCambio,cuotasProveedor,getCuotasProveedor,loading}=useSeguroStore();

    const [gastoExpedicionTotal,setGastoExpedicionTotal]=useState(0);

    //VARIABLES QUE SOLO SE INICIAN
    const [nomMonedaCalculo,setNomMonedaCalculo]=useState('');
    const [sumaAsegurarForm,setSumaAsegurarForm]=useState('');
    const [costoContenedorSacForm,setCostoContenedorSacForm]=useState('');
    
    //VARIABLES A MANDAR AL ENDPOINT
    const idSeguroCS=Number(seguroDetalles?.idSeguro)
    const [idMonedaCS,setIdMonedaCS]=useState(1);
    const [tipoCambioCS,setTipoCambioCS]=useState(0);
    const [ivaPagarProvCS,setIvaPagarProvCS]=useState(0);
    const [primaTotalProvCS,setPrimaTotalProvCS]=useState(0);
    const [primaNetaContenedorCS,setPrimaNetaContenedorCS]=useState(0);

    const [ivaPagarSacCS,setIvaPagarSacCS]=useState(0);
    const [primaTotalSacCS,setPrimaTotalSacCS]=useState(0);
    const [primaNetaContenedorSacCS,setPrimaNetaContenedorSacCS]=useState(0);

    
    const [sumaAseguradaContProv,setSumaAseguradaContProv]=useState(0);
    
    const [errorMessages, setErrorMessages] = useState(errorMessage);
    const tabsRef =useRef<TabsRef>(null);

    const handleSubmitCalculo = () => {
        let importeContenedor=0
        let importeContenedorSac=0

        //VERIFICAMOS SI EL VALOR MAXIMO DEL CONTENEDOR CAMBIO
        if(Number(sumaAsegurarForm)>0){
            //PESO MEXICANO
            if(idMonedaCS===1){
                importeContenedor=Number(sumaAsegurarForm)*(Number(cuotasProveedor?.cuotaContenedoresProvCP)/100);
                setSumaAseguradaContProv(Number(sumaAsegurarForm))
                setPrimaNetaContenedorCS(importeContenedor)
            }else{
                //OBTENEMOS EL TIPO DE CAMBIO
                const tipoCambioFound:any=tipoCambio.find((tp)=>(tp.idMonedaTC===idMonedaCS))
                
                setSumaAseguradaContProv((Number(sumaAsegurarForm)*Number(tipoCambioFound.importeTC)))

                importeContenedor=(Number(sumaAsegurarForm)*Number(tipoCambioFound.importeTC))*(Number(cuotasProveedor?.cuotaContenedoresProvCP)/100)
                setTipoCambioCS(Number(tipoCambioFound.importeTC))
                setPrimaNetaContenedorCS(importeContenedor)
            }

            //OBTENEMOS EL NOMBRE DE LA MONEDA UTILIZADA
            const monedaFound:any=monedas.find((moneda)=>(moneda.idMoneda===idMonedaCS));
            setNomMonedaCalculo(monedaFound.nomMoneda);

            const ivaPrimaTotalVar = (Number(seguroDetalles?.gastoExpedicionContenedorProvSeg)+importeContenedor)*(Number(seguroDetalles?.ivaAsignadoSeg)/100)

            setIvaPagarProvCS(ivaPrimaTotalVar)

            const primaTotalPagarVar = ivaPrimaTotalVar+importeContenedor+Number(seguroDetalles?.gastoExpedicionContenedorProvSeg)

            setPrimaTotalProvCS(primaTotalPagarVar)

        }else{

            //OBTENEMOS EL NOMBRE DE LA MONEDA UTILIZADA
            const monedaFound:any=monedas.find((moneda)=>(moneda.idMoneda===1));
            setNomMonedaCalculo(monedaFound.nomMoneda);

            setSumaAseguradaContProv(Number(seguroDetalles?.valorMaximoContenedorUnoProvSeg))

            setPrimaNetaContenedorCS(Number(seguroDetalles?.costoPrimaNetaContenedorProvSeg))

            setIvaPagarProvCS(Number(seguroDetalles?.ivaPrimaTotalProvSeg))

            setPrimaTotalProvCS(Number(seguroDetalles?.costoPrimaTotalProvSeg))

        }

        //VERIFICAMOS SI EL COSTO DEL CONTENEDOR DE SAC CAMBIO
        if(Number(costoContenedorSacForm)>0){

            //PESO MEXICANO
            if(idMonedaCS===1){
                importeContenedorSac=Number(costoContenedorSacForm)
                setPrimaNetaContenedorSacCS(importeContenedorSac)
            }else{
                //OBTENEMOS EL TIPO DE CAMBIO
                const tipoCambioFound:any=tipoCambio.find((tp)=>(tp.idMonedaTC===idMonedaCS));

                importeContenedorSac=(Number(costoContenedorSacForm)*Number(tipoCambioFound.importeTC))

                setTipoCambioCS(Number(tipoCambioFound.importeTC))
                setPrimaNetaContenedorSacCS(importeContenedorSac)
            }

            //OBTENEMOS EL NOMBRE DE LA MONEDA UTILIZADA
            const monedaFound:any=monedas.find((moneda)=>(moneda.idMoneda===idMonedaCS));
            setNomMonedaCalculo(monedaFound.nomMoneda);

            const ivaPrimaTotalSacVar = Number(importeContenedorSac)*(Number(seguroDetalles?.ivaAsignadoSeg)/100)

            setIvaPagarSacCS(ivaPrimaTotalSacVar)

            const primaTotalPagarVar = ivaPrimaTotalSacVar+importeContenedorSac

            setPrimaTotalSacCS(primaTotalPagarVar)

        }else{

            //OBTENEMOS EL NOMBRE DE LA MONEDA UTILIZADA
            const monedaFound:any=monedas.find((moneda)=>(moneda.idMoneda===1));
            setNomMonedaCalculo(monedaFound.nomMoneda);

            setPrimaNetaContenedorSacCS(Number(seguroDetalles?.costoPrimaCobradaSinIvaSeg))

            setIvaPagarSacCS(Number(seguroDetalles?.ivaPrimaCobradaClienteSeg))

            setPrimaTotalSacCS(Number(seguroDetalles?.costoPrimaCobradaClienteSeg))

        }

        setGastoExpedicionTotal(Number(seguroDetalles?.gastoExpedicionContenedorProvSeg))

        tabsRef.current?.setActiveTab(2);
    };

    const handleSubmitProcesar = async (e: React.FormEvent) => {
        e.preventDefault();
        e.stopPropagation();

        if(Number(sumaAsegurarForm)>0 && !costoContenedorSacForm){
            const verifyTipo=1

            const formCertificado = {idSeguroCS,idMonedaCS,tipoCambioCS,primaNetaContenedorCS,ivaPagarProvCS,primaTotalProvCS,sumaAseguradaContProv,verifyTipo}
            
            await addCertificadoSeguro(formCertificado,2);

        }else if(Number(costoContenedorSacForm)>0 && !sumaAsegurarForm){
            const verifyTipo=2

            const formCertificado = {idSeguroCS,idMonedaCS,tipoCambioCS,ivaPagarSacCS,primaTotalSacCS,primaNetaContenedorSacCS,verifyTipo}
            
            await addCertificadoSeguro(formCertificado,2);

        }else if(Number(sumaAsegurarForm)>0 && Number(costoContenedorSacForm)>0){
            const verifyTipo=3

            const formCertificado = {idSeguroCS,idMonedaCS,tipoCambioCS,primaNetaContenedorCS,ivaPagarProvCS,primaTotalProvCS,sumaAseguradaContProv,ivaPagarSacCS,primaTotalSacCS,primaNetaContenedorSacCS,verifyTipo}
            
            await addCertificadoSeguro(formCertificado,2);

        }else if(!sumaAsegurarForm && !costoContenedorSacForm){
            const verifyTipo=4

            const formCertificado = {idSeguroCS,verifyTipo}
            
            await addCertificadoSeguro(formCertificado,2);
        }
        onClose();
    };

    useEffect(()=>{
        //CARGAMOS LA LISTA DE REGISTROS
        getMonedas(1)
        getTipoCambio()
        getCuotasProveedor()

    },[]);

    const Fila = ({ label, value }:any) => (
        <div className="flex justify-between items-center">
            <span className="text-gray-600">
                {label}
            </span>

            <span className="font-medium text-gray-900">
                {value}
            </span>
        </div>
    );

    const FilaTotal = ({ label, value }:any) => (
        <div className="flex justify-between items-center">
            <span className="font-bold text-lg">
                {label}
            </span>

            <span className="font-bold text-xl text-green-700">
                {value}
            </span>
        </div>
    );

    return (
        <>
        <div>

            <Tabs aria-label="Tabs with underline" variant="underline" ref={tabsRef} >
        
                <Tabs.Item
                active
                title="Solicitud"
                icon={() => <Icon icon="ic:baseline-text-snippet" height={20} />}
                >

                    <VistaPreviaContenedor seguroDetalle={seguroDetalles} />
                    
                </Tabs.Item> 

                <Tabs.Item
                title="Calcular total a pagar"
                icon={() => <Icon icon="ic:round-calculate" height={20} />}
                >

                    <form >

                        <div className="grid grid-cols-12 gap-6">

                            <div className="md:col-span-12 col-span-12">
                                <label htmlFor="" className="mb-2 block capitalize text-black">
                                    <span className="text-red-500">*</span>Moneda:
                                </label>
                                <Select
                                    id="idMonedaCS"
                                    className="select-md"
                                    name="idMonedaCS"
                                    onChange={(e)=>setIdMonedaCS(Number(e.target.value))}
                                    value={idMonedaCS}
                                >
                                    {monedas.map((item) => [
                                        <option key={item.idMoneda} value={item.idMoneda}>{item.nomMoneda}</option>
                                    ])}
                                </Select>
                                <span className="text-red-500">{errorMessages.idMonedaCSErr}</span>
                            </div>   

                            {/* <div className="md:col-span-12 col-span-12 text-black bg-amber-500 pt-3 pb-2">
                                <div className="flex justify-center">
                                    <p>El cliente asociado a la solicitud fue configurado con la cuota: </p>
                                    <label htmlFor="" className="block capitalize pl-2 ">
                                        {Number(clienteCertificado?.calculoCuotaBasica)===1 ? <b>Basica</b> : <b>Todo riesgo</b> }
                                    </label>
                                </div>
                                <div className="flex justify-center">
                                    <p>Cuota basica: </p>
                                    <label htmlFor="" className="block capitalize pl-2 ">
                                        <b>{clienteCertificado?.cuotaBasicaNormalC}</b>
                                    </label>
                                </div>
                                <div className="flex justify-center">
                                    <p>Cuota todo riesgo: </p>
                                    <label htmlFor="" className="block capitalize pl-2 ">
                                        <b>{clienteCertificado?.cuotaTodoRiesgoNormalC}</b>
                                    </label>
                                </div>
                                <div className="flex justify-center">
                                    <p>¿La solicitud es continuacion de viaje? </p>
                                    <label htmlFor="" className="block capitalize pl-2 ">
                                        {Number(seguroDetalles?.seguroContratadoSeg)===1 ? <b>SI</b> : <b>NO</b>}
                                    </label>
                                </div>
                            </div> */}

                            <div className="md:col-span-3 col-span-12">
                                <label htmlFor="" className="mb-2 block capitalize text-black">
                                    Prima neta cobrada:
                                </label>
                                <TextInput
                                    name="sumaAsegurarForm"
                                    className="form-control"
                                    type="number"
                                    onChange={(e)=>setSumaAsegurarForm(e.target.value)}
                                    value={sumaAsegurarForm}
                                    maxLength={10}
                                />
                            </div>

                            <div className="md:col-span-3 col-span-12">
                                <label htmlFor="" className="mb-2 block capitalize text-black">
                                    Costo contenedor cliente:
                                </label>
                                <TextInput
                                    name="costoContenedorSacForm"
                                    className="form-control"
                                    type="number"
                                    onChange={(e)=>setCostoContenedorSacForm(e.target.value)}
                                    value={costoContenedorSacForm}
                                    maxLength={10}
                                />
                            </div>

                        </div>

                        <div className="md:col-span-6 col-span-12 pt-3">
                        Nota: Los campos señalados con el <span className="text-red-500">*</span> son obligatorios.
                        </div>
                        <Modal.Footer className="p-0 pt-6">
                        {/* <Button color={"primary"} className="bg-primary" type="submit">
                            <Icon icon='ic:baseline-save' className="text-base me-1" width={24} /> Ejecutar calculo del proveedor
                        </Button>  */}
                        </Modal.Footer>
                    </form>

                    <Button color={"primary"} className="bg-primary" type="button" onClick={handleSubmitCalculo}>
                            <Icon icon='ic:baseline-save' className="text-base me-1" width={24} /> Ejecutar calculo del proveedor
                        </Button>
                
                </Tabs.Item>

                <Tabs.Item
                disabled
                title="Resultado"
                icon={() => <Icon icon="ic:outline-request-quote" height={20} />}
                >

                    <form onSubmit={handleSubmitProcesar}>                       

                        <div className="md:col-span-12 col-span-12 pb-2 pt-2">
                            <Alert
                                color="primary"
                                icon={HiInformationCircle}
                                className="rounded-md"
                                >
                                <span className="text-[20px] ">COBERTURAS PARA CONTENEDOR</span>
                            </Alert>
                        </div>
                        <div className="md:col-span-12 col-span-12 pb-2 pt-2">
                            <p className="text-sm ">{seguroDetalles?.nomCoberturaContenedor}</p>
                        </div>

                        <div className="md:col-span-12 col-span-12 pb-2 pt-2">
                            <Alert
                                color="primary"
                                icon={HiInformationCircle}
                                className="rounded-md"
                                >
                                <span className="text-[20px] ">DEDUCIBLES</span>
                            </Alert>
                        </div>

                        <div className="md:col-span-12 col-span-12 pb-2 pt-2">
                            <p className="text-sm ">{seguroDetalles?.nomDeducibleContenedor}</p>
                        </div>       

                        <div className="grid grid-cols-12 gap-6 gap-6 items-end">

                            {/* COLUMNA ASEGURADORA */}
                            <div className="col-span-12 md:col-span-6">

                                <div className="bg-slate-50 rounded-lg border p-4">
                                    <h5 className="font-semibold text-lg mb-4">
                                        Resumen de Cálculo
                                    </h5>

                                    <div className="space-y-3">

                                        <Fila
                                            label="Moneda"
                                            value={nomMonedaCalculo}
                                        />

                                        {
                                        idMonedaCS!==1
                                            ? <Fila
                                                label="Tipo de cambio"
                                                value={formatearComoPesos(Number(tipoCambioCS.toFixed(4)))}
                                            />
                                            : null
                                        }

                                        <Fila
                                            label="Suma asegurada"
                                            value={formatearComoPesos(
                                                Number(sumaAseguradaContProv)
                                            )}
                                        />

                                        <Fila
                                            label="Prima neta BSG"
                                            value={formatearComoPesos(
                                                Number(primaNetaContenedorCS)
                                            )}
                                        />

                                        <Fila
                                            label="Derecho certificado"
                                            value={formatearComoPesos(
                                                Number(gastoExpedicionTotal)
                                            )}
                                        />

                                        <Fila
                                            label={`IVA (${seguroDetalles?.ivaAsignadoSeg}%)`}
                                            value={formatearComoPesos(
                                                ivaPagarProvCS
                                            )}
                                        />

                                        <div className="border-t pt-3">
                                            <FilaTotal
                                                label="Prima total a pagar"
                                                value={formatearComoPesos(
                                                    primaTotalProvCS
                                                )}
                                            />
                                        </div>

                                    </div>
                                </div>
                            </div>

                            {/* COLUMNA CLIENTE */}
                            <div className="col-span-12 md:col-span-6">

                                <div className="bg-slate-50 rounded-lg border p-4">
                                    <h5 className="font-semibold text-lg mb-4">
                                        Prima Cobrada
                                    </h5>

                                    <div className="space-y-3">

                                        <Fila
                                            label="Prima neta cobrada"
                                            value={
                                                formatearComoPesos(Number(primaNetaContenedorSacCS))
                                            }
                                        />

                                        <Fila
                                            label={`IVA (${seguroDetalles?.ivaAsignadoSeg}%)`}
                                            value={
                                                formatearComoPesos(
                                                    Number(ivaPagarSacCS)
                                                )
                                            }
                                        />

                                        <div className="border-t pt-3">
                                            <FilaTotal
                                                label="Prima total cobrado"
                                                value={
                                                    formatearComoPesos(
                                                        Number(primaTotalSacCS)
                                                    )
                                                }
                                            />
                                        </div>

                                    </div>
                                </div>

                            </div>

                        </div>
                            

                        <Modal.Footer className="p-0 pt-6">
                            <Button color={"primary"} className={"bg-primary"} type="submit" disabled={loading}>
                                <Icon icon='ic:baseline-save' className="text-base me-1" width={24} /> Agregar solicitud de certificado
                            </Button>
                        </Modal.Footer>
                    </form>
                    
                </Tabs.Item>
            </Tabs>
            
        </div>

        </>
    );
};
export default FormCertificado;