"use client";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Modal,
  Button,
  TextInput,
  Select,
  Alert,
  Tabs,
  TabsRef,
} from "flowbite-react";
import {
  Combobox,
  ComboboxButton,
  ComboboxInput,
  ComboboxOption,
  ComboboxOptions,
  RadioGroup
} from "@headlessui/react";
import clsx from "clsx";
import { useSeguroStore } from "../context"; 
import { Icon } from '@iconify/react/dist/iconify.js';
import { tipoDataSeguro } from "../type/type-seguro";
import { HiInformationCircle } from "react-icons/hi";
import { formatearComoPesos } from "@/app/api/globalFetcher";
import VistaPreviaContenedor from "./vista-previa-contenedor";
import { tipoDataCotizacion } from "../../cotizaciones/type/type-cotizacion";

interface CertificadoContenedorFormProp{
    seguroDetalles?:Omit<tipoDataSeguro,'acciones'> | null;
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

const FormCertificado:React.FC<CertificadoContenedorFormProp> = ({onClose,seguroDetalles}) => {
    const {addCertificadoSeguro,getMonedas,monedas,tipoCambio,getTipoCambio,loading,getCotizacionesContenedor,cotizacionesContenedor,contenedoresSafe,getContenedores,clienteDetalle,empresa,getEmpresa}=useSeguroStore();

    //VARIABLES QUE SOLO SE INICIAN
    const [costoContenedorSacForm,setCostoContenedorSacForm]=useState(0);
    
    //VARIABLES A MANDAR AL ENDPOINT
    const idSeguroCS=Number(seguroDetalles?.idSeguro)
    const [idMonedaCS,setIdMonedaCS]=useState(1);
    const [tipoCambioCS,setTipoCambioCS]=useState(0);
    const [primaNetaContenedorSacCS,setPrimaNetaContenedorSacCS]=useState(0);
    const [ivaPagarSacCS,setIvaPagarSacCS]=useState(0);
    const [primaTotalSacCS,setPrimaTotalSacCS]=useState(0);
    const [cotizacionCS,setCotizacionCS]=useState(0);    

    const [cotizacionIniCS,setCotizacionIniCS]=useState<tipoDataCotizacion | null>(null);  
    const [queryCotizacionCS, setQueryCotizacionCS] = useState<string>("");
    
    const [errorMessages, setErrorMessages] = useState(errorMessage);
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

            const idTipoContenedor:any=contenedoresSafe.find((cont)=>(cont.idContenedor==seguroDetalles?.idTipoContenedorUnoSeg));

            //SECO
            if(Number(idTipoContenedor.idTipoContenedorC)===1){
                setCostoContenedorSacForm(valor.costoContenedorSecoCot)
            //REFRIGERADO
            }else if(Number(idTipoContenedor.idTipoContenedorC)===2){
                setCostoContenedorSacForm(valor.costoContenedorRefrigeradoCot)
            //ISOTANQUE
            }else if(Number(idTipoContenedor.idTipoContenedorC)===3){
                setCostoContenedorSacForm(valor.costoContenedorIsotanqueCot)
            }
            
        }
    }; 

    const handleSubmitCalculo = () => {
        let importeContenedorSac=0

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

            const ivaPrimaTotalSacVar = Number(importeContenedorSac)*(Number(seguroDetalles?.ivaAsignadoSeg)/100)

            setIvaPagarSacCS(ivaPrimaTotalSacVar)

            const primaTotalPagarVar = ivaPrimaTotalSacVar+importeContenedorSac

            setPrimaTotalSacCS(primaTotalPagarVar)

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

        const formCertificado = {idSeguroCS,ivaPagarSacCS,primaTotalSacCS,primaNetaContenedorSacCS,cotizacionCS}
            
        await addCertificadoSeguro(formCertificado,4);
        
        onClose();
    };

    useEffect(()=>{
        //CARGAMOS LA LISTA DE REGISTROS
        getContenedores(1)
        getMonedas(1)
        getTipoCambio()
        getCotizacionesContenedor()
        getEmpresa()

    },[]);

    useEffect(() => {

        const contenedor = contenedoresSafe.find(
            cont => cont.idContenedor == seguroDetalles?.idTipoContenedorUnoSeg
        );

        if (!contenedor) {
            setCostoContenedorSacForm(0);
            return;
        }

        switch (Number(contenedor.idTipoContenedorC)) {
            case 1:
                setCostoContenedorSacForm(
                    Number(clienteDetalle.costoContenedorSecoSafeC) === 0
                        ? Number(empresa.costoContenedorSecoSafeSacE)
                        : Number(clienteDetalle.costoContenedorSecoSafeC)
                );
                break;

            case 2:
                setCostoContenedorSacForm(
                    Number(clienteDetalle.costoContenedorRefrigeradoSafeC) === 0
                        ? Number(empresa.costoContenedorRefrigeradoSafeSacE)
                        : Number(clienteDetalle.costoContenedorRefrigeradoSafeC)
                );
                break;

            case 3:
                setCostoContenedorSacForm(
                    Number(clienteDetalle.costoContenedorIsotanqueSafeC) === 0
                        ? Number(empresa.costoContenedorIsotanqueSafeSacE)
                        : Number(clienteDetalle.costoContenedorIsotanqueSafeC)
                );
                break;

            default:
                setCostoContenedorSacForm(0);
        }
    }, [contenedoresSafe, seguroDetalles, clienteDetalle, empresa]);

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
                                            "w-full ui-form-control rounded-md p-2 text-black",
                                            "focus:outline-none focus:dark:ring-2 focus:dark:ring-white/25"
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
                                        "absolute z-50 mt-1 max-h-60 w-[var(--input-width)] overflow-auto rounded-md bg-white dark:bg-dark py-1 text-base shadow-md dark:shadow-dark-md ring-1 ring-border ring-opacity-5 focus:outline-none sm:text-sm",
                                        "transition duration-100 ease-in data-[leave]:data-[closed]:opacity-0"
                                        )}
                                    >
                                        {filterCotizacionCS.map((cotizacionIniCS:any) => (
                                        <ComboboxOption
                                            key={cotizacionIniCS.idCotizacion}
                                            value={cotizacionIniCS}
                                            className="group flex cursor-pointer ui-dropdown-item bg-hover dark:bg-hover hover:text-primary text-primary dark:text-primary data-[focus]:bg-hover data-[focus]:text-primary"
                                        >
                                            <div className="text-sm text-ld hover:text-primary data-[focus]:text-primary">
                                            {cotizacionIniCS.folioCot + ' - ' + cotizacionIniCS.nomClienteCot}
                                            </div>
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

                            <div className="md:col-span-12 col-span-12 text-black bg-amber-500 pt-3 pb-2">
                                <div className="flex justify-center">
                                    <p>El cliente asociado a la solicitud fue configurado con los costos de contenedor: </p>
                                </div>
                                <div className="flex justify-center">
                                    <p>Costo contenedor seco: </p>
                                    <label htmlFor="" className="block capitalize pl-2 ">
                                        <b>{formatearComoPesos(Number(clienteDetalle?.costoContenedorSecoSafeC))}</b>
                                    </label>
                                </div>
                                <div className="flex justify-center">
                                    <p>Costo contenedor refrigerado: </p>
                                    <label htmlFor="" className="block capitalize pl-2 ">
                                        <b>{formatearComoPesos(Number(clienteDetalle?.costoContenedorRefrigeradoSafeC))}</b>
                                    </label>
                                </div>
                                
                                <div className="flex justify-center">
                                    <p>Costo contenedor isotanque: </p>
                                    <label htmlFor="" className="block capitalize pl-2 ">
                                        <b>{formatearComoPesos(Number(clienteDetalle?.costoContenedorIsotanqueSafeC))}</b>
                                    </label>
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
                                    required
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
                                            value={seguroDetalles?.nomMoneda}
                                        />

                                        {
                                        seguroDetalles?.idMonedaSeg!==1
                                            ? <Fila
                                                label="Tipo de cambio"
                                                value={formatearComoPesos(Number(seguroDetalles?.tipoCambioMxnSeg))}
                                            />
                                            : null
                                        }

                                        <Fila
                                            label="Costo contenedor"
                                            value={formatearComoPesos(
                                                Number(seguroDetalles?.costoPrimaNetaAgenteProvSeg)
                                            )}
                                        />

                                        <Fila
                                            label={`IVA (${seguroDetalles?.ivaAsignadoSeg}%)`}
                                            value={formatearComoPesos(
                                                Number(seguroDetalles?.ivaPrimaTotalProvSeg)
                                            )}
                                        />

                                        <div className="border-t pt-3">
                                            <FilaTotal
                                                label="Prima total a pagar"
                                                value={formatearComoPesos(
                                                    Number(seguroDetalles?.costoPrimaTotalProvSeg)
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