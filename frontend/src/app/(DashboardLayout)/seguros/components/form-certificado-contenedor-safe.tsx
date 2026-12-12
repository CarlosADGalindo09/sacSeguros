"use client";
import { useShallow } from 'zustand/react/shallow';
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Modal,
  Button,
  TextInput,
  Select,
  Tabs,
  TabsRef,
} from "flowbite-react";
import {
  Combobox,
  ComboboxButton,
  ComboboxInput,
  ComboboxOption,
  ComboboxOptions,
} from "@headlessui/react";
import clsx from "clsx";
import { useSeguroStore } from "../context"; 
import { Icon } from "@/lib/iconos";
import { formatearComoPesos } from "@/app/api/globalFetcher";
import VistaPreviaContenedor from "./vista-previa-contenedor";
import { tipoDataCotizacion } from "../../cotizaciones/type/type-cotizacion";
import { useHomeStore } from "../../home/context";
import GlobalAlert from "@/hooks/globalAlert";
import { useEnfocarError } from "@/hooks/useEnfocarError";

interface CertificadoContenedorFormProp{
    onClose:()=>void;
}

interface ErrorMessage {
    idMonedaCSErr: string;
    costoContenedorSacFormErr: string;
}
const errorMessage: ErrorMessage = {
    idMonedaCSErr: "",
    costoContenedorSacFormErr: "",
};

const FormCertificado:React.FC<CertificadoContenedorFormProp> = ({onClose}) => {
    const { addCertificadoSeguro, getCotizacionesContenedor, cotizacionesContenedor, arrayContenedores, getContenedores, clienteDetalle, seguroDetalle, getSeguroDetalle } = useSeguroStore(useShallow((s) => ({ addCertificadoSeguro: s.addCertificadoSeguro, getCotizacionesContenedor: s.getCotizacionesContenedor, cotizacionesContenedor: s.cotizacionesContenedor, arrayContenedores: s.arrayContenedores, getContenedores: s.getContenedores, clienteDetalle: s.clienteDetalle, seguroDetalle: s.seguroDetalle, getSeguroDetalle: s.getSeguroDetalle })));

    const { loading, empresa, monedas } = useHomeStore(useShallow((s) => ({ loading: s.loading, empresa: s.empresa, monedas: s.monedas })));

    //VARIABLES QUE SOLO SE INICIAN
    const [costoContenedorSacForm,setCostoContenedorSacForm]=useState(0);
    
    //VARIABLES A MANDAR AL ENDPOINT
    const idSeguroCS=Number(seguroDetalle?.idSeguro)
    const [idMonedaCS,setIdMonedaCS]=useState(1);
    //LO QUE SE CAPTURO EN EL ULTIMO CALCULO
    const [capturaCalculo,setCapturaCalculo]=useState({costoContenedorCapturado:0,idMonedaCapturada:1});
    const [subtotalClienteCalculo,setSubtotalClienteCalculo]=useState(0);
    const [ivaTotalClienteCalculo,setIvaTotalClienteCalculo]=useState(0);
    const [totalClienteCalculo,setTotalClienteCalculo]=useState(0);
    const [cotizacionCS,setCotizacionCS]=useState(0);    

    const [cotizacionIniCS,setCotizacionIniCS]=useState<tipoDataCotizacion | null>(null);  
    const [queryCotizacionCS, setQueryCotizacionCS] = useState<string>("");
    
    const [errorMessages, setErrorMessages] = useState(errorMessage);
    //AL HABER UN ERROR SE ENFOCA EL CAMPO PARA CORREGIRLO
    useEnfocarError(errorMessages);
    const tabsRef =useRef<TabsRef>(null);

    const filterCotizacionCS = useMemo(() => {
        if (!queryCotizacionCS) return cotizacionesContenedor;
        return cotizacionesContenedor.filter(p =>
            p.folioCot?.toUpperCase().includes(queryCotizacionCS.toUpperCase()) || p.nomClienteCot?.toUpperCase().includes(queryCotizacionCS.toUpperCase())
        );
    }, [queryCotizacionCS, cotizacionesContenedor]);

    const selectCotizacionCS = (valor:any) => {
        if(valor){
            setCotizacionIniCS(valor);
            setCotizacionCS(valor.idCotizacion)

            //SECO
            if(Number(seguroDetalle?.idTipoContenedorUnoSeg)===1){
                setCostoContenedorSacForm(valor.costoContenedorSecoCot)
            //REFRIGERADO
            }else if(Number(seguroDetalle?.idTipoContenedorUnoSeg)===4){
                setCostoContenedorSacForm(valor.costoContenedorRefrigeradoCot)
            //ISOTANQUE
            }else if(Number(seguroDetalle?.idTipoContenedorUnoSeg)===5){
                setCostoContenedorSacForm(valor.costoContenedorIsotanqueCot)
            }
            
        }
    }; 

    const handleSubmitCalculo = () => {

        let importeContenedorSac=0

        //VERIFICAMOS SI EL COSTO DEL CONTENEDOR DE SAC CAMBIO
        if(Number(costoContenedorSacForm)>0){

            setCapturaCalculo({costoContenedorCapturado:Number(costoContenedorSacForm),idMonedaCapturada:idMonedaCS});

            //PESO MEXICANO
            if(idMonedaCS===1){
                importeContenedorSac=Number(costoContenedorSacForm)
                setSubtotalClienteCalculo(importeContenedorSac)
            }else{
                //OBTENEMOS EL TIPO DE CAMBIO
                importeContenedorSac=(Number(costoContenedorSacForm)*Number(seguroDetalle?.tipoCambioMxnSeg))

                setSubtotalClienteCalculo(importeContenedorSac)
            }

            const ivaTotalClienteVar = Number(importeContenedorSac)*(Number(seguroDetalle?.ivaAsignadoSeg)/100)

            setIvaTotalClienteCalculo(ivaTotalClienteVar)

            const totalClienteVar = ivaTotalClienteVar+importeContenedorSac

            setTotalClienteCalculo(totalClienteVar)

            tabsRef.current?.setActiveTab(2);

        }else{
            const error: ErrorMessage = {
            idMonedaCSErr: "",
            costoContenedorSacFormErr: "",
        };

        error.costoContenedorSacFormErr = "Valor incorrecto";
            setErrorMessages(error);
        }

        
    };

    const handleSubmitProcesar = async (e: React.FormEvent) => {
        e.preventDefault();
        e.stopPropagation();

        const formCertificado = {idSeguroCS,...capturaCalculo,totalClienteCalculo,cotizacionCS}
            
        await addCertificadoSeguro(formCertificado,2);

        await getSeguroDetalle(idSeguroCS);
        
        onClose();
    };

    useEffect(()=>{
        //CARGAMOS LA LISTA DE REGISTROS
        getContenedores();
        getCotizacionesContenedor();

    },[]);

    useEffect(() => {

        switch (Number(seguroDetalle?.idTipoContenedorUnoSeg)) {
            case 1:
                setCostoContenedorSacForm(
                    Number(clienteDetalle.costoContenedorSecoSafeC) === 0
                        ? Number(empresa?.costoContenedorSecoSafeSacE)
                        : Number(clienteDetalle.costoContenedorSecoSafeC)
                );
                break;

            case 4:
                setCostoContenedorSacForm(
                    Number(clienteDetalle.costoContenedorRefrigeradoSafeC) === 0
                        ? Number(empresa?.costoContenedorRefrigeradoSafeSacE)
                        : Number(clienteDetalle.costoContenedorRefrigeradoSafeC)
                );
                break;

            case 5:
                setCostoContenedorSacForm(
                    Number(clienteDetalle.costoContenedorIsotanqueSafeC) === 0
                        ? Number(empresa?.costoContenedorIsotanqueSafeSacE)
                        : Number(clienteDetalle.costoContenedorIsotanqueSafeC)
                );
                break;

            default:
                setCostoContenedorSacForm(0);
        }
    }, [arrayContenedores, seguroDetalle, clienteDetalle, empresa]);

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

    //if (!user) return null;

    return (
        <>
        <div>

            <Tabs aria-label="Tabs with underline" variant="underline" ref={tabsRef} >
        
                <Tabs.Item
                active
                title="Solicitud"
                icon={() => <Icon icon="ic:baseline-text-snippet" height={20} />}
                >

                    <VistaPreviaContenedor seguroDetalle={seguroDetalle} />
                    
                </Tabs.Item> 

                <Tabs.Item
                title="Calcular total a pagar"
                icon={() => <Icon icon="ic:round-calculate" height={20} />}
                >

                    <form >

                        <div className="grid grid-cols-12 gap-6">

                            <div className="md:col-span-12 col-span-12">
                                <label htmlFor="" className="mb-2 block capitalize text-black">
                                    Selecciona una cotizacion para obtener la cuota ofrecida al cliente:
                                </label>
        
                                <Combobox
                                value={cotizacionIniCS}
                                onChange={(value) => selectCotizacionCS(value)}
                                onClose={() => setQueryCotizacionCS("")}
                                >
                                    <div className="relative">
                                        <ComboboxInput
                                        className={clsx(
                                            "w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm text-gray-900",
                                            "focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                                        )}
                                        displayValue={(cotizacionIniCS: any) => cotizacionIniCS?.nomClienteCot}
                                        onChange={(event) => setQueryCotizacionCS(event.target.value)}
                                        />
                                        <ComboboxButton className="group absolute z-50 inset-y-0 right-0 px-2.5">
                                        <Icon icon="solar:alt-arrow-down-outline" height={20} />
                                        </ComboboxButton>
                                    </div>
        
                                    <ComboboxOptions
                                        anchor="bottom"
                                        transition
                                        className={clsx(
                                        "absolute z-50 mt-1 max-h-60 w-[var(--input-width)] overflow-auto rounded-lg bg-white py-1 shadow-lg ring-1 ring-gray-200 focus:outline-none",
                                        "transition duration-100 ease-in data-[leave]:data-[closed]:opacity-0"
                                        )}
                                    >
                                        {filterCotizacionCS.map((cotizacionIniCS:any) => (
                                        <ComboboxOption
                                            key={cotizacionIniCS.idCotizacion}
                                            value={cotizacionIniCS}
                                            className="group flex cursor-pointer gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 data-[focus]:bg-gray-50 data-[focus]:text-primary"
                                        >
                                            <b>
                                                {cotizacionIniCS.folioCot}
                                            </b>
                                            <span>
                                                {cotizacionIniCS.nomClienteCot}
                                            </span>
                                        </ComboboxOption>
                                        ))}
                                    </ComboboxOptions>
                                </Combobox>
                            </div>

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

                            <div className="md:col-span-12 col-span-12 rounded-xl border border-[rgb(244,114,36)] bg-amber-100 p-4 shadow-sm">
                                {/* Encabezado */}
                                <div className="mb-4 flex items-center gap-2 border-b border-[rgb(244,114,36)] pb-3">

                                    <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[rgb(244,114,36)] bg-amber-100">
                                        <Icon className="text-[rgb(244,114,36)] " icon={'tabler:alert-triangle-filled'} width={24} />
                                    </div>

                                    <div>
                                        <h3 className="text-base font-bold">
                                            El cliente asociado a la solicitud fue configurado con los costos de contenedor
                                        </h3>
                                        <p className="text-xs text-grey-700">
                                            Verifique la información antes de continuar
                                        </p>
                                    </div>
                                </div>

                                {/* Información */}
                                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                                    {/* Cuota */}
                                    <div className="flex items-center justify-between rounded-lg border border-[rgb(244,114,36)] bg-white p-3">
                                        <p className="pr-3 text-sm font-medium text-gray-700">
                                            COSTO CONTENEDOR SECO
                                        </p>

                                        <p className="mt-1 text-lg font-bold text-gray-800">
                                            {formatearComoPesos(Number(clienteDetalle?.costoContenedorSecoSafeC))}
                                        </p> 
                                    </div>

                                    {/* Continuidad tránsito */}
                                    <div className="flex items-center justify-between rounded-lg border border-[rgb(244,114,36)] bg-white p-3">
                                        <p className="pr-3 text-sm font-medium text-gray-700">
                                            COSTO CONTENEDOR REFRIGERADO
                                        </p>

                                        <p className="mt-1 text-lg font-bold text-gray-800">
                                            {formatearComoPesos(Number(clienteDetalle?.costoContenedorRefrigeradoSafeC))}
                                        </p>
                                    </div>

                                    {/* Carga sobredimensionada */}
                                    <div className="flex items-center justify-between rounded-lg border border-[rgb(244,114,36)] bg-white p-3">
                                        <p className="pr-3 text-sm font-medium text-gray-700">
                                            COSTO CONTENEDOR ISOTANQUE
                                        </p>

                                        <p className="mt-1 text-lg font-bold text-gray-800">
                                            {formatearComoPesos(Number(clienteDetalle?.costoContenedorIsotanqueSafeC))}
                                        </p>
                                    </div>

                                    {/* Mercancía usada */}
                                    <div className="flex items-center justify-between rounded-lg border border-[rgb(244,114,36)] bg-white p-3">
                                        <p className="pr-3 text-sm font-medium text-gray-700">
                                            COSTO MINIMO CONTENEDOR
                                        </p>

                                        <p className="mt-1 text-lg font-bold text-gray-800">
                                            {formatearComoPesos(Number(clienteDetalle?.costoMinimoSafelinkC))}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="md:col-span-3 col-span-12">
                                <label htmlFor="" className="mb-2 block capitalize text-black">
                                    Costo contenedor cliente:
                                </label>
                                <TextInput
                                    name="costoContenedorSacForm"
                                    className="form-control"
                                    type="number"
                                    onChange={(e)=>setCostoContenedorSacForm(Number(e.target.value))}
                                    value={costoContenedorSacForm}
                                    maxLength={10}
                                />
                            </div>
                            <span className="text-red-500">{errorMessages.costoContenedorSacFormErr}</span>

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
                            <Icon icon='ic:baseline-save' className="text-base me-1" width={24} /> Ejecutar calculo
                        </Button>
                
                </Tabs.Item>

                <Tabs.Item
                disabled
                title="Resultado"
                icon={() => <Icon icon="ic:outline-request-quote" height={20} />}
                >

                    <form onSubmit={handleSubmitProcesar}>                       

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
                                            value={seguroDetalle?.nomMoneda}
                                        />

                                        {
                                        seguroDetalle?.idMonedaSeg!==1
                                            ? <Fila
                                                label="Tipo de cambio"
                                                value={formatearComoPesos(Number(seguroDetalle?.tipoCambioMxnSeg))}
                                            />
                                            : null
                                        }

                                        <Fila
                                            label="Costo contenedor"
                                            value={formatearComoPesos(
                                                Number(seguroDetalle?.subtotalProveedorSeg)
                                            )}
                                        />

                                        <Fila
                                            label={`IVA (16%)`}
                                            value={formatearComoPesos(
                                                Number(seguroDetalle?.ivaTotalProveedorSeg)
                                            )}
                                        />

                                        <div className="border-t pt-3">
                                            <FilaTotal
                                                label="Prima total a pagar"
                                                value={formatearComoPesos(
                                                    Number(seguroDetalle?.totalProveedorSeg)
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
                                                formatearComoPesos(Number(subtotalClienteCalculo))
                                            }
                                        />

                                        <Fila
                                            label={`IVA (16%)`}
                                            value={
                                                formatearComoPesos(
                                                    Number(ivaTotalClienteCalculo)
                                                )
                                            }
                                        />

                                        <div className="border-t pt-3">
                                            <FilaTotal
                                                label="Prima total cobrado"
                                                value={
                                                    formatearComoPesos(
                                                        Number(totalClienteCalculo)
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
                                                  
        {/* ALERTAS DE ACCION */}
        <GlobalAlert />

        </>
    );
};
export default FormCertificado;