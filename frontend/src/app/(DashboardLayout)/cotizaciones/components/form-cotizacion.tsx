"use client";
import React, { useEffect, useState } from "react";
import {
  TextInput,
  Select,
  Checkbox,
} from "flowbite-react";
import { useCotizacionStore } from "../context"; 
import { tipoDataCotizacion } from "../type/type-cotizacion";
import { Icon } from "@iconify/react/dist/iconify.js";
import { useHomeStore } from "../../home/context";
import GlobalAlert from "@/hooks/globalAlert";
import ModalFooterActions from "@/app/components/modal-footer-button/modal-footer-button";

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
    const {addCotizacion,updateCotizacion}=useCotizacionStore();

    const { empresa } = useHomeStore();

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
    const [isCuotaVisibleCot,setIsCuotaVisibleCot]=useState(cotizacionToEdit?.isCuotaVisibleCot || false)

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

    const handleValoresPorDefault = (valor:boolean) => {
        setPorDefault(Boolean(valor))

        if(valor){
            setCostoContenedorSecoCot(Number(empresa?.costoContenedorSecoSafeSacE))
            setCostoContenedorRefrigeradoCot(Number(empresa?.costoContenedorRefrigeradoSafeSacE))
            setCostoContenedorIsotanqueCot(Number(empresa?.costoContenedorIsotanqueSafeSacE))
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
                    isCuotaVisibleCot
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
                    isCuotaVisibleCot
                }

            }

            let result = false;

            if(cotizacionToEdit?.idCotizacion){
                result = await updateCotizacion(cotizacionToEdit.idCotizacion,formCotizacion);
            }else{
                result = await addCotizacion(formCotizacion);
            }

            if(result===false) onClose();
        }

    };

    useEffect(() => {

        const errorFields = [
            {
                error: errorMessages.idTipoCotizacionCotErr,
                field: 'idTipoCotizacionCot',
            },
            {
                error: errorMessages.nomClienteCotErr,
                field: 'nomClienteCot',
            },
            {
                error: errorMessages.contactoCotErr,
                field: 'contactoCot',
            },
            {
                error: errorMessages.telefonoContactoCotErr,
                field: 'telefonoContactoCot',
            },
            {
                error: errorMessages.mercanciaCotErr,
                field: 'mercanciaCot',
            },
            {
                error: errorMessages.transporteCotErr,
                field: 'transporteCot',
            },
            {
                error: errorMessages.monedaCotErr,
                field: 'monedaCot',
            },
            {
                error: errorMessages.estadoMercanciaCotErr,
                field: 'estadoMercanciaCot',
            },
            {
                error: errorMessages.sobredimensionadaCotErr,
                field: 'sobredimensionadaCot',
            },
            {
                error: errorMessages.sumaAseguradaCotErr,
                field: 'sumaAseguradaCot',
            },
            {
                error: errorMessages.cuotaSeguroCotErr,
                field: 'cuotaSeguroCot',
            },
            {
                error: errorMessages.costoSeguroCotErr,
                field: 'costoSeguroCot',
            },
            {
                error: errorMessages.ivaSeguroCotErr,
                field: 'ivaSeguroCot',
            },
            {
                error: errorMessages.costoTotalSeguroCotErr,
                field: 'costoTotalSeguroCot',
            },
            {
                error: errorMessages.costoContenedorSecoCotErr,
                field: 'costoContenedorSecoCot',
            },
            {
                error: errorMessages.costoContenedorRefrigeradoCotErr,
                field: 'costoContenedorRefrigeradoCot',
            },
            {
                error: errorMessages.costoContenedorIsotanqueCotErr,
                field: 'costoContenedorIsotanqueCot',
            },
            {
                error: errorMessages.calcularContenedorSecoCotErr,
                field: 'calcularContenedorSecoCot',
            },
            {
                error: errorMessages.calcularContenedorRefrigeradoCotErr,
                field: 'calcularContenedorRefrigeradoCot',
            },
            {
                error: errorMessages.calcularContenedorIsotanqueCotErr,
                field: 'calcularContenedorIsotanqueCot',
            },
        ];

        const firstError = errorFields.find(
            (item) => item.error
        );

        if (!firstError) {
            return;
        }

        const element = document.querySelector(
            `[name="${firstError.field}"]`
        ) as HTMLElement | null;

        if (element) {

            element.scrollIntoView({
                behavior: 'smooth',
                block: 'center',
            });

            setTimeout(() => {
                element.focus();
            }, 400);
        
            element.classList.add('ring-2', 'ring-red-400');

            setTimeout(() => {
                element.classList.remove('ring-2', 'ring-red-400');
            }, 3000);
            
        }

    }, [errorMessages]);

    return (
        <>
            <div>
            <form onSubmit={handleSubmit}>

            {/* =========================================
                DATOS GENERALES
            ========================================= */}
            <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

                <div className="flex items-center gap-3 border-b border-gray-200 bg-gray-50 px-5 py-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                        <Icon
                            icon="solar:document-text-outline"
                            className="text-primary"
                            width={22}
                        />
                    </div>

                    <div>
                        <h5 className="text-base font-semibold text-gray-800">
                            Datos generales
                        </h5>
                        <p className="mt-0.5 text-xs text-gray-500">
                            Información principal de la cotización y del agente asociado.
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-12 gap-5 p-5">
                    {/* Nombre del agente */}
                    <div className="col-span-12">
                        <label
                            htmlFor="nomClienteCot"
                            className="mb-2 block text-sm font-medium text-gray-700"
                        >
                            <span className="text-red-500">*</span> Nombre del agente asociado:
                        </label>
                        <TextInput
                            name="nomClienteCot"
                            className="form-control"
                            type="text"
                            onChange={(e) => setNomClienteCot(e.target.value.toUpperCase())}
                            value={nomClienteCot}
                            maxLength={100}
                            required
                        />
                        <span className="mt-1 block text-xs text-red-500">
                            {errorMessages.nomClienteCotErr}
                        </span>
                    </div>

                    {/* Contacto */}
                    <div className="col-span-12">
                        <label
                            htmlFor="contactoCot"
                            className="mb-2 block text-sm font-medium text-gray-700"
                        >
                            <span className="text-red-500">*</span> Contacto:
                        </label>
                        <TextInput
                            name="contactoCot"
                            className="form-control"
                            type="text"
                            onChange={(e) => setContactoCot(e.target.value.toUpperCase())}
                            value={contactoCot}
                            maxLength={100}
                            required
                        />
                        <span className="mt-1 block text-xs text-red-500">
                            {errorMessages.contactoCotErr}
                        </span>
                    </div>

                    {/* Teléfono */}
                    <div className="col-span-12 md:col-span-4">
                        <label
                            htmlFor="telefonoContactoCot"
                            className="mb-2 block text-sm font-medium text-gray-700"
                        >
                            Teléfono:
                        </label>
                        <TextInput
                            name="telefonoContactoCot"
                            className="form-control"
                            type="text"
                            onChange={(e) => setTelefonoContactoCot(e.target.value)}
                            value={telefonoContactoCot}
                            maxLength={10}
                        />
                        <span className="mt-1 block text-xs text-red-500">
                            {errorMessages.telefonoContactoCotErr}
                        </span>
                    </div>

                    {/* Correo */}
                    <div className="col-span-12 md:col-span-8">
                        <label
                            htmlFor="correoContactoCot"
                            className="mb-2 block text-sm font-medium text-gray-700"
                        >
                            Correo electrónico:
                        </label>
                        <TextInput
                            name="correoContactoCot"
                            className="form-control"
                            type="email"
                            onChange={(e) => setCorreoContactoCot(e.target.value.toUpperCase())}
                            value={correoContactoCot}
                            maxLength={100}
                        />
                        <span className="mt-1 block text-xs text-red-500">
                            {errorMessages.correoContactoCotErr}
                        </span>
                    </div>

                    {/* Tipo de cotización */}
                    <div
                        className={
                            cotizacionToEdit?.idTipoCotizacionCot
                                ? 'hidden'
                                : 'col-span-12 md:col-span-6'
                        }
                    >
                        <label
                            htmlFor="idTipoCotizacionCot"
                            className="mb-2 block text-sm font-medium text-gray-700"
                        >
                            <span className="text-red-500">*</span> Tipo de cotización:
                        </label>
                        <Select
                            id="idTipoCotizacionCot"
                            className="select-md"
                            name="idTipoCotizacionCot"
                            onChange={(e) => handleTipoCotizacion(Number(e.target.value))}
                            value={idTipoCotizacionCot}
                        >
                            <option value="-1">-SELECCIONE UNA OPCION-</option>
                            <option value="1">DE CARGA</option>
                            <option value="2">DE CONTENEDOR</option>
                            <option value="3">INTEGRAL</option>
                        </Select>

                        <span className="mt-1 block text-xs text-red-500">
                            {errorMessages.idTipoCotizacionCotErr}
                        </span>
                    </div>

                </div>
            </div>


            {/* =========================================
                CONFIGURACIÓN DE CARGA
            ========================================= */}
            {isVisibleCarga && (
                <div className="mt-6 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                    <div className="flex items-center gap-3 border-b border-gray-200 bg-gray-50 px-5 py-4">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                            <Icon
                                icon="solar:box-outline"
                                className="text-primary"
                                width={22}
                            />
                        </div>
                        <div>
                            <h5 className="text-base font-semibold text-gray-800">
                                Datos de la carga
                            </h5>

                            <p className="mt-0.5 text-xs text-gray-500">
                                Información de la mercancía y configuración del seguro.
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-12 gap-5 p-5">
                        {/* Mercancía */}
                        <div className="col-span-12 md:col-span-6">
                            <label
                                htmlFor="mercanciaCot"
                                className="mb-2 block text-sm font-medium text-gray-700"
                            >
                                <span className="text-red-500">*</span> Tipo de mercancía:
                            </label>
                            <TextInput
                                name="mercanciaCot"
                                className="form-control"
                                type="text"
                                onChange={(e) => setMercanciaCot(e.target.value.toUpperCase())}
                                value={mercanciaCot}
                                maxLength={100}
                            />
                            <span className="mt-1 block text-xs text-red-500">
                                {errorMessages.mercanciaCotErr}
                            </span>
                        </div>
                        {/* Transporte */}
                        <div className="col-span-12 md:col-span-6">
                            <label
                                htmlFor="transporteCot"
                                className="mb-2 block text-sm font-medium text-gray-700"
                            >
                                <span className="text-red-500">*</span> Transporte:
                            </label>
                            <Select
                                id="transporteCot"
                                className="select-md"
                                name="transporteCot"
                                onChange={(e) => setTransporteCot(e.target.value)}
                                value={transporteCot}
                            >
                                <option value="-1">-SELECCIONE UNA OPCION-</option>
                                <option value="TERRESTRE">TERRESTRE</option>
                                <option value="MARITIMO">MARITIMO</option>
                                <option value="AEREO">AEREO</option>
                                <option value="FERROCARRIL">FERROCARRIL</option>
                                <option value="COMBINADO">COMBINADO</option>
                            </Select>
                            <span className="mt-1 block text-xs text-red-500">
                                {errorMessages.transporteCotErr}
                            </span>
                        </div>

                        {/* Moneda */}
                        <div className="col-span-12 md:col-span-6">
                            <label
                                htmlFor="monedaCot"
                                className="mb-2 block text-sm font-medium text-gray-700"
                            >
                                <span className="text-red-500">*</span> Moneda:
                            </label>
                            <Select
                                id="monedaCot"
                                className="select-md"
                                name="monedaCot"
                                onChange={(e) => setMonedaCot(e.target.value)}
                                value={monedaCot}
                            >
                                <option value="-1">
                                    -SELECCIONE UNA OPCION-
                                </option>

                                <option value="DOLAR AMERICANO">
                                    DOLAR AMERICANO
                                </option>

                                <option value="PESO MEXICANO">
                                    PESO MEXICANO
                                </option>
                            </Select>

                            <span className="mt-1 block text-xs text-red-500">
                                {errorMessages.monedaCotErr}
                            </span>
                        </div>

                        {/* Estado mercancía */}
                        <div className="col-span-12 md:col-span-6">
                            <label
                                htmlFor="estadoMercanciaCot"
                                className="mb-2 block text-sm font-medium text-gray-700"
                            >
                                <span className="text-red-500">*</span> Estado de la mercancía:
                            </label>

                            <Select
                                id="estadoMercanciaCot"
                                className="select-md"
                                name="estadoMercanciaCot"
                                onChange={(e) => setEstadoMercanciaCot(e.target.value)}
                                value={estadoMercanciaCot}
                            >
                                <option value="-1">
                                    -SELECCIONE UNA OPCION-
                                </option>

                                <option value="NUEVA">
                                    NUEVA
                                </option>

                                <option value="USADA">
                                    USADA
                                </option>
                            </Select>

                            <span className="mt-1 block text-xs text-red-500">
                                {errorMessages.estadoMercanciaCotErr}
                            </span>
                        </div>

                        {/* Sobredimensionada */}
                        <div className="col-span-12 md:col-span-6">
                            <label
                                htmlFor="sobredimensionadaCot"
                                className="mb-2 block text-sm font-medium text-gray-700"
                            >
                                <span className="text-red-500">*</span> ¿Es carga sobredimensionada?:
                            </label>

                            <Select
                                id="sobredimensionadaCot"
                                className="select-md"
                                name="sobredimensionadaCot"
                                onChange={(e) => setSobredimensionadaCot(e.target.value)}
                                value={sobredimensionadaCot}
                            >
                                <option value="-1">
                                    -SELECCIONE UNA OPCION-
                                </option>

                                <option value="SI">
                                    SI
                                </option>

                                <option value="NO">
                                    NO
                                </option>
                            </Select>

                            <span className="mt-1 block text-xs text-red-500">
                                {errorMessages.sobredimensionadaCotErr}
                            </span>
                        </div>


                        {/* =====================================
                            DATOS ECONÓMICOS DE LA CARGA
                        ===================================== */}

                        <div
                            className={
                                isVisibleCarga && isVisibleContenedor
                                    ? 'hidden'
                                    : 'col-span-12 md:col-span-4'
                            }
                        >
                            <label
                                htmlFor="sumaAseguradaCot"
                                className="mb-2 block text-sm font-medium text-gray-700"
                            >
                                <span className="text-red-500">*</span> Suma asegurada:
                            </label>

                            <TextInput
                                name="sumaAseguradaCot"
                                className="form-control"
                                type="number"
                                onChange={(e) => handleSumaAsegurada(Number(e.target.value))}
                                value={sumaAseguradaCot}
                                maxLength={10}
                            />

                            <span className="mt-1 block text-xs text-red-500">
                                {errorMessages.sumaAseguradaCotErr}
                            </span>
                        </div>


                        <div className="col-span-12 md:col-span-4">
                            <label
                                htmlFor="cuotaSeguroCot"
                                className="mb-2 block text-sm font-medium text-gray-700"
                            >
                                <span className="text-red-500">*</span> Porcentaje de la cuota:
                            </label>

                            <div className="relative">
                                <TextInput
                                    name="cuotaSeguroCot"
                                    className="form-control pe-10"
                                    type="number"
                                    onChange={(e) => handleCuotaSeguro(Number(e.target.value))}
                                    value={cuotaSeguroCot}
                                />

                                <span className="pointer-events-none absolute inset-y-0 end-3 flex items-center text-sm font-medium text-gray-400">
                                    %
                                </span>
                            </div>

                            <span className="mt-1 block text-xs text-red-500">
                                {errorMessages.cuotaSeguroCotErr}
                            </span>
                        </div>


                        <div className="col-span-12 md:col-span-4">
                            <div className="flex h-full items-center rounded-lg border border-gray-200 bg-gray-50 px-4 py-4">
                                <div className="flex items-center gap-3">
                                    <Checkbox
                                        id="mostrarCuota"
                                        onChange={(e) => setIsCuotaVisibleCot(e.target.checked)}
                                        checked={isCuotaVisibleCot}
                                    />

                                    <label
                                        htmlFor="mostrarCuota"
                                        className="cursor-pointer text-sm font-medium text-gray-700"
                                    >
                                        No mostrar cuota en cotización
                                    </label>
                                </div>
                            </div>
                        </div>


                        <div
                            className={
                                isVisibleCarga && isVisibleContenedor
                                    ? 'hidden'
                                    : 'col-span-12 md:col-span-4'
                            }
                        >
                            <label
                                htmlFor="costoSeguroCot"
                                className="mb-2 block text-sm font-medium text-gray-700"
                            >
                                <span className="text-red-500">*</span> Costo del seguro:
                            </label>

                            <TextInput
                                name="costoSeguroCot"
                                className="form-control"
                                type="number"
                                onChange={(e) => handleCostoSeguro(Number(e.target.value))}
                                value={costoSeguroCot}
                            />

                            <span className="mt-1 block text-xs text-red-500">
                                {errorMessages.costoSeguroCotErr}
                            </span>
                        </div>


                        <div
                            className={
                                isVisibleCarga && isVisibleContenedor
                                    ? 'hidden'
                                    : 'col-span-12 md:col-span-4'
                            }
                        >
                            <label
                                htmlFor="ivaSeguroCot"
                                className="mb-2 block text-sm font-medium text-gray-700"
                            >
                                <span className="text-red-500">*</span> IVA:
                            </label>

                            <div className="relative">
                                <TextInput
                                    name="ivaSeguroCot"
                                    className="form-control pe-10"
                                    type="number"
                                    value={ivaSeguroCot}
                                    readOnly
                                />

                                <span className="pointer-events-none absolute inset-y-0 end-3 flex items-center text-sm font-medium text-gray-400">
                                    %
                                </span>
                            </div>

                            <span className="mt-1 block text-xs text-red-500">
                                {errorMessages.ivaSeguroCotErr}
                            </span>
                        </div>


                        <div
                            className={
                                isVisibleCarga && isVisibleContenedor
                                    ? 'hidden'
                                    : 'col-span-12 md:col-span-4'
                            }
                        >
                            <label
                                htmlFor="costoTotalSeguroCot"
                                className="mb-2 block text-sm font-medium text-gray-700"
                            >
                                <span className="text-red-500">*</span> Costo total seguro:
                            </label>

                            <TextInput
                                name="costoTotalSeguroCot"
                                className="form-control"
                                type="number"
                                value={costoTotalSeguroCot}
                                readOnly
                            />

                            <span className="mt-1 block text-xs text-red-500">
                                {errorMessages.costoTotalSeguroCotErr}
                            </span>
                        </div>

                    </div>
                </div>
            )}


            {/* =========================================
                CONFIGURACIÓN DE CONTENEDORES
            ========================================= */}
            {isVisibleContenedor && (
                <div className="mt-6 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

                    <div className="flex items-center gap-3 border-b border-gray-200 bg-gray-50 px-5 py-4">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                            <Icon
                                icon="solar:box-minimalistic-outline"
                                className="text-primary"
                                width={22}
                            />
                        </div>

                        <div>
                            <h5 className="text-base font-semibold text-gray-800">
                                Configuración de contenedores
                            </h5>

                            <p className="mt-0.5 text-xs text-gray-500">
                                Define los costos y las sumas aseguradas para cada tipo de contenedor.
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-12 gap-5 p-5">

                        {/* Valores predefinidos */}
                        <div className="col-span-12">
                            <div className="flex items-center rounded-lg border border-gray-200 bg-gray-50 px-4 py-4">
                                <div className="flex items-center gap-3">
                                    <Checkbox
                                        id="porDefault"
                                        onChange={(e) => handleValoresPorDefault(e.target.checked)}
                                        checked={porDefault}
                                    />

                                    <div>
                                        <label
                                            htmlFor="porDefault"
                                            className="cursor-pointer text-sm font-medium text-gray-700"
                                        >
                                            Costos de contenedores predefinidos
                                        </label>

                                        <p className="mt-0.5 text-xs text-gray-500">
                                            Utilizar los costos configurados por defecto.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>


                        {/* Costo seco */}
                        <div className="col-span-12 md:col-span-4">
                            <label
                                htmlFor="costoContenedorSecoCot"
                                className="mb-2 block text-sm font-medium text-gray-700"
                            >
                                <span className="text-red-500">*</span> Costo contenedor seco:
                            </label>

                            <TextInput
                                name="costoContenedorSecoCot"
                                className="form-control"
                                type="number"
                                onChange={(e) => setCostoContenedorSecoCot(Number(e.target.value))}
                                value={costoContenedorSecoCot}
                                maxLength={5}
                            />

                            <span className="mt-1 block text-xs text-red-500">
                                {errorMessages.costoContenedorSecoCotErr}
                            </span>
                        </div>


                        {/* Costo refrigerado */}
                        <div className="col-span-12 md:col-span-4">
                            <label
                                htmlFor="costoContenedorRefrigeradoCot"
                                className="mb-2 block text-sm font-medium text-gray-700"
                            >
                                <span className="text-red-500">*</span> Costo contenedor refrigerado:
                            </label>

                            <TextInput
                                name="costoContenedorRefrigeradoCot"
                                className="form-control"
                                type="number"
                                onChange={(e) => setCostoContenedorRefrigeradoCot(Number(e.target.value))}
                                value={costoContenedorRefrigeradoCot}
                                maxLength={5}
                            />

                            <span className="mt-1 block text-xs text-red-500">
                                {errorMessages.costoContenedorRefrigeradoCotErr}
                            </span>
                        </div>


                        {/* Costo isotanque */}
                        <div className="col-span-12 md:col-span-4">
                            <label
                                htmlFor="costoContenedorIsotanqueCot"
                                className="mb-2 block text-sm font-medium text-gray-700"
                            >
                                <span className="text-red-500">*</span> Costo contenedor isotanque:
                            </label>

                            <TextInput
                                name="costoContenedorIsotanqueCot"
                                className="form-control"
                                type="number"
                                onChange={(e) => setCostoContenedorIsotanqueCot(Number(e.target.value))}
                                value={costoContenedorIsotanqueCot}
                                maxLength={5}
                            />

                            <span className="mt-1 block text-xs text-red-500">
                                {errorMessages.costoContenedorIsotanqueCotErr}
                            </span>
                        </div>


                        {/* Asegurar seco */}
                        <div className="col-span-12 md:col-span-4">
                            <label
                                htmlFor="calcularContenedorSecoCot"
                                className="mb-2 block text-sm font-medium text-gray-700"
                            >
                                <span className="text-red-500">*</span> Asegurar contenedor seco:
                            </label>

                            <Select
                                className="select-md"
                                name="calcularContenedorSecoCot"
                                onChange={(e) => setCalcularContenedorSecoCot(Number(e.target.value))}
                                value={calcularContenedorSecoCot}
                            >
                                <option value="-1">
                                    -Selecciona la suma-
                                </option>

                                <option value="10000">
                                    $10,000.00
                                </option>

                                <option value="15000">
                                    $15,000.00
                                </option>
                            </Select>

                            <span className="mt-1 block text-xs text-red-500">
                                {errorMessages.calcularContenedorSecoCotErr}
                            </span>
                        </div>


                        {/* Asegurar refrigerado */}
                        <div className="col-span-12 md:col-span-4">
                            <label
                                htmlFor="calcularContenedorRefrigeradoCot"
                                className="mb-2 block text-sm font-medium text-gray-700"
                            >
                                <span className="text-red-500">*</span> Asegurar contenedor refrigerado:
                            </label>

                            <Select
                                className="select-md"
                                name="calcularContenedorRefrigeradoCot"
                                onChange={(e) => setCalcularContenedorRefrigeradoCot(Number(e.target.value))}
                                value={calcularContenedorRefrigeradoCot}
                            >
                                <option value="-1">
                                    -Selecciona la suma-
                                </option>

                                <option value="15000">
                                    $15,000.00
                                </option>

                                <option value="25000">
                                    $25,000.00
                                </option>
                            </Select>

                            <span className="mt-1 block text-xs text-red-500">
                                {errorMessages.calcularContenedorRefrigeradoCotErr}
                            </span>
                        </div>


                        {/* Asegurar isotanque */}
                        <div className="col-span-12 md:col-span-4">
                            <label
                                htmlFor="calcularContenedorIsotanqueCot"
                                className="mb-2 block text-sm font-medium text-gray-700"
                            >
                                <span className="text-red-500">*</span> Asegurar contenedor isotanque:
                            </label>

                            <Select
                                className="select-md"
                                name="calcularContenedorIsotanqueCot"
                                onChange={(e) => setCalcularContenedorIsotanqueCot(Number(e.target.value))}
                                value={calcularContenedorIsotanqueCot}
                            >
                                <option value="-1">
                                    -Selecciona la suma-
                                </option>

                                <option value="25000">
                                    $25,000.00
                                </option>

                                <option value="50000">
                                    $50,000.00
                                </option>
                            </Select>

                            <span className="mt-1 block text-xs text-red-500">
                                {errorMessages.calcularContenedorIsotanqueCotErr}
                            </span>
                        </div>

                    </div>
                </div>
            )}

            {/* =========================================================
                NOTA Y FOOTER
            ========================================================= */}
            <ModalFooterActions
                onClose={onClose}
                isEdit={!!cotizacionToEdit}
            />

            </form>
            </div>
                                                      
            {/* ALERTAS DE ACCION */}
            <GlobalAlert />
        </>
    );
};
export default FormCotizacion;