"use client";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
    Modal,
    Button,
    TextInput,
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
} from "@headlessui/react";
import { useSeguroStore } from "../context";
import { Icon } from '@iconify/react/dist/iconify.js';
import clsx from "clsx";
import { tipoDataSeguro } from "../type/type-seguro";
import { HiInformationCircle } from "react-icons/hi";
import { formatearComoPesos } from "@/app/api/globalFetcher";
import VistaPreviaMercancia from './vista-previa-mercancia';
import { tipoDataCotizacion } from "../../cotizaciones/type/type-cotizacion";
import { useHomeStore } from "../../home/context";
import GlobalAlert from "@/hooks/globalAlert";
import { useEnfocarError } from "@/hooks/useEnfocarError";

interface CertificadoMercanciaFormProp {
    seguroDetalles?: Omit<tipoDataSeguro, 'acciones'> | null;
    onClose: () => void;
}

interface ErrorMessage {
    cuotaAplicadaClienteCSErr: string;
}
const errorMessage: ErrorMessage = {
    cuotaAplicadaClienteCSErr: "",
};

const FormCertificadoSafe: React.FC<CertificadoMercanciaFormProp> = ({ onClose, seguroDetalles }) => {
    const { addCertificadoSeguro, clienteDetalle, getCotizacionesMercancia, cotizacionesMercancia,getSeguroDetalle } = useSeguroStore();

    const { loading, empresa } = useHomeStore();

    const [cuotaAplicadaClienteCS, setCuotaAplicadaClienteCS] = useState(Number(clienteDetalle?.cuotaAsignadaC));

    //VARIABLES QUE SOLO SE INICIAN
    const [primaNetaCobradaForm, setPrimaNetaCobradaForm] = useState('');

    //VARIABLES A MANDAR AL ENDPOINT
    const idSeguroCS = Number(seguroDetalles?.idSeguro)
    const [subtotalClienteCalculo, setSubtotalClienteCalculo] = useState(0);
    const [ivaTotalClienteCalculo, setIvaTotalClienteCalculo] = useState(0);
    const [totalClienteCalculo, setTotalClienteCalculo] = useState(0);
    const [cotizacionCS, setCotizacionCS] = useState(0);
    const [isCuotaMinimaSeg, setIsCuotaMinimaSeg] = useState(false);

    const [cotizacionIniCS, setCotizacionIniCS] = useState<tipoDataCotizacion | null>(null);
    const [queryCotizacionCS, setQueryCotizacionCS] = useState<string>("");

    const [errorMessages, setErrorMessages] = useState(errorMessage);
    //AL HABER UN ERROR SE ENFOCA EL CAMPO PARA CORREGIRLO
    useEnfocarError(errorMessages);
    const tabsRef = useRef<TabsRef>(null);

    const filterCotizacionCS = useMemo(() => {
        if (!queryCotizacionCS) return cotizacionesMercancia;
        return cotizacionesMercancia.filter(p =>
            p.folioCot?.toUpperCase().includes(queryCotizacionCS.toUpperCase()) || p.nomClienteCot?.toUpperCase().includes(queryCotizacionCS.toUpperCase())
        );
    }, [queryCotizacionCS, cotizacionesMercancia]);

    const selectCotizacionCS = (valor: any) => {
        if (valor) {
            setCotizacionIniCS(valor);
            setCotizacionCS(valor.idCotizacion);
            setCuotaAplicadaClienteCS(Number(valor.cuotaSeguroCot))
        }
    };

    const funcionEjecutarCalculo = () => {

        let subtotalClienteCalculoVar: number = 0
        //SACAMOS LA PRIMA NETA COBRADA
        if (Number(primaNetaCobradaForm) === 0) {
            const primaNetaCobrada = Number(seguroDetalles?.costoMercanciaMxnSeg) * (Number(cuotaAplicadaClienteCS) / 100);

            const cuotaMinimaEsteCliente =
                Number(clienteDetalle.costoMinimoSafelinkC) > 0
                    ? Number(clienteDetalle.costoMinimoSafelinkC)
                    : Number(empresa?.costoMinimoCargaSafeSacE)

            const cuotaMin = Number(clienteDetalle.cuotaAsignadaC) * Number(seguroDetalles?.costoMercanciaMxnSeg)

            if (cuotaMin <= cuotaMinimaEsteCliente) {
                setIsCuotaMinimaSeg(true)
            } else {
                setIsCuotaMinimaSeg(false)
            }

            if (primaNetaCobrada > cuotaMinimaEsteCliente) {
                subtotalClienteCalculoVar = primaNetaCobrada
                setSubtotalClienteCalculo(primaNetaCobrada)
            } else {
                subtotalClienteCalculoVar = cuotaMinimaEsteCliente
                setSubtotalClienteCalculo(cuotaMinimaEsteCliente)
            }

            const cuotaAplicadaCliente = (Number(subtotalClienteCalculoVar) / Number(seguroDetalles?.costoMercanciaMxnSeg)) * 100

            setCuotaAplicadaClienteCS(Number(cuotaAplicadaCliente.toFixed(2)));

        } else if (Number(primaNetaCobradaForm) > 0) {

            const cuotaMinimaEsteCliente =
                Number(clienteDetalle.costoMinimoSafelinkC) > 0
                    ? Number(clienteDetalle.costoMinimoSafelinkC)
                    : Number(empresa?.costoMinimoCargaSafeSacE)

            const cuotaMin = Number(clienteDetalle.cuotaAsignadaC) * Number(seguroDetalles?.costoMercanciaMxnSeg)

            if (cuotaMin <= cuotaMinimaEsteCliente) {
                setIsCuotaMinimaSeg(true)
            } else {
                setIsCuotaMinimaSeg(false)
            }

            if (Number(primaNetaCobradaForm) > cuotaMinimaEsteCliente) {
                subtotalClienteCalculoVar = Number(primaNetaCobradaForm)
                setSubtotalClienteCalculo(Number(primaNetaCobradaForm))
            } else {
                subtotalClienteCalculoVar = cuotaMinimaEsteCliente
                setSubtotalClienteCalculo(cuotaMinimaEsteCliente)
            }

            const cuotaAplicadaCliente = (Number(subtotalClienteCalculoVar) / Number(seguroDetalles?.costoMercanciaMxnSeg)) * 100

            setCuotaAplicadaClienteCS(Number(cuotaAplicadaCliente.toFixed(2)));
        }

        const ivaSubtotalClienteCalculoVar = subtotalClienteCalculoVar * (Number(seguroDetalles?.ivaAsignadoSeg) / 100)
        setIvaTotalClienteCalculo(ivaSubtotalClienteCalculoVar)

        setTotalClienteCalculo(ivaSubtotalClienteCalculoVar + subtotalClienteCalculoVar)

        tabsRef.current?.setActiveTab(2);
    }

    const handleSubmitCalculo = () => {

        const error: ErrorMessage = {
            cuotaAplicadaClienteCSErr: "",
        };

        if (Number(cuotaAplicadaClienteCS) < 0) {
            error.cuotaAplicadaClienteCSErr = "La cuota no puede ser menos de 0";
            setErrorMessages(error);
        } else {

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

        const formCertificado = { idSeguroCS, subtotalClienteCalculo, ivaTotalClienteCalculo, totalClienteCalculo, cuotaAplicadaClienteCS, cotizacionCS, isCuotaMinimaSeg }

        await addCertificadoSeguro(formCertificado, 1);

        await getSeguroDetalle(idSeguroCS);

        onClose();
    };

    useEffect(() => {
        //CARGAMOS LA LISTA DE REGISTROS 
        getCotizacionesMercancia()

    }, []);

    const Fila = ({ label, value }: any) => (
        <div className="flex justify-between items-center">
            <span className="text-gray-600">
                {label}
            </span>

            <span className="font-medium text-gray-900">
                {value}
            </span>
        </div>
    );

    const FilaTotal = ({ label, value }: any) => (
        <div className="flex justify-between items-center">
            <span className="font-bold text-lg">
                {label}
            </span>

            <span className="font-bold text-xl text-green-700">
                {value}
            </span>
        </div>
    );

    if (!seguroDetalles) return;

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
                                            {filterCotizacionCS.map((cotizacionIniCS: any) => (
                                                <ComboboxOption
                                                    key={cotizacionIniCS.idCotizacion}
                                                    value={cotizacionIniCS}
                                                    className="group flex cursor-pointer gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 data-[focus]:bg-gray-50 data-[focus]:text-primary"
                                                >
                                                    <b>
                                                        {cotizacionIniCS.folioCot}
                                                    </b>
                                                    <span>
                                                        {cotizacionIniCS.nomClienteCot + ' - ' + cotizacionIniCS.cuotaSeguroCot}
                                                    </span>
                                                </ComboboxOption>
                                            ))}
                                        </ComboboxOptions>
                                    </Combobox>
                                </div>

                                <div className="md:col-span-12 col-span-12 rounded-xl border border-[rgb(244,114,36)] bg-amber-100 p-4 shadow-sm">
                                    {/* Encabezado */}
                                    <div className="mb-4 flex items-center gap-2 border-b border-[rgb(244,114,36)] pb-3">

                                        <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[rgb(244,114,36)] bg-amber-100">
                                            <Icon className="text-[rgb(244,114,36)] " icon={'tabler:alert-triangle-filled'} width={24} />
                                        </div>

                                        <div>
                                            <h3 className="text-base font-bold">
                                                El cliente asociado a la solicitud fue configurado con los siguientes datos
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
                                                CUOTA CONFIGURADA
                                            </p>

                                            <p className="mt-1 text-lg font-bold text-gray-700">
                                                {clienteDetalle?.cuotaAsignadaC ?? "N/A"}
                                            </p>
                                        </div>

                                        {/* Continuidad tránsito */}
                                        <div className="flex items-center justify-between rounded-lg border border-[rgb(244,114,36)] bg-white p-3">
                                            <p className="pr-3 text-sm font-medium text-gray-700">
                                                ¿EL EMBARQUE YA INICIO RECORRIDO?
                                                
                                            </p>

                                            <span
                                                className={`rounded-full px-3 py-1 text-xs font-bold ${Boolean(seguroDetalles?.isContinuidadTransitoSeg)
                                                        ? "bg-green-100 text-green-700"
                                                        : "bg-red-100 text-red-700"
                                                    }`}
                                            >
                                                {!Boolean(seguroDetalles?.isContinuidadTransitoSeg)
                                                    ? "SÍ"
                                                    : "NO"}
                                            </span>
                                        </div>

                                        {/* Carga sobredimensionada */}
                                        <div className="flex items-center justify-between rounded-lg border border-[rgb(244,114,36)] bg-white p-3">
                                            <p className="pr-3 text-sm font-medium text-gray-700">
                                                ¿LA MERCANCIA ES CARGA SOBREDIMENSIONADA?
                                            </p>

                                            <span
                                                className={`rounded-full px-3 py-1 text-xs font-bold ${!Boolean(seguroDetalles?.isCargaSobredimensionadaSeg)
                                                        ? "bg-green-100 text-green-700"
                                                        : "bg-red-100 text-red-700"
                                                    }`}
                                            >
                                                {Boolean(seguroDetalles?.isCargaSobredimensionadaSeg)
                                                    ? "SÍ"
                                                    : "NO"}
                                            </span>
                                        </div>

                                        {/* Mercancía usada */}
                                        <div className="flex items-center justify-between rounded-lg border border-[rgb(244,114,36)] bg-white p-3">
                                            <p className="pr-3 text-sm font-medium text-gray-700">
                                                ¿SE TRATA DE EMBARQUES USADOS, RECONSTRUIDOS Y/O DE DESPERDICION?
                                            </p>

                                            <span
                                                className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold ${!Boolean(seguroDetalles?.isMalEstadoMercanciaSeg)
                                                        ? "bg-green-100 text-green-700"
                                                        : "bg-red-100 text-red-700"
                                                    }`}
                                            >
                                                {Boolean(seguroDetalles?.isMalEstadoMercanciaSeg)
                                                    ? "SÍ"
                                                    : "NO"}
                                            </span>
                                        </div>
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
                                        onChange={(e) => setCuotaAplicadaClienteCS(Number(e.target.value))}
                                        value={cuotaAplicadaClienteCS || ''}
                                        maxLength={10}
                                    />
                                    <span className="text-red-500">{errorMessages.cuotaAplicadaClienteCSErr}</span>
                                    {/* <span className="text-red-500">{
                                    Number(clienteDetalle?.calculoCuotaBasica)===1 ? <b>Se autolleno con cuota Básica del cliente</b> : <b>Se autolleno con cuota Todo riesgo del cliente</b>
                                }</span> */}
                                </div>

                                <div className="md:col-span-3 col-span-12">
                                    <label htmlFor="" className="mb-2 block capitalize text-black">
                                        Prima neta cobrada:
                                    </label>
                                    <TextInput
                                        name="primaNetaCobradaForm"
                                        className="form-control"
                                        type="number"
                                        onChange={(e) => setPrimaNetaCobradaForm(e.target.value)}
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
                                                seguroDetalles?.idMonedaSeg != 1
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
                                                    Number(seguroDetalles?.subtotalProveedorSeg)
                                                )}
                                            />

                                            <Fila
                                                label="IVA (16%)"
                                                value={formatearComoPesos(
                                                    Number(seguroDetalles?.ivaTotalProveedorSeg)
                                                )}
                                            />

                                            <div className="border-t pt-3">
                                                <FilaTotal
                                                    label="Prima total a pagar"
                                                    value={formatearComoPesos(
                                                        Number(seguroDetalles?.totalProveedorSeg)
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
                                                    formatearComoPesos(subtotalClienteCalculo)
                                                }
                                            />

                                            <Fila
                                                label="IVA (16%)"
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
                                                            totalClienteCalculo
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
export default FormCertificadoSafe;