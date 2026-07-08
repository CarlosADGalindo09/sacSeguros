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
    idProveedorCSErr: string;
    mercanciaCSErr: string;
    idMonedaCSErr: string;
    tipoCoberturaCSErr: string;
    cuotaAplicadaClienteCSErr: string;
}
const errorMessage: ErrorMessage = {
    idProveedorCSErr: "",
    mercanciaCSErr: "",
    idMonedaCSErr: "",
    tipoCoberturaCSErr: "",
    cuotaAplicadaClienteCSErr: "",
};

const FormCertificado:React.FC<CertificadoMercanciaFormProp> = ({onClose,seguroDetalles}) => {
    const {addCertificadoSeguro,getMercancias,mercancias,getMonedas,monedas,clienteDetalle,tipoCambio,getTipoCambio,cuotasProveedor,getCuotasProveedor,loading,getCotizacionesMercancia,cotizacionesMercancia}=useSeguroStore();

    const [cuotaAplicadaClienteCS,setCuotaAplicadaClienteCS]=useState(Number(clienteDetalle?.calculoCuotaBasica)===1 ? clienteDetalle?.cuotaBasicaNormalC : clienteDetalle?.cuotaTodoRiesgoNormalC);
    const [seguroExcluidoCS,setseguroExcluidoCS]=useState(0);
    const [gastoExpedicionTotal,setGastoExpedicionTotal]=useState(0);

    //VARIABLES QUE SOLO SE INICIAN
    const [numRemolquesCalculo,setNumRemolquesCalculo]=useState(seguroDetalles?.remolqueFullSeg===1 ? 2 : 1);
    const [nomMonedaCalculo,setNomMonedaCalculo]=useState('');
    const [primaNetaCobradaForm,setPrimaNetaCobradaForm]=useState('');
    
    //VARIABLES A MANDAR AL ENDPOINT
    const idSeguroCS=Number(seguroDetalles?.idSeguro)
    const [mercanciaCS,setMercanciaCS]=useState(Number(seguroDetalles?.idMercanciaSeg));
    const [idMonedaCS,setIdMonedaCS]=useState(seguroDetalles?.idMonedaSeg || -1);
    const [tipoCambioCS,setTipoCambioCS]=useState(0);
    const [costoMercanciaMxnCS,setCostoMercanciaMxnCS]=useState(0);
    const [primaNetaMercanciaCS,setPrimaNetaMercanciaCS]=useState(1);
    const [cuotaProveedorCS,setCuotaProveedorCS]=useState(0);
    const [primaNetaAgenteCS,setPrimaNetaAgenteCS]=useState(0);
    const [ivaPagarProvCS,setIvaPagarProvCS]=useState(0);
    const [primaTotalProvCS,setPrimaTotalProvCS]=useState(0);
    const [primaNetaCobradaCS,setPrimaNetaCobradaCS]=useState(0);
    const [ivaPrimaNetaCobradaCS,setIvaPrimaNetaCobradaCS]=useState(0);
    const [primaNetaCobradaTotalCS,setPrimaNetaCobradaTotalCS]=useState(0);
    const [tipoCoberturaCS,setTipoCoberturaCS]=useState(Number(seguroDetalles?.seguroContratadoSeg));
    const [gastoExpedicionMercanciaCS,setGastoExpedicionMercanciaCS]=useState(seguroDetalles?.gastoExpedicionProvSeg);
    const [cotizacionCS,setCotizacionCS]=useState(0);    
    const [idCoberturaMercanciaCS,setIdCoberturaMercanciaCS]=useState(0);
    const [idDeducibleMercanciaCS,setIdDeducibleMercanciaCS]=useState(0);

    const [mercanciaIniCS,setMercanciaIniCS]=useState<tipoDataMercancia | null>(null);  
    const [queryMercanciaCS, setQueryMercanciaCS] = useState<string>("");
    const [cotizacionIniCS,setCotizacionIniCS]=useState<tipoDataCotizacion | null>(null);  
    const [queryCotizacionCS, setQueryCotizacionCS] = useState<string>("");
    
    const [errorMessages, setErrorMessages] = useState(errorMessage);
    const tabsRef =useRef<TabsRef>(null);

    const filterMercanciaCS = useMemo(() => {
        if (!queryMercanciaCS) return mercancias;
        return mercancias.filter(p =>
            p.nomMercancia?.toUpperCase().includes(queryMercanciaCS.toUpperCase())
        );
    }, [queryMercanciaCS, mercancias]);

    const selectMercanciaCS = (valor:any) => {
        setMercanciaIniCS(valor);
        setMercanciaCS(valor.idMercancia);
    }; 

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
        //VERIFICAMOS QUE EL SEGURO NO ESTE EXCLUIDO
        if(seguroDetalles?.idEstatusSeg!==4){

            //OBTENEMOS LA MERCANCIA Y VEMOS SI ESTA EXCLUIDA
            const mercanciaFound:any=mercancias.find((mercancia)=>(mercancia.idMercancia===mercanciaCS));
            
            //VERIFICAMOS SI LA MERCANCIA ESTA EXCLUIDA
            if(mercanciaFound.excluidoM==true){
                setseguroExcluidoCS(2) //EXCLUIDO POR MERCANCIA
            }else{

                let importeMercancia=0
                //PESO MEXICANO
                if(idMonedaCS===1){
                    importeMercancia=Number(seguroDetalles?.costoMercanciaMxnSeg)
                    setCostoMercanciaMxnCS(importeMercancia)
                }else{
                    //OBTENEMOS EL TIPO DE CAMBIO
                    const tipoCambioFound:any=tipoCambio.find((tp)=>(tp.idMonedaTC===idMonedaCS));
                    importeMercancia=Number(seguroDetalles?.costoMercanciaSeg)*Number(tipoCambioFound.importeTC)
                    setTipoCambioCS(Number(tipoCambioFound.importeTC))
                    setCostoMercanciaMxnCS(importeMercancia)
                }
                //OBTENEMOS EL NOMBRE DE LA MONEDA UTILIZADA
                const monedaFound:any=monedas.find((moneda)=>(moneda.idMoneda===idMonedaCS));
                setNomMonedaCalculo(monedaFound.nomMoneda);

                //REVISAMOS QUE EL COSTO DE LA MERCANCIA NO SEA MAYOR A LO PERMITIDO
                if(importeMercancia>Number(mercanciaFound.valorMaximoM)){
                    setseguroExcluidoCS(3) //EXCLUIDO POR VALOR MAXIMO
                }else{

                    let cuotaCoberturaProv=0
                    let costoGastoExpedicionMercancia=0
                    //OBTENEMOS LA CUOTA DEL TIPO DE COBERTURA SELECCIONADO
                    //BASICA
                    if(tipoCoberturaCS===1){
                        cuotaCoberturaProv=Number(cuotasProveedor?.cuotaBasicaNormalProvCP)
                        costoGastoExpedicionMercancia=Number(cuotasProveedor?.cuotaExpedicionNormalProvCP)
                        setIdCoberturaMercanciaCS(2)
                        setIdDeducibleMercanciaCS(3)
                    //BASICA ESPECIAL
                    }else if(tipoCoberturaCS===2){
                        cuotaCoberturaProv=Number(cuotasProveedor?.cuotaBasicaVariosProvCP)
                        costoGastoExpedicionMercancia=Number(cuotasProveedor?.cuotaExpedicionVariosProvCP)
                        setIdCoberturaMercanciaCS(3)
                        setIdDeducibleMercanciaCS(3)
                    //BASICA MOTOS
                    }else if(tipoCoberturaCS===3){
                        cuotaCoberturaProv=Number(cuotasProveedor?.cuotaBasicaMotoProvCP)
                        costoGastoExpedicionMercancia=Number(cuotasProveedor?.cuotaBasicaMotoProvCP)
                        setIdCoberturaMercanciaCS(4)
                        setIdDeducibleMercanciaCS(5)
                    //BASICA VIDRIO
                    }else if(tipoCoberturaCS===4){
                        cuotaCoberturaProv=Number(cuotasProveedor?.cuotaBasicaVidrioProvCP)
                        costoGastoExpedicionMercancia=Number(cuotasProveedor?.cuotaExpedicionVidrioProvCP)
                        setIdCoberturaMercanciaCS(4)
                        setIdDeducibleMercanciaCS(5)
                    //BASICA MINERALES
                    }else if(tipoCoberturaCS===5){
                        cuotaCoberturaProv=Number(cuotasProveedor?.cuotaBasicaMineralesProvCP)
                        costoGastoExpedicionMercancia=Number(cuotasProveedor?.cuotaExpedicionMineralesProvCP)
                        setIdCoberturaMercanciaCS(6)
                        setIdDeducibleMercanciaCS(6)
                    //TODO RIESGO
                    }else if(tipoCoberturaCS===6){
                        cuotaCoberturaProv=Number(cuotasProveedor?.cuotaTodoRiesgoNormalProvCP)
                        costoGastoExpedicionMercancia=Number(cuotasProveedor?.cuotaExpedicionNormalProvCP)
                        setIdCoberturaMercanciaCS(3)
                        setIdDeducibleMercanciaCS(3)
                    //TODO RIESGO ESPECIAL
                    }else if(tipoCoberturaCS===7){
                        cuotaCoberturaProv=Number(cuotasProveedor?.cuotaTodoRiesgoVariosProvCP)
                        costoGastoExpedicionMercancia=Number(cuotasProveedor?.cuotaExpedicionVariosProvCP)
                        setIdCoberturaMercanciaCS(3)
                        setIdDeducibleMercanciaCS(3)
                    //TODO RIESGO MOTOS
                    }else if(tipoCoberturaCS===8){
                        cuotaCoberturaProv=Number(cuotasProveedor?.cuotaTodoRiesgoMotoProvCP)
                        costoGastoExpedicionMercancia=Number(cuotasProveedor?.cuotaExpedicionMotoProvCP)
                        setIdCoberturaMercanciaCS(4)
                        setIdDeducibleMercanciaCS(5)
                    //TODO RIESGO VIDRIO
                    }else if(tipoCoberturaCS===9){
                        cuotaCoberturaProv=Number(cuotasProveedor?.cuotaTodoRiesgoVidrioProvCP)
                        costoGastoExpedicionMercancia=Number(cuotasProveedor?.cuotaExpedicionVidrioProvCP)
                        setIdCoberturaMercanciaCS(4)
                        setIdDeducibleMercanciaCS(5)
                    //TODO RIESGO MINERALES
                    }else if(tipoCoberturaCS===10){
                        cuotaCoberturaProv=Number(cuotasProveedor?.cuotaTodoRiesgoMineralesProvCP)
                        costoGastoExpedicionMercancia=Number(cuotasProveedor?.cuotaExpedicionMineralesProvCP)
                        setIdCoberturaMercanciaCS(6)
                        setIdDeducibleMercanciaCS(6)
                    }

                    setCuotaProveedorCS(cuotaCoberturaProv)

                    // VERIFICAMOS SI SUPERA LA CUOTA MINIMA PARA CARGA
                    const verifyCostoMercancia = numRemolquesCalculo*Number(importeMercancia)*(cuotaCoberturaProv/100);

                    let costoPrimaNetaMercanciaVar=0
                    verifyCostoMercancia<Number(cuotasProveedor?.cuotaMinimaCargaProvCP)
                        ? costoPrimaNetaMercanciaVar=Number(cuotasProveedor?.cuotaMinimaCargaProvCP)
                        : costoPrimaNetaMercanciaVar=Number(importeMercancia)*(cuotaCoberturaProv/100)
                    
                    setPrimaNetaMercanciaCS(costoPrimaNetaMercanciaVar)

                    let costoExpedicion=0
                    //VERIFICAMOS SI SE ASEGURA EL CONTENEDOR
                    if(seguroDetalles?.aseguraContenedorSeg===1){
                        costoExpedicion=Number(seguroDetalles.gastoExpedicionContenedorProvSeg)
                    }
                    //SACAMOS LOS GASTOS DE EXPEDICION
                    costoExpedicion+=costoGastoExpedicionMercancia
                    setGastoExpedicionTotal(costoExpedicion)
                    setGastoExpedicionMercanciaCS(costoGastoExpedicionMercancia)
                    
                    //SACAMOS PRIMA NETA AGENTE
                    const primaNetaAgente=costoPrimaNetaMercanciaVar + Number(seguroDetalles?.costoPrimaNetaContenedorProvSeg)
                    setPrimaNetaAgenteCS(primaNetaAgente);

                    const ivaPagarProv= (primaNetaAgente+costoExpedicion)*(Number(seguroDetalles?.ivaAsignadoSeg)/100)
                    setIvaPagarProvCS(ivaPagarProv)

                    const primaTotalProv=ivaPagarProv+primaNetaAgente+costoExpedicion
                    setPrimaTotalProvCS(primaTotalProv)

                    let primaNetaCobradaVar=0
                    //SACAMOS LA PRIMA NETA COBRADA
                    if(Number(primaNetaCobradaForm)===0){
                        const primaNetaCobrada=Number(importeMercancia)*(Number(cuotaAplicadaClienteCS)/100);
                        primaNetaCobradaVar=primaNetaCobrada
                        setPrimaNetaCobradaCS(primaNetaCobrada)
                    }else if(Number(primaNetaCobradaForm)>0){
                        primaNetaCobradaVar=Number(primaNetaCobradaForm)
                        setPrimaNetaCobradaCS(Number(primaNetaCobradaForm))
                    }

                    const ivaPrimaNetaCobradaVar=primaNetaCobradaVar*(Number(seguroDetalles?.ivaAsignadoSeg)/100)
                    setIvaPrimaNetaCobradaCS(ivaPrimaNetaCobradaVar)

                    setPrimaNetaCobradaTotalCS(ivaPrimaNetaCobradaVar+primaNetaCobradaVar)
                    
                    setseguroExcluidoCS(0)

                }

            }

        }else{
            setseguroExcluidoCS(1)
        }

        tabsRef.current?.setActiveTab(2);
    }

    const handleSubmitCalculo = () => {

        const error: ErrorMessage = {
            idProveedorCSErr: "",
            mercanciaCSErr: "",
            idMonedaCSErr: "",
            tipoCoberturaCSErr: "",
            cuotaAplicadaClienteCSErr: "",
        };

        if (!mercanciaCS){
            error.mercanciaCSErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (idMonedaCS===-1){
            error.idMonedaCSErr = "Campo obligatorio";
            setErrorMessages(error);
        } if (!cuotaAplicadaClienteCS){
            error.cuotaAplicadaClienteCSErr = "Campo obligatorio";
            setErrorMessages(error);
        } if (Number(cuotaAplicadaClienteCS)<0){
            error.cuotaAplicadaClienteCSErr = "La cuota no puede ser menos de 0";
            setErrorMessages(error);
        } else{

            const sinError: ErrorMessage = {
                idProveedorCSErr: "",
                mercanciaCSErr: "",
                idMonedaCSErr: "",
                tipoCoberturaCSErr: "",
                cuotaAplicadaClienteCSErr: "",
            };

            setErrorMessages(sinError);

            funcionEjecutarCalculo()

        }
    };

    const handleSubmitProcesar = async (e: React.FormEvent) => {
        e.preventDefault();
        e.stopPropagation();

        const formCertificado = {idSeguroCS,mercanciaCS,idMonedaCS,tipoCambioCS,costoMercanciaMxnCS,primaNetaMercanciaCS,cuotaProveedorCS,primaNetaAgenteCS,ivaPagarProvCS,primaTotalProvCS,primaNetaCobradaCS,ivaPrimaNetaCobradaCS,primaNetaCobradaTotalCS,tipoCoberturaCS,cuotaAplicadaClienteCS,gastoExpedicionMercanciaCS,idCoberturaMercanciaCS,idDeducibleMercanciaCS,cotizacionCS}

        await addCertificadoSeguro(formCertificado,1);
        
        onClose();
    };

    useEffect(()=>{
        //CARGAMOS LA LISTA DE REGISTROS 
        getMercancias()
        getMonedas(1)
        getTipoCambio()
        getCuotasProveedor()
        getCotizacionesMercancia()

        if(seguroDetalles?.idMercanciaSeg){
            const mercanciasNew = mercancias?.find((mercancia)=>(mercancia.idMercancia===seguroDetalles?.idMercanciaSeg))
            setMercanciaIniCS(mercanciasNew || null)
        }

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
                                    <span className="text-red-500">*</span>Descripción de la mercancia segun tabla:
                                </label>
        
                                <Combobox
                                value={mercanciaIniCS}
                                onChange={(value) => selectMercanciaCS(value)}
                                onClose={() => setQueryMercanciaCS("")}
                                >
                                    <div className="relative">
                                        <ComboboxInput
                                        className={clsx(
                                            "w-full ui-form-control rounded-md p-2 text-black",
                                            "focus:outline-none focus:dark:ring-2 focus:dark:ring-white/25"
                                        )}
                                        displayValue={(mercanciaIniCS: any) => mercanciaIniCS?.nomMercancia}
                                        onChange={(event) => setQueryMercanciaCS(event.target.value)}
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
                                        {filterMercanciaCS.map((mercanciaIniCS:any) => (
                                        <ComboboxOption
                                            key={mercanciaIniCS.idMercancia}
                                            value={mercanciaIniCS}
                                            className="group flex cursor-pointer ui-dropdown-item bg-hover dark:bg-hover hover:text-primary text-primary dark:text-primary data-[focus]:bg-hover data-[focus]:text-primary"
                                        >
                                            <div className="text-sm text-ld hover:text-primary data-[focus]:text-primary">
                                            {mercanciaIniCS.nomMercancia}
                                            </div>
                                        </ComboboxOption>
                                        ))}
                                    </ComboboxOptions>
                                    </Combobox>
                                <span className="text-red-500">{errorMessages.mercanciaCSErr}</span>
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
                                    <option value="-1">-Selecciona un moneda-</option>
                                    {monedas.map((item) => [
                                        <option key={item.idMoneda} value={item.idMoneda}>{item.nomMoneda}</option>
                                    ])}
                                </Select>
                                <span className="text-red-500">{errorMessages.idMonedaCSErr}</span>
                            </div>   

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
                                <span className="text-red-500">{errorMessages.mercanciaCSErr}</span>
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

                            <div className="md:col-span-5 col-span-12">
                                    <label htmlFor="" className="mb-2 block capitalize text-black">
                                        <span className="text-red-500">*</span>Tipo de cobertura:
                                    </label>

                                    <Select
                                        id="idTipoSeguroRC"
                                        className="select-md"
                                        name="idTipoSeguroRC"
                                        onChange={(e)=>setTipoCoberturaCS(Number(e.target.value))}
                                        value={tipoCoberturaCS}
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
                                <span className="text-red-500">{errorMessages.tipoCoberturaCSErr}</span>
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
                            <Icon icon='ic:baseline-save' className="text-base me-1" width={24} /> Ejecutar calculo del proveedor
                        </Button>
                
                </Tabs.Item>

                <Tabs.Item
                disabled
                title="Resultado"
                icon={() => <Icon icon="ic:outline-request-quote" height={20} />}
                >

                    <form onSubmit={handleSubmitProcesar}>                       

                        {
                        seguroExcluidoCS===0
                            ?<>
                                <div className="md:col-span-12 col-span-12 pb-2 pt-2">
                                    <Alert
                                        color="primary"
                                        icon={HiInformationCircle}
                                        className="rounded-md"
                                        >
                                        <span className="text-[20px] ">COBERTURAS PARA MERCANCIAS</span>
                                    </Alert>
                                </div>
                                <div className="md:col-span-12 col-span-12 pb-2 pt-2">
                                    <p className="text-sm ">{seguroDetalles?.nomCoberturaMercancia}</p>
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
                                    <p className="text-sm ">{seguroDetalles?.nomDeducibleMercancia}</p>
                                </div>
                            </>
                            :seguroExcluidoCS===1
                                ? <>
                                    <div className="md:col-span-12 col-span-12 pb-2 pt-2">
                                        <div className="bg-red-50 border-l-4 border-red-700 rounded-md px-4 py-3">
                                            <p className="text-sm font-bold tracking-wide text-red-900">
                                                SOLICITUD EXCLUIDA POR EL PAIS DE COBERTURA
                                            </p>
                                        </div>
                                    </div>
                                </>
                                : seguroExcluidoCS===2
                                    ?<>
                                        <div className="md:col-span-12 col-span-12 pb-2 pt-2">
                                            <div className="bg-red-50 border-l-4 border-red-700 rounded-md px-4 py-3">
                                                <p className="text-sm font-bold tracking-wide text-red-900">
                                                    SOLICITUD EXCLUIDA POR EL TIPO DE MERCANCÍA
                                                </p>
                                            </div>
                                        </div>
                                    </>
                                    : seguroExcluidoCS===3
                                        ? <>
                                        <div className="md:col-span-12 col-span-12 pb-2 pt-2">
                                            <div className="bg-red-50 border-l-4 border-red-700 rounded-md px-4 py-3">
                                                <p className="text-sm font-bold tracking-wide text-red-900">
                                                    SOLICITUD EXCLUIDA POR SUPERAR EL VALOR MAXIMO
                                                </p>
                                            </div>
                                        </div>
                                    </>
                                        : null
                        }                        

                        {
                        seguroExcluidoCS===0
                            ? <>
                                <div className="md:col-span-12 col-span-12 pb-2 pt-2">
                                    <Alert
                                        color="primary"
                                        icon={HiInformationCircle}
                                        className="rounded-md"
                                        >
                                            {tipoCoberturaCS==1
                                                ? <span className="text-[20px] ">COBERTURA BASICA</span>
                                                : <span className="text-[20px] ">COBERTURA TODO RIESGO</span>
                                            }
                                        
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
                                                    label="No. de remolques"
                                                    value={numRemolquesCalculo}
                                                />

                                                <Fila
                                                    label="Valor del embarque"
                                                    value={formatearComoPesos(
                                                        Number(costoMercanciaMxnCS)
                                                    )}
                                                />

                                                <Fila
                                                    label="Cuota de mercancía"
                                                    value={`${cuotaProveedorCS}%`}
                                                />

                                                <Fila
                                                    label="Prima neta mercancía"
                                                    value={formatearComoPesos(
                                                        primaNetaMercanciaCS
                                                    )}
                                                />

                                                <Fila
                                                    label="Valor máximo contenedor 1"
                                                    value={formatearComoPesos(
                                                        Number(seguroDetalles?.valorMaximoContenedorUnoProvSeg) || 0
                                                    )}
                                                />

                                                <Fila
                                                    label="Valor máximo contenedor 2"
                                                    value={formatearComoPesos(
                                                        Number(seguroDetalles?.valorMaximoContenedorDosProvSeg) || 0
                                                    )}
                                                />

                                                <Fila
                                                    label="Prima neta contenedor"
                                                    value={formatearComoPesos(
                                                        Number(seguroDetalles?.costoPrimaNetaContenedorProvSeg) || 0
                                                    )}
                                                />

                                                <Fila
                                                    label="Prima neta agente"
                                                    value={formatearComoPesos(
                                                        primaNetaAgenteCS
                                                    )}
                                                />

                                                <Fila
                                                    label="Derecho certificado"
                                                    value={formatearComoPesos(
                                                        Number(gastoExpedicionTotal)
                                                    )}
                                                />

                                                <Fila
                                                    label="IVA (16%)"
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
                            </>
                            : null
                        }    

                        <Modal.Footer className="p-0 pt-6">
                            <Button color={"primary"} className={seguroExcluidoCS===0 ? "bg-primary" : "bg-primary hidden"} type="submit" disabled={loading}>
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