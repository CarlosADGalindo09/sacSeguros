"use client";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Modal,
  Button,
  TextInput,
  Label,
  Select,
  Alert,
  Tabs,
  Radio,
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
import { useSeguroStore } from "../context"; 
import { Icon } from '@iconify/react/dist/iconify.js';
import clsx from "clsx";
import { tipoDataSeguro } from "../type/type-seguro";
import { HiInformationCircle } from "react-icons/hi";
import { formatearComoPesos } from "@/app/api/globalFetcher";
import VistaPreviaMercancia from './vista-previa-mercancia';
import { tipoDataMercancia } from "../../configuracion/mercancias/type/type-mercancia";
import { tipoDataCotizacion } from "../../cotizaciones/type/type-cotizacion";

interface CertificadoMercanciaFormProp{
    seguroDetalles?:Omit<tipoDataSeguro,'acciones'> | null;
    onClose:()=>void;
}

interface ErrorMessage {
    cuotaAplicadaClienteCSErr: string;
}
const errorMessage: ErrorMessage = {
    cuotaAplicadaClienteCSErr: "",
};

const FormCertificadoSafe:React.FC<CertificadoMercanciaFormProp> = ({onClose,seguroDetalles}) => {
    const {addCertificadoSeguro,clienteDetalle,loading,getCotizacionesMercancia,cotizacionesMercancia,empresa,getEmpresa}=useSeguroStore();

    const [cuotaAplicadaClienteCS,setCuotaAplicadaClienteCS]=useState(Number(clienteDetalle?.calculoCuotaBasica)===1 ? clienteDetalle?.cuotaBasicaNormalC : clienteDetalle?.cuotaTodoRiesgoNormalC);

    //VARIABLES QUE SOLO SE INICIAN
    const [primaNetaCobradaForm,setPrimaNetaCobradaForm]=useState('');
    
    //VARIABLES A MANDAR AL ENDPOINT
    const idSeguroCS=Number(seguroDetalles?.idSeguro)
    const [primaNetaCobradaCS,setPrimaNetaCobradaCS]=useState(0);
    const [ivaPrimaNetaCobradaCS,setIvaPrimaNetaCobradaCS]=useState(0);
    const [primaNetaCobradaTotalCS,setPrimaNetaCobradaTotalCS]=useState(0);
    const [cotizacionCS,setCotizacionCS]=useState(0);    
    const [isCuotaMinimaSeg,setIsCuotaMinimaSeg]=useState(0);    

    const [cotizacionIniCS,setCotizacionIniCS]=useState<tipoDataCotizacion | null>(null);  
    const [queryCotizacionCS, setQueryCotizacionCS] = useState<string>("");
    
    const [errorMessages, setErrorMessages] = useState(errorMessage);
    const tabsRef =useRef<TabsRef>(null);

    const filterCotizacionCS = useMemo(() => {
        if (!queryCotizacionCS) return cotizacionesMercancia;
        return cotizacionesMercancia.filter(p =>
            p.folioCot?.toUpperCase().includes(queryCotizacionCS.toUpperCase()) || p.nomClienteCot?.toUpperCase().includes(queryCotizacionCS.toUpperCase())
        );
    }, [queryCotizacionCS, cotizacionesMercancia]);

    const selectCotizacionCS = (valor:any) => {
        if(valor){
            setCotizacionIniCS(valor);
            setCotizacionCS(valor.idCotizacion);
            setCuotaAplicadaClienteCS(Number(valor.cuotaSeguroCot))
        }
    }; 

    const funcionEjecutarCalculo=()=>{

        let primaNetaCobradaVar=0
        //SACAMOS LA PRIMA NETA COBRADA
        if(Number(primaNetaCobradaForm)===0){
            const primaNetaCobrada=Number(seguroDetalles?.costoMercanciaMxnSeg)*(Number(cuotaAplicadaClienteCS)/100);

            const cuotaMinimaEsteCliente = 
                Number(clienteDetalle.costoMinimoSafeLinkC)>0 
                    ? Number(clienteDetalle.costoMinimoSafeLinkC) 
                    : Number(empresa.costoMinimoCargaSafeSacE)

            if(clienteDetalle.defaultC){
                const cuotaMin = Number(clienteDetalle.cuotaBasicaNormalC)*Number(seguroDetalles?.costoMercanciaMxnSeg)

                if(cuotaMin<=cuotaMinimaEsteCliente){
                    setIsCuotaMinimaSeg(1)
                }else{
                    setIsCuotaMinimaSeg(0)
                }
            }else{
                const cuotaMin = Number(clienteDetalle.cuotaTodoRiesgoNormalC)*Number(seguroDetalles?.costoMercanciaMxnSeg)

                if(cuotaMin<=cuotaMinimaEsteCliente){
                    setIsCuotaMinimaSeg(1)
                }else{
                    setIsCuotaMinimaSeg(0)
                }
            }

            if(primaNetaCobrada>cuotaMinimaEsteCliente){
                primaNetaCobradaVar=primaNetaCobrada
                setPrimaNetaCobradaCS(primaNetaCobrada)
            }else{
                primaNetaCobradaVar=cuotaMinimaEsteCliente
                setPrimaNetaCobradaCS(cuotaMinimaEsteCliente)
            }            

            setCuotaAplicadaClienteCS((primaNetaCobradaVar/Number(seguroDetalles?.costoMercanciaMxnSeg))*100)
            
        }else if(Number(primaNetaCobradaForm)>0){

            const cuotaMinimaEsteCliente = 
                Number(clienteDetalle.costoMinimoSafeLinkC)>0 
                    ? Number(clienteDetalle.costoMinimoSafeLinkC) 
                    : Number(empresa.costoMinimoCargaSafeSacE)

            if(clienteDetalle.defaultC){
                const cuotaMin = Number(clienteDetalle.cuotaBasicaNormalC)*Number(seguroDetalles?.costoMercanciaMxnSeg)

                if(cuotaMin<=cuotaMinimaEsteCliente){
                    setIsCuotaMinimaSeg(1)
                }else{
                    setIsCuotaMinimaSeg(0)
                }
            }else{
                const cuotaMin = Number(clienteDetalle.cuotaTodoRiesgoNormalC)*Number(seguroDetalles?.costoMercanciaMxnSeg)

                if(cuotaMin<=cuotaMinimaEsteCliente){
                    setIsCuotaMinimaSeg(1)
                }else{
                    setIsCuotaMinimaSeg(0)
                }
            }

            if(Number(primaNetaCobradaForm)>cuotaMinimaEsteCliente){
                primaNetaCobradaVar=Number(primaNetaCobradaForm)
                setPrimaNetaCobradaCS(Number(primaNetaCobradaForm))
            }else{
                primaNetaCobradaVar=cuotaMinimaEsteCliente
                setPrimaNetaCobradaCS(cuotaMinimaEsteCliente)
            }  

            setCuotaAplicadaClienteCS(((primaNetaCobradaVar/Number(seguroDetalles?.costoMercanciaMxnSeg))*100).toFixed(2))
        }

        const ivaPrimaNetaCobradaVar=primaNetaCobradaVar*(Number(seguroDetalles?.ivaAsignadoSeg)/100)
        setIvaPrimaNetaCobradaCS(ivaPrimaNetaCobradaVar)

        setPrimaNetaCobradaTotalCS(ivaPrimaNetaCobradaVar+primaNetaCobradaVar)

        tabsRef.current?.setActiveTab(2);
    }

    const handleSubmitCalculo = () => {

        const error: ErrorMessage = {
            cuotaAplicadaClienteCSErr: "",
        };

        if (Number(cuotaAplicadaClienteCS)<0){
            error.cuotaAplicadaClienteCSErr = "La cuota no puede ser menos de 0";
            setErrorMessages(error);
        } else{

            const sinError: ErrorMessage = {
                cuotaAplicadaClienteCSErr: "",
            };

            setErrorMessages(sinError);

            funcionEjecutarCalculo()

        }
    };

    const handleSubmitProcesar = async (e: React.FormEvent) => {
        e.preventDefault();
        e.stopPropagation();

        const formCertificado = {idSeguroCS,primaNetaCobradaCS,ivaPrimaNetaCobradaCS,primaNetaCobradaTotalCS,cuotaAplicadaClienteCS,cotizacionCS,isCuotaMinimaSeg}

        await addCertificadoSeguro(formCertificado,3);
        
        onClose();
    };

    useEffect(()=>{
        //CARGAMOS LA LISTA DE REGISTROS 
        getCotizacionesMercancia()
        getEmpresa()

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

                    <VistaPreviaMercancia seguroDetalle={seguroDetalles} />
                    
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
                                            {cotizacionIniCS.folioCot + ' - ' + cotizacionIniCS.nomClienteCot + ' - ' + cotizacionIniCS.cuotaSeguroCot}
                                            </div>
                                        </ComboboxOption>
                                        ))}
                                    </ComboboxOptions>
                                </Combobox>
                            </div>

                            <div className="md:col-span-12 col-span-12 text-black bg-amber-500 pt-3 pb-2">
                                <div className="flex justify-center">
                                    <p>El cliente asociado a la solicitud fue configurado con la cuota: </p>
                                    <label htmlFor="" className="block capitalize pl-2 ">
                                        {Number(clienteDetalle?.calculoCuotaBasica)===1 ? <b>Basica</b> : <b>Todo riesgo</b> }
                                    </label>
                                </div>
                                <div className="flex justify-center">
                                    <p>Cuota basica: </p>
                                    <label htmlFor="" className="block capitalize pl-2 ">
                                        <b>{clienteDetalle?.cuotaBasicaNormalC}</b>
                                    </label>
                                </div>
                                <div className="flex justify-center">
                                    <p>Cuota todo riesgo: </p>
                                    <label htmlFor="" className="block capitalize pl-2 ">
                                        <b>{clienteDetalle?.cuotaTodoRiesgoNormalC}</b>
                                    </label>
                                </div>
                                <div className="flex justify-center">
                                    <p>¿La solicitud es continuacion de viaje? </p>
                                    <label htmlFor="" className="block capitalize pl-2 ">
                                        {Number(seguroDetalles?.seguroContratadoSeg)===1 ? <b>SI</b> : <b>NO</b>}
                                    </label>
                                </div>
                            </div>

                            <div className="md:col-span-4 col-span-12">
                                <label htmlFor="" className="mb-2 block capitalize text-black">
                                    <span className="text-red-500">*</span>Cuota aplicada:
                                </label>
                                <TextInput
                                    name="cuotaAplicadaClienteCS"
                                    className="form-control"
                                    type="number"
                                    onChange={(e)=>setCuotaAplicadaClienteCS(e.target.value)}
                                    value={cuotaAplicadaClienteCS || ''}
                                    maxLength={10}
                                    required
                                />
                                <span className="text-red-500">{errorMessages.cuotaAplicadaClienteCSErr}</span>
                                <span className="text-red-500">{
                                    Number(clienteDetalle?.calculoCuotaBasica)===1 ? <b>Se autolleno con cuota Básica del cliente</b> : <b>Se autolleno con cuota Todo riesgo del cliente</b>
                                }</span>
                            </div>

                            <div className="md:col-span-3 col-span-12">
                                <label htmlFor="" className="mb-2 block capitalize text-black">
                                    Prima neta cobrada:
                                </label>
                                <TextInput
                                    name="primaNetaCobradaForm"
                                    className="form-control"
                                    type="number"
                                    onChange={(e)=>setPrimaNetaCobradaForm(e.target.value)}
                                    value={primaNetaCobradaForm}
                                    maxLength={10}
                                />
                            </div>

                        </div>

                        <div className="md:col-span-6 col-span-12 pt-3">
                        Nota: Los campos señalados con el <span className="text-red-500">*</span> son obligatorios.
                        </div>
                        <Modal.Footer className="p-0 pt-6">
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

                        <div className="md:col-span-12 col-span-12 pb-2 pt-2">
                            <Alert
                                color="primary"
                                icon={HiInformationCircle}
                                className="rounded-md"
                            >
                                <span className="text-[20px] ">COBERTURA DE SEGURO</span>
                            </Alert>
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
                                            value={seguroDetalles?.nomMoneda}
                                        />

                                        {
                                        seguroDetalles?.idMonedaSeg!=1
                                            ? <Fila
                                                label="Tipo de cambio"
                                                value={formatearComoPesos(
                                                    Number(seguroDetalles?.tipoCambioMxnSeg?.toFixed(4))
                                                )}
                                            />
                                            : null
                                        }

                                        <Fila
                                            label="Costo mercancia"
                                            value={formatearComoPesos(Number(seguroDetalles?.costoMercanciaMxnSeg))}
                                        />

                                        <Fila
                                            label="Prima neta agente"
                                            value={formatearComoPesos(
                                                Number(seguroDetalles?.costoPrimaNetaAgenteProvSeg)
                                            )}
                                        />

                                        <Fila
                                            label="IVA (16%)"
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
                                            label="Cuota aplicada"
                                            value={`${cuotaAplicadaClienteCS}%`}
                                        />

                                        <Fila
                                            label="Prima neta cobrada"
                                            value={
                                                formatearComoPesos(primaNetaCobradaCS)
                                            }
                                        />

                                        <Fila
                                            label="IVA (16%)"
                                            value={
                                                formatearComoPesos(
                                                    Number(ivaPrimaNetaCobradaCS)
                                                )
                                            }
                                        />

                                        <div className="border-t pt-3">
                                            <FilaTotal
                                                label="Prima total cobrado"
                                                value={
                                                    formatearComoPesos(
                                                        primaNetaCobradaTotalCS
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
export default FormCertificadoSafe;