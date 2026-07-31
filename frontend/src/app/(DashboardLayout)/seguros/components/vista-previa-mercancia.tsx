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

interface SeguroVistaPreviaMercanciaProp{
    seguroDetalle?:Omit<tipoDataSeguro,'acciones'> | null;
    //onClose:()=>void;
}

const VistaPreviaMercancia:React.FC<SeguroVistaPreviaMercanciaProp> = ({seguroDetalle}) => {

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
                <span className="text-[20px] ">Embarque</span>
            </Alert>
        </div>

        <div className="grid grid-cols-12 gap-6">

        <div className="md:col-span-6 col-span-12">
            <h6 className="text-base">¿Es un doble remolque (carga full)?:</h6>
            <p className="text-sm ">{
            seguroDetalle?.remolqueFullSeg===1
                ? 'SI'
                : 'NO'
            }</p>
        </div>

        <div className="md:col-span-6 col-span-12">
            <h6 className="text-base">¿Además de la carga se asegura el contenedor?:</h6>
            <p className="text-sm ">{
            seguroDetalle?.aseguraContenedorSeg===1
                ? 'SI'
                : 'NO'
            }</p>
        </div>

        </div>

        {Number(seguroDetalle?.idCargaViajaSeg)>0
            ? <div className="md:col-span-12 col-span-12 pb-2 pt-2">
                    <Alert
                        color="primary"
                        icon={HiInformationCircle}
                        className="rounded-md"
                        >
                        <span className="text-[20px] ">Contenedores</span>
                    </Alert>
                </div>
            : null
        }

        {/* TITULO */}
        {seguroDetalle?.idCargaViajaSeg===1
            ? <>
                <div className="grid grid-cols-12 gap-6">

                    <div className="md:col-span-4 col-span-12">
                        <h6 className="text-base">Número contenedor uno:</h6>
                        <p className="text-sm ">{seguroDetalle?.numContenedorUnoSeg}</p>
                    </div>

                    <div className="md:col-span-8 col-span-12">
                        <h6 className="text-base">Tipo contenedor uno:</h6>
                        <p className="text-sm ">{seguroDetalle?.nomContenedorUno}</p>
                    </div>

                    {seguroDetalle.remolqueFullSeg===1
                        ? <>
                            <div className="md:col-span-4 col-span-12">
                                <h6 className="text-base">Número contenedor dos:</h6>
                                <p className="text-sm ">{seguroDetalle?.numContenedorDosSeg}</p>
                            </div>

                            <div className="md:col-span-8 col-span-12">
                                <h6 className="text-base">Tipo contenedor dos:</h6>
                                <p className="text-sm ">{seguroDetalle?.nomContenedorDos}</p>
                            </div>
                        </>
                        : null
                    }

                </div>
            </>
            : seguroDetalle?.idCargaViajaSeg===2
                ? <>
                    <div className="grid grid-cols-12 gap-6">

                        <div className="md:col-span-4 col-span-12">
                            <h6 className="text-base">Número caja seca:</h6>
                            <p className="text-sm ">{seguroDetalle?.numCajaSeg}</p>
                        </div>

                        <div className="md:col-span-8 col-span-12">
                            <h6 className="text-base">Tipo:</h6>
                            <p className="text-sm ">{
                                seguroDetalle?.idCargaViajaSeg===2
                                    ? 'CAJA SECA'
                                    : ''
                            }</p>
                        </div>

                    </div>
                </>
                : seguroDetalle?.idCargaViajaSeg===3
                    ? <>
                        <div className="grid grid-cols-12 gap-6">

                            <div className="md:col-span-4 col-span-12">
                                <h6 className="text-base">Número caja refrigerada:</h6>
                                <p className="text-sm ">{seguroDetalle?.numCajaSeg}</p>
                            </div>

                            <div className="md:col-span-8 col-span-12">
                                <h6 className="text-base">Tipo:</h6>
                                <p className="text-sm ">{
                                    seguroDetalle?.idCargaViajaSeg===3
                                        ? 'CAJA REFRIGERADA'
                                        : ''
                                }</p>
                            </div>

                        </div>
                    </>
                    : null
        }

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
        
        <div className="grid grid-cols-12 gap-6">

        <div className="md:col-span-2 col-span-12">
            <h6 className="text-base">Medio de transporte:</h6>
            <p className="text-sm ">{seguroDetalle?.nomTransporte}</p>
        </div>

        <div className="md:col-span-2 col-span-12">
            <h6 className="text-base">Embarque:</h6>
            <p className="text-sm ">{seguroDetalle?.nomEmbarque}</p>
        </div>

        <div className="md:col-span-2 col-span-12">
            <h6 className="text-base">¿Cuenta con GPS?:</h6>
            <p className="text-sm ">SI</p>
        </div>

        <div className="md:col-span-6 col-span-12">
            <h6 className="text-base">El traslado se efectúa por:</h6>
            <p className="text-sm ">{
            seguroDetalle?.nomTraslado
            }</p>
        </div>

        <div className="md:col-span-3 col-span-12">
            <h6 className="text-base">Origen del embarque:</h6>
            <p className="text-sm ">{seguroDetalle?.nomPaisOrigen}</p>
        </div>

        <div className="md:col-span-4 col-span-12">
            <h6 className="text-base">Tipo de mercancías:</h6>
            <p className="text-sm ">{seguroDetalle?.mercanciaSeg}</p>
        </div>

        <div className="md:col-span-12 col-span-12">
            <h6 className="text-base">Origen de cobertura:</h6>
        </div>

        <div className="md:col-span-4 col-span-12">
            <h6 className="text-base">País:</h6>
            <p className="text-sm ">{seguroDetalle?.nomPaisOrigenCobertura}</p>
        </div>

        <div className="md:col-span-4 col-span-12">
            <h6 className="text-base">Estado:</h6>
            <p className="text-sm ">{seguroDetalle?.nomEstadoOrigenCobertura}</p>
        </div>

        <div className="md:col-span-4 col-span-12">
            <h6 className="text-base">Población, Municipio o Delegación:</h6>
            <p className="text-sm ">{seguroDetalle?.municipioOrigenCoberturaSeg}</p>
        </div>

        <div className="md:col-span-12 col-span-12">
            <h6 className="text-base">Destino final:</h6>
        </div>

        <div className="md:col-span-4 col-span-12">
            <h6 className="text-base">País:</h6>
            <p className="text-sm ">{seguroDetalle?.nomPaisDestinoCobertura}</p>
        </div>

        <div className="md:col-span-4 col-span-12">
            <h6 className="text-base">Estado:</h6>
            <p className="text-sm ">{seguroDetalle?.nomEstadoDestinoCobertura}</p>
        </div>

        <div className="md:col-span-4 col-span-12">
            <h6 className="text-base">Población, Municipio o Delegación:</h6>
            <p className="text-sm ">{seguroDetalle?.municipioDestinoCoberturaSeg}</p>
        </div>        

        <div className="md:col-span-4 col-span-12">
            <h6 className="text-base">Ruta de viaje:</h6>
            <p className="text-sm ">{seguroDetalle?.rutaViajeSeg}</p>
        </div>

        <div className="md:col-span-3 col-span-12">
            <h6 className="text-base">Fecha tentativa de llegada:</h6>
            <p className="text-sm ">{formatToDate(seguroDetalle?.fechaLlegadaSeg)}</p>
        </div>

        <div className="md:col-span-5 col-span-12">
            <h6 className="text-base">Tipo de empaque:</h6>
            <p className="text-sm ">{seguroDetalle?.nomEmpaque}</p>
        </div>

        <div className="md:col-span-2 col-span-12">
            <h6 className="text-base">Moneda:</h6>
            <p className="text-sm ">{seguroDetalle?.nomMoneda}</p>
        </div>

        <div className="md:col-span-2 col-span-12">
            <h6 className="text-base">Valor del embarque:</h6>
            <p className="text-sm ">{formatearComoPesos(Number(seguroDetalle?.costoMercanciaMxnSeg))}</p>
        </div>

        <div className="md:col-span-6 col-span-12">
            <h6 className="text-base">¿Se trata de embarques usados, reconstruidos y/o de desperdicio?:</h6>
            <p className="text-sm ">{
            seguroDetalle?.estadoMercanciaSeg==1
                ? 'SI'
                : 'NO'
            }</p>
        </div>

        <div className="md:col-span-6 col-span-12">
            <h6 className="text-base">¿El trayecto es continuación de viaje?:</h6>
            <p className="text-sm ">{
            Number(seguroDetalle?.seguroContratadoSeg)<6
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
            <p className="text-sm ">{seguroDetalle?.nomLineaTransporteSeg}</p>
        </div>

        <div className="md:col-span-3 col-span-12">
            <h6 className="text-base">Tipo de línea transportista:</h6>
            <p className="text-sm ">{seguroDetalle?.nomLineaTransporte}</p>
        </div>

        <div className="md:col-span-3 col-span-12">
            <h6 className="text-base">Tipo de vehículo:</h6>
            <p className="text-sm ">{seguroDetalle?.nomVehiculo}</p>
        </div>

        <div className="md:col-span-2 col-span-12">
            <h6 className="text-base">Placas:</h6>
            <p className="text-sm ">{seguroDetalle?.placasSeg}</p>
        </div>

        <div className="md:col-span-2 col-span-12">
            <h6 className="text-base">Marca:</h6>
            <p className="text-sm ">{seguroDetalle?.marcaSeg}</p>
        </div>

        <div className="md:col-span-2 col-span-12">
            <h6 className="text-base">Serie:</h6>
            <p className="text-sm ">{seguroDetalle?.serieSeg}</p>
        </div>

        <div className="md:col-span-2 col-span-12">
            <h6 className="text-base">Color:</h6>
            <p className="text-sm ">{seguroDetalle?.colorSeg}</p>
        </div>

        <div className="md:col-span-2 col-span-12">
            <h6 className="text-base">Modelo:</h6>
            <p className="text-sm ">{seguroDetalle?.modeloSeg}</p>
        </div>

        <div className="md:col-span-2 col-span-12">
            <h6 className="text-base">Motor:</h6>
            <p className="text-sm ">{seguroDetalle?.motorSeg}</p>
        </div>

        <div className="md:col-span-12 col-span-12">
            <h6 className="text-base">Nombre del chofer:</h6>
            <p className="text-sm ">{seguroDetalle?.nomChoferSeg}</p>
        </div>

        <div className="md:col-span-12 col-span-12">
            <h6 className="text-base">Observaciones:</h6>
            <p className="text-sm ">{seguroDetalle?.observacionSeg}</p>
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
export default VistaPreviaMercancia;