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
import { tipoDataBeneficiario } from "@/app/(DashboardLayout)/catalogos/beneficiarios/type/type-beneficiario";
import { tipoDataCodigoPostal } from "@/app/(DashboardLayout)/types/codigo-postal/type-codigo-postal";
import { Icon } from '@iconify/react/dist/iconify.js';
import { useSessionStore } from "@/app/auth/context";
import clsx from "clsx";
import { tipoDataSeguro } from "../type/type-seguro";
import { tipoDataCliente } from "../../catalogos/clientes/type/type-cliente";
import { HiInformationCircle } from "react-icons/hi";
import { formatearComoPesos, formatToDate } from "@/app/api/globalFetcher";

interface CertificadoMercanciaFormProp{
    seguroDetalles?:Omit<tipoDataSeguro,'acciones'> | null;
    onClose:()=>void;
}

interface ErrorMessage {
    idProveedorCSErr: string;
    mercanciaCSErr: string;
    idMonedaCSErr: string;
    tipoCoberturaCSErr: string;
    cuotaAplicadaCSErr: string;
}
const errorMessage: ErrorMessage = {
    idProveedorCSErr: "",
    mercanciaCSErr: "",
    idMonedaCSErr: "",
    tipoCoberturaCSErr: "",
    cuotaAplicadaCSErr: "",
};

const FormCertificado:React.FC<CertificadoMercanciaFormProp> = ({onClose,seguroDetalles}) => {
    const {addCertificadoSeguro,getProveedores,proveedores,getMercancias,mercancias,getMonedas,monedas,getClienteCertificado,clienteCertificado,clearAlert,alert}=useSeguroStore();

    const [idSeguroCS,setIdSeguroCS]=useState(seguroDetalles?.idSeguro);
    //const [clienteCertificado,setClienteCertificado]=useState<tipoDataCliente | null>(null);
    const [idProveedorCS,setIdProveedorCS]=useState(-1);
    const [mercanciaCS,setMercanciaCS]=useState('');
    const [queryMercanciaCS, setQueryMercanciaCS] = useState<string>("");
    const [idMonedaCS,setIdMonedaCS]=useState(seguroDetalles?.idMonedaSeg || -1);
    const [tipoCoberturaCS,setTipoCoberturaCS]=useState(seguroDetalles?.seguroContratadoSeg);
    const [cuotaAplicadaCS,setCuotaAplicadaCS]=useState(seguroDetalles?.seguroContratadoSeg===1 ? clienteCertificado?.cuotaBasicaC : clienteCertificado?.cuotaTodoRiesgoC || 1);
    const [primaNetaCobradaCS,setPrimaNetaCobradaCS]=useState('');
    const [nomMonedaCalculo,setNomMonedaCalculo]=useState('');
    const [numRemolquesCalculo,setNumRemolquesCalculo]=useState(1);
    const [primaNetaMercanciaCalculo,setPrimaNetaMercanciaCalculo]=useState(1);
    const [valorMaxContenedorUno,setValorMaxContenedorUno]=useState(0);
    const [valorMaxContenedorDos,setValorMaxContenedorDos]=useState(0);
    const [primaNetaContenedorCalculo,setPrimaNetaContenedorCalculo]=useState(0);
    const [primaNetaAgenteCalculo,setPrimaNetaAgenteCalculo]=useState(0);
    const [primaNetaCobradaCalculo,setPrimaNetaCobradaCalculo]=useState(0);
    const [derechoCertificadoCalculo,setDerechoCertificadoCalculo]=useState(80);
    
    const [errorMessages, setErrorMessages] = useState(errorMessage);
    const {user}=useSessionStore();
    const userNew=JSON.parse(user);
    const tabsRef =useRef<TabsRef>(null);

    const filtermercanciaCS = useMemo(() => {
        if (!queryMercanciaCS) return mercancias;
        return mercancias.filter(p =>
            p.nomMercancia?.toUpperCase().includes(queryMercanciaCS.toUpperCase())
        );
    }, [queryMercanciaCS, mercancias]);

    const selectmercanciaCS = (valor:any) => {
        setMercanciaCS(valor);
        setQueryMercanciaCS(valor);
    }; 

    /* IMPRIMIMOS PANTALLA */
    const imprimirPantlla = () => {
        window.print();
    };

    const funcionEjecutarCalculo=()=>{
        //OBTENEMOS EL NOMBRE DE LA MONEDA UTILIZADA
        const monedaFound:any=monedas.find((moneda)=>(moneda.idMoneda===idMonedaCS));
        setNomMonedaCalculo(monedaFound.nomMoneda);

        //SACAMOS LA PRIMA NETA MERCANCIA
        const primaNetaMercancia = numRemolquesCalculo*Number(seguroDetalles?.costoEmbarqueSeg)*0.0028;

        primaNetaMercancia<500
            ? setPrimaNetaMercanciaCalculo(500)
            : setPrimaNetaMercanciaCalculo(Number(seguroDetalles?.costoEmbarqueSeg)*0.0028)

        //SACAMOS VALOR MAXIMO DE CONTENEDOR UNO
        //FALTA SACAR FORMULA

        //SACAMOS VALOR MAXIMO DE CONTENEDOR DOS
        //FALTA SACAR FORMULA

        //SACAMOS PRIMA NETA CONTENEDOR
        //LA SUMA DE LOS DOS CONTENEDORES AUNQUE SEA SEA POR OTRO DATO QUE NO TENEMOS

        //SACAMOS PRIMA NETA AGENTE
        const primaNetaAgente=primaNetaMercanciaCalculo //+ PRIMA NETA CONTENEDOR

        setPrimaNetaAgenteCalculo(primaNetaAgente);

        //SACAMOS LA PRIMA NETA COBRADA
        const primaNetaCobrada=Number(seguroDetalles?.costoEmbarqueSeg)*(Number(cuotaAplicadaCS)/100);
        setPrimaNetaCobradaCalculo(primaNetaCobrada)

        tabsRef.current?.setActiveTab(2);
    }

    const handleSubmitCalculo = () => {

        const error: ErrorMessage = {
            idProveedorCSErr: "",
            mercanciaCSErr: "",
            idMonedaCSErr: "",
            tipoCoberturaCSErr: "",
            cuotaAplicadaCSErr: "",
        };

        if (idProveedorCS===-1) {
            error.idProveedorCSErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!mercanciaCS){
            error.mercanciaCSErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (idMonedaCS===-1){
            error.idMonedaCSErr = "Campo obligatorio";
            setErrorMessages(error);
        } if (!cuotaAplicadaCS){
            error.cuotaAplicadaCSErr = "Campo obligatorio";
            setErrorMessages(error);
        } else{

            const sinError: ErrorMessage = {
                idProveedorCSErr: "",
                mercanciaCSErr: "",
                idMonedaCSErr: "",
                tipoCoberturaCSErr: "",
                cuotaAplicadaCSErr: "",
            };

            setErrorMessages(sinError);

            funcionEjecutarCalculo()

        }
    };

    const handleSubmitProcesar = async (e: React.FormEvent) => {
        e.preventDefault();
        e.stopPropagation();

        const formCertificado = {idSeguroCS,idProveedorCS,mercanciaCS,idMonedaCS,tipoCoberturaCS,cuotaAplicadaCS}
    
        await addCertificadoSeguro(formCertificado);
        
        onClose();
    };

    useEffect(()=>{
        //CARGAMOS LA LISTA DE REGISTROS 
        getProveedores();
        getMercancias();
        getMonedas();
        //getClienteCertificado(Number(seguroDetalles?.idClienteSeg));

        /* const clienteFound:any=clientes.find((cliente)=>(cliente.idCliente===seguroDetalles?.idClienteSeg));
        setClienteCertificado(clienteFound); */

    },[getProveedores,getMercancias,getMonedas]);

    /* useEffect(() => {
        //ACTIVAN LAS ALERTAS DE MENSAJES DE ACCION 
        if(alert){
        const timer=setTimeout(() => {
        clearAlert();
        }, 3000);
        return ()=> clearTimeout(timer);
        }
    }, [alert, clearAlert]); */

    return (
        <>
        <div>

            <Tabs aria-label="Tabs with underline" variant="underline" ref={tabsRef} >
        
                <Tabs.Item
                active
                title="Solicitud"
                icon={() => <Icon icon="ic:baseline-text-snippet" height={20} />}
                >


                    <div className="border-b-4 flex">
                        <div className="w-full">
                        <h3 className='text-lg mb-2'>Vista previa de la solicitud</h3>
                        </div>
                        <div>
                        <button 
                            onClick={() => imprimirPantlla()}
                            className="w-[30px] hover:text-primary"
                            title="Imprimir"
                        >
                            <Icon icon='ic:baseline-local-printshop' className="text-base me-1" width={30} />
                        </button>
                        </div>
                    </div>
        
                    {/* 
                        Div del cuerpo: utiliza flex-1 para ocupar el espacio restante 
                        dentro del contenedor flexbox principal. 
                        'overflow-y-auto' habilita el scroll vertical solo cuando el contenido excede su altura.
                    */}
                    <div className="flex-1 overflow-y-scroll pr-4 pl-4 h-full mt-5 pb-15 mb-15">
        
                        <div className="grid grid-cols-12 gap-6">
        
                        <div className="md:col-span-4 col-span-12">
                            <h6 className="text-base">Tipo de seguro:</h6>
                            <p className="text-sm ">{
                            seguroDetalles?.idTipoSeguroSeg===1 
                                ? 'DE CARGA'
                                : 'DE CONTENEDOR'
                            }</p>
                        </div>
        
                        <div className="md:col-span-4 col-span-12">
                            <h6 className="text-base">Fecha de cobertura:</h6>
                            <p className="text-sm ">{formatToDate(seguroDetalles?.fechaCoberturaSeg)}</p>
                        </div>
        
                        <div className="md:col-span-4 col-span-12">
                            <h6 className="text-base">Hora de cobertura:</h6>
                            <p className="text-sm ">{seguroDetalles?.horaCoberturaSeg}</p>
                        </div>
        
                        <div className="md:col-span-8 col-span-12">
                            <h6 className="text-base">No. guía de embarque / factura / bl / pedimento:</h6>
                            <p className="text-sm ">{seguroDetalles?.numGuiaSeg}</p>
                        </div>
        
                        <div className="md:col-span-4 col-span-12">
                            <h6 className="text-base">Referencia:</h6>
                            <p className="text-sm ">{
                            !seguroDetalles?.referenciaSeg
                                ? 'NO ESPECIFICADO'
                                : seguroDetalles?.referenciaSeg
                            }</p>
                        </div>
        
                        </div>
        
                        {/* TITULO */}
                        <div className="md:col-span-12 col-span-12 pb-2 pt-2">
                            <Alert
                                color="primary"
                                icon={HiInformationCircle}
                                className="rounded-md"
                                >
                                <span className="text-[20px] ">Asegurado y beneficiario</span>
                            </Alert>
                        </div>
        
                        <div className="grid grid-cols-12 gap-6">
        
                        <div className="md:col-span-12 col-span-12">
                            <h6 className="text-base">Asegurado:</h6>
                            <p className="text-sm ">{seguroDetalles?.nomAsegurado}</p>
                        </div>
        
                        <div className="md:col-span-6 col-span-12">
                            <h6 className="text-base">Beneficiario:</h6>
                            <p className="text-sm ">{seguroDetalles?.nomBeneficiario}</p>
                        </div>
        
                        <div className="md:col-span-6 col-span-12">
                            <h6 className="text-base">y/o:</h6>
                            <p className="text-sm ">{
                            !seguroDetalles?.nomBeneficiarioDosSeg
                                ? 'NO ESPECIFICADO'
                                : seguroDetalles?.nomBeneficiarioDosSeg
                            }</p>
                        </div>
        
                        <div className="md:col-span-2 col-span-12">
                            <h6 className="text-base">R.F.C.:</h6>
                            <p className="text-sm ">{seguroDetalles?.rfcB}</p>
                        </div>
        
                        <div className="md:col-span-2 col-span-12">
                            <h6 className="text-base">Código postal:</h6>
                            <p className="text-sm ">{seguroDetalles?.codigoPostalB}</p>
                        </div>
        
                        <div className="md:col-span-4 col-span-12">
                            <h6 className="text-base">Estado:</h6>
                            <p className="text-sm ">{seguroDetalles?.estadoB}</p>
                        </div>               
        
                        <div className="md:col-span-4 col-span-12">
                            <h6 className="text-base">Municipio:</h6>
                            <p className="text-sm ">{seguroDetalles?.municipioB}</p>
                        </div>
        
                        <div className="md:col-span-4 col-span-12">
                            <h6 className="text-base">Colonia:</h6>
                            <p className="text-sm ">{seguroDetalles?.coloniaB}</p>
                        </div>
        
                        <div className="md:col-span-4 col-span-12">
                            <h6 className="text-base">Calle:</h6>
                            <p className="text-sm ">{seguroDetalles?.calleB}</p>
                        </div>
        
                        <div className="md:col-span-2 col-span-12">
                            <h6 className="text-base">Número exterior:</h6>
                            <p className="text-sm ">{seguroDetalles?.numExteriorB}</p>
                        </div>
        
                        <div className="md:col-span-2 col-span-12">
                            <h6 className="text-base">Número interior:</h6>
                            <p className="text-sm ">{
                            !seguroDetalles?.numInteriorB
                                ? 'NO ESPECIFICADO'
                                : seguroDetalles?.numInteriorB
                            }</p>
                        </div>
        
                        </div>
        
                        {/* TITULO */}
                        <div className="md:col-span-12 col-span-12 pb-2 pt-2">
                            <Alert
                                color="primary"
                                icon={HiInformationCircle}
                                className="rounded-md"
                                >
                                <span className="text-[20px] ">Embarque</span>
                            </Alert>
                        </div>
        
                        <div className="grid grid-cols-12 gap-6">
        
                        <div className="md:col-span-6 col-span-12">
                            <h6 className="text-base">¿Es un doble remolque (carga full)?:</h6>
                            <p className="text-sm ">{
                            seguroDetalles?.remolqueFullSeg===1
                                ? 'SI'
                                : 'NO'
                            }</p>
                        </div>
        
                        <div className="md:col-span-6 col-span-12">
                            <h6 className="text-base">¿Además de la carga se asegura el contenedor?:</h6>
                            <p className="text-sm ">{
                            seguroDetalles?.aseguraContenedorSeg===1
                                ? 'SI'
                                : 'NO'
                            }</p>
                        </div>
        
                        </div>
        
                        {/* TITULO */}
                        <div className="md:col-span-12 col-span-12 pb-2 pt-2">
                            <Alert
                                color="primary"
                                icon={HiInformationCircle}
                                className="rounded-md"
                                >
                                <span className="text-[20px] ">Contenedores</span>
                            </Alert>
                        </div>
        
                        {/* <div className="grid grid-cols-12 gap-6">
        
                        {contenedoresSeguroMer.map((contenedorMercancia, index, arr) => 
        
                            ( <div key={`${index}`}>
                            <div className="md:col-span-1 col-span-12">
                                <h6 className="text-base">#:</h6>
                                <p className="text-sm ">{index}</p>
                            </div>
        
                            <div className="md:col-span-5 col-span-12">
                                <h6 className="text-base">Núm contenedor:</h6>
                                <p className="text-sm ">{contenedorMercancia?.numContenedorCSM}</p>
                            </div>
        
                            <div className="md:col-span-6 col-span-12">
                                <h6 className="text-base">Tipo:</h6>
                                <p className="text-sm ">{contenedorMercancia?.nomContenedor}</p>
                            </div>
                            </div> )
        
                        )}
        
                        </div> */}
        
        
                        {/* TITULO */}
                        <div className="md:col-span-12 col-span-12 pb-2 pt-2">
                            <Alert
                                color="primary"
                                icon={HiInformationCircle}
                                className="rounded-md"
                                >
                                <span className="text-[20px] ">Cajas</span>
                            </Alert>
                        </div>
        
                        {/* <div className="grid grid-cols-12 gap-6">
        
                        {cajasSeguroMer.map((cajaMercancia, index, arr) => 
        
                            ( <div key={`${index}`}>
                            <div className="md:col-span-1 col-span-12">
                                <h6 className="text-base">#:</h6>
                                <p className="text-sm ">{index}</p>
                            </div>
        
                            <div className="md:col-span-5 col-span-12">
                                <h6 className="text-base">Número:</h6>
                                <p className="text-sm ">{cajaMercancia?.numCajaCSM}</p>
                            </div>
        
                            <div className="md:col-span-6 col-span-12">
                                <h6 className="text-base">Tipo:</h6>
                                <p className="text-sm ">{cajaMercancia?.tipoCajaCSM}</p>
                            </div>
                            </div> )
        
                        )}
        
                        </div> */}
                        
                        <div className="grid grid-cols-12 gap-6">
        
                        <div className="md:col-span-2 col-span-12">
                            <h6 className="text-base">Medio de transporte:</h6>
                            <p className="text-sm ">{seguroDetalles?.nomTransporte}</p>
                        </div>
        
                        <div className="md:col-span-2 col-span-12">
                            <h6 className="text-base">Embarque:</h6>
                            <p className="text-sm ">{seguroDetalles?.nomEmbarque}</p>
                        </div>
        
                        <div className="md:col-span-2 col-span-12">
                            <h6 className="text-base">¿Cuenta con GPS?:</h6>
                            <p className="text-sm ">{
                            seguroDetalles?.tieneGpsSeg==1
                                ? 'SI'
                                : 'NO'
                            }</p>
                        </div>
        
                        <div className="md:col-span-6 col-span-12">
                            <h6 className="text-base">El traslado se efectúa por:</h6>
                            <p className="text-sm ">{
                            seguroDetalles?.nomTraslado
                            }</p>
                        </div>
        
                        <div className="md:col-span-3 col-span-12">
                            <h6 className="text-base">Origen del embarque:</h6>
                            <p className="text-sm ">{seguroDetalles?.paisOrigenSeg}</p>
                        </div>
        
                        <div className="md:col-span-4 col-span-12">
                            <h6 className="text-base">Tipo de mercancías:</h6>
                            <p className="text-sm ">{seguroDetalles?.mercanciaSeg}</p>
                        </div>
        
                        <div className="md:col-span-12 col-span-12">
                            <h6 className="text-base">Origen de cobertura:</h6>
                        </div>
        
                        <div className="md:col-span-4 col-span-12">
                            <h6 className="text-base">País::</h6>
                            <p className="text-sm ">{seguroDetalles?.paisOrigenCoberturaSeg}</p>
                        </div>
        
                        <div className="md:col-span-4 col-span-12">
                            <h6 className="text-base">Estado:</h6>
                            <p className="text-sm ">{seguroDetalles?.estadoOrigenCoberturaSeg}</p>
                        </div>
        
                        <div className="md:col-span-4 col-span-12">
                            <h6 className="text-base">Población, Municipio o Delegación:</h6>
                            <p className="text-sm ">{seguroDetalles?.municipioOrigenCoberturaSeg}</p>
                        </div>
        
                        <div className="md:col-span-12 col-span-12">
                            <h6 className="text-base">Destino final:</h6>
                        </div>
        
                        <div className="md:col-span-4 col-span-12">
                            <h6 className="text-base">País::</h6>
                            <p className="text-sm ">{seguroDetalles?.paisDestinoCoberturaSeg}</p>
                        </div>
        
                        <div className="md:col-span-4 col-span-12">
                            <h6 className="text-base">Estado:</h6>
                            <p className="text-sm ">{seguroDetalles?.estadoDestinoCoberturaSeg}</p>
                        </div>
        
                        <div className="md:col-span-4 col-span-12">
                            <h6 className="text-base">Población, Municipio o Delegación:</h6>
                            <p className="text-sm ">{seguroDetalles?.municipioDestinoCoberturaSeg}</p>
                        </div>
        
                        <div className="md:col-span-3 col-span-12">
                            <h6 className="text-base">Fecha tentativa de llegada:</h6>
                            <p className="text-sm ">{formatToDate(seguroDetalles?.fechaLlegadaSeg)}</p>
                        </div>
        
                        <div className="md:col-span-5 col-span-12">
                            <h6 className="text-base">Tipo de empaque:</h6>
                            <p className="text-sm ">{seguroDetalles?.nomEmpaque}</p>
                        </div>
        
                        <div className="md:col-span-2 col-span-12">
                            <h6 className="text-base">Moneda:</h6>
                            <p className="text-sm ">{seguroDetalles?.nomMoneda}</p>
                        </div>
        
                        <div className="md:col-span-2 col-span-12">
                            <h6 className="text-base">Valor del embarque:</h6>
                            <p className="text-sm ">{formatearComoPesos(Number(seguroDetalles?.costoEmbarqueSeg))}</p>
                        </div>
        
                        <div className="md:col-span-6 col-span-12">
                            <h6 className="text-base">¿Se trata de embarques usados, reconstruidos y/o de desperdicio?:</h6>
                            <p className="text-sm ">{
                            seguroDetalles?.estadoEmbarqueSeg==1
                                ? 'SI'
                                : 'NO'
                            }</p>
                        </div>
        
                        <div className="md:col-span-6 col-span-12">
                            <h6 className="text-base">¿El trayecto es continuación de viaje?:</h6>
                            <p className="text-sm ">{
                            seguroDetalles?.tieneGpsSeg==1
                                ? 'SI'
                                : 'NO'
                            }</p>
                        </div>
        
                        </div>
        
                        {/* TITULO */}
                        <div className="md:col-span-12 col-span-12 pb-2 pt-2">
                            <Alert
                                color="primary"
                                icon={HiInformationCircle}
                                className="rounded-md"
                                >
                                <span className="text-[20px] ">Linea de transportista</span>
                            </Alert>
                        </div>
        
                        <div className="grid grid-cols-12 gap-6">
        
                        <div className="md:col-span-4 col-span-12">
                            <h6 className="text-base">Nombre de la linea transportista:</h6>
                            <p className="text-sm ">{seguroDetalles?.nomLineaTransporteSeg}</p>
                        </div>
        
                        <div className="md:col-span-3 col-span-12">
                            <h6 className="text-base">Tipo de línea transportista:</h6>
                            <p className="text-sm ">{seguroDetalles?.nomLineaTransporte}</p>
                        </div>
        
                        <div className="md:col-span-3 col-span-12">
                            <h6 className="text-base">Tipo de vehículo:</h6>
                            <p className="text-sm ">{seguroDetalles?.nomVehiculo}</p>
                        </div>
        
                        <div className="md:col-span-2 col-span-12">
                            <h6 className="text-base">Placas:</h6>
                            <p className="text-sm ">{seguroDetalles?.placasSeg}</p>
                        </div>
        
                        <div className="md:col-span-2 col-span-12">
                            <h6 className="text-base">Marca:</h6>
                            <p className="text-sm ">{seguroDetalles?.marcaSeg}</p>
                        </div>
        
                        <div className="md:col-span-2 col-span-12">
                            <h6 className="text-base">Serie:</h6>
                            <p className="text-sm ">{seguroDetalles?.serieSeg}</p>
                        </div>
        
                        <div className="md:col-span-2 col-span-12">
                            <h6 className="text-base">Color:</h6>
                            <p className="text-sm ">{seguroDetalles?.colorSeg}</p>
                        </div>
        
                        <div className="md:col-span-2 col-span-12">
                            <h6 className="text-base">Modelo:</h6>
                            <p className="text-sm ">{seguroDetalles?.modeloSeg}</p>
                        </div>
        
                        <div className="md:col-span-2 col-span-12">
                            <h6 className="text-base">Motor:</h6>
                            <p className="text-sm ">{seguroDetalles?.motorSeg}</p>
                        </div>
        
                        <div className="md:col-span-12 col-span-12">
                            <h6 className="text-base">Nombre del chofer:</h6>
                            <p className="text-sm ">{seguroDetalles?.nomChoferSeg}</p>
                        </div>
        
                        <div className="md:col-span-12 col-span-12">
                            <h6 className="text-base">Observaciones:</h6>
                            <p className="text-sm ">{seguroDetalles?.observacionSeg}</p>
                        </div>
        
                        </div>
        
                        {/* TITULO */}
                        <div className="md:col-span-12 col-span-12 pb-2 pt-2">
                            <Alert
                                color="primary"
                                icon={HiInformationCircle}
                                className="rounded-md"
                                >
                                <span className="text-[20px] ">Datos de facturación</span>
                            </Alert>
                        </div>
        
                        <div className="grid grid-cols-12 gap-6">
        
                        <div className="md:col-span-5 col-span-12">
                            <h6 className="text-base">Razón social:</h6>
                            <p className="text-sm ">{seguroDetalles?.nomCliente}</p>
                        </div>
        
                        <div className="md:col-span-2 col-span-12">
                            <h6 className="text-base">R.F.C.:</h6>
                            <p className="text-sm ">{seguroDetalles?.rfcC}</p>
                        </div>
        
                        <div className="md:col-span-3 col-span-12">
                            <h6 className="text-base">Método de pago:</h6>
                            <p className="text-sm ">{seguroDetalles?.nomFormaPago}</p>
                        </div>
        
                        <div className="md:col-span-2 col-span-12">
                            <h6 className="text-base">Código postal:</h6>
                            <p className="text-sm ">{seguroDetalles?.codigoPostalC}</p>
                        </div>
        
                        <div className="md:col-span-4 col-span-12">
                            <h6 className="text-base">Estado:</h6>
                            <p className="text-sm ">{seguroDetalles?.estadoC}</p>
                        </div>
        
                        <div className="md:col-span-4 col-span-12">
                            <h6 className="text-base">Municipio:</h6>
                            <p className="text-sm ">{seguroDetalles?.municipioC}</p>
                        </div>
        
                        <div className="md:col-span-4 col-span-12">
                            <h6 className="text-base">Colonia:</h6>
                            <p className="text-sm ">{seguroDetalles?.coloniaC}</p>
                        </div>
        
                        <div className="md:col-span-4 col-span-12">
                            <h6 className="text-base">Calle:</h6>
                            <p className="text-sm ">{seguroDetalles?.calleC}</p>
                        </div>
        
                        <div className="md:col-span-2 col-span-12">
                            <h6 className="text-base">Núm exterior:</h6>
                            <p className="text-sm ">{seguroDetalles?.numExteriorC}</p>
                        </div>
        
                        <div className="md:col-span-2 col-span-12">
                            <h6 className="text-base">Núm interior:</h6>
                            <p className="text-sm ">{
                            !seguroDetalles?.numInteriorC
                                ? 'NO ESPECIFICADO'
                                : seguroDetalles?.numInteriorC
                            }</p>
                        </div>
        
                        <div className="md:col-span-4 col-span-12">
                            <h6 className="text-base">Correo electrónico:</h6>
                            <p className="text-sm ">{seguroDetalles?.correoC}</p>
                        </div>
        
                        </div>
                        
                    </div>
                    
                </Tabs.Item> 

                <Tabs.Item
                title="Calcular total a pagar"
                icon={() => <Icon icon="ic:round-calculate" height={20} />}
                >

                    <form >

                        <div className="grid grid-cols-12 gap-6">

                            <div className="md:col-span-12 col-span-12">
                                <label htmlFor="" className="mb-2 block capitalize text-black">
                                    <span className="text-red-500">*</span>Proveedor de seguros:
                                </label>
                                <Select
                                    id="idProveedorCS"
                                    className="select-md"
                                    name="idProveedorCS"
                                    onChange={(e)=>setIdProveedorCS(Number(e.target.value))}
                                    value={idProveedorCS}
                                >
                                    <option value="-1">-Selecciona un proveedor-</option>
                                    {proveedores.map((item) => [
                                        <option key={item.idProveedor+'prov'} value={item.idProveedor}>{item.nomProveedor}</option>
                                    ])}
                                </Select>
                                <span className="text-red-500">{errorMessages.idProveedorCSErr}</span>
                            </div>

                            <div className="md:col-span-12 col-span-12">
                                <label htmlFor="" className="mb-2 block capitalize text-black">
                                    <span className="text-red-500">*</span>Descripción de la mercancia segun tabla:
                                </label>
        
                                <div className="">
                                <Combobox
                                value={mercanciaCS}
                                onChange={(value) => setMercanciaCS(value || '')}
                                /* onClose={() => setQueryMercanciaCS("")} */
                                >
                                    <div className="relative">
                                        <ComboboxInput
                                        className={clsx(
                                            "w-full ui-form-control rounded-md p-2 text-black",
                                            "focus:outline-none focus:dark:ring-2 focus:dark:ring-white/25"
                                        )}
                                        displayValue={(mercancia: any) => mercancia || queryMercanciaCS}
                                        onChange={(event) => selectmercanciaCS(event.target.value.toUpperCase())}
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
                                        {filtermercanciaCS.map((mercancia) => (
                                        <ComboboxOption
                                            key={mercancia.idMercancia}
                                            value={mercancia.nomMercancia}
                                            className="group flex cursor-pointer ui-dropdown-item bg-hover dark:bg-hover hover:text-primary text-primary dark:text-primary data-[focus]:bg-hover data-[focus]:text-primary"
                                        >
                                            <Icon
                                            icon="solar:check-read-linear"
                                            className="invisible  group-data-[mercanciaCS]:visible"
                                            height={20}
                                            />
                                            <div className="text-sm text-ld hover:text-primary data-[focus]:text-primary">
                                            {mercancia.nomMercancia}
                                            </div>
                                        </ComboboxOption>
                                        ))}
                                    </ComboboxOptions>
                                    </Combobox>
                                </div>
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

                            <div className="md:col-span-12 col-span-12 text-black bg-amber-500 pt-3 pb-2">
                                <div className="flex justify-center">
                                    <p>El cliente asociado a la solicitud fue configurado con la cuota: </p>
                                    <label htmlFor="" className="block capitalize pl-2 ">
                                        {Number(clienteCertificado?.calculoCuotaBasica)===1 ? <b>Basica</b> : <b>Todo riesgo</b> }
                                    </label>
                                </div>
                                <div className="flex justify-center">
                                    <p>Cuota basica: </p>
                                    <label htmlFor="" className="block capitalize pl-2 ">
                                        <b>{clienteCertificado?.cuotaBasicaC}</b>
                                    </label>
                                </div>
                                <div className="flex justify-center">
                                    <p>Cuota todo riesgo: </p>
                                    <label htmlFor="" className="block capitalize pl-2 ">
                                        <b>{clienteCertificado?.cuotaTodoRiesgoC}</b>
                                    </label>
                                </div>
                                <div className="flex justify-center">
                                    <p>Cuota basica minima: </p>
                                    <label htmlFor="" className="block capitalize pl-2 ">
                                        <b>{clienteCertificado?.cuotaMinBasicaC}</b>
                                    </label>
                                </div>
                                <div className="flex justify-center">
                                    <p>Cuota todo riesgo minima: </p>
                                    <label htmlFor="" className="block capitalize pl-2 ">
                                        <b>{clienteCertificado?.cuotaMinTodoRiesgoC}</b>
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
                                    <div className="grid grid-cols-12 items-center gap-[1.875rem]">
                                    <div className="md:col-span-6 col-span-12  flex items-center gap-2">
                                        <Radio id="basica" name="tipoCoberturaCS" value="1" checked={tipoCoberturaCS===1} onChange={(e) => setTipoCoberturaCS(Number(e.target.value))}/>
                                        <Label htmlFor="basica">Basica</Label>
                                    </div>
                                    <div className="md:col-span-6 col-span-12  flex items-center gap-2">
                                        <Radio id="todoRiesgo" name="tipoCoberturaCS" value="2" checked={tipoCoberturaCS===2} onChange={(e) => setTipoCoberturaCS(Number(e.target.value))} />
                                        <Label htmlFor="todoRiesgo">Todo riesgo</Label>
                                    </div>
                                    </div>
                                <span className="text-red-500">{errorMessages.tipoCoberturaCSErr}</span>
                            </div> 

                            <div className="md:col-span-4 col-span-12">
                                <label htmlFor="" className="mb-2 block capitalize text-black">
                                    <span className="text-red-500">*</span>Cuota aplicada:
                                </label>
                                <TextInput
                                    name="cuotaAplicadaCS"
                                    className="form-control"
                                    type="number"
                                    onChange={(e)=>setCuotaAplicadaCS(e.target.value)}
                                    value={cuotaAplicadaCS || ''}
                                    maxLength={60}
                                    required
                                />
                                <span className="text-red-500">{errorMessages.cuotaAplicadaCSErr}</span>
                                <span className="text-red-500">{
                                    Number(seguroDetalles?.seguroContratadoSeg)===1 ? <b>Se autolleno con cuota Básica del cliente</b> : <b>Se autolleno con cuota Todo riesgo del cliente</b>
                                }</span>
                            </div>

                            <div className="md:col-span-3 col-span-12">
                                <label htmlFor="" className="mb-2 block capitalize text-black">
                                    <span className="text-red-500">*</span>Prima neta cobrada:
                                </label>
                                <TextInput
                                    name="primaNetaCobradaCS"
                                    className="form-control"
                                    type="number"
                                    onChange={(e)=>setPrimaNetaCobradaCS(e.target.value)}
                                    value={primaNetaCobradaCS}
                                    maxLength={60}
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

                        {/* TITULO */}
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
                            {tipoCoberturaCS==1
                                ? <p className="text-sm ">Riesgos Ordinarios de Transito ‐ Robo Total</p>
                                : <p className="text-sm ">Riesgos Ordinarios de Transito ‐ Robo Total ‐ Robo parcial ‐ Mojadura ‐ Manchas ‐ Oxidación ‐ Contaminación ‐ Rotura ‐ Derrame ‐ Bodega a Bodega ‐ Maniobras de Carga y Descarga ‐ Huelgas y Alborotos Populares</p>
                            }
                        </div>

                        {/* TITULO */}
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
                            {tipoCoberturaCS==1
                                ? <p className="text-sm ">R.O.T. 2% ‐ Robo 10% Sobre el Valor total del Embarque con mínimo de 60 D.S.M.G.V.D.F.</p>
                                : <p className="text-sm ">R.O.T. 2% ‐ Robo 10% ‐ Demás Riesgos 2% Sobre el Valor total del Embarque con mínimo de 60 D.S.M.G.V.D.F.</p>
                            }
                            
                        </div>

                        {/* TITULO */}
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

                        <div className="grid grid-cols-12 gap-6 pb-2 pt-2">

                            <div className="md:col-span-6 col-span-12 flex justify-between">
                                <div className="text-left">
                                    <h6 className="text-base">Moneda:</h6>
                                </div>
                                <div className="text-right">
                                    <p className="text-md text-black pt-1">{nomMonedaCalculo} </p>
                                </div>
                            </div>

                            <div className="md:col-span-6 col-span-12 flex justify-between">
                                <div className="text-left">
                                    <h6 className="text-base"></h6>
                                </div>
                                <div className="text-right">
                                    <p className="text-md text-black pt-1"></p>
                                </div>
                            </div>

                            <div className="md:col-span-6 col-span-12 flex justify-between">
                                <div className="text-left">
                                    <h6 className="text-base">No. de remolques:</h6>
                                </div>
                                <div className="text-right">
                                    <p className="text-md text-black pt-1">{numRemolquesCalculo} </p>
                                </div>
                            </div>

                            <div className="md:col-span-6 col-span-12 flex justify-between">
                                <div className="text-left">
                                    <h6 className="text-base"></h6>
                                </div>
                                <div className="text-right">
                                    <p className="text-md text-black pt-1"></p>
                                </div>
                            </div>

                            <div className="md:col-span-6 col-span-12 flex justify-between">
                                <div className="text-left">
                                    <h6 className="text-base">Valor del embarque:</h6>
                                </div>
                                <div className="text-right">
                                    <p className="text-md text-black pt-1">{formatearComoPesos(Number(seguroDetalles?.costoEmbarqueSeg))} </p>
                                </div>
                            </div>

                            <div className="md:col-span-6 col-span-12 flex justify-between">
                                <div className="text-left">
                                    <h6 className="text-base"></h6>
                                </div>
                                <div className="text-right">
                                    <p className="text-md text-black pt-1"></p>
                                </div>
                            </div>

                            <div className="md:col-span-6 col-span-12 flex justify-between">
                                <div className="text-left">
                                    <h6 className="text-base">Cuota de mercancia:</h6>
                                </div>
                                <div className="text-right">
                                    <p className="text-md text-black pt-1">0.28%</p>
                                </div>
                            </div>

                            <div className="md:col-span-6 col-span-12 flex justify-between">
                                <div className="text-left">
                                    <h6 className="text-base"></h6>
                                </div>
                                <div className="text-right">
                                    <p className="text-md text-black pt-1"></p>
                                </div>
                            </div>

                            <div className="md:col-span-6 col-span-12 flex justify-between">
                                <div className="text-left">
                                    <h6 className="text-base">Prima neta mercancia:</h6>
                                </div>
                                <div className="text-right">
                                    <p className="text-md text-black pt-1">{formatearComoPesos(primaNetaMercanciaCalculo)} </p>
                                </div>
                            </div>

                            <div className="md:col-span-6 col-span-12 flex justify-between">
                                <div className="text-left">
                                    <h6 className="text-base"></h6>
                                </div>
                                <div className="text-right">
                                    <p className="text-md text-black pt-1"></p>
                                </div>
                            </div>

                            <div className="md:col-span-6 col-span-12 flex justify-between">
                                <div className="text-left">
                                    <h6 className="text-base">Valor maximo del contenedor 1:</h6>
                                </div>
                                <div className="text-right">
                                    <p className="text-md text-black pt-1">{formatearComoPesos(Number(valorMaxContenedorUno))} </p>
                                </div>
                            </div>

                            <div className="md:col-span-6 col-span-12 flex justify-between">
                                <div className="text-left">
                                    <h6 className="text-base"></h6>
                                </div>
                                <div className="text-right">
                                    <p className="text-md text-black pt-1"></p>
                                </div>
                            </div>

                            <div className="md:col-span-6 col-span-12 flex justify-between">
                                <div className="text-left">
                                    <h6 className="text-base">Valor maximo del contenedor 2:</h6>
                                </div>
                                <div className="text-right">
                                    <p className="text-md text-black pt-1">{formatearComoPesos(Number(valorMaxContenedorDos))}</p>
                                </div>
                            </div>

                            <div className="md:col-span-6 col-span-12 flex justify-between">
                                <div className="text-left">
                                    <h6 className="text-base"></h6>
                                </div>
                                <div className="text-right">
                                    <p className="text-md text-black pt-1"></p>
                                </div>
                            </div>

                            <div className="md:col-span-6 col-span-12 flex justify-between">
                                <div className="text-left">
                                    <h6 className="text-base">Prima neta contenedor:</h6>
                                </div>
                                <div className="text-right">
                                    <p className="text-md text-black pt-1">{formatearComoPesos(primaNetaContenedorCalculo)} </p>
                                </div>
                            </div>                            

                            <div className="md:col-span-6 col-span-12 flex justify-between">
                                <div className="text-left">
                                    <h6 className="text-base"></h6>
                                </div>
                                <div className="text-right">
                                    <p className="text-md text-black pt-1"></p>
                                </div>
                            </div>

                            <div className="md:col-span-6 col-span-12 flex justify-between">
                                <div className="text-left">
                                    <h6 className="text-base">Prima neta agente:</h6>
                                </div>
                                <div className="text-right">
                                    <p className="text-md text-black pt-1">{formatearComoPesos(primaNetaAgenteCalculo)} </p>
                                </div>
                            </div>                           

                            <div className="md:col-span-6 col-span-12 flex justify-between">
                                <div className="text-left">
                                    <h6 className="text-base"></h6>
                                </div>
                                <div className="text-right">
                                    <p className="text-md text-black pt-1"></p>
                                </div>
                            </div>

                            <div className="md:col-span-6 col-span-12 flex justify-between">
                                <div className="text-left">
                                    <h6 className="text-base">Derecho de certificado:</h6>
                                </div>
                                <div className="text-right">
                                    <p className="text-md text-black pt-1">{formatearComoPesos(derechoCertificadoCalculo)} </p>
                                </div>
                            </div>  

                            <div className="md:col-span-2 col-span-12 flex justify-between">
                                <div className="text-left">
                                    <h6 className="text-base"></h6>
                                </div>
                                <div className="text-right">
                                    <p className="text-md text-black pt-1"></p>
                                </div>
                            </div>

                            <div className="md:col-span-4 col-span-12 flex justify-between">
                                <div className="text-left">
                                    <h6 className="text-base">Prima neta cobrada</h6>
                                </div>
                                <div className="text-right">
                                    <p className="text-md text-black pt-1">{
                                        primaNetaCobradaCS
                                            ? formatearComoPesos(Number(primaNetaCobradaCS))
                                            : formatearComoPesos(primaNetaCobradaCalculo)
                                    } </p>
                                </div>
                            </div>

                            <div className="md:col-span-6 col-span-12 flex justify-between border-b-2">
                                <div className="text-left">
                                    <h6 className="text-base">I.V.A. 16%:</h6>
                                </div>
                                <div className="text-right">
                                    <p className="text-md text-black pt-1">{formatearComoPesos((primaNetaAgenteCalculo+derechoCertificadoCalculo)*.16)} </p>
                                </div>
                            </div>
                            
                            <div className="md:col-span-6 col-span-12 flex justify-between border-b-2">
                                <div className="text-left">
                                    <h6 className="text-base"></h6>
                                </div>
                                <div className="text-right">
                                    <p className="text-md text-black pt-1">{
                                        primaNetaCobradaCS
                                            ? formatearComoPesos(Number(primaNetaCobradaCS)*.16)
                                            : formatearComoPesos(Number(primaNetaCobradaCalculo)*.16)
                                    } </p>
                                </div>
                            </div>

                            <div className="md:col-span-6 col-span-12 flex justify-between">
                                <div className="text-left">
                                    <h6 className="text-base">Prima total a pagar:</h6>
                                </div>
                                <div className="text-right">
                                    <p className="text-md text-black pt-1"><b> {formatearComoPesos(Number(primaNetaAgenteCalculo+derechoCertificadoCalculo+((primaNetaAgenteCalculo+derechoCertificadoCalculo)*.16)))} </b></p>
                                </div>
                            </div>

                            <div className="md:col-span-2 col-span-12 flex justify-between">
                                <div className="text-left">
                                    <h6 className="text-base">Cuota aplicada:</h6>
                                </div>
                            </div>

                            <div className="md:col-span-4 col-span-12 flex  justify-between">
                                <div className="md:col-span-8 col-span-12 text-left">
                                    <h6 className="text-base">{cuotaAplicadaCS+' %'} </h6>
                                </div>
                                <div className="md:col-span-4 col-span-12 text-right ml-5">
                                    <p className="text-md text-black pt-1"><b>{
                                        primaNetaCobradaCS
                                            ? formatearComoPesos(Number(primaNetaCobradaCS)+(Number(primaNetaCobradaCS)*.16))
                                            : formatearComoPesos(primaNetaCobradaCalculo+(Number(primaNetaCobradaCalculo)*.16))
                                    }</b></p>
                                </div>
                            </div>

                        </div>

                        <Modal.Footer className="p-0 pt-6">
                        <Button color={"primary"} className="bg-primary" type="submit">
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