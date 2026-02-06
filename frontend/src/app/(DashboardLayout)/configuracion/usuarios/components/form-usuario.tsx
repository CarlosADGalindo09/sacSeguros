"use client";
import React, { useEffect, useState } from "react";
import {
  Modal,
  Button,
  TextInput,
  Label,
  Select,
} from "flowbite-react";
import { useUsuarioStore } from "../context"; 
import { tipoDataUsuario } from "../type/type-usuario";
import { Icon } from "@iconify/react/dist/iconify.js";
import { useSessionStore } from "@/app/auth/context";

interface UsuarioFormProp{
    usuarioToEdit?:Omit<tipoDataUsuario,'acciones'> | null;
    onClose:()=>void;
}

interface ErrorMessage {
    nomUsuarioErr: string;
    correoUErr: string;
    passwordUErr: string;
    idPerfilUErr: string;
    idEmpresaUErr: string;
}
const errorMessage: ErrorMessage = {
    nomUsuarioErr: "",
    correoUErr: "",
    passwordUErr: "",
    idPerfilUErr: "",
    idEmpresaUErr: "",
};

const FormUsuario:React.FC<UsuarioFormProp> = ({onClose,usuarioToEdit}) => {
    const {usuarios,empresas,addUsuario,updateUsuario,getEmpresas}=useUsuarioStore();
    const [nomUsuario,setNomUsuario]=useState(usuarioToEdit?.nomUsuario || '');
    const [correoU,setCorreoU]=useState(usuarioToEdit?.correoU || '');
    const [passwordU,setPasswordU]=useState(usuarioToEdit?.passwordU || '');
    const [idPerfilU,setIdPerfilU]=useState(usuarioToEdit?.idPerfilU || -1);
    const [idEmpresaU,setIdEmpresaU]=useState(usuarioToEdit?.idEmpresaU || 0);
    const [isDisabledClienteBase,setIsDisabledClienteBase]=useState(usuarioToEdit?.idPerfilU===3 ? false : true);
    const [isDisabledCorreo,setIsDisabledCorreo]=useState(usuarioToEdit?.correoU ? true : false);
    const [errorMessages, setErrorMessages] = useState(errorMessage);
    const {user}=useSessionStore();
    const userNew=JSON.parse(user);


    const handlePerfil = (valor:number)=>{
        setIdPerfilU(valor);
        if(valor==3){
            setIsDisabledClienteBase(false);
        }else{
            setIsDisabledClienteBase(true);
        }
    }

    //VERIFICAMOS SI EL CORREO DEL USUARIO YA SE AGREGO
    const verificarCorreoUsuario = (correoUsuario:any) => {
        if(usuarioToEdit?.idUsuario){
            const foundUsuario:any=usuarios.find((usuario)=>(usuario.correoU===correoUsuario && usuario.idUsuario!==usuarioToEdit?.idUsuario));
            if(foundUsuario){
                return true 
            } else{
                return false
            }
        }else{
            const foundUsuario:any=usuarios.find((usuario)=>(usuario.correoU===correoUsuario));
            if(foundUsuario){
                return true 
            } else{
                return false
            }
        }
        
    };

    const handleChangeContrasena = (valor:string) => {
        // Reemplaza todos los espacios en blanco (\s) de forma global (g)
        const result = valor.replace(/\s/g, '');
        setPasswordU(result);
    };

    const handleSubmit = async (e: { preventDefault: () => void }) => {
        e.preventDefault();

        const error: ErrorMessage = {
            nomUsuarioErr: "",
            correoUErr: "",
            passwordUErr: "",
            idPerfilUErr: "",
            idEmpresaUErr: "",
        };

        if (!nomUsuario.trim()) {
            error.nomUsuarioErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (!correoU.trim()){
            error.correoUErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (verificarCorreoUsuario(correoU)){
            error.correoUErr = "El correo ya se asigno a otro usuario";
            setErrorMessages(error);
        } else if (passwordU.length<8){
            error.passwordUErr = "Faltan caracteres";
            setErrorMessages(error);
        } else if (idPerfilU==-1){
            error.idPerfilUErr = "Campo obligatorio";
            setErrorMessages(error);
        } else{

            const sinError: ErrorMessage = {
                nomUsuarioErr: "",
                correoUErr: "",
                passwordUErr: "",
                idPerfilUErr: "",
                idEmpresaUErr: "",
            };

            setErrorMessages(sinError);

            const formUsuario = {nomUsuario,correoU,passwordU,idPerfilU,idEmpresaU}
        
            if(usuarioToEdit?.idUsuario){
            await updateUsuario(usuarioToEdit.idUsuario,formUsuario);
            }else{
            await addUsuario(formUsuario);
            }
            onClose();
        }
    };

    useEffect(()=>{
        /* CARGAMOS LA LISTA DE REGISTROS */
        getEmpresas();
    
    },[getEmpresas]);

    return (
        <>
        <div>
            <form onSubmit={handleSubmit}>
                <div className="grid grid-cols-12 gap-6">
                    <div className="md:col-span-12 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Nombre completo:
                        </label>
                        <TextInput
                            name="nombreUsuario"
                            className="form-control"
                            type="text"
                            onChange={(e)=>setNomUsuario(e.target.value.toUpperCase())}
                            value={nomUsuario}
                            maxLength={60}
                            required
                        />
                        <span className="text-red-500">{errorMessages.nomUsuarioErr}</span>
                    </div>
                    <div className="md:col-span-12 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Correo electrónico:
                        </label>
                        <TextInput
                            name="correoUsuario"
                            className="form-control"
                            type="email"
                            onChange={(e)=>setCorreoU(e.target.value.toLowerCase())}
                            value={correoU}
                            maxLength={50}
                            disabled={isDisabledCorreo}
                            required
                        />
                        <span className="text-red-500">{errorMessages.correoUErr}</span>
                    </div>
                    <div className="md:col-span-6 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Contraseña:
                        </label>
                        <TextInput
                            name="passwordUsuario"
                            className="form-control"
                            type="password"
                            onChange={(e)=>handleChangeContrasena(e.target.value)}
                            value={passwordU}
                            maxLength={20}
                            required
                        />
                        <span className="text-red-500">{errorMessages.passwordUErr}</span>
                    </div>
                    <div className="md:col-span-6 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Perfil:
                        </label>
                        <Select
                            id="idPerfilUsuario"
                            className="select-md"
                            name="idPerfilUsuario"
                            onChange={(e)=>handlePerfil(Number(e.target.value))}
                            value={idPerfilU}
                        >
                            <option value="-1">-Selecciona un perfil-</option>
                            {userNew.idPerfilU===1
                                ? (<option value="1">ADMINISTRADOR</option>)
                                : ''
                            }                            
                            <option value="2">PERSONAL SAC</option>
                            <option value="3">PERSONAL DEL CLIENTE</option>
                        </Select>
                        <span className="text-red-500">{errorMessages.idPerfilUErr}</span>
                    </div>
                    <div className="md:col-span-12 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Cliente base:
                        </label>
                        <Select
                            id="idEmpresaUsuario"
                            className="select-md"
                            name="idEmpresaUsuario"
                            onChange={(e)=>setIdEmpresaU(Number(e.target.value))}
                            value={idEmpresaU}
                            disabled={isDisabledClienteBase}
                        >
                            <option value="-1">-Selecciona un cliente base-</option>
                            {empresas.map((item) => [
                                <option key={item.idClienteBase} value={item.idClienteBase}>{item.nomClienteBase}</option>
                            ])}
                        </Select>
                        <span className="text-red-500">{errorMessages.idEmpresaUErr}</span>
                    </div>
                </div>
                <div className="md:col-span-6 col-span-12 pt-3">
                Nota: Los campos señalados con el <span className="text-red-500">*</span> son obligatorios.
                </div>
                <Modal.Footer className="p-0 pt-6">
                <Button color={"primary"} className="bg-primary" type="submit">
                    <Icon icon='ic:baseline-save' className="text-base me-1" width={24} /> {usuarioToEdit ? 'Actualizar' : 'Agregar'}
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
export default FormUsuario;