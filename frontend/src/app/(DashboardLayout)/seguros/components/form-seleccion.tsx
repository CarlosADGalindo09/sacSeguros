"use client";
import React, { useEffect, useState } from "react";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/app/components/shadcn-ui/Default-Ui/card"
import {
  Modal,
  Button,
  TextInput,
  Label,
  Select,
  FileInput,
  Alert,
  Radio,
} from "flowbite-react";
import { useSeguroStore } from "../context"; 
import { Icon } from "@iconify/react/dist/iconify.js";
import Image from "next/image";
import { useSessionStore } from "@/app/auth/context";
import FormSeguroMercancia from "../components/form-seguro-mercancia";
import FormSeguroMercanciaSafe from "../components/form-seguro-mercancia-safe";
import FormSeguroContenedor from "../components/form-seguro-contenedor";
import FormSeguroContenedorSafe from "../components/form-seguro-contenedor-safe";

interface SeleccionFormProp{
    onCloseSeleccion:()=>void;
}

interface ErrorMessage {
    proveedorSelErr: string;
    opcionProvUnoErr: string;
    opcionProvDosErr: string;
}
const errorMessage: ErrorMessage = {
    proveedorSelErr: "",
    opcionProvUnoErr: "",
    opcionProvDosErr: "",
};

const FormSeleccion:React.FC<SeleccionFormProp> = ({onCloseSeleccion}) => {
    const {alert,clearAlert}=useSeguroStore();
    const [idTipoSolicitud,setIdTipoSolicitud]=useState(2);
    const [proveedorSel,setProveedorSel]=useState(2);
    const [opcionProvUno,setOpcionProvUno]=useState(-1);
    const [opcionProvDos,setOpcionProvDos]=useState(-1);
    const [isModalOpenMercancia,setIsModalOpenMercancia]=useState(false);
    const [isModalOpenContenedor,setIsModalOpenContenedor]=useState(false);
    const [errorMessages, setErrorMessages] = useState(errorMessage);
    const {user}=useSessionStore();
    const userNew=JSON.parse(user);

    /* CERRAMOS LA VENTANA MODAL DE ADD/UPDATE MERCANCIA*/
    const closeModalMercancia=()=>{
        setIsModalOpenMercancia(false);
    }

    /* CERRAMOS LA VENTANA MODAL DE ADD/UPDATE CONTENEDOR FormEvent*/
    const closeModalContenedor=()=>{
        setIsModalOpenContenedor(false);
    }

    const handleDownloadFile = () => {
        // URL del archivo a descargar (puede ser una URL externa o un archivo local)
        const fileUrl = '/documents/base/formato_solicitud.xlsx'; // Reemplaza con tu URL
        const fileName = 'formato_solicitud.xlsx'; // Nombre que tendrá el archivo descargado

        // Crear un enlace temporal
        const link = document.createElement('a');
        link.href = fileUrl;
        link.download = fileName; // Establece el nombre del archivo
        document.body.appendChild(link);
        link.click(); // Simula el clic en el enlace
        document.body.removeChild(link); // Limpia el DOM
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.stopPropagation();
        e.preventDefault();

        const error: ErrorMessage = {
            proveedorSelErr: "",
            opcionProvUnoErr: "",
            opcionProvDosErr: "",
        };

        if(opcionProvUno===-1 && proveedorSel===1){
            error.opcionProvUnoErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if(opcionProvDos===-1 && proveedorSel===2){
            error.opcionProvDosErr = "Campo obligatorio";
            setErrorMessages(error);
        } else{

            const sinError: ErrorMessage = {
                proveedorSelErr: "",
                opcionProvUnoErr: "",
                opcionProvDosErr: "",
            };

            //PROVEEDOR UNO
            if(proveedorSel===1){

                //CARGA
                if(opcionProvUno===1){
                    setIdTipoSolicitud(1)
                    setIsModalOpenMercancia(true);
                //CONTENEDOR
                }else if(opcionProvUno===2){
                    setIdTipoSolicitud(2)
                    setIsModalOpenContenedor(true);
                }

            }else if(proveedorSel===2){

                //CARGA
                if(opcionProvDos===1){
                    setIdTipoSolicitud(17980)
                    setIsModalOpenMercancia(true);
                //CARGA 0%
                }else if(opcionProvDos===2){
                    setIdTipoSolicitud(18013)
                    setIsModalOpenMercancia(true);
                //CONTENEDOR
                }else if(opcionProvDos===3){
                    setIdTipoSolicitud(18018)
                    setIsModalOpenContenedor(true);
                }
            }

            setErrorMessages(sinError);

            
        }  
    };

    useEffect(() => {
        //ACTIVAN LAS ALERTAS DE MENSAJES DE ACCION 
        if(alert){
        const timer=setTimeout(() => {
        clearAlert();
        }, 3000);
        return ()=> clearTimeout(timer);
        }
    }, [alert, clearAlert]);

    return (
        <>
        <div>
            <form onSubmit={handleSubmit}>

                <div className="grid grid-cols-12 gap-6 mt-4 mb-4">
                
                    <div className="md:col-span-6 col-span-12">
                        <Card className="w-full">
                            <CardHeader className="flex flex-row justify-between w-full items-center">
                                <div>
                                <CardTitle>Proveedor APAR</CardTitle>
                                </div>
                            </CardHeader>
                            <CardContent>
                                <div className="md:col-span-12 col-span-12">      
                                    <div className="md:col-span-6 col-span-12  flex items-center gap-2">
                                        <Radio id="si" name="remolque" value="1" checked={proveedorSel===1}   onChange={(e) => setProveedorSel(Number(e.target.value))} />
                                        
                                        <Image
                                            src="/images/logos/apar.PNG"
                                            alt="safeLink"
                                            height="100"
                                            width="100"
                                        />
                                        
                                    </div>                          
                                    
                                </div>                                   

                                <div className="md:col-span-12 col-span-12 pt-3">
                                    <label htmlFor="" className="mb-2 block capitalize text-black">
                                        <span className="text-red-500">*</span>Tipo de solicitud:
                                    </label>
                                    <Select
                                        id="opcionProvUno"
                                        className="select-md"
                                        name="opcionProvUno"
                                        onChange={(e)=>setOpcionProvUno(Number(e.target.value))}
                                        value={opcionProvUno}
                                    >
                                        <option value="-1">-Selecciona tipo de solicitud-</option>
                                        <option value="1">SOLICITUD DE CARGA</option>
                                        <option value="2">SOLICITUD DE CONTENEDOR</option>
                                    </Select>
                                    <span className="text-red-500">{errorMessages.opcionProvUnoErr}</span>

                                </div>

                            </CardContent>
                        </Card>
                    </div>

                    <div className="md:col-span-6 col-span-12">
                        <Card className="w-full">
                            <CardHeader className="flex flex-row justify-between w-full items-center">
                                <div>
                                <CardTitle>Proveedor SafeLink</CardTitle>
                                </div>
                            </CardHeader>
                            <CardContent>
                                <div className="md:col-span-12 col-span-12">

                                    <div className="md:col-span-6 col-span-12  flex items-center gap-2">
                                        <Radio id="si" name="remolque" value="2" checked={proveedorSel===2}   onChange={(e) => setProveedorSel(Number(e.target.value))} />
                                        
                                        <Image
                                            src="/images/logos/safeLink.PNG"
                                            alt="safeLink"
                                            height="120"
                                            width="120"
                                        />
                                        
                                    </div>

                                </div>

                                <div className="md:col-span-12 col-span-12 pt-3">
                                    <label htmlFor="" className="mb-2 block capitalize text-black">
                                        <span className="text-red-500">*</span>Tipo de solicitud:
                                    </label>
                                    <Select
                                        id="opcionProvDos"
                                        className="select-md"
                                        name="opcionProvDos"
                                        onChange={(e)=>setOpcionProvDos(Number(e.target.value))}
                                        value={opcionProvDos}
                                    >
                                        <option value="-1">-Selecciona tipo de solicitud-</option>
                                        <option value="1">SOLICITUD DE CARGA</option>
                                        <option value="2">SOLICITUD DE CARGA DEDUCIBLE 0%</option>
                                        <option value="3">SOLICITUD DE CONTENEDOR</option>
                                    </Select>
                                    <span className="text-red-500">{errorMessages.opcionProvDosErr}</span>

                                </div>
                            </CardContent>
                        </Card>
                    </div>

                </div>
                
                <div className="md:col-span-6 col-span-12 pt-3">
                Nota: Los campos señalados con el <span className="text-red-500">*</span> son obligatorios.
                </div>
                <Modal.Footer className="p-0 pt-6">
                <Button color={"primary"} className="bg-primary" type="submit">
                    <Icon icon='ic:round-check' className="text-base me-1" width={24} /> Seleccionar
                </Button>
                <Button color="error" onClick={onCloseSeleccion}>
                    <Icon icon='ic:baseline-cancel' className="text-base me-1" width={24} /> Cancelar
                </Button>
                </Modal.Footer>
            </form>
        </div>

        {/* MODAL PARA AGREGAR SOLICITUD DE MERCANCIA*/}
        <Modal show={isModalOpenMercancia} size={'7xl'} onClose={closeModalMercancia} >
        <Modal.Header className="pb-0">
            <div className="grid grid-cols-12 gap-6">
            <div className="md:col-span-4 col-span-12">
                Agregar una solicitud de seguro
            </div>
            <div className="md:col-span-1 col-span-12">
                <Button color="gray" title="Descargar formato de solicitud" onClick={handleDownloadFile}><Icon icon={'ic:round-file-download'} /></Button>
            </div>
            </div>
        </Modal.Header>
        <Modal.Body>
            {
                idTipoSolicitud===1
                    ? <FormSeguroMercancia onClose={closeModalMercancia} />
                    : <FormSeguroMercanciaSafe idTipoSolicitud={idTipoSolicitud} onClose={closeModalMercancia} />
            }
            
        </Modal.Body>
        </Modal>

        {/* MODAL PARA AGREGAR SOLICITUD DE CONTENEDOR*/}
        <Modal show={isModalOpenContenedor} size={'7xl'} onClose={closeModalContenedor} >
        <Modal.Header className="pb-0">
            <div className="grid grid-cols-12 gap-6">
            <div className="md:col-span-4 col-span-12">
                Agregar una solicitud de seguro
            </div>
            <div className="md:col-span-1 col-span-12">
                <Button color="gray" title="Descargar formato de solicitud" onClick={handleDownloadFile}><Icon icon={'ic:round-file-download'} /></Button>
            </div>
            </div>
        </Modal.Header>
        <Modal.Body>
            {
                idTipoSolicitud===2
                    ? <FormSeguroContenedor onClose={closeModalContenedor} />
                    : <FormSeguroContenedorSafe idTipoSolicitud={idTipoSolicitud} onClose={closeModalContenedor} />
            }

        </Modal.Body>
        </Modal>

        {alert && (
            <Alert
            color={alert.type}
            rounded
            className="fixed mx-auto start-0 end-0 top-3 w-fit z-50"
            icon={() => (
                <Icon
                icon={alert.icon}
                className="text-green"
                height={25}
                />
            )}
            >
            <span className="ms-2 font-medium">{alert.message}</span>
            </Alert>
        )}

        </>
    );
};
export default FormSeleccion;
