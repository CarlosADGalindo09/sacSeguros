"use client";
import React, { useEffect, useMemo, useState } from "react";
import {
    Modal,
    TextInput,
    Checkbox,
} from "flowbite-react";
import {
    Combobox,
    ComboboxButton,
    ComboboxInput,
    ComboboxOption,
    ComboboxOptions,
} from "@headlessui/react";
import { tipoDatosConstanciaFiscal, useBeneficiarioStore } from "../context";
import { tipoDataBeneficiario } from "../type/type-beneficiario";
import { Icon } from '@iconify/react/dist/iconify.js';
import { useSessionStore } from "@/app/auth/context";
import FormClienteBase from "../../cliente-base/components/form-cliente-base";
import clsx from "clsx";
import { tipoDataPais } from "@/app/(DashboardLayout)/types/pais/type-pais";
import { tipoDataEstado } from "@/app/(DashboardLayout)/types/estado/type-estado";
import { useHomeStore } from "@/app/(DashboardLayout)/home/context";
import { useClienteBaseStore } from "../../cliente-base/context";
import GlobalAlert from "@/hooks/globalAlert";
import { tipoDataClienteBase } from "../../cliente-base/type/type-cliente-base";
import ModalHeader from "@/app/components/modal-header/modal-header";
import ModalFooterActions from "@/app/components/modal-footer-button/modal-footer-button";
import { tipoDataRegimenFiscal } from "@/app/(DashboardLayout)/types/regimen-fiscal/type-regimen-fiscal";
import { tipoDataFormaPago } from "@/app/(DashboardLayout)/types/forma-pago/type-forma-pago";


interface BeneficiarioFormProp {
    beneficiarioToEdit?: Omit<tipoDataBeneficiario, 'acciones'> | null;
    onClose: () => void;
}

interface ErrorMessage {
    idClienteBaseBErr: string;
    nomBeneficiarioErr: string;
    rfcBErr: string;
    correoBErr: string;
    codigoPostalBErr: string;
    idPaisBErr: string;
    idEstadoBErr: string;
    municipioBErr: string;
    coloniaBErr: string;
    calleBErr: string;
    numExteriorBErr: string;
    correoCErr: string;
    idFormaPagoCErr: string;
    idRegimenFiscalCErr: string;
    diasVencimientoCErr: string;
    cuotaAsignadaCErr: string;
    cuotaContenedorUnoCErr: string;
    cuotaContenedorDosCErr: string;
}

const errorMessage: ErrorMessage = {
    idClienteBaseBErr: "",
    nomBeneficiarioErr: "",
    rfcBErr: "",
    correoBErr: "",
    codigoPostalBErr: "",
    idPaisBErr: "",
    idEstadoBErr: "",
    municipioBErr: "",
    coloniaBErr: "",
    calleBErr: "",
    numExteriorBErr: "",
    correoCErr: "",
    idFormaPagoCErr: "",
    idRegimenFiscalCErr: "",
    diasVencimientoCErr: "",
    cuotaAsignadaCErr: "",
    cuotaContenedorUnoCErr: "",
    cuotaContenedorDosCErr: "",
};

const TAMANO_MAXIMO_CONSTANCIA = 5 * 1024 * 1024;

//PARA COMPARAR NOMBRES DE LA CONSTANCIA CONTRA LOS CATALOGOS (SIN ACENTOS NI MAYUSCULAS)
const normalizar = (valor: string | undefined | null) =>
    (valor ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase().trim();

//LA CSF USA EL NOMBRE OFICIAL DEL ESTADO; EL CATALOGO PUEDE TENER EL NOMBRE CORTO O EL LARGO
//(EJ. "COAHUILA DE ZARAGOZA" / "COAHUILA", "MEXICO" / "ESTADO DE MEXICO")
const buscarEstado = (lista: tipoDataEstado[], nombre: string) => {
    const buscado = normalizar(nombre);
    if (!buscado) return undefined;
    const candidatos = [buscado, `ESTADO DE ${buscado}`];
    return lista.find((estado) => candidatos.includes(normalizar(estado.nomEstado)))
        ?? lista.find((estado) => {
            const nombreEstado = normalizar(estado.nomEstado);
            return nombreEstado.startsWith(`${buscado} `) || buscado.startsWith(`${nombreEstado} `);
        });
};

const sinEstado: tipoDataEstado[] = [{
    idEstado: -1,
    idPaisE: -1,
    claveEstado: 'SE',
    nomEstado: 'No hay datos'
}];

const FormBeneficiario: React.FC<BeneficiarioFormProp> = ({ onClose, beneficiarioToEdit }) => {
    const { beneficiarios, addBeneficiario, updateBeneficiario, estados, codigosPostal, getEstados, getCodigosPostal, leerConstancia } = useBeneficiarioStore();

    const {getClienteBase,clientesBase} = useClienteBaseStore();

    const { paises, formasPago, regimenesFiscal } = useHomeStore();

    const [nomBeneficiario, setNomBeneficiario] = useState(beneficiarioToEdit?.nomBeneficiario || '');
    const [isDisabledNomBeneficiario, setIsDisabledNomBeneficiario] = useState(beneficiarioToEdit?.nomBeneficiario ? true : false);
    const [rfcB, setRfcB] = useState(beneficiarioToEdit?.rfcB || '');
    const [isDisabledRfcB, setIsDisabledRfcB] = useState(beneficiarioToEdit?.rfcB ? true : false);
    const [correoB, setCorreoB] = useState(beneficiarioToEdit?.correoB || '');
    const [coloniaB, setColoniaB] = useState(beneficiarioToEdit?.coloniaB || '');
    const [calleB, setCalleB] = useState(beneficiarioToEdit?.calleB || '');
    const [numExteriorB, setNumExteriorB] = useState(beneficiarioToEdit?.numExteriorB || '');
    const [numInteriorB, setNumInteriorB] = useState(beneficiarioToEdit?.numInteriorB || '');
    const [codigoPostalB, setCodigoPostalB] = useState(beneficiarioToEdit?.codigoPostalB || '');
    const [idPaisB, setIdPaisB] = useState(beneficiarioToEdit?.idPaisB || null);
    const [isDisabledIdPaisB, setIsDisabledIdPaisB] = useState(beneficiarioToEdit?.idPaisB ? true : false);
    const [paisInfo, setPaisInfo] = useState<tipoDataPais | null>(null);
    const [idEstadoB, setIdEstadoB] = useState(beneficiarioToEdit?.idEstadoB || null);
    const [estadoInfo, setEstadoInfo] = useState<tipoDataEstado | null>(null);
    const [municipioB, setMunicipioB] = useState(beneficiarioToEdit?.municipioB || '');
    const [queryIdPaisB, setQueryIdPaisB] = useState<string>("");
    const [queryCodigoPostalB, setQueryCodigoPostalB] = useState<string>(beneficiarioToEdit?.codigoPostalB || '');
    const [queryIdEstadoB, setQueryIdEstadoB] = useState<string>("");
    const [estadoSeleccionado, setEstadoSeleccionado] = useState<tipoDataEstado[]>(sinEstado);
    const [idClienteBaseB, setIdClienteBaseB] = useState(beneficiarioToEdit?.idClienteBaseB || null);
    const [clienteBaseB,setClienteBaseB]=useState<tipoDataClienteBase | null>(null);
    const [isCopyClienteBase, setIsCopyClienteBase] = useState(false);
    const [isCopyCliente, setIsCopyCliente] = useState(false);
    const [isModalOpenClienteBase, setIsModalOpenClienteBase] = useState(false);
    const [errorMessages, setErrorMessages] = useState(errorMessage);
    //PDF DE LA CONSTANCIA DE SITUACION FISCAL: SE SUBE AL BACKEND AL DAR CLIC EN GUARDAR
    const [constancia, setConstancia] = useState<File | null>(null);

    //CLIENTE
    const [correoC, setCorreoC] = useState('');
    const [diasVencimientoC, setDiasVencimientoC] = useState('');
    const [cuotaAsignadaC, setCuotaAsignadaC] = useState(0);
    const [cuotaContenedorUnoC, setCuotaContenedorUnoC] = useState(0);
    const [cuotaContenedorDosC, setCuotaContenedorDosC] = useState(0);
    const [costoContenedorSecoSafeC, setCostoContenedorSecoSafeC] = useState('');
    const [costoContenedorRefrigeradoSafeC, setCostoContenedorRefrigeradoSafeC] = useState('');
    const [costoContenedorIsotanqueSafeC, setCostoContenedorIsotanqueSafeC] = useState('');
    const [costoMinimoSafelinkC, setCostoMinimoSafelinkC] = useState('');
    const [idRegimenFiscalC, setIdRegimenFiscalC] = useState(-1);
    const [regimenFiscalC, setRegimenFiscalC] = useState<tipoDataRegimenFiscal | null>(null);
    const [idFormaPagoC, setIdFormaPagoC] = useState(-1);
    const [formaPagoC, setFormaPagoC] = useState<tipoDataFormaPago | null>(null);
    
    //BUSQUEDA PARA LOS COMBOBOX
    const [queryIdClienteBase, setQueryIdClienteBase] = useState<string>("");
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
            setClienteBaseB(valor);
            setIdClienteBaseB(valor.idClienteBase);
        }
    }; 

    const filterIdPaisB = useMemo(() => {
        if (!queryIdPaisB) return paises;
        return paises.filter(p =>
            p.nomPais?.toUpperCase().includes(queryIdPaisB.toUpperCase())
        );

    }, [queryIdPaisB, paises]);

    const selectIdPaisB = async (valor: any) => {
        if (valor) {
            setPaisInfo(valor);
            setIdPaisB(valor.idPais);
            //setClavePaisB(valor.clavePais);
            //setNomPaisB(valor.nomPais);

            setEstadoInfo(null);
            setIdEstadoB(null);
            await getEstados(valor.idPais);
        }
    };

    useEffect(() => {
        setEstadoSeleccionado(estados);
    }, [estados]);

    const filterIdEstadoB = useMemo(() => {
        if (!queryIdEstadoB) return estadoSeleccionado;
        if (queryIdEstadoB.length > 2) {
            return estadoSeleccionado.filter(p =>
                p.nomEstado?.toUpperCase().includes(queryIdEstadoB.toUpperCase())
            );
        } else {
            return sinEstado;
        }

    }, [queryIdEstadoB, estadoSeleccionado]);

    const selectIdEstadoB = (valor: any) => {
        if (valor) {
            setEstadoInfo(valor);
            setIdEstadoB(valor.idEstado);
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
            setIdFormaPagoC(valor.idPais);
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
            setIdRegimenFiscalC(valor.idPais);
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

    const filterCodigoPostalB =
        queryCodigoPostalB.length < 3
            ? ''
            : codigosPostal.filter((codigoPostal: any) => {
                return codigoPostal.nomCodigoPostal.toUpperCase().includes(queryCodigoPostalB.toUpperCase());
            });

    //SE EJECUTA AL ESCRIBIR EN LA BUSQUEDA
    const searchCodigoPostalB = (valor: any) => {
        if (valor) {
            setCodigoPostalB(valor);
            setQueryCodigoPostalB(valor);
        } else {
            setCodigoPostalB('')
            setQueryCodigoPostalB('')
        }

    };

    //AL SELECCIONAR UNA OPCION DEL CODIGO POSTAL SE INSERTA A LOS CAMPOS
    const selectCodigoPostalB = (valor: any) => {
        if (valor) {
            setCodigoPostalB(valor.nomCodigoPostal);
            setQueryCodigoPostalB(valor.nomCodigoPostal);
            setMunicipioB(valor.municipioCP);
            setColoniaB(valor.coloniaCP);
        }
    };

    const mostrarAviso = (message: string) => {
        useHomeStore.setState({ alert: { icon: 'ic:baseline-cancel', type: 'failure', message } });
    };

    //LLENA LA CAPTURA CON LOS DATOS DE LA CONSTANCIA
    const llenarConConstancia = async (datos: tipoDatosConstanciaFiscal) => {
        //AL EDITAR, LA RAZON SOCIAL Y EL RFC NO SE PUEDEN CAMBIAR
        if (!beneficiarioToEdit?.idBeneficiario) {
            setNomBeneficiario(datos.nomBeneficiario.toUpperCase());
            setRfcB(datos.rfcB.toUpperCase());
        }

        setCodigoPostalB(datos.codigoPostalB);
        setQueryCodigoPostalB(datos.codigoPostalB);
        setMunicipioB(datos.municipioB);
        setColoniaB(datos.coloniaB);
        setCalleB(datos.calleB);
        setNumExteriorB(datos.numExteriorB);
        setNumInteriorB(datos.numInteriorB);

        const pais = paises.find((item) => normalizar(item.nomPais) === normalizar(datos.pais))
            ?? paises.find((item) => normalizar(item.clavePais) === 'MEX');

        const idPais = pais?.idPais;
        if (!pais || !idPais) return;

        //AL EDITAR EL PAIS ESTA BLOQUEADO: SOLO SE LLENA EL ESTADO SI ES EL MISMO PAIS
        if (isDisabledIdPaisB && idPaisB !== idPais) return;

        let listaEstados = estados;
        if (idPaisB !== idPais || estados.length === 0) {
            setPaisInfo(pais);
            setIdPaisB(idPais);
            await getEstados(idPais);
            listaEstados = useBeneficiarioStore.getState().estados;
        }

        const estado = buscarEstado(listaEstados, datos.estado);
        setEstadoInfo(estado ?? null);
        setIdEstadoB(estado?.idEstado ?? null);
    };

    const seleccionarConstancia = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const archivo = e.target.files?.[0];
        //SE LIMPIA PARA PODER VOLVER A ELEGIR EL MISMO ARCHIVO
        e.target.value = '';

        if (!archivo) return;

        if (archivo.type !== 'application/pdf' && !archivo.name.toLowerCase().endsWith('.pdf')) {
            mostrarAviso('La constancia debe ser un archivo PDF');
            return;
        }

        if (archivo.size > TAMANO_MAXIMO_CONSTANCIA) {
            mostrarAviso('La constancia debe pesar máximo 5 MB');
            return;
        }

        const datos = await leerConstancia(archivo);
        if (!datos) return;

        if (beneficiarioToEdit?.rfcB && normalizar(datos.rfcB) !== normalizar(beneficiarioToEdit.rfcB)) {
            mostrarAviso(`La constancia es del RFC ${datos.rfcB} y el beneficiario tiene el RFC ${beneficiarioToEdit.rfcB}`);
            return;
        }

        setConstancia(archivo);
        await llenarConConstancia(datos);
    };

    //VERIFICAMOS SI EL RFC DEL BENEFICIARIO YA SE AGREGO
    const verificarRfcBeneficiario = (rfcBeneficiario: any) => {
        if (beneficiarioToEdit?.idBeneficiario) {
            const foundBeneficiario: any = beneficiarios.find((beneficiario) => (beneficiario.rfcB === rfcBeneficiario && beneficiario.idBeneficiario !== beneficiarioToEdit.idBeneficiario));
            if (foundBeneficiario) {
                return true
            } else {
                return false
            }
        } else {
            const foundBeneficiario: any = beneficiarios.find((beneficiario) => (beneficiario.rfcB === rfcBeneficiario));
            if (foundBeneficiario) {
                return true
            } else {
                return false
            }
        }

    };

    //VERIFICAMOS SI EL EMAIL DEL BENEFICIARIO YA SE AGREGO
    /* const verificarEmailBeneficiario = (correoBeneficiario:any) => {
        if(beneficiarioToEdit?.idBeneficiario){
            const foundBeneficiario:any=beneficiarios.find((beneficiario)=>(beneficiario.correoB===correoBeneficiario && beneficiario.idBeneficiario!==beneficiarioToEdit?.idBeneficiario));
            if(foundBeneficiario){
                return true;
            } else{
                return false;
            }
        }else{
            const foundBeneficiario:any=beneficiarios.find((beneficiario)=>(beneficiario.correoB===correoBeneficiario));
            if(foundBeneficiario){
                return true;
            } else{
                return false;
            }
        }
    };  */

    const handleSubmit = async (e: { preventDefault: () => void }) => {
        e.preventDefault();

        if (!user) return

        const error: ErrorMessage = {
            idClienteBaseBErr: "",
            nomBeneficiarioErr: "",
            rfcBErr: "",
            correoBErr: "",
            codigoPostalBErr: "",
            idPaisBErr: "",
            idEstadoBErr: "",
            municipioBErr: "",
            coloniaBErr: "",
            calleBErr: "",
            numExteriorBErr: "",
            correoCErr: "", 
            idFormaPagoCErr: "",
            idRegimenFiscalCErr: "",
            diasVencimientoCErr: "",
            cuotaAsignadaCErr: "",
            cuotaContenedorUnoCErr: "",
            cuotaContenedorDosCErr: "",
        };

        if (!idClienteBaseB && user.idPerfilU !== 3 && !isCopyClienteBase) {
            error.idClienteBaseBErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!nomBeneficiario.trim()) {
            error.nomBeneficiarioErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!rfcB.trim()) {
            error.rfcBErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (rfcB.length < 12) {
            error.rfcBErr = "Faltan caracteres";
            setErrorMessages(error);
        } else if (verificarRfcBeneficiario(rfcB)) {
            error.rfcBErr = "Ya existe este RFC en otro beneficiario";
            setErrorMessages(error);
        } else if (!correoB.trim()) {
            error.correoBErr = "Campo obligatorio";
            setErrorMessages(error);
            /* } else if (verificarEmailBeneficiario(correoB)){
                error.correoBErr = "El correo ya esta asignado a otro beneficiario";
                setErrorMessages(error); */
        } else if (!codigoPostalB.trim()) {
            error.codigoPostalBErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (codigoPostalB.length < 5) {
            error.codigoPostalBErr = "Faltan números";
            setErrorMessages(error);
        } else if (!idPaisB) {
            error.idPaisBErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!idEstadoB || idEstadoB===-1) {
            error.idEstadoBErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!municipioB.trim()) {
            error.municipioBErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!coloniaB.trim()) {
            error.coloniaBErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!calleB.trim()) {
            error.calleBErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!numExteriorB.trim()) {
            error.numExteriorBErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!correoC.trim() && isCopyCliente) {
            error.correoCErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (idFormaPagoC == -1 && isCopyCliente) {
            error.idFormaPagoCErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (idRegimenFiscalC == -1 && isCopyCliente) {
            error.idRegimenFiscalCErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!diasVencimientoC && isCopyCliente) {
            error.diasVencimientoCErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!cuotaAsignadaC && isCopyCliente) {
            error.cuotaAsignadaCErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!cuotaContenedorUnoC && isCopyCliente) {
            error.cuotaContenedorUnoCErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (cuotaContenedorDosC == -1 && isCopyCliente) {
            error.cuotaContenedorDosCErr = "Campo obligatorio";
            setErrorMessages(error);
        } else {

            const sinError: ErrorMessage = {
                idClienteBaseBErr: "",
                nomBeneficiarioErr: "",
                rfcBErr: "",
                correoBErr: "",
                codigoPostalBErr: "",
                idPaisBErr: "",
                idEstadoBErr: "",
                municipioBErr: "",
                coloniaBErr: "",
                calleBErr: "",
                numExteriorBErr: "",
                correoCErr: "",
                idFormaPagoCErr: "",
                idRegimenFiscalCErr: "",
                diasVencimientoCErr: "",
                cuotaAsignadaCErr: "",
                cuotaContenedorUnoCErr: "",
                cuotaContenedorDosCErr: "",
            };

            setErrorMessages(sinError);

            const formBeneficiario = { idClienteBaseB, nomBeneficiario, rfcB, correoB, codigoPostalB, idPaisB, idEstadoB, municipioB, coloniaB, calleB, numExteriorB, numInteriorB, isCopyClienteBase, isCopyCliente, idFormaPagoC, idRegimenFiscalC, diasVencimientoC, cuotaAsignadaC, cuotaContenedorUnoC, cuotaContenedorDosC, costoContenedorSecoSafeC, costoContenedorRefrigeradoSafeC, costoContenedorIsotanqueSafeC, costoMinimoSafelinkC }

            let result = false;

            if (beneficiarioToEdit?.idBeneficiario) {
                result = await updateBeneficiario(beneficiarioToEdit.idBeneficiario, formBeneficiario, constancia);
            } else {
                result = await addBeneficiario(formBeneficiario, constancia);
            }

            if(result===false) onClose();

        }
    };

    useEffect(() => {
        /* CARGAMOS LA LISTA DE REGISTROS */
        getCodigosPostal();
        getClienteBase();
    }, []);

    //SE BUSCA EL CLIENTE BASE SI SE VA A EDITAR
    useEffect(() => {

        if (beneficiarioToEdit?.idClienteBaseB) {
            const clienteBaseNew = clientesBase?.find((clienteBase) => (clienteBase.idClienteBase === beneficiarioToEdit?.idClienteBaseB));

            setClienteBaseB(clienteBaseNew || null);
        }

    }, [clientesBase]);

    //SE BUSCA EL PAIS SI SE VA A EDITAR
    useEffect(() => {

        if (beneficiarioToEdit?.idPaisB) {
            const paisesNew = paises?.find((pais) => (pais.idPais === beneficiarioToEdit?.idPaisB));

            setPaisInfo(paisesNew || null);
            getEstados(beneficiarioToEdit?.idPaisB);
        }

    }, []);

    //SE BUSCA EL ESTADO SI SE VA A EDITAR
    useEffect(() => {

        if (beneficiarioToEdit?.idEstadoB) {
            //getEstadoEdit(beneficiarioToEdit?.idEstadoB);
            const estadoNew = estados?.find((estado) => (estado.idEstado === beneficiarioToEdit?.idEstadoB));
            setEstadoInfo(estadoNew || null);
        }

    }, [estados]);


    useEffect(() => {
        const errorFields = [
            { error: errorMessages.idClienteBaseBErr, field: "idClienteBaseB" },
            { error: errorMessages.nomBeneficiarioErr, field: "nomBeneficiario" },
            { error: errorMessages.rfcBErr, field: "rfcB" },
            { error: errorMessages.correoBErr, field: "correoB" },
            { error: errorMessages.idPaisBErr, field: "idPaisB" },
            { error: errorMessages.idEstadoBErr, field: "idEstadoB" },
            { error: errorMessages.codigoPostalBErr, field: "codigoPostalB" },
            { error: errorMessages.municipioBErr, field: "municipioB" },
            { error: errorMessages.coloniaBErr, field: "coloniaB" },
            { error: errorMessages.calleBErr, field: "calleB" },
            { error: errorMessages.numExteriorBErr, field: "numExteriorB" },
            { error: errorMessages.idFormaPagoCErr, field: "idFormaPagoC" },
            { error: errorMessages.idRegimenFiscalCErr, field: "idRegimenFiscalC" },
            { error: errorMessages.diasVencimientoCErr, field: "diasVencimientoC" },
            { error: errorMessages.cuotaAsignadaCErr, field: "cuotaAsignadaC" },
            { error: errorMessages.cuotaContenedorUnoCErr, field: "cuotaContenedorUnoC" },
            { error: errorMessages.cuotaContenedorDosCErr, field: "cuotaContenedorDosC" },
        ];

        const firstError = errorFields.find((item) => item.error);

        if (!firstError) return;

        const element = document.getElementById(firstError.field) as HTMLElement | null;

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
                    CLIENTE BASE
                ========================================================= */}
                {user.idPerfilU === 3
                    ? ''
                    : (
                        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

                            <div className="flex items-center gap-3 border-b border-gray-200 bg-gray-50 px-6 py-4">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                                    <Icon
                                        icon="solar:buildings-2-outline"
                                        className="text-primary"
                                        width={22}
                                    />
                                </div>

                                <div>
                                    <h3 className="text-base font-semibold text-gray-900">
                                        Cliente base
                                    </h3>
                                    <p className="text-sm text-gray-500">
                                        Selecciona el cliente base asociado al beneficiario
                                    </p>
                                </div>
                            </div>

                            <div className="grid grid-cols-12 gap-6 p-6">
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
                                                value={clienteBaseB}
                                                onChange={(value) => selectIdClienteBase(value)}
                                                onClose={() => setQueryIdClienteBase("")}
                                            >
                                                <div className="relative">

                                                    <ComboboxInput
                                                        id="idClienteBaseB"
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
                                        {errorMessages.idClienteBaseBErr}
                                    </span>
                                </div>
                            </div>
                        </div>
                    )
                }


                {/* =========================================================
                    DATOS DEL BENEFICIARIO
                ========================================================= */}
                <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

                    <div className="flex items-center gap-3 border-b border-gray-200 bg-gray-50 px-6 py-4">

                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                            <Icon
                                icon="solar:user-id-outline"
                                className="text-primary"
                                width={22}
                            />
                        </div>

                        <div>
                            <h3 className="text-base font-semibold text-gray-900">
                                Datos del beneficiario
                            </h3>

                            <p className="text-sm text-gray-500">
                                Información fiscal y de contacto
                            </p>
                        </div>

                    </div>


                    <div className="grid grid-cols-12 gap-6 p-6">

                        {/* Constancia de situación fiscal */}
                        <div className="col-span-12">
                            <div className="flex flex-col gap-3 rounded-xl border border-dashed border-primary/40 bg-primary/5 px-4 py-3 md:flex-row md:items-center md:justify-between">

                                <div className="flex min-w-0 items-center gap-3">
                                    <Icon
                                        icon="solar:document-text-outline"
                                        className="shrink-0 text-primary"
                                        width={28}
                                    />

                                    <div className="min-w-0">
                                        <p className="text-sm font-medium text-gray-800">
                                            Constancia de situación fiscal (PDF)
                                        </p>
                                        <p className="truncate text-xs text-gray-500">
                                            {constancia
                                                ? constancia.name
                                                : beneficiarioToEdit?.constanciaFiscalB
                                                    ? 'Ya tiene una constancia guardada. Sube otra para reemplazarla.'
                                                    : 'Súbela para llenar los datos automáticamente. Se guarda al dar clic en Guardar.'}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex shrink-0 items-center gap-2">
                                    {constancia && (
                                        <button
                                            type="button"
                                            onClick={() => setConstancia(null)}
                                            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
                                        >
                                            Quitar
                                        </button>
                                    )}

                                    <label
                                        htmlFor="constanciaFiscal"
                                        className="cursor-pointer rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primaryemphasis"
                                    >
                                        {constancia ? 'Cambiar PDF' : 'Subir PDF'}
                                    </label>

                                    <input
                                        id="constanciaFiscal"
                                        type="file"
                                        accept="application/pdf,.pdf"
                                        className="hidden"
                                        onChange={seleccionarConstancia}
                                    />
                                </div>

                            </div>
                        </div>

                        {/* Razón social */}
                        <div
                            className={
                                user.idPerfilU === 3 || beneficiarioToEdit?.idBeneficiario
                                    ? "md:col-span-12 col-span-12"
                                    : "md:col-span-9 col-span-12"
                            }
                        >

                            <label
                                htmlFor="nomBeneficiario"
                                className="mb-2 block text-sm font-medium text-gray-700"
                            >
                                <span className="text-red-500">*</span> Razón social
                            </label>

                            <TextInput
                                id="nomBeneficiario"
                                name="nomBeneficiario"
                                className="form-control"
                                type="text"
                                onChange={(e) =>
                                    setNomBeneficiario(e.target.value.toUpperCase())
                                }
                                value={nomBeneficiario}
                                maxLength={60}
                                disabled={isDisabledNomBeneficiario}
                                required
                            />

                            <span className="mt-1 block text-sm text-red-500">
                                {errorMessages.nomBeneficiarioErr}
                            </span>

                        </div>


                        {/* Copias */}
                        {
                            user.idPerfilU === 3 || beneficiarioToEdit?.idBeneficiario
                                ? null
                                : (

                                    <div className="md:col-span-3 col-span-12">

                                        <div className="h-full items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3">

                                            <div className="flex items-center gap-2">
                                                <Checkbox
                                                    id="isCopyClienteBase"
                                                    onChange={(e) =>
                                                        setIsCopyClienteBase(e.target.checked)
                                                    }
                                                    checked={isCopyClienteBase}
                                                />

                                                <label
                                                    htmlFor="isCopyClienteBase"
                                                    className="cursor-pointer text-sm text-gray-700"
                                                >
                                                    Cliente base
                                                </label>
                                            </div>

                                            <div className="mt-3 flex items-center gap-2">
                                                <Checkbox
                                                    id="isCopyCliente"
                                                    onChange={(e) =>
                                                        setIsCopyCliente(e.target.checked)
                                                    }
                                                    checked={isCopyCliente}
                                                />

                                                <label
                                                    htmlFor="isCopyCliente"
                                                    className="cursor-pointer text-sm text-gray-700"
                                                >
                                                    Cliente
                                                </label>
                                            </div>

                                        </div>

                                    </div>
                                    
                                )
                        }


                        {/* RFC */}
                        <div className="md:col-span-4 col-span-12">

                            <label
                                htmlFor="rfcB"
                                className="mb-2 block text-sm font-medium text-gray-700"
                            >
                                <span className="text-red-500">*</span> RFC
                            </label>

                            <TextInput
                                id="rfcB"
                                name="rfcB"
                                className="form-control"
                                type="text"
                                onChange={(e) =>
                                    setRfcB(e.target.value.toUpperCase())
                                }
                                value={rfcB}
                                maxLength={13}
                                disabled={isDisabledRfcB}
                                required
                            />

                            <span className="mt-1 block text-sm text-red-500">
                                {errorMessages.rfcBErr}
                            </span>

                        </div>


                        {/* Correo */}
                        <div className="md:col-span-8 col-span-12">

                            <label
                                htmlFor="correoB"
                                className="mb-2 block text-sm font-medium text-gray-700"
                            >
                                <span className="text-red-500">*</span> Correo electrónico
                            </label>

                            <TextInput
                                id="correoB"
                                name="correoB"
                                className="form-control"
                                type="email"
                                onChange={(e) =>
                                    setCorreoB(e.target.value.toLowerCase())
                                }
                                value={correoB}
                                maxLength={50}
                                required
                            />

                            <span className="mt-1 block text-sm text-red-500">
                                {errorMessages.correoBErr}
                            </span>

                        </div>


                        {/* País */}
                        <div className="md:col-span-6 col-span-12">

                            <label
                                htmlFor="idPaisB"
                                className="mb-2 block text-sm font-medium text-gray-700"
                            >
                                <span className="text-red-500">*</span> País
                            </label>

                            <Combobox
                                value={paisInfo}
                                onChange={(value) => selectIdPaisB(value)}
                                onClose={() => setQueryIdPaisB("")}
                                disabled={isDisabledIdPaisB}
                            >
                                <div className="relative">

                                    <ComboboxInput
                                        id="idPaisB"
                                        className={clsx(
                                            "w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm text-gray-900",
                                            "focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                                        )}
                                        displayValue={(pais: any) =>
                                            pais?.nomPais
                                        }
                                        onChange={(event) =>
                                            setQueryIdPaisB(event.target.value)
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
                                    {filterIdPaisB.map((pais) => (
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
                                {errorMessages.idPaisBErr}
                            </span>

                        </div>


                        {/* Estado */}
                        <div className="md:col-span-6 col-span-12">

                            <label
                                htmlFor="idEstadoB"
                                className="mb-2 block text-sm font-medium text-gray-700"
                            >
                                <span className="text-red-500">*</span> Estado
                            </label>

                            <Combobox
                                value={estadoInfo}
                                onChange={(value) => selectIdEstadoB(value)}
                                onClose={() => setQueryIdEstadoB("")}
                            >
                                <div className="relative">

                                    <ComboboxInput
                                        id="idEstadoB"
                                        className={clsx(
                                            "w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm text-gray-900",
                                            "focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                                        )}
                                        displayValue={(estado: any) =>
                                            estado?.nomEstado
                                        }
                                        onChange={(event) =>
                                            setQueryIdEstadoB(event.target.value)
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
                                    {filterIdEstadoB.map((estado: any) => (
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
                                {errorMessages.idEstadoBErr}
                            </span>

                        </div>


                        {/* Código postal */}
                        <div className="md:col-span-6 col-span-12">

                            <label
                                htmlFor="codigoPostalB"
                                className="mb-2 block text-sm font-medium text-gray-700"
                            >
                                <span className="text-red-500">*</span> Código postal
                            </label>

                            <Combobox
                                value={codigoPostalB}
                                onChange={(value) => selectCodigoPostalB(value)}
                            >
                                <div className="relative">

                                    <ComboboxInput
                                        id="codigoPostalB"
                                        className={clsx(
                                            "w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm text-gray-900 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                                        )}
                                        displayValue={(codigoPostalB: any) =>
                                            codigoPostalB.nomCodigoPostal ||
                                            queryCodigoPostalB
                                        }
                                        onChange={(event) =>
                                            searchCodigoPostalB(
                                                event.target.value.toUpperCase()
                                            )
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
                                    {
                                        filterCodigoPostalB
                                            ? filterCodigoPostalB.map((codigoPostalB) => (
                                                <ComboboxOption
                                                    key={codigoPostalB.idCodigoPostal}
                                                    value={codigoPostalB}
                                                    className="group flex cursor-pointer gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 data-[focus]:bg-gray-50 data-[focus]:text-primary"
                                                >
                                                    <div>

                                                        <div className="flex">
                                                            <p className="pr-2 text-[13px] font-bold">
                                                                {codigoPostalB.nomCodigoPostal}
                                                            </p>

                                                            <span>-</span>

                                                            <p className="pl-2 text-[13px]">
                                                                {codigoPostalB.estadoCP}
                                                            </p>
                                                        </div>

                                                        <div className="flex">
                                                            <p className="pr-2 text-[13px]">
                                                                {codigoPostalB.municipioCP}
                                                            </p>

                                                            <span>-</span>

                                                            <p className="pl-2 text-[13px]">
                                                                {codigoPostalB.coloniaCP}
                                                            </p>
                                                        </div>

                                                    </div>
                                                </ComboboxOption>
                                            ))
                                            : ''
                                    }
                                </ComboboxOptions>
                            </Combobox>

                            <span className="mt-1 block text-sm text-red-500">
                                {errorMessages.codigoPostalBErr}
                            </span>

                        </div>


                        {/* Municipio */}
                        <div className="md:col-span-6 col-span-12">

                            <label
                                htmlFor="municipioB"
                                className="mb-2 block text-sm font-medium text-gray-700"
                            >
                                <span className="text-red-500">*</span> Municipio
                            </label>

                            <TextInput
                                id="municipioB"
                                name="municipioB"
                                className="form-control"
                                type="text"
                                onChange={(e) =>
                                    setMunicipioB(e.target.value.toUpperCase())
                                }
                                value={municipioB}
                                maxLength={200}
                            />

                            <span className="mt-1 block text-sm text-red-500">
                                {errorMessages.municipioBErr}
                            </span>

                        </div>


                        {/* Colonia */}
                        <div className="md:col-span-6 col-span-12">

                            <label
                                htmlFor="coloniaB"
                                className="mb-2 block text-sm font-medium text-gray-700"
                            >
                                <span className="text-red-500">*</span> Colonia
                            </label>

                            <TextInput
                                id="coloniaB"
                                name="coloniaB"
                                className="form-control"
                                type="text"
                                onChange={(e) =>
                                    setColoniaB(e.target.value.toUpperCase())
                                }
                                value={coloniaB}
                                maxLength={60}
                                required
                            />

                            <span className="mt-1 block text-sm text-red-500">
                                {errorMessages.coloniaBErr}
                            </span>

                        </div>


                        {/* Calle */}
                        <div className="md:col-span-6 col-span-12">

                            <label
                                htmlFor="calleB"
                                className="mb-2 block text-sm font-medium text-gray-700"
                            >
                                <span className="text-red-500">*</span> Calle
                            </label>

                            <TextInput
                                id="calleB"
                                name="calleB"
                                className="form-control"
                                type="text"
                                onChange={(e) =>
                                    setCalleB(e.target.value.toUpperCase())
                                }
                                value={calleB}
                                maxLength={60}
                                required
                            />

                            <span className="mt-1 block text-sm text-red-500">
                                {errorMessages.calleBErr}
                            </span>

                        </div>


                        {/* Número exterior */}
                        <div className="md:col-span-4 col-span-12">

                            <label
                                htmlFor="numExteriorB"
                                className="mb-2 block text-sm font-medium text-gray-700"
                            >
                                <span className="text-red-500">*</span> Número exterior
                            </label>

                            <TextInput
                                id="numExteriorB"
                                name="numExteriorB"
                                className="form-control"
                                type="text"
                                onChange={(e) =>
                                    setNumExteriorB(e.target.value.toUpperCase())
                                }
                                value={numExteriorB}
                                maxLength={50}
                                required
                            />

                            <span className="mt-1 block text-sm text-red-500">
                                {errorMessages.numExteriorBErr}
                            </span>

                        </div>


                        {/* Número interior */}
                        <div className="md:col-span-4 col-span-12">

                            <label
                                htmlFor="numInteriorB"
                                className="mb-2 block text-sm font-medium text-gray-700"
                            >
                                Número interior
                            </label>

                            <TextInput
                                id="numInteriorB"
                                name="numInteriorB"
                                className="form-control"
                                type="text"
                                onChange={(e) =>
                                    setNumInteriorB(e.target.value.toUpperCase())
                                }
                                value={numInteriorB}
                                maxLength={50}
                            />

                        </div>

                    </div>
                </div>


                {/* =========================================================
                    DATOS DEL CLIENTE
                ========================================================= */}
                {
                    !isCopyCliente || beneficiarioToEdit?.idBeneficiario
                        ? null
                        : (
                            <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

                                <div className="flex items-center gap-3 border-b border-gray-200 bg-gray-50 px-6 py-4">

                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                                        <Icon
                                            icon="solar:document-text-outline"
                                            className="text-primary"
                                            width={22}
                                        />
                                    </div>

                                    <div>
                                        <h3 className="text-base font-semibold text-gray-900">
                                            Datos del cliente
                                        </h3>

                                        <p className="text-sm text-gray-500">
                                            Información fiscal y configuración de facturación
                                        </p>
                                    </div>

                                </div>


                                <div className="grid grid-cols-12 gap-6 p-6">


                                    {/* Correo */}
                                    <div className="md:col-span-12 col-span-12">

                                        <label
                                            htmlFor="correoC"
                                            className="mb-2 block text-sm font-medium text-gray-700"
                                        >
                                            <span className="text-red-500">*</span> Correo electrónico
                                        </label>

                                        <TextInput
                                            id="correoC"
                                            name="correoC"
                                            className="form-control"
                                            type="email"
                                            onChange={(e) =>
                                                setCorreoC(e.target.value.toLowerCase())
                                            }
                                            value={correoC}
                                            maxLength={50}
                                            required
                                        />

                                        <span className="mt-1 block text-sm text-red-500">
                                            {errorMessages.correoCErr}
                                        </span>

                                    </div>

                                    {/* Forma de pago */}
                                    <div className="md:col-span-6 col-span-12">

                                        <label
                                            htmlFor="idFormaPagoC"
                                            className="mb-2 block text-sm font-medium text-gray-700"
                                        >
                                            <span className="text-red-500">*</span> Forma de pago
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

                                        <span className="mt-1 block text-sm text-red-500">
                                            {errorMessages.idFormaPagoCErr}
                                        </span>

                                    </div>

                                    {/* Régimen fiscal */}
                                    <div className="md:col-span-6 col-span-12">

                                        <label
                                            htmlFor="idRegimenFiscalC"
                                            className="mb-2 block text-sm font-medium text-gray-700"
                                        >
                                            <span className="text-red-500">*</span> Régimen fiscal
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

                                        <span className="mt-1 block text-sm text-red-500">
                                            {errorMessages.idRegimenFiscalCErr}
                                        </span>

                                    </div>

                                    {/* Cuota básica normal */}
                                    <div className="md:col-span-4 col-span-12">

                                        <label
                                            htmlFor="cuotaAsignadaC"
                                            className="mb-2 block text-sm font-medium text-gray-700"
                                        >
                                            <span className="text-red-500">*</span> Cuota asignada
                                        </label>

                                        <TextInput
                                            id="cuotaAsignadaC"
                                            name="cuotaAsignadaC"
                                            className="form-control"
                                            type="number"
                                            onChange={(e) =>
                                                setCuotaAsignadaC(Number(e.target.value))
                                            }
                                            value={cuotaAsignadaC}
                                            maxLength={7}
                                            required
                                        />

                                        <span className="mt-1 block text-sm text-red-500">
                                            {errorMessages.cuotaAsignadaCErr}
                                        </span>

                                    </div>

                                    {/* Cuota contenedor uno */}
                                    <div className="md:col-span-4 col-span-12">

                                        <label
                                            htmlFor="cuotaContenedorUnoC"
                                            className="mb-2 block text-sm font-medium text-gray-700"
                                        >
                                            <span className="text-red-500">*</span> Cuota final contenedor uno
                                        </label>

                                        <TextInput
                                            id="cuotaContenedorUnoC"
                                            name="cuotaContenedorUnoC"
                                            className="form-control"
                                            type="number"
                                            onChange={(e) =>
                                                setCuotaContenedorUnoC(Number(e.target.value))
                                            }
                                            value={cuotaContenedorUnoC}
                                            maxLength={7}
                                            required
                                        />

                                        <span className="mt-1 block text-sm text-red-500">
                                            {errorMessages.cuotaContenedorUnoCErr}
                                        </span>

                                    </div>

                                    {/* Cuota contenedor dos */}
                                    <div className="md:col-span-4 col-span-12">

                                        <label
                                            htmlFor="cuotaContenedorDosC"
                                            className="mb-2 block text-sm font-medium text-gray-700"
                                        >
                                            <span className="text-red-500">*</span> Cuota final contenedor dos
                                        </label>

                                        <TextInput
                                            id="cuotaContenedorDosC"
                                            name="cuotaContenedorDosC"
                                            className="form-control"
                                            type="number"
                                            onChange={(e) =>
                                                setCuotaContenedorDosC(Number(e.target.value))
                                            }
                                            value={cuotaContenedorDosC}
                                            maxLength={7}
                                            required
                                        />

                                        <span className="mt-1 block text-sm text-red-500">
                                            {errorMessages.cuotaContenedorDosCErr}
                                        </span>

                                    </div>

                                    {/* Costos SafeLink */}
                                    <div className="md:col-span-4 col-span-12">

                                        <label
                                            htmlFor="costoContenedorSecoSafeC"
                                            className="mb-2 block text-sm font-medium text-gray-700"
                                        >
                                            Costo contenedor seco
                                        </label>

                                        <TextInput
                                            id="costoContenedorSecoSafeC"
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

                                    <div className="md:col-span-4 col-span-12">

                                        <label
                                            htmlFor="costoContenedorRefrigeradoSafeC"
                                            className="mb-2 block text-sm font-medium text-gray-700"
                                        >
                                            Costo contenedor refrigerado
                                        </label>

                                        <TextInput
                                            id="costoContenedorRefrigeradoSafeC"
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

                                    <div className="md:col-span-4 col-span-12">

                                        <label
                                            htmlFor="costoContenedorIsotanqueSafeC"
                                            className="mb-2 block text-sm font-medium text-gray-700"
                                        >
                                            Costo contenedor isotanque
                                        </label>

                                        <TextInput
                                            id="costoContenedorIsotanqueSafeC"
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

                                    <div className="md:col-span-4 col-span-12">

                                        <label
                                            htmlFor="costoMinimoSafelinkC"
                                            className="mb-2 block text-sm font-medium text-gray-700"
                                        >
                                            Costo mínimo SafeLink
                                        </label>

                                        <TextInput
                                            id="costoMinimoSafelinkC"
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

                                    {/* Días de vencimiento */}
                                    <div className="md:col-span-4 col-span-12">

                                        <label
                                            htmlFor="diasVencimientoC"
                                            className="mb-2 block text-sm font-medium text-gray-700"
                                        >
                                            <span className="text-red-500">*</span> Días de vencimiento
                                        </label>

                                        <TextInput
                                            id="diasVencimientoC"
                                            name="diasVencimientoC"
                                            className="form-control"
                                            type="number"
                                            onChange={(e) =>
                                                setDiasVencimientoC(e.target.value)
                                            }
                                            value={diasVencimientoC}
                                            maxLength={7}
                                            required
                                        />

                                        <span className="mt-1 block text-sm text-red-500">
                                            {errorMessages.diasVencimientoCErr}
                                        </span>

                                    </div>

                                </div>
                            </div>
                        )
                }


                {/* =========================================================
                    NOTA Y FOOTER
                ========================================================= */}
                <ModalFooterActions
                    onClose={onClose}
                    isEdit={!!beneficiarioToEdit}
                />

            </form>
            </div>

            <Modal show={isModalOpenClienteBase} size="4xl" onClose={closeModal} >
                <ModalHeader 
                    icon="solar:buildings-2-outline"
                    title='Agregar un cliente base'
                    description="Administra la información de los clientes base." 
                />
                <Modal.Body>
                    <FormClienteBase clienteBaseToEdit={null} onClose={closeModal} />
                </Modal.Body>
            </Modal>

            {/* ALERTAS DE ACCION */}
            <GlobalAlert />

        </>
    );
};
export default FormBeneficiario;