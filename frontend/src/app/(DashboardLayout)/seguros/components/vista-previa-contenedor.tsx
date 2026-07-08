"use client";
import React from "react";
import {
  Alert,
} from "flowbite-react";
import {
  TransitionChild
} from "@headlessui/react";
import { HiInformationCircle } from "react-icons/hi";
import { tipoDataSeguro } from "../type/type-seguro";
import { Icon } from "@iconify/react/dist/iconify.js";
import { formatearComoPesos, formatToDate } from "@/app/api/globalFetcher";

interface SeguroVistaPreviaContenedorProp{
    seguroDetalle?:Omit<tipoDataSeguro,'acciones'> | null;
    //onClose:()=>void;
}

const VistaPreviaContenedor:React.FC<SeguroVistaPreviaContenedorProp> = ({seguroDetalle}) => {

/* IMPRIMIMOS PANTALLA */
  const imprimirPantlla = () => {
    window.print();
  };

  return (
    <>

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

    <div className="flex-1 overflow-y-scroll pr-4 pl-4 h-full mt-5 pb-15 mb-15">

        <div className="grid grid-cols-12 gap-6">

        <div className="md:col-span-4 col-span-12">
            <h6 className="text-base">Tipo de seguro:</h6>
            <p className="text-sm ">{
            seguroDetalle?.idTipoSolicitudSeg===1
                  ? 'DE CARGA'
                  : seguroDetalle?.idTipoSolicitudSeg===2
                    ? 'DE CONTENEDOR'
                    : seguroDetalle?.idTipoSolicitudSeg===18018
                      ? 'DE CONTENEDOR'
                      : 'DE CARGA'
            }</p>
        </div>

        <div className="md:col-span-4 col-span-12">
            <h6 className="text-base">Fecha de cobertura:</h6>
            <p className="text-sm ">{formatToDate(seguroDetalle?.fechaCoberturaSeg)}</p>
        </div>

        <div className="md:col-span-4 col-span-12">
            <h6 className="text-base">Hora de cobertura:</h6>
            <p className="text-sm ">{seguroDetalle?.horaCoberturaSeg}</p>
        </div>

        <div className="md:col-span-8 col-span-12">
            <h6 className="text-base">No. guía de embarque / factura / bl / pedimento:</h6>
            <p className="text-sm ">{seguroDetalle?.numGuiaSeg}</p>
        </div>

        <div className="md:col-span-4 col-span-12">
            <h6 className="text-base">Referencia:</h6>
            <p className="text-sm ">{
            !seguroDetalle?.referenciaSeg
                ? 'NO ESPECIFICADO'
                : seguroDetalle?.referenciaSeg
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
            <p className="text-sm ">{seguroDetalle?.nomAsegurado}</p>
        </div>

        <div className="md:col-span-6 col-span-12">
            <h6 className="text-base">Beneficiario:</h6>
            <p className="text-sm ">{seguroDetalle?.nomBeneficiario}</p>
        </div>

        <div className="md:col-span-6 col-span-12">
            <h6 className="text-base">y/o:</h6>
            <p className="text-sm ">{
            !seguroDetalle?.nomBeneficiarioDosSeg
                ? 'NO ESPECIFICADO'
                : seguroDetalle?.nomBeneficiarioDosSeg
            }</p>
        </div>

        <div className="md:col-span-2 col-span-12">
            <h6 className="text-base">R.F.C.:</h6>
            <p className="text-sm ">{seguroDetalle?.rfcB}</p>
        </div>

        <div className="md:col-span-2 col-span-12">
            <h6 className="text-base">Código postal:</h6>
            <p className="text-sm ">{seguroDetalle?.codigoPostalB}</p>
        </div>

        <div className="md:col-span-4 col-span-12">
            <h6 className="text-base">Estado:</h6>
            <p className="text-sm ">{seguroDetalle?.estadoB}</p>
        </div>               

        <div className="md:col-span-4 col-span-12">
            <h6 className="text-base">Municipio:</h6>
            <p className="text-sm ">{seguroDetalle?.municipioB}</p>
        </div>

        <div className="md:col-span-4 col-span-12">
            <h6 className="text-base">Colonia:</h6>
            <p className="text-sm ">{seguroDetalle?.coloniaB}</p>
        </div>

        <div className="md:col-span-4 col-span-12">
            <h6 className="text-base">Calle:</h6>
            <p className="text-sm ">{seguroDetalle?.calleB}</p>
        </div>

        <div className="md:col-span-2 col-span-12">
            <h6 className="text-base">Número exterior:</h6>
            <p className="text-sm ">{seguroDetalle?.numExteriorB}</p>
        </div>

        <div className="md:col-span-2 col-span-12">
            <h6 className="text-base">Número interior:</h6>
            <p className="text-sm ">{
            !seguroDetalle?.numInteriorB
                ? 'NO ESPECIFICADO'
                : seguroDetalle?.numInteriorB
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
                <span className="text-[20px] ">Datos del contenedor</span>
            </Alert>
        </div>
        
        <div className="grid grid-cols-12 gap-6">

        <div className="md:col-span-3 col-span-12">
            <h6 className="text-base">Número:</h6>
            <p className="text-sm ">{seguroDetalle?.numContenedorUnoSeg}</p>
        </div>

        <div className="md:col-span-5 col-span-12">
            <h6 className="text-base">Tipo:</h6>
            <p className="text-sm ">{seguroDetalle?.nomContenedorUno}</p>
        </div>

        <div className="md:col-span-4 col-span-12">
            <h6 className="text-base">Origen de coberura:</h6>
            <p className="text-sm ">{
            seguroDetalle?.nomEstadoOrigenCobertura+' - '+seguroDetalle?.municipioOrigenCoberturaSeg
            }</p>
        </div>

        <div className="md:col-span-4 col-span-12">
            <h6 className="text-base">Destino de cobertura:</h6>
            <p className="text-sm ">{
            seguroDetalle?.nomEstadoDestinoCobertura+' - '+seguroDetalle?.municipioDestinoCoberturaSeg
            }</p>
        </div>

        <div className="md:col-span-4 col-span-12">
            <h6 className="text-base">Medidas de seguridad:</h6>
            <p className="text-sm ">{seguroDetalle?.nomCarretera}</p>
        </div>

        <div className="md:col-span-4 col-span-12">
            <h6 className="text-base">Fecha tentativa de llegada:</h6>
            <p className="text-sm ">{formatToDate(seguroDetalle?.fechaLlegadaSeg)}</p>
        </div>

        <div className="md:col-span-12 col-span-12">
            <h6 className="text-base">Observaciones:</h6>
            <p className="text-sm ">{
            !seguroDetalle?.observacionSeg
                ? 'NO ESPECIFICADO'
                : seguroDetalle?.observacionSeg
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
                <span className="text-[20px] ">Datos de facturación</span>
            </Alert>
        </div>

        <div className="grid grid-cols-12 gap-6">

        <div className="md:col-span-5 col-span-12">
            <h6 className="text-base">Razón social:</h6>
            <p className="text-sm ">{seguroDetalle?.nomCliente}</p>
        </div>

        <div className="md:col-span-2 col-span-12">
            <h6 className="text-base">R.F.C.:</h6>
            <p className="text-sm ">{seguroDetalle?.rfcC}</p>
        </div>

        <div className="md:col-span-3 col-span-12">
            <h6 className="text-base">Método de pago:</h6>
            <p className="text-sm ">{seguroDetalle?.nomFormaPago}</p>
        </div>

        <div className="md:col-span-2 col-span-12">
            <h6 className="text-base">Código postal:</h6>
            <p className="text-sm ">{seguroDetalle?.codigoPostalDC}</p>
        </div>

        <div className="md:col-span-4 col-span-12">
            <h6 className="text-base">Estado:</h6>
            <p className="text-sm ">{seguroDetalle?.estadoDC}</p>
        </div>

        <div className="md:col-span-4 col-span-12">
            <h6 className="text-base">Municipio:</h6>
            <p className="text-sm ">{seguroDetalle?.municipioDC}</p>
        </div>

        <div className="md:col-span-4 col-span-12">
            <h6 className="text-base">Colonia:</h6>
            <p className="text-sm ">{seguroDetalle?.coloniaDC}</p>
        </div>

        <div className="md:col-span-4 col-span-12">
            <h6 className="text-base">Calle:</h6>
            <p className="text-sm ">{seguroDetalle?.calleDC}</p>
        </div>

        <div className="md:col-span-2 col-span-12">
            <h6 className="text-base">Núm exterior:</h6>
            <p className="text-sm ">{seguroDetalle?.numExteriorDC}</p>
        </div>

        <div className="md:col-span-2 col-span-12">
            <h6 className="text-base">Núm interior:</h6>
            <p className="text-sm ">{
            !seguroDetalle?.numInteriorDC
                ? 'NO ESPECIFICADO'
                : seguroDetalle?.numInteriorDC
            }</p>
        </div>

        <div className="md:col-span-4 col-span-12">
            <h6 className="text-base">Correo electrónico:</h6>
            <p className="text-sm ">{seguroDetalle?.correoC}</p>
        </div>

        </div>

        {/* TITULO */}
        <div className="md:col-span-12 col-span-12 pb-2 pt-2">
            <Alert
                color="primary"
                icon={HiInformationCircle}
                className="rounded-md"
                >
                <span className="text-[20px] ">FIN DE VISTA PREVIA</span>
            </Alert>
        </div>
        
    </div>
            
    </>
  );
};
export default VistaPreviaContenedor;