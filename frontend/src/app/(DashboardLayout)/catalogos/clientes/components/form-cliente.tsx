"use client";
import React, { useEffect, useMemo, useState } from "react";
import {
    Modal,
    Button,
    TextInput,
    Label,
    Select,
    Alert,
    Checkbox,
    Radio,
} from "flowbite-react";
import {
    Combobox,
    ComboboxButton,
    ComboboxInput,
    ComboboxOption,
    ComboboxOptions,
    RadioGroup
} from "@headlessui/react";
import { useClienteStore } from "../context";
import { tipoDataCliente } from "../type/type-cliente";
import { Icon } from "@iconify/react/dist/iconify.js";
import FormClienteBase from "../../cliente-base/components/form-cliente-base";
import { useSessionStore } from "@/app/auth/context";
import clsx from "clsx";
import { tipoDataEstado } from "@/app/(DashboardLayout)/types/estado/type-estado";
import { tipoDataPais } from "@/app/(DashboardLayout)/types/pais/type-pais";
import { useHomeStore } from "@/app/(DashboardLayout)/home/context";
import { useClienteBaseStore } from "../../cliente-base/context";
import GlobalAlert from "@/hooks/globalAlert";
import LoadingModal from "@/app/components/modal-loading/modal-loading";
import { tipoDataClienteBase } from "../../cliente-base/type/type-cliente-base";
import ModalHeader from "@/app/components/modal-header/modal-header";
import ModalFooterActions from "@/app/components/modal-footer-button/modal-footer-button";
import { tipoDataFormaPago } from "@/app/(DashboardLayout)/types/forma-pago/type-forma-pago";
import { tipoDataRegimenFiscal } from "@/app/(DashboardLayout)/types/regimen-fiscal/type-regimen-fiscal";

interface ClienteFormProp {
    clienteToEdit?: Omit<tipoDataCliente, 'acciones'> | null;
    onClose: () => void;
}

interface ErrorMessage {
    idClienteBaseCErr: string;
    nomClienteErr: string;
    rfcCErr: string;
    idRegimenFiscalCErr: string;
    idFormaPagoCErr: string;
    correoCErr: string;
    codigoPostalCErr: string;
    idPaisCErr: string;
    idEstadoCErr: string;
    municipioCErr: string;
    coloniaCErr: string;
    calleCErr: string;
    numExteriorCErr: string;
    numInteriorCErr: string;
    diasVencimientoCErr: string;
    cuotaAsignadaCErr: string;
    cuotaContenedorUnoCErr: string;
    cuotaContenedorDosCErr: string;
}

const errorMessage: ErrorMessage = {
    idClienteBaseCErr: "",
    nomClienteErr: "",
    rfcCErr: "",
    idRegimenFiscalCErr: "",
    idFormaPagoCErr: "",
    correoCErr: "",
    codigoPostalCErr: "",
    idPaisCErr: "",
    idEstadoCErr: "",
    municipioCErr: "",
    coloniaCErr: "",
    calleCErr: "",
    numExteriorCErr: "",
    numInteriorCErr: "",
    diasVencimientoCErr: "",
    cuotaAsignadaCErr: "",
    cuotaContenedorUnoCErr: "",
    cuotaContenedorDosCErr: "",
};

const sinEstado: tipoDataEstado[] = [{
    idEstado: -1,
    idPaisE: -1,
    claveEstado: 'SE',
    nomEstado: 'No hay datos'
}];

const FormCliente: React.FC<ClienteFormProp> = ({ onClose, clienteToEdit }) => {
    const { clientes, addCliente, updateCliente, estados, codigosPostal, getEstados, getCodigosPostal } = useClienteStore();

    const { clientesBase, getClienteBase } = useClienteBaseStore();

    const { paises, regimenesFiscal, formasPago, loading } = useHomeStore();

    const [nomCliente, setNomCliente] = useState(clienteToEdit?.nomCliente || '');
    const [rfcC, setRfcC] = useState(clienteToEdit?.rfcC || '');
    const [correoC, setCorreoC] = useState(clienteToEdit?.correoC || '');
    const [coloniaC, setColoniaC] = useState(clienteToEdit?.coloniaC || '');
    const [calleC, setCalleC] = useState(clienteToEdit?.calleC || '');
    const [numExteriorC, setNumExteriorC] = useState(clienteToEdit?.numExteriorC || '');
    const [numInteriorC, setNumInteriorC] = useState(clienteToEdit?.numInteriorC || '');
    const [diasVencimientoC, setDiasVencimientoC] = useState(clienteToEdit?.diasVencimientoC || '');
    const [cuotaAsignadaC, setCuotaAsignadaC] = useState(clienteToEdit?.cuotaAsignadaC || 0);
    const [cuotaContenedorUnoC, setCuotaContenedorUnoC] = useState(clienteToEdit?.cuotaContenedorUnoC || 0);
    const [cuotaContenedorDosC, setCuotaContenedorDosC] = useState(clienteToEdit?.cuotaContenedorDosC || 0);

    const [costoContenedorSecoSafeC, setCostoContenedorSecoSafeC] = useState(clienteToEdit?.costoContenedorSecoSafeC || '');
    const [costoContenedorRefrigeradoSafeC, setCostoContenedorRefrigeradoSafeC] = useState(clienteToEdit?.costoContenedorRefrigeradoSafeC || '');
    const [costoContenedorIsotanqueSafeC, setCostoContenedorIsotanqueSafeC] = useState(clienteToEdit?.costoContenedorIsotanqueSafeC || '');
    const [costoMinimoSafelinkC, setCostoMinimoSafelinkC] = useState(clienteToEdit?.costoMinimoSafelinkC || '');


    const [idClienteBaseC, setIdClienteBaseC] = useState(clienteToEdit?.idClienteBaseC || null);
    const [clienteBaseC,setClienteBaseC]=useState<tipoDataClienteBase | null>(null);
    const [idRegimenFiscalC, setIdRegimenFiscalC] = useState(clienteToEdit?.idRegimenFiscalC || -1);
    const [regimenFiscalC, setRegimenFiscalC] = useState<tipoDataRegimenFiscal | null>(null);
    const [idFormaPagoC, setIdFormaPagoC] = useState(clienteToEdit?.idFormaPagoC || -1);
    const [formaPagoC, setFormaPagoC] = useState<tipoDataFormaPago | null>(null);
    const [codigoPostalC, setCodigoPostalC] = useState(clienteToEdit?.codigoPostalC || '');
    const [idPaisC, setIdPaisC] = useState(clienteToEdit?.idPaisC || null);
    const [paisInfo, setPaisInfo] = useState<tipoDataPais | null>(null);
    const [idEstadoC, setIdEstadoC] = useState(clienteToEdit?.idEstadoC || null);
    const [estadoInfo, setEstadoInfo] = useState<tipoDataEstado | null>(null);
    const [municipioC, setMunicipioC] = useState(clienteToEdit?.municipioC || '');
    const [estadoSeleccionado, setEstadoSeleccionado] = useState<tipoDataEstado[]>(sinEstado);
    const [errorMessages, setErrorMessages] = useState(errorMessage);
    const [isModalOpenClienteBase, setIsModalOpenClienteBase] = useState(false);
        
    //BUSQUEDA PARA LOS COMBOBOX
    const [queryIdClienteBase, setQueryIdClienteBase] = useState<string>("");
    const [queryIdPaisC, setQueryIdPaisC] = useState<string>("");
    const [queryIdEstadoC, setQueryIdEstadoC] = useState<string>("");
    const [queryCodigoPostalC, setQueryCodigoPostalC] = useState<string>(clienteToEdit?.codigoPostalC || '');
    const [queryIdFormaPagoC, setQueryIdFormaPagoC] = useState<string>("");
    const [queryIdRegimenFiscalC, setQueryIdRegimenFiscalC] = useState<string>("");

    const { user } = useSessionStore();

    const filterIdClienteBase = useMemo(() => {
        if (!queryIdClienteBase) return clientesBase.slice(0, 10);
        return clientesBase.filter(p =>
            p.nomClienteBase?.toUpperCase().includes(queryIdClienteBase.toUpperCase())
        );
    }, [queryIdClienteBase, clientesBase]);

    const selectIdClienteBase = (valor:any) => {
        if(valor){
            setClienteBaseC(valor);
            setIdClienteBaseC(valor.idClienteBase);
        }
    }; 

    const filterIdPaisC = useMemo(() => {
        if (!queryIdPaisC) return paises;
        return paises.filter(p =>
            p.nomPais?.toUpperCase().includes(queryIdPaisC.toUpperCase())
        );
    }, [queryIdPaisC, paises]);

    const selectIdPaisC = async (valor: any) => {
        if (valor) {
            setPaisInfo(valor);
            setIdPaisC(valor.idPais);

            setEstadoInfo(null);
            setIdEstadoC(null);
            await getEstados(valor.idPais);
        }
    };

    useEffect(() => {
        setEstadoSeleccionado(estados);
    }, [estados]);

    const filterIdEstadoC = useMemo(() => {
        if (!queryIdEstadoC) return estadoSeleccionado;
        if (queryIdEstadoC.length > 2) {
            return estadoSeleccionado.filter(p =>
                p.nomEstado?.toUpperCase().includes(queryIdEstadoC.toUpperCase())
            );
        } else {
            return sinEstado;
        }

    }, [queryIdEstadoC, estadoSeleccionado]);

    const selectIdEstadoC = (valor: any) => {
        if (valor) {
            setEstadoInfo(valor);
            setIdEstadoC(valor.idEstado);
        }
    };

    const filterIdFormaPagoC = useMemo(() => {
        if (!queryIdFormaPagoC) return formasPago;
        return formasPago.filter(p =>
            p.nomFormaPago?.toUpperCase().includes(queryIdFormaPagoC.toUpperCase())
        );
    }, [queryIdFormaPagoC, formasPago]);

    const selectIdFormaPagoC = async (valor: any) => {
        if (valor) {
            setFormaPagoC(valor);
            setIdFormaPagoC(valor.idFormaPago);
        }
    };

    const filterIdRegimenFiscalC = useMemo(() => {
        if (!queryIdRegimenFiscalC) return regimenesFiscal;
        return regimenesFiscal.filter(p =>
            p.nomRegimenFiscal?.toUpperCase().includes(queryIdRegimenFiscalC.toUpperCase())
        );
    }, [queryIdRegimenFiscalC, regimenesFiscal]);

    const selectIdRegimenFiscalC = async (valor: any) => {
        if (valor) {
            setRegimenFiscalC(valor);
            setIdRegimenFiscalC(valor.idRegimenFiscal);
        }
    };

    /* CERRAMOS LA VENTANA MODAL DE MONEDA */
    const closeModal = () => {
        setIsModalOpenClienteBase(false);
        //getClientesBase();
    }

    /* CERRAMOS LA VENTANA MODAL DE ADD */
    const openAddModalClienteBase = (e: React.FormEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsModalOpenClienteBase(true);
    };

    const filterCodigoPostalC =
        queryCodigoPostalC.length < 3
            ? ''
            : codigosPostal.filter((codigoPostal: any) => {
                return codigoPostal.nomCodigoPostal.toUpperCase().includes(queryCodigoPostalC.toUpperCase());
            });

    //SE EJECUTA AL ESCRIBIR EN LA BUSQUEDA
    const searchCodigoPostalC = (valor: any) => {
        if (valor) {
            setCodigoPostalC(valor);
            setQueryCodigoPostalC(valor);
        }else{
            setCodigoPostalC('')
            setQueryCodigoPostalC('')
        }
    };

    //AL SELECCIONAR UNA OPCION DEL CODIGO POSTAL SE INSERTA A LOS CAMPOS
    const selectCodigoPostalC = (valor: any) => {
        if (valor) {
            setCodigoPostalC(valor.nomCodigoPostal);
            setQueryCodigoPostalC(valor.nomCodigoPostal);
            setMunicipioC(valor.municipioCP);
            setColoniaC(valor.coloniaCP);
        }
    };

    //VERIFICAMOS SI EL RFC DEL CLIENTE YA SE AGREGO
    const verificarRfcCliente = (rfcCliente: any) => {
        if (clienteToEdit?.idCliente) {
            const foundCliente: any = clientes.find((cliente) => (cliente.rfcC === rfcCliente && cliente.idCliente !== clienteToEdit.idCliente));
            if (foundCliente) {
                return true
            } else {
                return false
            }
        } else {
            const foundCliente: any = clientes.find((cliente) => (cliente.rfcC === rfcCliente));
            if (foundCliente) {
                return true
            } else {
                return false
            }
        }

    };

    //VERIFICAMOS SI EL EMAIL DEL CLIENTE YA SE AGREGO
    /* const verificarEmailCliente = (correoCliente:any) => {
        if(clienteToEdit?.idCliente){
            const foundCliente:any=clientes.find((cliente)=>(cliente.correoC===correoCliente && cliente.idCliente!==clienteToEdit.idCliente));
            if(foundCliente){
                return true 
            } else{
                return false
            }
        }else{
            const foundCliente:any=clientes.find((cliente)=>(cliente.correoC===correoCliente));
            if(foundCliente){
                return true 
            } else{
                return false
            }
        }
        
    };   */

    const handleSubmit = async (e: { preventDefault: () => void }) => {
        e.preventDefault();

        if (!user) return;

        const error: ErrorMessage = {
            idClienteBaseCErr: "",
            nomClienteErr: "",
            rfcCErr: "",
            idRegimenFiscalCErr: "",
            idFormaPagoCErr: "",
            correoCErr: "",
            codigoPostalCErr: "",
            idPaisCErr: "",
            idEstadoCErr: "",
            municipioCErr: "",
            coloniaCErr: "",
            calleCErr: "",
            numExteriorCErr: "",
            numInteriorCErr: "",
            diasVencimientoCErr: "",
            cuotaAsignadaCErr: "",
            cuotaContenedorUnoCErr: "",
            cuotaContenedorDosCErr: "",
        };

        if (!idClienteBaseC && user.idPerfilU !== 3) {
            error.idClienteBaseCErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!nomCliente.trim()) {
            error.nomClienteErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!rfcC.trim()) {
            error.rfcCErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (rfcC.length < 12) {
            error.rfcCErr = "Faltan caracteres";
            setErrorMessages(error);
        } else if (verificarRfcCliente(rfcC)) {
            error.rfcCErr = "Ya existe este RFC en otro cliente";
            setErrorMessages(error);
        } else if (idRegimenFiscalC == -1) {
            error.idRegimenFiscalCErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (idFormaPagoC == -1) {
            error.idFormaPagoCErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!correoC.trim()) {
            error.correoCErr = "Campo obligatorio";
            setErrorMessages(error);
            /* } else if (verificarEmailCliente(correoC)){
                error.correoCErr = "El correo ya se asigno a otro cliente";
                setErrorMessages(error); */
        } else if (!codigoPostalC.trim()) {
            error.codigoPostalCErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (codigoPostalC.length < 5) {
            error.codigoPostalCErr = "Faltan números";
            setErrorMessages(error);
        } else if (!idPaisC) {
            error.idPaisCErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!idEstadoC || idEstadoC===-1) {
            error.idEstadoCErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!municipioC.trim()) {
            error.municipioCErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!coloniaC.trim()) {
            error.coloniaCErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!calleC.trim()) {
            error.calleCErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!numExteriorC.trim()) {
            error.numExteriorCErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(diasVencimientoC) < 1) {
            error.diasVencimientoCErr = "No puede ser menor a 1";
            setErrorMessages(error);
        } else if (String(cuotaAsignadaC).length < 1) {
            error.cuotaAsignadaCErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(cuotaAsignadaC) < 0) {
            error.cuotaAsignadaCErr = "No puede ser menor a 0";
            setErrorMessages(error);
        } else if (String(cuotaContenedorUnoC).length < 1) {
            error.cuotaContenedorUnoCErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(cuotaContenedorUnoC) < 0) {
            error.cuotaContenedorUnoCErr = "No puede ser menor a 0";
            setErrorMessages(error);
        } else if (String(cuotaContenedorDosC).length < 1) {
            error.cuotaContenedorDosCErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(cuotaContenedorDosC) < 0) {
            error.cuotaContenedorDosCErr = "No puede ser menor a 0";
            setErrorMessages(error);
        } else {

            const sinError: ErrorMessage = {
                idClienteBaseCErr: "",
                nomClienteErr: "",
                rfcCErr: "",
                idRegimenFiscalCErr: "",
                idFormaPagoCErr: "",
                correoCErr: "",
                codigoPostalCErr: "",
                idPaisCErr: "",
                idEstadoCErr: "",
                municipioCErr: "",
                coloniaCErr: "",
                calleCErr: "",
                numExteriorCErr: "",
                numInteriorCErr: "",
                diasVencimientoCErr: "",
                cuotaAsignadaCErr: "",
                cuotaContenedorUnoCErr: "",
                cuotaContenedorDosCErr: "",
            };

            setErrorMessages(sinError);

            const formCliente = { idClienteBaseC, nomCliente, rfcC, idRegimenFiscalC, idFormaPagoC, correoC, codigoPostalC, idPaisC, idEstadoC, municipioC, coloniaC, calleC, numExteriorC, numInteriorC, diasVencimientoC, cuotaAsignadaC, cuotaContenedorUnoC, cuotaContenedorDosC, costoContenedorSecoSafeC, costoContenedorRefrigeradoSafeC, costoContenedorIsotanqueSafeC, costoMinimoSafelinkC }

            let result = false;
            if (clienteToEdit?.idCliente) {
                result = await updateCliente(clienteToEdit.idCliente, formCliente);
            } else {
                result = await addCliente(formCliente);
            }
            
            if(result===false) onClose();
        }

    };

    useEffect(() => {
        /* CARGAMOS LA LISTA DE REGISTROS */
        getClienteBase();
        getCodigosPostal();
        //getCantidadContenedor()
    }, []);

    //SE BUSCA EL CLIENTE BASE SI SE VA A EDITAR
    useEffect(() => {

        if (clienteToEdit?.idClienteBaseC) {
            const clienteBaseNew = clientesBase?.find((clienteBase) => (clienteBase.idClienteBase === clienteToEdit?.idClienteBaseC));

            setClienteBaseC(clienteBaseNew || null);
        }

    }, [clientesBase]);

    //SE BUSCA EL PAIS Y EL ESTADO SI SE VA A EDITAR
    useEffect(() => {

        if (clienteToEdit?.idPaisC) {
            const paisesNew = paises?.find((pais) => (pais.idPais === clienteToEdit?.idPaisC));

            setPaisInfo(paisesNew || null);
            getEstados(clienteToEdit?.idPaisC);
        }

    }, []);

    //SE BUSCA EL PAIS Y EL ESTADO SI SE VA A EDITAR
    useEffect(() => {
        if (clienteToEdit?.idEstadoC) {
            const estadoNew = estados?.find((estado) => (estado.idEstado === clienteToEdit?.idEstadoC));
            setEstadoInfo(estadoNew || null);
        }
    }, [estados]);

    //SE BUSCA LAS FORMAS DE PAGO SI SE VA A EDITAR
    useEffect(() => {

        if (clienteToEdit?.idFormaPagoC) {
            const formaPagoNew = formasPago?.find((formaPago) => (formaPago.idFormaPago === clienteToEdit?.idFormaPagoC));

            setFormaPagoC(formaPagoNew || null);
        }

    }, []);

    //SE BUSCA LOS REGIMEN FISCAL SI SE VA A EDITAR
    useEffect(() => {

        if (clienteToEdit?.idRegimenFiscalC) {
            const regimenFiscalNew = regimenesFiscal?.find((regimenFiscal) => (regimenFiscal.idRegimenFiscal === clienteToEdit?.idRegimenFiscalC));

            setRegimenFiscalC(regimenFiscalNew || null);
        }

    }, []);

    useEffect(() => {
        const errorFields = [
            { error: errorMessages.idClienteBaseCErr, field: 'idClienteBaseC' },
            { error: errorMessages.nomClienteErr, field: 'nomCliente' },
            { error: errorMessages.rfcCErr, field: 'rfcCliente' },
            { error: errorMessages.idFormaPagoCErr, field: 'idFormaPagoC' },
            { error: errorMessages.idRegimenFiscalCErr, field: 'idRegimenFiscalC' },
            { error: errorMessages.correoCErr, field: 'correoC' },
            { error: errorMessages.codigoPostalCErr, field: 'codigoPostalC' },
            { error: errorMessages.idPaisCErr, field: 'idPaisC' },
            { error: errorMessages.idEstadoCErr, field: 'idEstadoC' },
            { error: errorMessages.municipioCErr, field: 'municipioC' },
            { error: errorMessages.coloniaCErr, field: 'coloniaC' },
            { error: errorMessages.calleCErr, field: 'calleC' },
            { error: errorMessages.numExteriorCErr, field: 'numExteriorC' },
            { error: errorMessages.numInteriorCErr, field: 'numInteriorC' },
            { error: errorMessages.diasVencimientoCErr, field: 'diasVencimientoC' },
            { error: errorMessages.cuotaAsignadaCErr, field: 'cuotaAsignadaC' },
            { error: errorMessages.cuotaContenedorUnoCErr, field: 'cuotaContenedorUnoC' },
            { error: errorMessages.cuotaContenedorDosCErr, field: 'cuotaContenedorDosC' },
        ];

        const firstError = errorFields.find((item) => item.error);

        if (!firstError) return;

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

    if (!user) return null;

    return (
        <>
            <div>
            <form onSubmit={handleSubmit} className="space-y-6">

                {/* =========================================================
                    DATOS FISCALES
                ========================================================= */}
                <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

                    <div className="flex items-center gap-3 border-b border-gray-200 bg-gray-50 px-6 py-4">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                            <Icon
                                icon="solar:user-id-outline"
                                className="text-primary"
                                width={24}
                            />
                        </div>

                        <div>
                            <h5 className="text-lg font-semibold text-gray-800">
                                Datos fiscales
                            </h5>

                            <p className="text-sm text-gray-500">
                                Información fiscal y de contacto del cliente
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-12 gap-6 p-6">

                        {/* CLIENTE BASE */}
                        {user.idPerfilU === 3
                            ? ''
                            : (
                                <div className="col-span-12">
                                    <div className="flex items-end gap-3">

                                        <div className="flex-1">
                                            <label
                                                htmlFor=""
                                                className="mb-2 block text-sm font-medium text-gray-700"
                                            >
                                                <span className="text-red-500">*</span>
                                                {' '}Cliente base:
                                            </label>

                                            <Combobox
                                                value={clienteBaseC}
                                                onChange={(value) => selectIdClienteBase(value)}
                                                onClose={() => setQueryIdClienteBase("")}
                                            >
                                                <div className="relative">

                                                    <ComboboxInput
                                                        id="idClienteBaseC"
                                                        className={clsx(
                                                            "w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm text-gray-900",
                                                            "focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                                                        )}
                                                        displayValue={(clienteBase: any) =>
                                                            clienteBase?.nomClienteBase
                                                        }
                                                        onChange={(event) =>
                                                            setQueryIdClienteBase(event.target.value)
                                                        }
                                                    />

                                                    <ComboboxButton className="group absolute inset-y-0 right-0 z-50 px-3">
                                                        <Icon
                                                            icon="solar:alt-arrow-down-outline"
                                                            height={20}
                                                            className="text-gray-500 group-hover:text-primary"
                                                        />
                                                    </ComboboxButton>

                                                </div>

                                                <ComboboxOptions
                                                    anchor="bottom"
                                                    transition
                                                    className={clsx(
                                                        "absolute z-50 mt-1 max-h-60 w-[var(--input-width)] overflow-auto rounded-lg bg-white py-1 text-base shadow-lg ring-1 ring-gray-200 focus:outline-none sm:text-sm",
                                                        "transition duration-100 ease-in data-[leave]:data-[closed]:opacity-0"
                                                    )}
                                                >
                                                    {filterIdClienteBase.map((clienteBase) => (
                                                        <ComboboxOption
                                                            key={clienteBase.idClienteBase}
                                                            value={clienteBase}
                                                            className="group flex cursor-pointer px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 data-[focus]:bg-gray-50 data-[focus]:text-primary"
                                                        >
                                                            <div>
                                                                {clienteBase.nomClienteBase}
                                                            </div>
                                                        </ComboboxOption>
                                                    ))}
                                                </ComboboxOptions>
                                            </Combobox>

                                        </div>

                                        <button
                                            type="button"
                                            title="Agregar cliente base"
                                            className="mb-1 flex h-10 w-10 items-center justify-center rounded-lg border border-gray-200 bg-gray-50 text-gray-500 transition hover:border-primary hover:bg-primary/10 hover:text-primary"
                                            onClick={openAddModalClienteBase}
                                        >
                                            <Icon
                                                icon="ic:baseline-add-circle"
                                                width={24}
                                            />
                                        </button>

                                    </div>
                                    
                                    <span className="text-sm text-red-500">
                                        {errorMessages.idClienteBaseCErr}
                                    </span>
                                </div>
                            )
                        }

                        {/* RAZÓN SOCIAL */}
                        <div className="col-span-12 md:col-span-12">
                            <label
                                htmlFor=""
                                className="mb-2 block text-sm font-medium text-gray-700"
                            >
                                <span className="text-red-500">*</span>
                                {' '}Razón social:
                            </label>

                            <TextInput
                                name="nomCliente"
                                className="form-control"
                                type="text"
                                onChange={(e) => setNomCliente(e.target.value.toUpperCase())}
                                value={nomCliente}
                                maxLength={60}
                                required
                            />

                            <span className="text-sm text-red-500">
                                {errorMessages.nomClienteErr}
                            </span>
                        </div>

                        {/* RFC */}
                        <div className="col-span-12 md:col-span-6">
                            <label
                                htmlFor=""
                                className="mb-2 block text-sm font-medium text-gray-700"
                            >
                                <span className="text-red-500">*</span>
                                {' '}RFC:
                            </label>

                            <TextInput
                                name="rfcCliente"
                                className="form-control"
                                type="text"
                                onChange={(e) => setRfcC(e.target.value.toUpperCase())}
                                value={rfcC}
                                maxLength={13}
                                required
                            />

                            <span className="text-sm text-red-500">
                                {errorMessages.rfcCErr}
                            </span>
                        </div>

                        {/* CORREO */}
                        <div className="col-span-12 md:col-span-6">
                            <label
                                htmlFor=""
                                className="mb-2 block text-sm font-medium text-gray-700"
                            >
                                <span className="text-red-500">*</span>
                                {' '}Correo electrónico:
                            </label>

                            <TextInput
                                name="correoC"
                                className="form-control"
                                type="email"
                                onChange={(e) => setCorreoC(e.target.value.toLowerCase())}
                                value={correoC}
                                maxLength={50}
                                required
                            />

                            <span className="text-sm text-red-500">
                                {errorMessages.correoCErr}
                            </span>
                        </div>

                        {/* FORMA DE PAGO */}
                        <div className="col-span-12 md:col-span-6">
                            <label
                                htmlFor=""
                                className="mb-2 block text-sm font-medium text-gray-700"
                            >
                                <span className="text-red-500">*</span>
                                {' '}Forma de pago:
                            </label>

                            <Combobox
                                value={formaPagoC}
                                onChange={(value) => selectIdFormaPagoC(value)}
                                onClose={() => setQueryIdFormaPagoC("")}
                            >
                                <div className="relative">

                                    <ComboboxInput
                                        id="idFormaPagoC"
                                        className={clsx(
                                            "w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm text-gray-900",
                                            "focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                                        )}
                                        displayValue={(formaPago: any) =>
                                            formaPago?.nomFormaPago
                                        }
                                        onChange={(event) =>
                                            setQueryIdFormaPagoC(event.target.value)
                                        }
                                    />

                                    <ComboboxButton className="group absolute inset-y-0 right-0 z-50 px-3">
                                        <Icon
                                            icon="solar:alt-arrow-down-outline"
                                            height={20}
                                            className="text-gray-500 group-hover:text-primary"
                                        />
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
                                    {filterIdFormaPagoC.map((formaPago) => (
                                        <ComboboxOption
                                            key={formaPago.idFormaPago}
                                            value={formaPago}
                                            className="group flex cursor-pointer gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 data-[focus]:bg-gray-50 data-[focus]:text-primary"
                                        >
                                            <span>
                                                {formaPago.nomFormaPago}
                                            </span>
                                        </ComboboxOption>
                                    ))}
                                </ComboboxOptions>
                            </Combobox>

                            <span className="text-sm text-red-500">
                                {errorMessages.idFormaPagoCErr}
                            </span>
                        </div>

                        {/* RÉGIMEN FISCAL */}
                        <div className="col-span-12 md:col-span-6">
                            <label
                                htmlFor=""
                                className="mb-2 block text-sm font-medium text-gray-700"
                            >
                                <span className="text-red-500">*</span>
                                {' '}Régimen fiscal:
                            </label>

                            <Combobox
                                value={regimenFiscalC}
                                onChange={(value) => selectIdRegimenFiscalC(value)}
                                onClose={() => setQueryIdRegimenFiscalC("")}
                            >
                                <div className="relative">

                                    <ComboboxInput
                                        id="idRegimenFiscalC"
                                        className={clsx(
                                            "w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm text-gray-900",
                                            "focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                                        )}
                                        displayValue={(regimenFiscal: any) =>
                                            regimenFiscal?.nomRegimenFiscal
                                        }
                                        onChange={(event) =>
                                            setQueryIdRegimenFiscalC(event.target.value)
                                        }
                                    />

                                    <ComboboxButton className="group absolute inset-y-0 right-0 z-50 px-3">
                                        <Icon
                                            icon="solar:alt-arrow-down-outline"
                                            height={20}
                                            className="text-gray-500 group-hover:text-primary"
                                        />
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
                                    {filterIdRegimenFiscalC.map((regimenFiscal) => (
                                        <ComboboxOption
                                            key={regimenFiscal.idRegimenFiscal}
                                            value={regimenFiscal}
                                            className="group flex cursor-pointer gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 data-[focus]:bg-gray-50 data-[focus]:text-primary"
                                        >
                                            <span>
                                                {regimenFiscal.nomRegimenFiscal}
                                            </span>
                                        </ComboboxOption>
                                    ))}
                                </ComboboxOptions>
                            </Combobox>

                            <span className="text-sm text-red-500">
                                {errorMessages.idRegimenFiscalCErr}
                            </span>
                        </div>

                    </div>
                </div>


                {/* =========================================================
                    DOMICILIO FISCAL
                ========================================================= */}
                {!clienteToEdit?.idCliente
                    ? (
                        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

                            <div className="flex items-center gap-3 border-b border-gray-200 bg-gray-50 px-6 py-4">
                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                                    <Icon
                                        icon="solar:map-point-outline"
                                        className="text-primary"
                                        width={24}
                                    />
                                </div>

                                <div>
                                    <h5 className="text-lg font-semibold text-gray-800">
                                        Domicilio fiscal
                                    </h5>

                                    <p className="text-sm text-gray-500">
                                        Ubicación fiscal registrada del cliente
                                    </p>
                                </div>
                            </div>

                            <div className="grid grid-cols-12 gap-6 p-6">

                                {/* PAÍS */}
                                <div className="md:col-span-6 col-span-12">
                                
                                    <label
                                        htmlFor="idPaisC"
                                        className="mb-2 block text-sm font-medium text-gray-700"
                                    >
                                        <span className="text-red-500">*</span> País
                                    </label>
        
                                    <Combobox
                                        value={paisInfo}
                                        onChange={(value) => selectIdPaisC(value)}
                                        onClose={() => setQueryIdPaisC("")}
                                    >
                                        <div className="relative">
        
                                            <ComboboxInput
                                                id="idPaisC"
                                                className={clsx(
                                                    "w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm text-gray-900",
                                                    "focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                                                )}
                                                displayValue={(pais: any) =>
                                                    pais?.nomPais
                                                }
                                                onChange={(event) =>
                                                    setQueryIdPaisC(event.target.value)
                                                }
                                            />
        
                                            <ComboboxButton className="group absolute inset-y-0 right-0 z-50 px-3">
                                                <Icon
                                                    icon="solar:alt-arrow-down-outline"
                                                    height={20}
                                                    className="text-gray-500 group-hover:text-primary"
                                                />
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
                                            {filterIdPaisC.map((pais) => (
                                                <ComboboxOption
                                                    key={pais.idPais}
                                                    value={pais}
                                                    className="group flex cursor-pointer gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 data-[focus]:bg-gray-50 data-[focus]:text-primary"
                                                >
                                                    <b>{pais.clavePais}</b>
        
                                                    <span>
                                                        {pais.nomPais}
                                                    </span>
                                                </ComboboxOption>
                                            ))}
                                        </ComboboxOptions>
                                    </Combobox>
        
                                    <span className="mt-1 block text-sm text-red-500">
                                        {errorMessages.idPaisCErr}
                                    </span>
        
                                </div>

                                {/* ESTADO */}
                                <div className="md:col-span-6 col-span-12">
                                
                                    <label
                                        htmlFor="idEstadoC"
                                        className="mb-2 block text-sm font-medium text-gray-700"
                                    >
                                        <span className="text-red-500">*</span> Estado
                                    </label>
        
                                    <Combobox
                                        value={estadoInfo}
                                        onChange={(value) => selectIdEstadoC(value)}
                                        onClose={() => setQueryIdEstadoC("")}
                                    >
                                        <div className="relative">
        
                                            <ComboboxInput
                                                id="idEstadoC"
                                                className={clsx(
                                                    "w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm text-gray-900",
                                                    "focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                                                )}
                                                displayValue={(estado: any) =>
                                                    estado?.nomEstado
                                                }
                                                onChange={(event) =>
                                                    setQueryIdEstadoC(event.target.value)
                                                }
                                            />
        
                                            <ComboboxButton className="group absolute inset-y-0 right-0 px-3">
                                                <Icon
                                                    icon="solar:alt-arrow-down-outline"
                                                    height={20}
                                                    className="text-gray-500"
                                                />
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
                                            {filterIdEstadoC.map((estado: any) => (
                                                <ComboboxOption
                                                    key={estado.idEstado}
                                                    value={estado}
                                                    className="group flex cursor-pointer gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 data-[focus]:bg-gray-50 data-[focus]:text-primary"
                                                >
                                                    <b>{estado.claveEstado}</b>
        
                                                    <span>
                                                        {estado.nomEstado}
                                                    </span>
                                                </ComboboxOption>
                                            ))}
                                        </ComboboxOptions>
                                    </Combobox>
        
                                    <span className="mt-1 block text-sm text-red-500">
                                        {errorMessages.idEstadoCErr}
                                    </span>
        
                                </div>

                                {/* CÓDIGO POSTAL */}
                                <div className="col-span-12 md:col-span-6">
                                    <label
                                        htmlFor="codigoPostalC"
                                        className="mb-2 block text-sm font-medium text-gray-700"
                                    >
                                        <span className="text-red-500">*</span>
                                        {' '}Código postal:
                                    </label>

                                    <Combobox
                                        value={codigoPostalC}
                                        onChange={(value) => selectCodigoPostalC(value)}
                                    >
                                        <div className="relative">
                                            <ComboboxInput
                                                name="codigoPostalC"
                                                className={clsx(
                                                    "w-full ui-form-control rounded-lg border-gray-300 p-2.5 text-black",
                                                    "focus:border-primary focus:ring-primary"
                                                )}
                                                displayValue={(codigoPostalC: any) =>
                                                    codigoPostalC.nomCodigoPostal ||
                                                    queryCodigoPostalC
                                                }
                                                onChange={(event) =>
                                                    searchCodigoPostalC(
                                                        event.target.value.toUpperCase()
                                                    )
                                                }
                                            />

                                            <ComboboxButton className="group absolute inset-y-0 right-0 z-50 px-3">
                                                <Icon
                                                    icon="solar:alt-arrow-down-outline"
                                                    height={20}
                                                />
                                            </ComboboxButton>
                                        </div>

                                        <ComboboxOptions
                                            anchor="bottom"
                                            transition
                                            className={clsx(
                                                "absolute z-50 mt-1 max-h-60 w-[var(--input-width)] overflow-auto rounded-lg bg-white py-1 text-base shadow-lg ring-1 ring-border ring-opacity-5 focus:outline-none sm:text-sm",
                                                "transition duration-100 ease-in data-[leave]:data-[closed]:opacity-0"
                                            )}
                                        >
                                            {filterCodigoPostalC
                                                ? filterCodigoPostalC.map((codigoPostalC) => (
                                                    <ComboboxOption
                                                        key={codigoPostalC.idCodigoPostal}
                                                        value={codigoPostalC}
                                                        className="group flex cursor-pointer gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 data-[focus]:bg-gray-50 data-[focus]:text-primary"
                                                    >
                                                        <div>
                                                            <div className="flex">
                                                                <p className="pr-2 text-[13px] font-bold">
                                                                    {codigoPostalC.nomCodigoPostal}
                                                                </p>
                                                                -
                                                                <p className="pl-2 text-[13px]">
                                                                    {codigoPostalC.estadoCP}
                                                                </p>
                                                            </div>

                                                            <div className="flex">
                                                                <p className="pr-2 text-[13px]">
                                                                    {codigoPostalC.municipioCP}
                                                                </p>
                                                                -
                                                                <p className="pl-2 text-[13px]">
                                                                    {codigoPostalC.coloniaCP}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </ComboboxOption>
                                                ))
                                                : ''
                                            }
                                        </ComboboxOptions>
                                    </Combobox>

                                    <span className="text-sm text-red-500">
                                        {errorMessages.codigoPostalCErr}
                                    </span>
                                </div>

                                {/* MUNICIPIO */}
                                <div className="col-span-12 md:col-span-6">
                                    <label className="mb-2 block text-sm font-medium text-gray-700">
                                        <span className="text-red-500">*</span>
                                        {' '}Municipio:
                                    </label>

                                    <TextInput
                                        name="municipioC"
                                        className="form-control"
                                        type="text"
                                        onChange={(e) =>
                                            setMunicipioC(e.target.value.toUpperCase())
                                        }
                                        value={municipioC}
                                        maxLength={200}
                                    />

                                    <span className="text-sm text-red-500">
                                        {errorMessages.municipioCErr}
                                    </span>
                                </div>

                                {/* COLONIA */}
                                <div className="col-span-12 md:col-span-6">
                                    <label className="mb-2 block text-sm font-medium text-gray-700">
                                        <span className="text-red-500">*</span>
                                        {' '}Colonia:
                                    </label>

                                    <TextInput
                                        name="coloniaC"
                                        className="form-control"
                                        type="text"
                                        onChange={(e) =>
                                            setColoniaC(e.target.value.toUpperCase())
                                        }
                                        value={coloniaC}
                                        maxLength={60}
                                        required
                                    />

                                    <span className="text-sm text-red-500">
                                        {errorMessages.coloniaCErr}
                                    </span>
                                </div>

                                {/* CALLE */}
                                <div className="col-span-12 md:col-span-6">
                                    <label className="mb-2 block text-sm font-medium text-gray-700">
                                        <span className="text-red-500">*</span>
                                        {' '}Calle:
                                    </label>

                                    <TextInput
                                        name="calleC"
                                        className="form-control"
                                        type="text"
                                        onChange={(e) =>
                                            setCalleC(e.target.value.toUpperCase())
                                        }
                                        value={calleC}
                                        maxLength={60}
                                        required
                                    />

                                    <span className="text-sm text-red-500">
                                        {errorMessages.calleCErr}
                                    </span>
                                </div>

                                {/* NÚMERO EXTERIOR */}
                                <div className="col-span-12 md:col-span-4">
                                    <label className="mb-2 block text-sm font-medium text-gray-700">
                                        <span className="text-red-500">*</span>
                                        {' '}Número exterior:
                                    </label>

                                    <TextInput
                                        name="numExteriorC"
                                        className="form-control"
                                        type="text"
                                        onChange={(e) =>
                                            setNumExteriorC(e.target.value.toUpperCase())
                                        }
                                        value={numExteriorC}
                                        maxLength={50}
                                        required
                                    />

                                    <span className="text-sm text-red-500">
                                        {errorMessages.numExteriorCErr}
                                    </span>
                                </div>

                                {/* NÚMERO INTERIOR */}
                                <div className="col-span-12 md:col-span-4">
                                    <label className="mb-2 block text-sm font-medium text-gray-700">
                                        Número interior:
                                    </label>

                                    <TextInput
                                        name="numInteriorC"
                                        className="form-control"
                                        type="text"
                                        onChange={(e) =>
                                            setNumInteriorC(e.target.value.toUpperCase())
                                        }
                                        value={numInteriorC}
                                        maxLength={50}
                                    />
                                </div>

                            </div>
                        </div>
                    )
                    : null
                }


                {/* =========================================================
                    CONFIGURACIÓN DE COTIZACIÓN
                ========================================================= */}
                <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

                    <div className="flex items-center gap-3 border-b border-gray-200 bg-gray-50 px-6 py-4">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                            <Icon
                                icon="solar:calculator-minimalistic-outline"
                                className="text-primary"
                                width={24}
                            />
                        </div>

                        <div>
                            <h5 className="text-lg font-semibold text-gray-800">
                                Configuración de cotización
                            </h5>

                            <p className="text-sm text-gray-500">
                                Parámetros, cuotas y costos utilizados en las cotizaciones
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-12 gap-6 p-6">

                        {/* CUOTA BÁSICA NORMAL */}
                        <div className="col-span-12 md:col-span-4">
                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                <span className="text-red-500">*</span>
                                {' '}Cuota asignada:
                            </label>

                            <TextInput
                                name="cuotaAsignadaC"
                                className="form-control"
                                type="number"
                                onChange={(e) =>
                                    setCuotaAsignadaC(e.target.value)
                                }
                                value={cuotaAsignadaC}
                                maxLength={7}
                                required
                            />

                            <span className="text-sm text-red-500">
                                {errorMessages.cuotaAsignadaCErr}
                            </span>
                        </div>

                        {/* CONTENEDOR UNO */}
                        <div className="col-span-12 md:col-span-4">
                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                <span className="text-red-500">*</span>
                                {' '}Cuota final contenedor uno:
                            </label>

                            <TextInput
                                name="cuotaContenedorUnoC"
                                className="form-control"
                                type="number"
                                onChange={(e) =>
                                    setCuotaContenedorUnoC(e.target.value)
                                }
                                value={cuotaContenedorUnoC}
                                maxLength={7}
                                required
                            />

                            <span className="text-sm text-red-500">
                                {errorMessages.cuotaContenedorUnoCErr}
                            </span>
                        </div>

                        {/* CONTENEDOR DOS */}
                        <div className="col-span-12 md:col-span-4">
                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                <span className="text-red-500">*</span>
                                {' '}Cuota final contenedor dos:
                            </label>

                            <TextInput
                                name="cuotaContenedorDosC"
                                className="form-control"
                                type="number"
                                onChange={(e) =>
                                    setCuotaContenedorDosC(e.target.value)
                                }
                                value={cuotaContenedorDosC}
                                maxLength={7}
                                required
                            />

                            <span className="text-sm text-red-500">
                                {errorMessages.cuotaContenedorDosCErr}
                            </span>
                        </div>

                        {/* COSTO REFRIGERADO */}
                        <div className="col-span-12 md:col-span-4">
                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                Costo contenedor refrigerado:
                            </label>

                            <TextInput
                                name="costoContenedorRefrigeradoSafeC"
                                className="form-control"
                                type="number"
                                onChange={(e) =>
                                    setCostoContenedorRefrigeradoSafeC(e.target.value)
                                }
                                value={costoContenedorRefrigeradoSafeC}
                                maxLength={7}
                            />
                        </div>

                        {/* COSTO CONTENEDOR SECO */}
                        <div className="col-span-12 md:col-span-4">
                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                Costo contenedor seco:
                            </label>

                            <TextInput
                                name="costoContenedorSecoSafeC"
                                className="form-control"
                                type="number"
                                onChange={(e) =>
                                    setCostoContenedorSecoSafeC(e.target.value)
                                }
                                value={costoContenedorSecoSafeC}
                                maxLength={7}
                            />
                        </div>

                        {/* ISOTANQUE */}
                        <div className="col-span-12 md:col-span-4">
                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                Costo contenedor isotanque:
                            </label>

                            <TextInput
                                name="costoContenedorIsotanqueSafeC"
                                className="form-control"
                                type="number"
                                onChange={(e) =>
                                    setCostoContenedorIsotanqueSafeC(e.target.value)
                                }
                                value={costoContenedorIsotanqueSafeC}
                                maxLength={7}
                            />
                        </div>

                        {/* COSTO MÍNIMO */}
                        <div className="col-span-12 md:col-span-3">
                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                Costo mínimo:
                            </label>

                            <TextInput
                                name="costoMinimoSafelinkC"
                                className="form-control"
                                type="number"
                                onChange={(e) =>
                                    setCostoMinimoSafelinkC(e.target.value)
                                }
                                value={costoMinimoSafelinkC}
                                maxLength={7}
                            />
                        </div>

                        {/* DÍAS DE VENCIMIENTO */}
                        <div className="col-span-12 md:col-span-3">
                            <label
                                htmlFor=""
                                className="mb-2 block text-sm font-medium text-gray-700"
                            >
                                <span className="text-red-500">*</span>
                                {' '}Días de vencimiento:
                            </label>

                            <TextInput
                                name="diasVencimientoC"
                                className="form-control"
                                type="number"
                                onChange={(e) => setDiasVencimientoC(e.target.value)}
                                value={diasVencimientoC}
                                maxLength={7}
                                required
                            />

                            <span className="text-sm text-red-500">
                                {errorMessages.diasVencimientoCErr}
                            </span>
                        </div>

                    </div>
                </div>


                {/* =========================================================
                    NOTA Y FOOTER
                ========================================================= */}
                <ModalFooterActions
                    onClose={onClose}
                    isEdit={!!clienteToEdit}
                />

            </form>
            </div>

            {/* MODAL PARA AGREGAR O EDITAR */}
            <Modal show={isModalOpenClienteBase} size="4xl" onClose={closeModal} >
                <ModalHeader 
                    icon="solar:buildings-2-outline"
                    title={'Agregar un cliente base'}
                    description="Administra la información de los clientes base." 
                />
                <Modal.Body>
                    <FormClienteBase clienteBaseToEdit={null} onClose={closeModal} />
                </Modal.Body>
            </Modal>

            {/* ALERTAS DE ACCION */}
            <GlobalAlert />

            {/* MODAL LOADING */}
            <LoadingModal loading={loading} />

        </>
    );
};
export default FormCliente;