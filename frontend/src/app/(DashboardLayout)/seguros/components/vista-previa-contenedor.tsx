"use client";

import React from "react";
import { Icon } from "@iconify/react/dist/iconify.js";
import { formatearComoPesos, formatToDate } from "@/app/api/globalFetcher";
import { tipoDataSeguro } from "../type/type-seguro";

interface SeguroVistaPreviaContenedorProp {
    seguroDetalle?: Omit<tipoDataSeguro, "acciones"> | null;
}

/* =========================================================
   CAMPO
========================================================= */

const Campo = ({
    label,
    value,
    className = "",
}: {
    label: string;
    value: React.ReactNode;
    className?: string;
}) => (
    <div className={`${className} col-span-12`}>

        <div className="rounded-lg border border-gray-200 bg-gray-50 px-4 py-3">

            <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-gray-500">
                {label}
            </p>

            <p className="break-words text-sm font-medium text-gray-800">
                {value !== null &&
                value !== undefined &&
                value !== ""
                    ? value
                    : "NO ESPECIFICADO"}
            </p>

        </div>

    </div>
);


/* =========================================================
   SECCIÓN
========================================================= */

const Seccion = ({
    icon,
    title,
    children,
}: {
    icon: string;
    title: string;
    children: React.ReactNode;
}) => (
    <section className="mb-7 print:mb-5">

        <div className="mb-4 flex items-center gap-3 border-b border-gray-200 pb-2">

            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100 print:bg-gray-100 print:text-gray-700">

                <Icon
                    className="text-[rgb(244,114,36)] "
                    icon={icon}
                    width={18}
                />

            </div>

            <h3 className="text-sm font-bold uppercase tracking-wide text-gray-800">
                {title}
            </h3>

        </div>

        {children}

    </section>
);


/* =========================================================
   COMPONENTE
========================================================= */

const VistaPreviaContenedor: React.FC<
    SeguroVistaPreviaContenedorProp
> = ({ seguroDetalle }) => {

    /* =====================================================
       IMPRIMIR
    ===================================================== */

    const imprimirPantalla = () => {
        window.print();
    };


    return (
        <div className="flex h-full flex-col p-4">

            {/* =================================================
                HEADER
            ================================================= */}

            <div className="shrink-0 border-b border-gray-200 pb-4 print:hidden">

                <div className="flex items-center justify-between">

                    <div>

                        <h2 className="text-xl font-semibold text-gray-800">
                            Vista previa de la solicitud
                        </h2>

                        <p className="mt-1 text-sm text-gray-500">
                            Solicitud de seguro de contenedor
                        </p>

                    </div>


                    <button
                        type="button"
                        onClick={imprimirPantalla}
                        title="Imprimir / Guardar PDF"
                        className="
                            flex
                            h-10
                            w-10
                            items-center
                            justify-center
                            rounded-lg
                            border
                            border-gray-200
                            bg-white
                            text-gray-600
                            transition
                            hover:border-[rgb(244,114,36)]
                            hover:bg-amber-100
                            hover:text-[rgb(244,114,36)]
                        "
                    >

                        <Icon
                            icon="ic:baseline-local-printshop"
                            width={22}
                        />

                    </button>

                </div>

            </div>


            {/* =================================================
                CONTENIDO
            ================================================= */}

            <div
                id="vista-previa-contenedor"
                className="
                    flex-1
                    overflow-y-auto
                    px-1
                    py-6
                    print:overflow-visible
                    print:px-0
                    print:py-0
                "
            >

                {/* =================================================
                    ENCABEZADO PARA PDF
                ================================================= */}

                <div className="mb-8 hidden print:block">

                    <div className="flex items-start justify-between border-b-2 border-gray-800 pb-4">

                        <div>

                            <h1 className="text-2xl font-bold text-gray-900">
                                SOLICITUD DE SEGURO
                            </h1>

                            <p className="mt-1 text-sm text-gray-600">
                                Seguro de contenedor
                            </p>

                        </div>


                        <div className="text-right">

                            <p className="text-xs uppercase text-gray-500">
                                Tipo de seguro
                            </p>

                            <p className="text-sm font-bold text-gray-900">
                                DE CONTENEDOR
                            </p>

                        </div>

                    </div>

                </div>


                {/* =================================================
                    INFORMACIÓN DE LA SOLICITUD
                ================================================= */}

                <Seccion
                    icon="solar:document-text-outline"
                    title="Información de la solicitud"
                >

                    <div className="grid grid-cols-12 gap-6">

                        <Campo
                            label="Tipo de seguro"
                            value='DE CONTENEDOR'
                            className="md:col-span-3"
                        />

                        <Campo
                            label="Fecha de cobertura"
                            value={formatToDate(
                                seguroDetalle?.fechaCoberturaSeg
                            )}
                            className="md:col-span-3"
                        />

                        <Campo
                            label="Hora de cobertura"
                            value={seguroDetalle?.horaCoberturaSeg}
                            className="md:col-span-3"
                        />

                        <Campo
                            label="Fecha tentativa de llegada"
                            value={formatToDate(
                                seguroDetalle?.fechaLlegadaSeg
                            )}
                            className="md:col-span-3"
                        />

                        <Campo
                            label="No. guía / factura / BL / pedimento"
                            value={seguroDetalle?.numGuiaSeg}
                            className="md:col-span-12"
                        />

                    </div>

                </Seccion>


                {/* =================================================
                    ASEGURADO Y BENEFICIARIO
                ================================================= */}

                <Seccion
                    icon="solar:user-id-outline"
                    title="Datos del beneficiario"
                >

                    <div className="grid grid-cols-12 gap-6">

                        <Campo
                            label="Beneficiario"
                            value={seguroDetalle?.nomBeneficiario}
                            className="md:col-span-6"
                        />

                        <Campo
                            label="Y/o"
                            value={
                                seguroDetalle?.nomBeneficiarioDosSeg ||
                                'NO ESPECIFICADO'
                            }
                            className="md:col-span-6"
                        />

                        <Campo
                            label="RFC"
                            value={seguroDetalle?.rfcB}
                            className="md:col-span-2"
                        />

                        <Campo
                            label="Código postal"
                            value={seguroDetalle?.codigoPostalB}
                            className="md:col-span-2"
                        />

                        <Campo
                            label="Estado"
                            value={seguroDetalle?.estadoB}
                            className="md:col-span-4"
                        />

                        <Campo
                            label="Municipio"
                            value={seguroDetalle?.municipioB}
                            className="md:col-span-4"
                        />

                        <Campo
                            label="Colonia"
                            value={seguroDetalle?.coloniaB}
                            className="md:col-span-6"
                        />

                        <Campo
                            label="Calle"
                            value={seguroDetalle?.calleB}
                            className="md:col-span-6"
                        />

                        <Campo
                            label="Número exterior"
                            value={seguroDetalle?.numExteriorB}
                            className="md:col-span-6"
                        />

                        <Campo
                            label="Número interior"
                            value={
                                seguroDetalle?.numInteriorB
                            }
                            className="md:col-span-4"
                        />

                    </div>

                </Seccion>


                {/* =================================================
                    DATOS DEL CONTENEDOR
                ================================================= */}

                <Seccion
                    icon="solar:box-outline"
                    title="Datos del contenedor"
                >

                    <div className="grid grid-cols-12 gap-6">

                        <Campo
                            label="Tipo de contenedor"
                            value={
                                seguroDetalle?.idTipoContenedorUnoSeg===1 
                                    ? 'SECO'
                                    : seguroDetalle?.idTipoContenedorUnoSeg===4
                                        ? 'REFIGERADO'
                                        : 'ISOTANQUE'
                            }
                            className="md:col-span-3"
                        />

                        <Campo
                            label="Número contenedor"
                            value={seguroDetalle?.numContenedorUnoSeg}
                            className="md:col-span-3"
                        />

                        <Campo
                            label='Tamaño contenedor'
                            value={seguroDetalle?.nomTamanoContenedorUno}
                            className="md:col-span-3"
                        />

                        <Campo
                            label='Suma asegurada contenedor'
                            value={
                                Number(seguroDetalle?.idEstatusSeg)<2
                                ? formatearComoPesos(Number(seguroDetalle?.sumaAseguradaContenedorUnoSeg)*Number(seguroDetalle?.tipoCambioMxnSeg))
                                : formatearComoPesos(Number(seguroDetalle?.sumaAseguradaContenedorUnoSeg))
                                
                            }
                            className="md:col-span-3"
                        />

                        <Campo
                            label="Medio de transporte"
                            value={seguroDetalle?.nomTransporte}
                            className="md:col-span-3"
                        />

                        <Campo
                            label="Nombre del buque"
                            value={seguroDetalle?.nomBuque}
                            className="md:col-span-3"
                        />

                        <Campo
                            label="Número de viaje"
                            value={seguroDetalle?.numViajeBuqueSeg}
                            className="md:col-span-3"
                        />

                        <Campo
                            label="Medidas de seguridad"
                            value={seguroDetalle?.nomCarretera}
                            className="md:col-span-3"
                        />

                        <Campo
                            label="Ubicación de los bienes al momento de la solicitud"
                            value={
                                seguroDetalle?.nomUbicacionBien
                            }
                            className="md:col-span-5"
                        />
                        
                        <Campo
                            label="Puerto / Aeropuerto carga"
                            value={
                                seguroDetalle?.nomPuertoCarga
                            }
                            className="md:col-span-3"
                        />
                        
                        <Campo
                            label="Puerto / Aeropuerto descarga"
                            value={
                                seguroDetalle?.nomPuertoDescarga
                            }
                            className="md:col-span-4"
                        />

                        <Campo
                            label="Observaciones"
                            value={
                                seguroDetalle?.observacionSeg
                            }
                            className="md:col-span-12"
                        />

                    </div>

                </Seccion>

                {/* =================================================
                    RUTA DE COBERTURA
                ================================================= */}

                <Seccion
                    icon="solar:map-point-outline"
                    title="Ubicaciones del viaje"
                >

                    <div className="grid grid-cols-12 gap-6">

                        {/* ORIGEN */}
                        <div className="md:col-span-12 col-span-12">
                            <h4 className="mt-3 text-xs font-bold uppercase tracking-wide text-gray-600">
                                Origen de cobertura
                            </h4>
                        </div>

                        <Campo
                            label="País"
                            value={seguroDetalle?.nomPaisOrigenCobertura}
                            className="md:col-span-4"
                        />

                        <Campo
                            label="Estado"
                            value={seguroDetalle?.nomEstadoOrigenCobertura}
                            className="md:col-span-4"
                        />

                        <Campo
                            label="Población / Municipio / Delegación"
                            value={
                                seguroDetalle?.municipioOrigenCoberturaSeg
                            }
                            className="md:col-span-4"
                        />


                        {/* DESTINO */}
                        <div className="md:col-span-12 col-span-12">
                            <h4 className="mt-3 text-xs font-bold uppercase tracking-wide text-gray-600">
                                Destino de cobertura
                            </h4>
                        </div>

                        <Campo
                            label="País"
                            value={seguroDetalle?.nomPaisDestinoCobertura}
                            className="md:col-span-4"
                        />

                        <Campo
                            label="Estado"
                            value={seguroDetalle?.nomEstadoDestinoCobertura}
                            className="md:col-span-4"
                        />

                        <Campo
                            label="Población / Municipio / Delegación"
                            value={
                                seguroDetalle?.municipioDestinoCoberturaSeg
                            }
                            className="md:col-span-4"
                        />

                        {/* REDONDO */}
                        {
                            Boolean(seguroDetalle?.isRedondoSeg)
                            && <>
                                <div className="md:col-span-12 col-span-12">
                                    <h4 className="mt-3 text-xs font-bold uppercase tracking-wide text-gray-600">
                                        Destino de cobertura redondo
                                    </h4>
                                </div>

                                <Campo
                                    label="País"
                                    value={seguroDetalle?.nomPaisDestinoRedondo}
                                    className="md:col-span-4"
                                />

                                <Campo
                                    label="Estado"
                                    value={seguroDetalle?.nomEstadoDestinoRedondo}
                                    className="md:col-span-4"
                                />

                                <Campo
                                    label="Población / Municipio / Delegación"
                                    value={
                                        seguroDetalle?.municipioDestinoRedondoSeg
                                    }
                                    className="md:col-span-4"
                                />
                            </>
                        }

                        <Campo
                            label="Ruta del viaje"
                            value={
                                seguroDetalle?.rutaViajeSeg
                            }
                            className="md:col-span-12"
                        />

                    </div>

                </Seccion>

                {/* =================================================
                    DATOS DE FACTURACIÓN
                ================================================= */}

                <Seccion
                    icon="solar:bill-list-outline"
                    title="Datos de facturación"
                >

                    <div className="grid grid-cols-12 gap-6">

                        <Campo
                            label="Razón social"
                            value={seguroDetalle?.nomCliente}
                            className="md:col-span-8"
                        />

                        <Campo
                            label="RFC"
                            value={seguroDetalle?.rfcC}
                            className="md:col-span-4"
                        />

                        <Campo
                            label="Método de pago"
                            value={seguroDetalle?.nomFormaPago}
                            className="md:col-span-6"
                        />

                        <Campo
                            label="Código postal"
                            value={seguroDetalle?.codigoPostalDC}
                            className="md:col-span-2"
                        />

                        <Campo
                            label="Estado"
                            value={seguroDetalle?.estadoDC}
                            className="md:col-span-4"
                        />

                        <Campo
                            label="Municipio"
                            value={seguroDetalle?.municipioDC}
                            className="md:col-span-4"
                        />

                        <Campo
                            label="Colonia"
                            value={seguroDetalle?.coloniaDC}
                            className="md:col-span-4"
                        />

                        <Campo
                            label="Calle"
                            value={seguroDetalle?.calleDC}
                            className="md:col-span-4"
                        />

                        <Campo
                            label="Número exterior"
                            value={seguroDetalle?.numExteriorDC}
                            className="md:col-span-4"
                        />

                        <Campo
                            label="Número interior"
                            value={
                                seguroDetalle?.numInteriorDC ||
                                'NO ESPECIFICADO'
                            }
                            className="md:col-span-3"
                        />

                        <Campo
                            label="Correo electrónico"
                            value={seguroDetalle?.correoC}
                            className="md:col-span-5"
                        />

                    </div>

                </Seccion>

                {/* ================= TERMINOS Y CONDICIONES ================= */}

                {
                    seguroDetalle?.textoDefaultSafelinkSeg && (

                        <Seccion
                            icon="solar:documents-minimalistic-linear"
                            title="Términos y condiciones de la poliza"
                        >

                            <div className="grid grid-cols-12 gap-6">

                                {
                                    seguroDetalle?.condicionObligatoriaSafelinkSeg && (
                                      <Campo
                                            label="Condición obligatoria"
                                            value={seguroDetalle?.condicionObligatoriaSafelinkSeg}
                                            className="md:col-span-12"
                                        />  
                                    )
                                }

                                {
                                    seguroDetalle?.transporteBuqueSafelinkSeg && (
                                        <Campo
                                            label="Transporte en buque"
                                            value={seguroDetalle?.transporteBuqueSafelinkSeg}
                                            className="md:col-span-12"
                                        />
                                    )
                                }
                                
                                {
                                    seguroDetalle?.rutasProgramadasSafelinkSeg && (
                                        <Campo
                                            label="Rutas programadas"
                                            value={seguroDetalle?.rutasProgramadasSafelinkSeg}
                                            className="md:col-span-12"
                                        />
                                    )
                                }
                                
                                {
                                    seguroDetalle?.caminosCuotaSafelinkSeg && (
                                        <Campo
                                            label="Caminos cuota"
                                            value={seguroDetalle?.caminosCuotaSafelinkSeg}
                                            className="md:col-span-12"
                                        />
                                    )
                                }

                                {
                                    seguroDetalle?.telefonosCelularesSafelinkSeg && (
                                        <Campo
                                            label="Teléfonos / celulares"
                                            value={seguroDetalle?.telefonosCelularesSafelinkSeg}
                                            className="md:col-span-12"
                                        />
                                    )
                                }
                                
                                {
                                    seguroDetalle?.sellosCandadosSafelinkSeg && (
                                        <Campo
                                            label="Sellos / Candados"
                                            value={seguroDetalle?.sellosCandadosSafelinkSeg}
                                            className="md:col-span-12"
                                        />
                                    )
                                }
                                
                                {
                                    seguroDetalle?.revisionExhaustivaSafelinkSeg && (

                                        <Campo
                                            label="Revición exhaustiva"
                                            value={seguroDetalle?.revisionExhaustivaSafelinkSeg}
                                            className="md:col-span-12"
                                        />

                                    )
                                }

                                {
                                    seguroDetalle?.dimensionesCapacidadSafelinkSeg && (
                                        <Campo
                                            label="Dimensiones"
                                            value={seguroDetalle?.dimensionesCapacidadSafelinkSeg}
                                            className="md:col-span-12"
                                        />
                                    )
                                }

                                {
                                    seguroDetalle?.estadiaSafelinkSeg && (
                                        <Campo
                                            label="Estadia"
                                            value={seguroDetalle?.estadiaSafelinkSeg}
                                            className="md:col-span-12"
                                        />
                                    )
                                }
                                
                                {
                                    seguroDetalle?.sistemasMonitoreoSafelinkSeg && (
                                        <Campo
                                            label="Sistema de monitoreo"
                                            value={seguroDetalle?.sistemasMonitoreoSafelinkSeg}
                                            className="md:col-span-12"
                                        />
                                    )
                                }

                                {
                                    seguroDetalle?.monitoreoGpsSafelinkSeg && (
                                        <Campo
                                            label="Monitoreo GPS"
                                            value={seguroDetalle?.monitoreoGpsSafelinkSeg}
                                            className="md:col-span-12"
                                        />
                                    )
                                }                                

                                {
                                    seguroDetalle?.textoDefaultSafelinkSeg && (
                                        <Campo
                                            label="NOTA:"
                                            value={seguroDetalle?.textoDefaultSafelinkSeg}
                                            className="md:col-span-12"
                                        />
                                    )
                                } 

                            </div>


                        </Seccion>

                    )
                }

                {/* =================================================
                    FIN
                ================================================= */}

                <div className="mt-10 border-t border-gray-300 pt-4 text-center">

                    <p className="text-xs font-semibold uppercase tracking-widest text-gray-500">
                        Fin de la vista previa
                    </p>

                </div>

            </div>

        </div>
    );
};

export default VistaPreviaContenedor;

