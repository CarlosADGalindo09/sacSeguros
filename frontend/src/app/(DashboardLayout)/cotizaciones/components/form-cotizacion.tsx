"use client";
import React, { useEffect, useMemo, useState } from "react";
import {
  Modal,
  Button,
  TextInput,
  Label,
  Select,
  Checkbox,
} from "flowbite-react";
import { useCotizacionStore } from "../context"; 
import { tipoDataCotizacion } from "../type/type-cotizacion";
import { Icon } from "@iconify/react/dist/iconify.js";

interface CotizacionFormProp{
  cotizacionToEdit?:tipoDataCotizacion | null;
  onClose:()=>void;
}

interface ErrorMessage {
    idTipoCotizacionCotErr:string;
    nomClienteCotErr:string;
    mercanciaCotErr:string;
    transporteCotErr:string;
    monedaCotErr:string;
    estadoMercanciaCotErr:string; 
    sobredimensionadaCotErr:string; 
    sumaAseguradaCotErr:string;
    contactoCotErr:string;
    telefonoContactoCotErr:string;
    correoContactoCotErr:string;
    cuotaSeguroCotErr:string;
    costoSeguroCotErr:string;
    ivaSeguroCotErr:string;
    costoTotalSeguroCotErr:string;
    costoContenedorSecoCotErr:string;
    costoContenedorRefrigeradoCotErr:string;
    costoContenedorIsotanqueCotErr:string;
    calcularContenedorSecoCotErr:string;
    calcularContenedorRefrigeradoCotErr:string;
    calcularContenedorIsotanqueCotErr:string;
}

const errorMessage: ErrorMessage = {
    idTipoCotizacionCotErr:"",
    nomClienteCotErr:"",
    mercanciaCotErr:"",
    transporteCotErr:"",
    monedaCotErr:"",
    estadoMercanciaCotErr:"", 
    sobredimensionadaCotErr:"", 
    sumaAseguradaCotErr:"",
    contactoCotErr:"",
    telefonoContactoCotErr:"",
    correoContactoCotErr:"",
    cuotaSeguroCotErr:"",
    costoSeguroCotErr:"",
    ivaSeguroCotErr:"",
    costoTotalSeguroCotErr:"",
    costoContenedorSecoCotErr:"",
    costoContenedorRefrigeradoCotErr:"",
    costoContenedorIsotanqueCotErr:"",
    calcularContenedorSecoCotErr:"",
    calcularContenedorRefrigeradoCotErr:"",
    calcularContenedorIsotanqueCotErr:"",
};

const FormCotizacion:React.FC<CotizacionFormProp> = ({onClose,cotizacionToEdit}) => {
    const {addCotizacion,updateCotizacion,getEmpresa,empresa}=useCotizacionStore();
    const [idTipoCotizacionCot,setIdTipoCotizacionCot]=useState(cotizacionToEdit?.idTipoCotizacionCot || -1)
    const [nomClienteCot,setNomClienteCot]=useState(cotizacionToEdit?.nomClienteCot || '')
    const [mercanciaCot,setMercanciaCot]=useState(cotizacionToEdit?.mercanciaCot || '')
    const [transporteCot,setTransporteCot]=useState(cotizacionToEdit?.transporteCot || '-1')
    const [monedaCot,setMonedaCot]=useState(cotizacionToEdit?.monedaCot || '-1')
    const [estadoMercanciaCot,setEstadoMercanciaCot]=useState(cotizacionToEdit?.estadoMercanciaCot || '-1')
    const [sobredimensionadaCot,setSobredimensionadaCot]=useState(cotizacionToEdit?.sobredimensionadaCot || '-1')
    const [sumaAseguradaCot,setSumaAseguradaCot]=useState(cotizacionToEdit?.sumaAseguradaCot || '')
    const [contactoCot,setContactoCot]=useState(cotizacionToEdit?.contactoCot || '')
    const [telefonoContactoCot,setTelefonoContactoCot]=useState(cotizacionToEdit?.telefonoContactoCot || '')
    const [correoContactoCot,setCorreoContactoCot]=useState(cotizacionToEdit?.correoContactoCot || '')
    const [cuotaSeguroCot,setCuotaSeguroCot]=useState(cotizacionToEdit?.cuotaSeguroCot || '')
    const [costoSeguroCot,setCostoSeguroCot]=useState(cotizacionToEdit?.costoSeguroCot || '')
    const [ivaSeguroCot,setIvaSeguroCot]=useState(cotizacionToEdit?.ivaSeguroCot || '')
    const [costoTotalSeguroCot,setCostoTotalSeguroCot]=useState(cotizacionToEdit?.costoTotalSeguroCot || '')
    const [costoContenedorSecoCot,setCostoContenedorSecoCot]=useState(cotizacionToEdit?.costoContenedorSecoCot || '')
    const [costoContenedorRefrigeradoCot,setCostoContenedorRefrigeradoCot]=useState(cotizacionToEdit?.costoContenedorRefrigeradoCot || '')
    const [costoContenedorIsotanqueCot,setCostoContenedorIsotanqueCot]=useState(cotizacionToEdit?.costoContenedorIsotanqueCot || '')
    const [calcularContenedorSecoCot,setCalcularContenedorSecoCot]=useState(cotizacionToEdit?.calcularContenedorSecoCot || -1)
    const [calcularContenedorRefrigeradoCot,setCalcularContenedorRefrigeradoCot]=useState(cotizacionToEdit?.calcularContenedorRefrigeradoCot || -1)
    const [calcularContenedorIsotanqueCot,setCalcularContenedorIsotanqueCot]=useState(cotizacionToEdit?.calcularContenedorIsotanqueCot || -1)
    const [porDefault,setPorDefault]=useState(false)
    const [cuotaVisibleCot,setcuotaVisibleCot]=useState(1)
    const [cuotaVisibleVar,setcuotaVisibleVar]=useState(
        cotizacionToEdit?.cuotaVisibleCot 
            ? cotizacionToEdit?.cuotaVisibleCot==1
                ? false
                :true
            : false
    )

    const [isVisibleCarga,setIsVisibleCarga] = useState(
        cotizacionToEdit?.idTipoCotizacionCot 
        ? cotizacionToEdit?.idTipoCotizacionCot==1 
            ? true 
            : cotizacionToEdit?.idTipoCotizacionCot==3
                ? true
                : false
        : false
    )
    const [isVisibleContenedor,setIsVisibleContenedor] = useState(
        cotizacionToEdit?.idTipoCotizacionCot 
        ? cotizacionToEdit?.idTipoCotizacionCot==2 
            ? true 
            : cotizacionToEdit?.idTipoCotizacionCot==3
                ? true
                : false 
        : false
    )    

    const [errorMessages, setErrorMessages] = useState(errorMessage);

    const handleCuotaVisible = (valor:boolean) => {
        setcuotaVisibleVar(valor)

        const isVisible = !valor ? 1 : 2

        setcuotaVisibleCot(isVisible)
    }

    const handleValoresPorDefault = (valor:boolean) => {
        setPorDefault(Boolean(valor))

        if(valor){
            setCostoContenedorSecoCot(Number(empresa.costoContenedorSecoSafeSacE))
            setCostoContenedorRefrigeradoCot(Number(empresa.costoContenedorRefrigeradoSafeSacE))
            setCostoContenedorIsotanqueCot(Number(empresa.costoContenedorIsotanqueSafeSacE))
        }else{
            setCostoContenedorSecoCot('')
            setCostoContenedorRefrigeradoCot('')
            setCostoContenedorIsotanqueCot('')
        }
    }

    const handleValoresPredefinidos = () => {
        setTransporteCot('-1')
        setMonedaCot('-1')
        setEstadoMercanciaCot('-1')
        setSobredimensionadaCot('-1')
        setMercanciaCot('')
        setSumaAseguradaCot('')
        setCuotaSeguroCot('')
        setCostoSeguroCot('')
        setIvaSeguroCot('')
        setCostoTotalSeguroCot('')
        setCostoContenedorSecoCot('')
        setCostoContenedorRefrigeradoCot('')
        setCostoContenedorIsotanqueCot('')
        setPorDefault(false)
    }

    const handleTipoCotizacion = (valor:number) => {
        setIdTipoCotizacionCot(valor)
        if(valor==-1){
            setIsVisibleCarga(false)
            setIsVisibleContenedor(false)

            //REGRESAMOS LOS VALORES PREDEFINIDOS
            handleValoresPredefinidos()
        //CARGA
        }else if(valor==1){
            setIsVisibleCarga(true)
            setIsVisibleContenedor(false)
            //REGRESAMOS LOS VALORES PREDEFINIDOS
            handleValoresPredefinidos()
        //CONTENEDOR
        }else if(valor==2){
            setIsVisibleCarga(false)
            setIsVisibleContenedor(true)
            //REGRESAMOS LOS VALORES PREDEFINIDOS
            handleValoresPredefinidos()

        }else if(valor==3){
            setIsVisibleCarga(true)
            setIsVisibleContenedor(true)
            //REGRESAMOS LOS VALORES PREDEFINIDOS
            handleValoresPredefinidos()
        }
    }; 

    const handleSumaAsegurada = (valor:number) => {
        setSumaAseguradaCot(valor)
        if(valor>0 && Number(cuotaSeguroCot)>0){
            const costoSeguroVar = (Number(valor)*(Number(cuotaSeguroCot)/100)).toFixed(2)
            setCostoSeguroCot(Number(costoSeguroVar))
            const ivaSeguroVar = (Number(costoSeguroVar)*.16).toFixed(2)
            setIvaSeguroCot(Number(ivaSeguroVar))
            const costoTotalSeguroVar = (Number(ivaSeguroVar)+Number(costoSeguroVar)).toFixed(2)
            setCostoTotalSeguroCot(Number(costoTotalSeguroVar))
        }else if(valor>0 && Number(costoSeguroCot)>0){
            const cuotaSeguroVar = ((Number(costoSeguroCot)/Number(valor))*100).toFixed(2)
            setCuotaSeguroCot(Number(cuotaSeguroVar))
            const ivaSeguroVar = (Number(costoSeguroCot)*.16).toFixed(2)
            setIvaSeguroCot(Number(ivaSeguroVar))
            const costoTotalSeguroVar = (Number(ivaSeguroVar)+Number(costoSeguroCot)).toFixed(2)
            setCostoTotalSeguroCot(Number(costoTotalSeguroVar))
        }
    }; 

    const handleCuotaSeguro = (valor:number) => {
        setCuotaSeguroCot(valor)
        if(valor>0 && valor<1 && Number(sumaAseguradaCot)>0){
            const costoSeguroVar = (Number(sumaAseguradaCot)*(valor/100)).toFixed(2)
            setCostoSeguroCot(Number(costoSeguroVar))
            const ivaSeguroVar = (Number(costoSeguroVar)*.16).toFixed(2)
            setIvaSeguroCot(Number(ivaSeguroVar))
            const costoTotalSeguroVar = (Number(ivaSeguroVar)+Number(costoSeguroVar)).toFixed(2)
            setCostoTotalSeguroCot(Number(costoTotalSeguroVar))
        }
    }; 
    
    const handleCostoSeguro = (valor:number) => {
        setCostoSeguroCot(valor)
        if(valor>0 && Number(sumaAseguradaCot)>0){
            const cuotaSeguroVar = ((Number(valor)/Number(sumaAseguradaCot))*100).toFixed(2)
            setCuotaSeguroCot(Number(cuotaSeguroVar))
            const ivaSeguroVar = (Number(valor)*.16).toFixed(2)
            setIvaSeguroCot(Number(ivaSeguroVar))
            const costoTotalSeguroVar = (Number(ivaSeguroVar)+Number(valor)).toFixed(2)
            setCostoTotalSeguroCot(Number(costoTotalSeguroVar))
        }
    }; 

    const handleSubmit = async (e: { preventDefault: () => void }) => {
        e.preventDefault();

        const error: ErrorMessage = {
            idTipoCotizacionCotErr:"",
            nomClienteCotErr:"",
            mercanciaCotErr:"",
            transporteCotErr:"",
            monedaCotErr:"",
            estadoMercanciaCotErr:"", 
            sobredimensionadaCotErr:"",  
            sumaAseguradaCotErr:"",
            contactoCotErr:"",
            telefonoContactoCotErr:"",
            correoContactoCotErr:"",
            cuotaSeguroCotErr:"",
            costoSeguroCotErr:"",
            ivaSeguroCotErr:"",
            costoTotalSeguroCotErr:"",
            costoContenedorSecoCotErr:"",
            costoContenedorRefrigeradoCotErr:"",
            costoContenedorIsotanqueCotErr:"",
            calcularContenedorSecoCotErr:"",
            calcularContenedorRefrigeradoCotErr:"",
            calcularContenedorIsotanqueCotErr:"",
        };

        if(idTipoCotizacionCot===-1){
            error.idTipoCotizacionCotErr = "Campo obligatorio";
            setErrorMessages(error);
        }else if(!nomClienteCot.trim()){
            error.nomClienteCotErr = "Campo obligatorio";
            setErrorMessages(error);
        }else if(!contactoCot.trim()){
            error.contactoCotErr = "Campo obligatorio";
            setErrorMessages(error);
        }else if(telefonoContactoCot && telefonoContactoCot.length<10){
            error.telefonoContactoCotErr = "Le faltan caracteres";
            setErrorMessages(error);
        }else if(!mercanciaCot.trim() && (idTipoCotizacionCot==1 || idTipoCotizacionCot==3)){
            error.mercanciaCotErr = "Campo obligatorio";
            setErrorMessages(error);
        }else if(transporteCot=='-1' && (idTipoCotizacionCot==1 || idTipoCotizacionCot==3)){
            error.transporteCotErr = "Campo obligatorio";
            setErrorMessages(error);
        }else if(monedaCot=='-1' && (idTipoCotizacionCot==1 || idTipoCotizacionCot==3)){
            error.monedaCotErr = "Campo obligatorio";
            setErrorMessages(error);
        }else if(estadoMercanciaCot=='-1' && (idTipoCotizacionCot==1 || idTipoCotizacionCot==3)){
            error.estadoMercanciaCotErr = "Campo obligatorio";
            setErrorMessages(error);
        }else if(sobredimensionadaCot=='-1' && (idTipoCotizacionCot==1 || idTipoCotizacionCot==3)){
            error.sobredimensionadaCotErr = "Campo obligatorio";
            setErrorMessages(error);
        }else if(Number(sumaAseguradaCot)<0 && idTipoCotizacionCot==1){
            error.sumaAseguradaCotErr = "No puede ser menor a 0";
            setErrorMessages(error);
        }else if(!sumaAseguradaCot && idTipoCotizacionCot==1){
            error.sumaAseguradaCotErr = "Campo obligatorio";
            setErrorMessages(error);
        }else if(Number(cuotaSeguroCot)<0 && (idTipoCotizacionCot==1 || idTipoCotizacionCot==3)){
            error.cuotaSeguroCotErr = "No puede ser menor a 0";
            setErrorMessages(error);
        }else if(!cuotaSeguroCot && (idTipoCotizacionCot==1 || idTipoCotizacionCot==3)){
            error.cuotaSeguroCotErr = "Campo obligatorio";
            setErrorMessages(error);
        }else if(Number(costoSeguroCot)<0 && idTipoCotizacionCot==1){
            error.costoSeguroCotErr = "No puede ser menor a 0";
            setErrorMessages(error);
        }else if(!costoSeguroCot && idTipoCotizacionCot==1){
            error.costoSeguroCotErr = "Campo obligatorio";
            setErrorMessages(error);
        }else if(Number(ivaSeguroCot)<0 && idTipoCotizacionCot==1){
            error.ivaSeguroCotErr = "No puede ser menor a 0";
            setErrorMessages(error);
        }else if(!ivaSeguroCot && idTipoCotizacionCot==1){
            error.ivaSeguroCotErr = "Campo obligatorio";
            setErrorMessages(error);
        }else if(Number(costoTotalSeguroCot)<0 && idTipoCotizacionCot==1){
            error.costoTotalSeguroCotErr = "No puede ser menor a 0";
            setErrorMessages(error);
        }else if(!costoTotalSeguroCot && idTipoCotizacionCot==1){
            error.costoTotalSeguroCotErr = "Campo obligatorio";
            setErrorMessages(error);
        }else if(Number(costoContenedorSecoCot)<0 && (idTipoCotizacionCot==2 || idTipoCotizacionCot==3)){
            error.costoContenedorSecoCotErr = "No puede ser menor a 0";
            setErrorMessages(error);
        }else if(!costoContenedorSecoCot && (idTipoCotizacionCot==2 || idTipoCotizacionCot==3)){
            error.costoContenedorSecoCotErr = "Campo obligatorio";
            setErrorMessages(error);
        }else if(Number(costoContenedorRefrigeradoCot)<0 && (idTipoCotizacionCot==2 || idTipoCotizacionCot==3)){
            error.costoContenedorRefrigeradoCotErr = "No puede ser menor a 0";
            setErrorMessages(error);
        }else if(!costoContenedorRefrigeradoCot && (idTipoCotizacionCot==2 || idTipoCotizacionCot==3)){
            error.costoContenedorRefrigeradoCotErr = "Campo obligatorio";
            setErrorMessages(error);
        }else if(Number(costoContenedorIsotanqueCot)<0 && (idTipoCotizacionCot==2 || idTipoCotizacionCot==3)){
            error.costoContenedorIsotanqueCotErr = "No puede ser menor a 0";
            setErrorMessages(error);
        }else if(!costoContenedorIsotanqueCot && (idTipoCotizacionCot==2 || idTipoCotizacionCot==3)){
            error.costoContenedorIsotanqueCotErr = "Campo obligatorio";
            setErrorMessages(error);
        }else if(calcularContenedorSecoCot==-1 && (idTipoCotizacionCot==2 || idTipoCotizacionCot==3)){
            error.calcularContenedorSecoCotErr = "Campo obligatorio";
            setErrorMessages(error);
        }else if(calcularContenedorRefrigeradoCot==-1 && (idTipoCotizacionCot==2 || idTipoCotizacionCot==3)){
            error.calcularContenedorRefrigeradoCotErr = "Campo obligatorio";
            setErrorMessages(error);
        }else if(calcularContenedorIsotanqueCot==-1 && (idTipoCotizacionCot==2 || idTipoCotizacionCot==3)){
            error.calcularContenedorIsotanqueCotErr = "Campo obligatorio";
            setErrorMessages(error);
        }else{

            const error: ErrorMessage = {
                idTipoCotizacionCotErr:"",
                nomClienteCotErr:"",
                mercanciaCotErr:"",
                transporteCotErr:"",
                monedaCotErr:"",
                estadoMercanciaCotErr:"", 
                sobredimensionadaCotErr:"", 
                sumaAseguradaCotErr:"",
                contactoCotErr:"",
                telefonoContactoCotErr:"",
                correoContactoCotErr:"",
                cuotaSeguroCotErr:"",
                costoSeguroCotErr:"",
                ivaSeguroCotErr:"",
                costoTotalSeguroCotErr:"",
                costoContenedorSecoCotErr:"",
                costoContenedorRefrigeradoCotErr:"",
                costoContenedorIsotanqueCotErr:"",
                calcularContenedorSecoCotErr:"",
                calcularContenedorRefrigeradoCotErr:"",
                calcularContenedorIsotanqueCotErr:"",
            };

            setErrorMessages(error);

            let formCotizacion

            if(idTipoCotizacionCot==1){
                formCotizacion = {
                    idTipoCotizacionCot,
                    nomClienteCot,
                    mercanciaCot,
                    transporteCot,
                    monedaCot,
                    estadoMercanciaCot, 
                    sobredimensionadaCot, 
                    sumaAseguradaCot,
                    contactoCot,
                    telefonoContactoCot,
                    correoContactoCot,
                    cuotaSeguroCot,
                    costoSeguroCot,
                    ivaSeguroCot,
                    costoTotalSeguroCot,
                    cuotaVisibleCot
                }
            }else if(idTipoCotizacionCot==2){
                formCotizacion = {
                    idTipoCotizacionCot,
                    nomClienteCot,
                    contactoCot,
                    telefonoContactoCot,
                    correoContactoCot,
                    costoContenedorSecoCot,
                    costoContenedorRefrigeradoCot,
                    costoContenedorIsotanqueCot,
                    calcularContenedorSecoCot,
                    calcularContenedorRefrigeradoCot,
                    calcularContenedorIsotanqueCot,
                }
            }else{

                formCotizacion = {
                    idTipoCotizacionCot,
                    nomClienteCot,
                    mercanciaCot,
                    transporteCot,
                    monedaCot,
                    estadoMercanciaCot, 
                    sobredimensionadaCot, 
                    contactoCot,
                    telefonoContactoCot,
                    correoContactoCot,
                    cuotaSeguroCot,
                    costoContenedorSecoCot,
                    costoContenedorRefrigeradoCot,
                    costoContenedorIsotanqueCot,
                    calcularContenedorSecoCot,
                    calcularContenedorRefrigeradoCot,
                    calcularContenedorIsotanqueCot,
                    cuotaVisibleCot
                }

            }

            if(cotizacionToEdit?.idCotizacion){
                await updateCotizacion(cotizacionToEdit.idCotizacion,formCotizacion);
            }else{
                await addCotizacion(formCotizacion);
            }
            onClose();
        }

    };

    useEffect(()=>{
        getEmpresa()
    },[]);

    return (
        <>
            <div>
            <form onSubmit={handleSubmit}>
                <div className="grid grid-cols-12 gap-6">
                    <div className="md:col-span-12 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Nombre del agente asociado:
                        </label>
                        <TextInput
                            name="nomClienteCot"
                            className="form-control"
                            type="text"
                            onChange={(e)=>setNomClienteCot(e.target.value.toUpperCase())}
                            value={nomClienteCot}
                            maxLength={100}
                            required
                        />
                        <span className="text-red-500">{errorMessages.nomClienteCotErr}</span>
                    </div>

                    <div className="md:col-span-12 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Contacto:
                        </label>
                        <TextInput
                            name="contactoCot"
                            className="form-control"
                            type="text"
                            onChange={(e)=>setContactoCot(e.target.value.toUpperCase())}
                            value={contactoCot}
                            maxLength={100}
                            required
                        />
                        <span className="text-red-500">{errorMessages.contactoCotErr}</span>
                    </div>

                    <div className="md:col-span-4 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            Teléfono:
                        </label>
                        <TextInput
                            name="telefonoContactoCot"
                            className="form-control"
                            type="text"
                            onChange={(e)=>setTelefonoContactoCot(e.target.value)}
                            value={telefonoContactoCot}
                            maxLength={10}
                        />
                        <span className="text-red-500">{errorMessages.telefonoContactoCotErr}</span>
                    </div>

                    <div className="md:col-span-8 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            Correo electrónico:
                        </label>
                        <TextInput
                            name="correoContactoCot"
                            className="form-control"
                            type="email"
                            onChange={(e)=>setCorreoContactoCot(e.target.value.toUpperCase())}
                            value={correoContactoCot}
                            maxLength={100}
                        />
                        <span className="text-red-500">{errorMessages.correoContactoCotErr}</span>
                    </div>
                    
                    <div className={cotizacionToEdit?.idTipoCotizacionCot ? 'md:col-span-6 col-span-12 hidden' : 'md:col-span-6 col-span-12'} >
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Tipo de cotización:
                        </label>
                        <Select
                            id="idTipoCotizacionCot"
                            className="select-md"
                            name="idTipoCotizacionCot"
                            onChange={(e)=>handleTipoCotizacion(Number(e.target.value))}
                            value={idTipoCotizacionCot}
                        >                     
                            <option value="-1">-SELECCIONE UNA OPCION-</option>
                            <option value="1">DE CARGA</option>
                            <option value="2">DE CONTENEDOR</option>
                            <option value="3">INTEGRAL</option>
                        </Select>
                        <span className="text-red-500">{errorMessages.idTipoCotizacionCotErr}</span>
                    </div>

                    {
                        isVisibleCarga
                            ? <>
                                <div className="md:col-span-6 col-span-12">
                                    <label htmlFor="" className="mb-2 block capitalize text-black">
                                        <span className="text-red-500">*</span>Tipo de mercancia:
                                    </label>
                                    <TextInput
                                        name="mercanciaCot"
                                        className="form-control"
                                        type="text"
                                        onChange={(e)=>setMercanciaCot(e.target.value.toUpperCase())}
                                        value={mercanciaCot}
                                        maxLength={100}
                                    />
                                    <span className="text-red-500">{errorMessages.mercanciaCotErr}</span>
                                </div>
                                
                                <div className="md:col-span-6 col-span-12">
                                    <label htmlFor="" className="mb-2 block capitalize text-black">
                                        <span className="text-red-500">*</span>Transporte:
                                    </label>
                                    <Select
                                        id="transporteCot"
                                        className="select-md"
                                        name="transporteCot"
                                        onChange={(e)=>setTransporteCot(e.target.value)}
                                        value={transporteCot}
                                    >                     
                                        <option value="-1">-SELECCIONE UNA OPCION-</option>
                                        <option value="TERRESTRE">TERRESTRE</option>
                                        <option value="MARITIMO">MARITIMO</option>
                                        <option value="AEREO">AEREO</option>
                                        <option value="FERROCARRIL">FERROCARRIL</option>
                                        <option value="COMBINADO">COMBINADO</option>
                                    </Select>
                                    <span className="text-red-500">{errorMessages.transporteCotErr}</span>
                                </div>
                                
                                <div className="md:col-span-6 col-span-12">
                                    <label htmlFor="" className="mb-2 block capitalize text-black">
                                        <span className="text-red-500">*</span>Moneda:
                                    </label>
                                    <Select
                                        id="monedaCot"
                                        className="select-md"
                                        name="monedaCot"
                                        onChange={(e)=>setMonedaCot(e.target.value)}
                                        value={monedaCot}
                                    >                     
                                        <option value="-1">-SELECCIONE UNA OPCION-</option>
                                        <option value="DOLAR AMERICANO">DOLAR AMERICANO</option>
                                        <option value="PESO MEXICANO">PESO MEXICANO</option>
                                    </Select>
                                    <span className="text-red-500">{errorMessages.monedaCotErr}</span>
                                </div>
                                
                                <div className="md:col-span-6 col-span-12">
                                    <label htmlFor="" className="mb-2 block capitalize text-black">
                                        <span className="text-red-500">*</span>Estado de la mercancia:
                                    </label>
                                    <Select
                                        id="estadoMercanciaCot"
                                        className="select-md"
                                        name="estadoMercanciaCot"
                                        onChange={(e)=>setEstadoMercanciaCot(e.target.value)}
                                        value={estadoMercanciaCot}
                                    >                     
                                        <option value="-1">-SELECCIONE UNA OPCION-</option>
                                        <option value="NUEVA">NUEVA</option>
                                        <option value="USADA">USADA</option>
                                    </Select>
                                    <span className="text-red-500">{errorMessages.estadoMercanciaCotErr}</span>
                                </div>
                                
                                <div className="md:col-span-6 col-span-12">
                                    <label htmlFor="" className="mb-2 block capitalize text-black">
                                        <span className="text-red-500">*</span>Es carga sobredimensionada?:
                                    </label>
                                    <Select
                                        id="sobredimensionadaCot"
                                        className="select-md"
                                        name="sobredimensionadaCot"
                                        onChange={(e)=>setSobredimensionadaCot(e.target.value)}
                                        value={sobredimensionadaCot}
                                    >                     
                                        <option value="-1">-SELECCIONE UNA OPCION-</option>
                                        <option value="SI">SI</option>
                                        <option value="NO">NO</option>
                                    </Select>
                                    <span className="text-red-500">{errorMessages.sobredimensionadaCotErr}</span>
                                </div>
                                
                                <div className={isVisibleCarga && isVisibleContenedor ? 'hidden' : 'md:col-span-4 col-span-12'}>
                                    <label htmlFor="" className="mb-2 block capitalize text-black">
                                        <span className="text-red-500">*</span>Suma asegurada:
                                    </label>
                                    <TextInput
                                        name="sumaAseguradaCot"
                                        className="form-control"
                                        type="number"
                                        onChange={(e)=>handleSumaAsegurada(Number(e.target.value))}
                                        value={sumaAseguradaCot}
                                        maxLength={10}
                                    />
                                    <span className="text-red-500">{errorMessages.sumaAseguradaCotErr}</span>
                                </div>

                                <div className="md:col-span-4 col-span-12">
                                    <label htmlFor="" className="mb-2 block capitalize text-black">
                                        <span className="text-red-500">*</span>Porcentaje de la cuota:
                                    </label>
                                    <TextInput
                                        name="cuotaSeguroCot"
                                        className="form-control"
                                        type="number"
                                        onChange={(e)=>handleCuotaSeguro(Number(e.target.value))}
                                        value={cuotaSeguroCot}
                                    />
                                    <span className="text-red-500">{errorMessages.cuotaSeguroCotErr}</span>
                                </div>

                                <div className="md:col-span-4 col-span-12">
                                    <div className="flex items-center space-x-2 pt-9">
                                        <Checkbox 
                                            id="mostrarCuota" 
                                            onChange={(e)=>handleCuotaVisible(e.target.checked)}
                                            checked={cuotaVisibleVar}
                                        />
                                        <label htmlFor="mostrarCuota" className="text-ld">
                                        No mostrar cuota en cotización
                                        </label>
                                    </div>
                                </div>

                                <div className={isVisibleCarga && isVisibleContenedor ? 'hidden' : "md:col-span-4 col-span-12"}>
                                    <label htmlFor="" className="mb-2 block capitalize text-black">
                                        <span className="text-red-500">*</span>Costo del seguro:
                                    </label>
                                    <TextInput
                                        name="costoSeguroCot"
                                        className="form-control"
                                        type="number"
                                        onChange={(e)=>handleCostoSeguro(Number(e.target.value))}
                                        value={costoSeguroCot}
                                    />
                                    <span className="text-red-500">{errorMessages.costoSeguroCotErr}</span>
                                </div>

                                <div className={isVisibleCarga && isVisibleContenedor ? 'hidden' : "md:col-span-4 col-span-12"}>
                                    <label htmlFor="" className="mb-2 block capitalize text-black">
                                        <span className="text-red-500">*</span>IVA:
                                    </label>
                                    <TextInput
                                        name="ivaSeguroCot"
                                        className="form-control"
                                        type="number"
                                        value={ivaSeguroCot}
                                        readOnly
                                    />
                                    <span className="text-red-500">{errorMessages.ivaSeguroCotErr}</span>
                                </div>

                                <div className={isVisibleCarga && isVisibleContenedor ? 'hidden' : "md:col-span-4 col-span-12"}>
                                    <label htmlFor="" className="mb-2 block capitalize text-black">
                                        <span className="text-red-500">*</span>Costo total seguro:
                                    </label>
                                    <TextInput
                                        name="costoTotalSeguroCot"
                                        className="form-control"
                                        type="number"
                                        value={costoTotalSeguroCot}
                                        readOnly
                                    />
                                    <span className="text-red-500">{errorMessages.costoTotalSeguroCotErr}</span>
                                </div>
                            </>
                            : null
                    }

                    {
                        isVisibleContenedor
                        ? <>
                            <div className="md:col-span-4 col-span-12">
                                <div className="flex items-center space-x-2 pt-9">
                                    <Checkbox 
                                        id="porDefault" 
                                        onChange={(e)=>handleValoresPorDefault(e.target.checked)}
                                        checked={porDefault}
                                    />
                                    <label htmlFor="porDefault" className="text-ld">
                                    Costos de contenedores predefinidos
                                    </label>
                                </div>
                            </div>

                            <div className="md:col-span-4 col-span-12">
                                    <label htmlFor="" className="mb-2 block capitalize text-black">
                                        <span className="text-red-500">*</span>Costo contenedor seco:
                                    </label>
                                    <TextInput
                                        name="costoContenedorSecoCot"
                                        className="form-control"
                                        type="number"
                                        onChange={(e)=>setCostoContenedorSecoCot(Number(e.target.value))}
                                        value={costoContenedorSecoCot}
                                        maxLength={5}
                                    />
                                    <span className="text-red-500">{errorMessages.costoContenedorSecoCotErr}</span>
                                </div>
                                
                                <div className="md:col-span-4 col-span-12">
                                    <label htmlFor="" className="mb-2 block capitalize text-black">
                                        <span className="text-red-500">*</span>Costo contenedor refrigerado:
                                    </label>
                                    <TextInput
                                        name="costoContenedorRefrigeradoCot"
                                        className="form-control"
                                        type="number"
                                        onChange={(e)=>setCostoContenedorRefrigeradoCot(Number(e.target.value))}
                                        value={costoContenedorRefrigeradoCot}
                                        maxLength={5}
                                    />
                                    <span className="text-red-500">{errorMessages.costoContenedorRefrigeradoCotErr}</span>
                                </div>

                                <div className="md:col-span-4 col-span-12">
                                    <label htmlFor="" className="mb-2 block capitalize text-black">
                                        <span className="text-red-500">*</span>Costo contenedor isotanque:
                                    </label>
                                    <TextInput
                                        name="costoContenedorIsotanqueCot"
                                        className="form-control"
                                        type="number"
                                        onChange={(e)=>setCostoContenedorIsotanqueCot(Number(e.target.value))}
                                        value={costoContenedorIsotanqueCot}
                                        maxLength={5}
                                    />
                                    <span className="text-red-500">{errorMessages.costoContenedorIsotanqueCotErr}</span>
                                </div>

                                <div className="md:col-span-4 col-span-12">
                                    <label htmlFor="" className="mb-2 block capitalize text-black">
                                        <span className="text-red-500">*</span>Asegurar contenedor seco con?:
                                    </label>
                                    <Select
                                        className="select-md"
                                        name="calcularContenedorSecoCot"
                                        onChange={(e) => setCalcularContenedorSecoCot(Number(e.target.value))}
                                        value={calcularContenedorSecoCot}
                                    >
                                        <option value="-1">-Selecciona la suma-</option>
                                        <option value="10000">$10,000.00</option>
                                        <option value="15000">$15,000.00</option>
                                    </Select>
                                    <span className="text-red-500">{errorMessages.calcularContenedorSecoCotErr}</span>
                                </div>

                                <div className="md:col-span-4 col-span-12">
                                    <label htmlFor="" className="mb-2 block capitalize text-black">
                                        <span className="text-red-500">*</span>Asegurar contenedor refrigerado con?:
                                    </label>
                                    <Select
                                        className="select-md"
                                        name="calcularContenedorRefrigeradoCot"
                                        onChange={(e) => setCalcularContenedorRefrigeradoCot(Number(e.target.value))}
                                        value={calcularContenedorRefrigeradoCot}
                                    >
                                        <option value="-1">-Selecciona la suma-</option>
                                        <option value="15000">$15,000.00</option>
                                        <option value="25000">$25,000.00</option>
                                    </Select>
                                    <span className="text-red-500">{errorMessages.calcularContenedorRefrigeradoCotErr}</span>
                                </div>

                                <div className="md:col-span-4 col-span-12">
                                    <label htmlFor="" className="mb-2 block capitalize text-black">
                                        <span className="text-red-500">*</span>Asegurar contenedor isotanque con?:
                                    </label>
                                    <Select
                                        className="select-md"
                                        name="calcularContenedorIsotanqueCot"
                                        onChange={(e) => setCalcularContenedorIsotanqueCot(Number(e.target.value))}
                                        value={calcularContenedorIsotanqueCot}
                                    >
                                        <option value="-1">-Selecciona la suma-</option>
                                        <option value="25000">$25,000.00</option>
                                        <option value="50000">$50,000.00</option>
                                    </Select>
                                    <span className="text-red-500">{errorMessages.calcularContenedorIsotanqueCotErr}</span>
                                </div>
                        </>
                        : null
                    }

                    
                </div>
                
                <div className="md:col-span-6 col-span-12 pt-3">
                Nota: Los campos señalados con el <span className="text-red-500">*</span> son obligatorios.
                </div>
                <Modal.Footer className="p-0 pt-6">
                <Button color={"primary"} className="bg-primary" type="submit">
                    <Icon icon='ic:baseline-save' className="text-base me-1" width={24} /> {cotizacionToEdit ? 'Actualizar' : 'Agregar'}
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
export default FormCotizacion;