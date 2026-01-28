"use client";
import React, { useEffect, useState } from "react";
import {
  Modal,
  Button,
  TextInput,
  Label,
  Select,
  Checkbox,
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
import { tipoDataDomicilioCliente } from "@/app/(DashboardLayout)/types/domicilio-cliente/type-domicilio-cliente";
import { Icon } from "@iconify/react/dist/iconify.js";
import { usePathname } from "next/navigation";
import clsx from "clsx";

interface DomicilioClienteFormProp{
    domicilioClienteToEdit?:Omit<tipoDataDomicilioCliente,'acciones'> | null;
    onClose:()=>void;
}

interface ErrorMessage {
    codigoPostalDCErr: string;
    paisDCErr: string;
    estadoDCErr: string;
    municipioDCErr: string;
    coloniaDCErr: string;
    calleDCErr: string;
    numExteriorDCErr: string;
    numInteriorDCErr: string;
    diasVencimientoDCErr: string;
    defaultDCErr: string;
}
const errorMessage: ErrorMessage = {
    codigoPostalDCErr: "",
    paisDCErr: "",
    estadoDCErr: "",
    municipioDCErr: "",
    coloniaDCErr: "",
    calleDCErr: "",
    numExteriorDCErr: "",
    numInteriorDCErr: "",
    diasVencimientoDCErr: "",
    defaultDCErr: "",
};

const FormDomicilioCliente:React.FC<DomicilioClienteFormProp> = ({onClose,domicilioClienteToEdit}) => {
  const pathName = usePathname();
  const idString = pathName.split("/").pop();
  const idClienteDC=Number(idString);
  const {updateDomicilioClienteC,addDomicilioClienteC,codigosPostal,getCodigosPostal,getPaises,paises,getEstados,estados,getMunicipios,municipios,getDomicilioClienteC}=useClienteStore();
  const [codigoPostalDC,setCodigoPostalDC]=useState(domicilioClienteToEdit?.codigoPostalDC || '');
  const [queryCodigoPostalDC, setQueryCodigoPostalDC] = useState<string>(domicilioClienteToEdit?.codigoPostalDC || '');
  const [paisDC,setPaisDC]=useState(domicilioClienteToEdit?.paisDC || '');
  const [estadoDC,setEstadoDC]=useState(domicilioClienteToEdit?.estadoDC || '');
  const [municipioDC,setMunicipioDC]=useState(domicilioClienteToEdit?.municipioDC || '');
  const [queryPaisDC, setQueryPaisDC] = useState<string>("");
  const [queryEstadoDC, setQueryEstadoDC] = useState<string>("");
  const [queryMunicipioDC, setQueryMunicipioDC] = useState<string>("");
  const [coloniaDC,setColoniaDC]=useState(domicilioClienteToEdit?.coloniaDC || '');
  const [calleDC,setCalleDC]=useState(domicilioClienteToEdit?.calleDC || '');
  const [numExteriorDC,setNumExteriorDC]=useState(domicilioClienteToEdit?.numExteriorDC || '');
  const [numInteriorDC,setNumInteriorDC]=useState(domicilioClienteToEdit?.numInteriorDC || '');
  const [diasVencimientoDC,setDiasVencimientoDC]=useState(domicilioClienteToEdit?.diasVencimientoDC || '');

  let editDefaultDC;
  if(domicilioClienteToEdit?.defaultDC){
    if(domicilioClienteToEdit?.defaultDC===1){
        editDefaultDC=true;
    }else{
        editDefaultDC=false;
    }
  }
  const [defaultDC,setDefaultDC]=useState(editDefaultDC || false);
  const [errorMessages, setErrorMessages] = useState(errorMessage);

  const filterPaisDC =
        queryPaisDC === ""
            ? paises
            : paises.filter((PaisCobertura:any) => {
                return PaisCobertura.nomPais.toUpperCase().includes(queryPaisDC.toUpperCase());
            });

    const selectPaisDC = (valor:any) => {
        setPaisDC(valor);
        setQueryPaisDC(valor);
    }; 

    const filterEstadoDC =
        queryEstadoDC === ""
            ? estados
            : estados.filter((estadoCobertura:any) => {
                return estadoCobertura.nomEstado.toUpperCase().includes(queryEstadoDC.toUpperCase());
            });

    const selectEstadoDC = (valor:any) => {
        setEstadoDC(valor);
        setQueryEstadoDC(valor);
    }; 

    const filterMunicipioDC =
        queryMunicipioDC === ""
            ? municipios
            : municipios.filter((municipioCobertura:any) => {
                return municipioCobertura.nomMunicipio.toUpperCase().includes(queryMunicipioDC.toUpperCase());
            });

    const selectMunicipioDC = (valor:any) => {
        setMunicipioDC(valor);
        setQueryMunicipioDC(valor);
    };
  
    const filterCodigoPostalDC =
        queryCodigoPostalDC.length<3
            ? ''
            : codigosPostal.filter((codigoPostal:any) => {
                return codigoPostal.nomCodigoPostal.toUpperCase().includes(queryCodigoPostalDC.toUpperCase());
            });     

    //SE EJECUTA AL ESCRIBIR EN LA BUSQUEDA
    const searchCodigoPostalDC = (valor:any) => {
        setCodigoPostalDC(valor);
        setQueryCodigoPostalDC(valor);
    };

    //AL SELECCIONAR UNA OPCION DEL CODIGO POSTAL SE INSERTA A LOS CAMPOS
    const selectCodigoPostalDC = (valor:any) => {
            setCodigoPostalDC(valor.nomCodigoPostal);
            setQueryCodigoPostalDC(valor.nomCodigoPostal);
            setEstadoDC(valor.estadoCP);
            setMunicipioDC(valor.municipioCP);
            setColoniaDC(valor.coloniaCP);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        e.stopPropagation();

        const error: ErrorMessage = {
            codigoPostalDCErr: "",
            paisDCErr: "",
            estadoDCErr: "",
            municipioDCErr: "",
            coloniaDCErr: "",
            calleDCErr: "",
            numExteriorDCErr: "",
            numInteriorDCErr: "",
            diasVencimientoDCErr: "",
            defaultDCErr: "",
        };

        if (!codigoPostalDC.trim()) {
            error.codigoPostalDCErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (codigoPostalDC.length<5){
            error.codigoPostalDCErr = "Faltan números";
            setErrorMessages(error);
        } else if (!paisDC.trim()){
            error.paisDCErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!estadoDC.trim()){
            error.estadoDCErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!municipioDC.trim()){
            error.municipioDCErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!coloniaDC.trim()){
            error.coloniaDCErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!calleDC.trim()){
            error.calleDCErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!numExteriorDC.trim()){
            error.numExteriorDCErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!diasVencimientoDC){
            error.diasVencimientoDCErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(diasVencimientoDC)<1){
            error.diasVencimientoDCErr = "No puede ser menor a 1";
            setErrorMessages(error);
        } else{
            const sinError: ErrorMessage = {
                codigoPostalDCErr: "",
                paisDCErr: "",
                estadoDCErr: "",
                municipioDCErr: "",
                coloniaDCErr: "",
                calleDCErr: "",
                numExteriorDCErr: "",
                numInteriorDCErr: "",
                diasVencimientoDCErr: "",
                defaultDCErr: "",
            };

            setErrorMessages(sinError);

            const formDomicilioCliente = {idClienteDC,codigoPostalDC,paisDC,estadoDC,municipioDC,coloniaDC,calleDC,numExteriorDC,numInteriorDC,diasVencimientoDC,defaultDC}
        
            if(domicilioClienteToEdit?.idDomicilioCliente){
                await updateDomicilioClienteC(domicilioClienteToEdit.idDomicilioCliente,formDomicilioCliente);
            }else{
                await addDomicilioClienteC(formDomicilioCliente);
            }

            await getDomicilioClienteC(idClienteDC);

            onClose();
        }    
    };

    useEffect(()=>{
        /* CARGAMOS LA LISTA DE REGISTROS */
        getPaises();
        getEstados();
        getMunicipios();
        getCodigosPostal();
    },[getPaises,getEstados,getMunicipios,getCodigosPostal]);

  return (
    <>
      <div>
        <form onSubmit={handleSubmit}>

            <div className="grid grid-cols-12 gap-6 pt-5">

                <div className="md:col-span-3 col-span-12">
                    <label htmlFor="" className="mb-2 block capitalize text-black">
                        <span className="text-red-500">*</span>Pais:
                    </label>

                    <Combobox
                        value={paisDC}
                        onChange={(value) => setPaisDC(value || '')}
                        /* onClose={() => setQueryPaisDestinoCobertura("")} */
                        >
                            <div className="relative">
                                <ComboboxInput
                                className={clsx(
                                    "w-full ui-form-control rounded-md p-2 text-black",
                                    "focus:outline-none focus:dark:ring-2 focus:dark:ring-white/25"
                                )}
                                displayValue={(paisDC: any) => paisDC || queryPaisDC}
                                onChange={(event) => selectPaisDC(event.target.value.toUpperCase())}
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
                                {filterPaisDC.map((paisDC) => (
                                <ComboboxOption
                                    key={paisDC.idPais}
                                    value={paisDC.nomPais}
                                    className="group flex cursor-pointer ui-dropdown-item bg-hover dark:bg-hover hover:text-primary text-primary dark:text-primary data-[focus]:bg-hover data-[focus]:text-primary"
                                >
                                    <Icon
                                    icon="solar:check-read-linear"
                                    className="invisible  group-data-[paisDC]:visible"
                                    height={20}
                                    />
                                    <div className="text-sm text-ld hover:text-primary data-[focus]:text-primary">
                                    {paisDC.nomPais}
                                    </div>
                                </ComboboxOption>
                                ))}
                            </ComboboxOptions>
                    </Combobox>
                    <span className="text-red-500">{errorMessages.paisDCErr}</span>
                    
                </div> 

                <div className="md:col-span-5 col-span-12">
                    <label htmlFor="" className="mb-2 block capitalize text-black">
                        <span className="text-red-500">*</span>Código postal:
                    </label>

                    <Combobox
                        value={codigoPostalDC}
                        /* onChange={(value) => setCodigoPostalDC(value || '')} */
                        onChange={(value) => selectCodigoPostalDC(value)}
                        /* onClose={() => setQueryPaisDestinoCobertura("")} */
                        >
                            <div className="relative">
                                <ComboboxInput
                                className={clsx(
                                    "w-full ui-form-control rounded-md p-2 text-black",
                                    "focus:outline-none focus:dark:ring-2 focus:dark:ring-white/25"
                                )}
                                displayValue={(codigoPostalDC: any) => codigoPostalDC.nomCodigoPostal || queryCodigoPostalDC}
                                onChange={(event) => searchCodigoPostalDC(event.target.value.toUpperCase())}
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
                                {
                                    filterCodigoPostalDC
                                        ?
                                        filterCodigoPostalDC.map((codigoPostalDC) => (
                                        <ComboboxOption
                                            key={codigoPostalDC.idCodigoPostal}
                                            value={codigoPostalDC}
                                            className="group flex cursor-pointer ui-dropdown-item bg-hover dark:bg-hover hover:text-primary text-black"
                                        >
                                            <div className="">
                                                <div className="flex">
                                                    <h6 className="text-[13px] pr-2">{codigoPostalDC.nomCodigoPostal}</h6> - 
                                                    <p className="text-[13px] pl-2">{codigoPostalDC.estadoCP}</p>
                                                </div>

                                                <div className="flex">
                                                    <p className="text-[13px] pr-2">{codigoPostalDC.municipioCP}</p> - 
                                                    <p className="text-[13px] pl-2">{codigoPostalDC.coloniaCP}</p>
                                                </div>
                                                
                                            </div>
                                        </ComboboxOption>
                                        ))
                                        :''
                                }
                            </ComboboxOptions>
                    </Combobox>
                    <span className="text-red-500">{errorMessages.codigoPostalDCErr}</span>
                </div>

                <div className="md:col-span-4 col-span-12">
                    <label htmlFor="" className="mb-2 block capitalize text-black">
                        <span className="text-red-500">*</span>Estado:
                    </label>

                    <Combobox
                        value={estadoDC}
                        onChange={(value) => setEstadoDC(value || '')}
                        /* onClose={() => setQueryPaisOrigenCobertura("")} */
                        >
                            <div className="relative">
                                <ComboboxInput
                                className={clsx(
                                    "w-full ui-form-control rounded-md p-2 text-black",
                                    "focus:outline-none focus:dark:ring-2 focus:dark:ring-white/25"
                                )}
                                displayValue={(estadoDC: any) => estadoDC || queryEstadoDC}
                                onChange={(event) => selectEstadoDC(event.target.value.toUpperCase())}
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
                                {filterEstadoDC.map((estadoDC) => (
                                <ComboboxOption
                                    key={estadoDC.idEstado}
                                    value={estadoDC.nomEstado}
                                    className="group flex cursor-pointer ui-dropdown-item bg-hover dark:bg-hover hover:text-primary text-primary dark:text-primary data-[focus]:bg-hover data-[focus]:text-primary"
                                >
                                    <Icon
                                    icon="solar:check-read-linear"
                                    className="invisible  group-data-[estadoDC]:visible"
                                    height={20}
                                    />
                                    <div className="text-sm text-ld hover:text-primary data-[focus]:text-primary">
                                    {estadoDC.nomEstado}
                                    </div>
                                </ComboboxOption>
                                ))}
                            </ComboboxOptions>
                    </Combobox>
                    <span className="text-red-500">{errorMessages.estadoDCErr}</span>
                </div>  

                <div className="md:col-span-4 col-span-12">
                    <label htmlFor="" className="mb-2 block capitalize text-black">
                        <span className="text-red-500">*</span>Municipio:
                    </label>

                    <Combobox
                        value={municipioDC}
                        onChange={(value) => setMunicipioDC(value || '')}
                        /* onClose={() => setQueryPaisOrigenCobertura("")} */
                        >
                            <div className="relative">
                                <ComboboxInput
                                className={clsx(
                                    "w-full ui-form-control rounded-md p-2 text-black",
                                    "focus:outline-none focus:dark:ring-2 focus:dark:ring-white/25"
                                )}
                                displayValue={(municipioDC: any) => municipioDC || queryMunicipioDC}
                                onChange={(event) => selectMunicipioDC(event.target.value.toUpperCase())}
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
                                {filterMunicipioDC.map((municipioDC) => (
                                <ComboboxOption
                                    key={municipioDC.idMunicipio}
                                    value={municipioDC.nomMunicipio}
                                    className="group flex cursor-pointer ui-dropdown-item bg-hover dark:bg-hover hover:text-primary text-primary dark:text-primary data-[focus]:bg-hover data-[focus]:text-primary"
                                >
                                    <Icon
                                    icon="solar:check-read-linear"
                                    className="invisible  group-data-[municipioDC]:visible"
                                    height={20}
                                    />
                                    <div className="text-sm text-ld hover:text-primary data-[focus]:text-primary">
                                    {municipioDC.nomMunicipio}
                                    </div>
                                </ComboboxOption>
                                ))}
                            </ComboboxOptions>
                    </Combobox>
                    <span className="text-red-500">{errorMessages.municipioDCErr}</span>
                </div>       

                <div className="md:col-span-4 col-span-12">
                    <label htmlFor="" className="mb-2 block capitalize text-black">
                        <span className="text-red-500">*</span>Colonia:
                    </label>
                    <TextInput
                        name="coloniaC"
                        className="form-control"
                        type="text"
                        onChange={(e)=>setColoniaDC(e.target.value.toUpperCase())}
                        value={coloniaDC}
                        maxLength={60}
                        required
                    />
                    <span className="text-red-500">{errorMessages.coloniaDCErr}</span>
                </div>     

                <div className="md:col-span-4 col-span-12">
                    <label htmlFor="" className="mb-2 block capitalize text-black">
                        <span className="text-red-500">*</span>Calle:
                    </label>
                    <TextInput
                        name="calleC"
                        className="form-control"
                        type="text"
                        onChange={(e)=>setCalleDC(e.target.value.toUpperCase())}
                        value={calleDC}
                        maxLength={60}
                        required
                    />
                    <span className="text-red-500">{errorMessages.calleDCErr}</span>
                </div>  

                <div className="md:col-span-3 col-span-12">
                    <label htmlFor="" className="mb-2 block capitalize text-black">
                        <span className="text-red-500">*</span>Número exterior:
                    </label>
                    <TextInput
                        name="numExteriorC"
                        className="form-control"
                        type="text"
                        onChange={(e)=>setNumExteriorDC(e.target.value.toUpperCase())}
                        value={numExteriorDC}
                        maxLength={10}
                        required
                    />
                    <span className="text-red-500">{errorMessages.numExteriorDCErr}</span>
                </div>       

                <div className="md:col-span-3 col-span-12">
                    <label htmlFor="" className="mb-2 block capitalize text-black">
                        Número interior:
                    </label>
                    <TextInput
                        name="numInteriorC"
                        className="form-control"
                        type="text"
                        onChange={(e)=>setNumInteriorDC(e.target.value.toUpperCase())}
                        value={numInteriorDC}
                        maxLength={10}
                    />
                </div>

                <div className="md:col-span-3 col-span-12">
                    <label htmlFor="" className="mb-2 block capitalize text-black">
                        <span className="text-red-500">*</span>Dias de vencimiento:
                    </label>
                    <TextInput
                        name="diasVencimientoDC"
                        className="form-control"
                        type="number"
                        onChange={(e)=>setDiasVencimientoDC(e.target.value)}
                        value={diasVencimientoDC}
                        maxLength={7}
                        required
                    />
                    <span className="text-red-500">{errorMessages.diasVencimientoDCErr}</span>
                </div>

                <div className="md:col-span-3 col-span-12">
                    <div className="flex items-center space-x-2 pt-9">
                        <Checkbox 
                            id="defaultDC" 
                            onChange={(e)=>setDefaultDC(e.target.checked)}
                            checked={defaultDC}
                        />
                        <label htmlFor="defaultDC" className="text-ld">
                        Predeterminado
                        </label>
                    </div>
                </div>

            </div>

            <div className="md:col-span-6 col-span-12 pt-3">
            Nota: Los campos señalados con el <span className="text-red-500">*</span> son obligatorios.
            </div>
            <Modal.Footer className="p-0 pt-6">
            <Button color={"primary"} className="bg-primary" type="submit">
                <Icon icon='ic:baseline-save' className="text-base me-1" width={24} /> {domicilioClienteToEdit ? 'Actualizar' : 'Agregar'}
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
export default FormDomicilioCliente;