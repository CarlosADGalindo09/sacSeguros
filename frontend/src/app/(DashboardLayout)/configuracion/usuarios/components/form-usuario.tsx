"use client";
import React, { useEffect, useState } from "react";
import {
    Modal,
    Button,
    TextInput,
    Select,
    Checkbox,
} from "flowbite-react";
import { useUsuarioStore } from "../context";
import { tipoDataUsuario } from "../type/type-usuario";
import { Icon } from "@iconify/react/dist/iconify.js";
import { PERFIL_ADMINISTRADOR, useSessionStore } from "@/app/auth/context";
import { useRolStore } from "@/app/(DashboardLayout)/configuracion/roles/context";
import { useClienteBaseStore } from "@/app/(DashboardLayout)/catalogos/cliente-base/context";
import GlobalAlert from "@/hooks/globalAlert";
import ModalFooterActions from "@/app/components/modal-footer-button/modal-footer-button";

interface UsuarioFormProp {
    usuarioToEdit?: Omit<tipoDataUsuario, 'acciones'> | null;
    onClose: () => void;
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

const FormUsuario: React.FC<UsuarioFormProp> = ({ onClose, usuarioToEdit }) => {
    const { usuarios, addUsuario, updateUsuario } = useUsuarioStore();

    const { clientesBase, getClienteBase } = useClienteBaseStore();

    const [nomUsuario, setNomUsuario] = useState(usuarioToEdit?.nomUsuario || '');
    const [correoU, setCorreoU] = useState(usuarioToEdit?.correoU || '');
    const [passwordU, setPasswordU] = useState(usuarioToEdit?.passwordU || '');
    const [idPerfilU, setIdPerfilU] = useState(usuarioToEdit?.idPerfilU || -1);
    const [idEmpresaU, setIdEmpresaU] = useState(usuarioToEdit?.idEmpresaU || -1);
    const [isDisabledClienteBase, setIsDisabledClienteBase] = useState(usuarioToEdit?.idPerfilU === 3 ? false : true);
    const [isDisabledCorreo, setIsDisabledCorreo] = useState(usuarioToEdit?.correoU ? true : false);
    const [errorMessages, setErrorMessages] = useState(errorMessage);
    const { user } = useSessionStore();
    const { roles, getRoles } = useRolStore();

    useEffect(() => {
        getRoles(false);
    }, [getRoles]);

    const generarPassword = () => {
        const length = Math.floor(Math.random() * (12 - 8 + 1)) + 8;

        const chars =
            'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';

        //WEB CRYPTO NATIVA DEL NAVEGADOR; ANTES SE IMPORTABA 'crypto' DE NODE Y SE EMPAQUETABA UN POLYFILL DE ~130 kB
        const bytes = window.crypto.getRandomValues(new Uint8Array(length));

        let password = '';

        for (let i = 0; i < length; i++) {
            password += chars[bytes[i] % chars.length];
        }
        setPasswordU(password)
    }

    const handlePerfil = (valor: number) => {
        setIdPerfilU(valor);
        if (valor == 3) {
            setIsDisabledClienteBase(false);
            generarPassword()
        } else {
            setIsDisabledClienteBase(true);
            setPasswordU('')
        }
    }

    //VERIFICAMOS SI EL CORREO DEL USUARIO YA SE AGREGO
    const verificarCorreoUsuario = (correoUsuario: any) => {
        if (usuarioToEdit?.idUsuario) {
            const foundUsuario: any = usuarios.find((usuario) => (usuario.correoU === correoUsuario && usuario.idUsuario !== usuarioToEdit?.idUsuario));
            if (foundUsuario) {
                return true
            } else {
                return false
            }
        } else {
            const foundUsuario: any = usuarios.find((usuario) => (usuario.correoU === correoUsuario));
            if (foundUsuario) {
                return true
            } else {
                return false
            }
        }

    };

    const handleChangeContrasena = (valor: string) => {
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
        } else if (!correoU.trim()) {
            error.correoUErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (verificarCorreoUsuario(correoU)) {
            error.correoUErr = "El correo ya se asigno a otro usuario";
            setErrorMessages(error);
        } else if (passwordU.length < 8 && !usuarioToEdit?.idUsuario) {
            error.passwordUErr = "Faltan caracteres";
            setErrorMessages(error);
        } else if (passwordU.length < 8 && usuarioToEdit?.idUsuario && passwordU) {
            error.passwordUErr = "Faltan caracteres";
            setErrorMessages(error);
        } else if (idPerfilU == -1) {
            error.idPerfilUErr = "Campo obligatorio";
            setErrorMessages(error);
        } else {

            const sinError: ErrorMessage = {
                nomUsuarioErr: "",
                correoUErr: "",
                passwordUErr: "",
                idPerfilUErr: "",
                idEmpresaUErr: "",
            };

            setErrorMessages(sinError);

            let formUsuario,result=false
            if (usuarioToEdit?.idUsuario) {
                formUsuario = { nomUsuario, correoU, idPerfilU, idEmpresaU }

                result = await updateUsuario(usuarioToEdit.idUsuario, formUsuario);
            } else {
                formUsuario = { nomUsuario, correoU, passwordU, idPerfilU, idEmpresaU }

                result = await addUsuario(formUsuario);
            }

            if(result===false) onClose();
        }
    };

    useEffect(() => {

        const errorFields = [
            { error: errorMessages.nomUsuarioErr, field: 'nombreUsuario' },
            { error: errorMessages.correoUErr, field: 'correoUsuario' },
            { error: errorMessages.passwordUErr, field: 'passwordUsuario' },
            { error: errorMessages.idPerfilUErr, field: 'idPerfilUsuario' },
            { error: errorMessages.idEmpresaUErr, field: 'idEmpresaUsuario' },
        ];

        const firstError = errorFields.find((item) => item.error);

        if (!firstError) return;

        const element = document.querySelector(
            `[name="${firstError.field}"]`
        ) as HTMLElement | null;

        if (!element) return;

        element.scrollIntoView({
            behavior: 'smooth',
            block: 'center',
        });

        setTimeout(() => {
            element.focus();

            element.classList.add(
                'ring-2',
                'ring-red-400',
                'ring-offset-2'
            );

            setTimeout(() => {
                element.classList.remove(
                    'ring-2',
                    'ring-red-400',
                    'ring-offset-2'
                );
            }, 2000);

        }, 400);

    }, [errorMessages]);

    useEffect(() => {
        /* CARGAMOS LA LISTA DE REGISTROS */
        getClienteBase();

    }, []);

    if (!user) return null;

    return (
        <>
            <div>
                <form onSubmit={handleSubmit}>
                    {/* =========================
                        DATOS DEL USUARIO
                    ========================= */}
                    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                        <div className="flex items-center gap-3 border-b border-gray-200 bg-gray-50 px-5 py-4">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                                <Icon
                                    icon="solar:user-outline"
                                    className="text-primary"
                                    width={22}
                                />
                            </div>

                            <div>
                                <h5 className="text-base font-semibold text-gray-800">
                                    Datos del usuario
                                </h5>
                                <p className="mt-0.5 text-xs text-gray-500">
                                    Información principal y datos de acceso del usuario.
                                </p>
                            </div>
                        </div>

                        <div className="grid grid-cols-12 gap-6 p-5">

                            {/* Nombre */}
                            <div className="col-span-12">
                                <label
                                    htmlFor="nombreUsuario"
                                    className="mb-2 block text-sm font-medium text-gray-700"
                                >
                                    <span className="text-red-500">*</span> Nombre completo:
                                </label>

                                <TextInput
                                    name="nombreUsuario"
                                    className="form-control"
                                    type="text"
                                    onChange={(e) => setNomUsuario(e.target.value.toUpperCase())}
                                    value={nomUsuario}
                                    maxLength={60}
                                    required
                                />

                                <span className="mt-1 block text-xs text-red-500">
                                    {errorMessages.nomUsuarioErr}
                                </span>
                            </div>

                            {/* Correo */}
                            <div className="col-span-12">
                                <label
                                    htmlFor="correoUsuario"
                                    className="mb-2 block text-sm font-medium text-gray-700"
                                >
                                    <span className="text-red-500">*</span> Correo electrónico:
                                </label>

                                <TextInput
                                    name="correoUsuario"
                                    className="form-control"
                                    type="email"
                                    onChange={(e) => setCorreoU(e.target.value.toLowerCase())}
                                    value={correoU}
                                    maxLength={50}
                                    disabled={isDisabledCorreo}
                                    required
                                />

                                <span className="mt-1 block text-xs text-red-500">
                                    {errorMessages.correoUErr}
                                </span>
                            </div>

                            {/* Contraseña */}
                            <div className="col-span-12 md:col-span-6">
                                <label
                                    htmlFor="passwordUsuario"
                                    className="mb-2 block text-sm font-medium text-gray-700"
                                >
                                    <span className="text-red-500">*</span> Contraseña:
                                </label>

                                <TextInput
                                    name="passwordUsuario"
                                    className="form-control"
                                    type="password"
                                    onChange={(e) => handleChangeContrasena(e.target.value)}
                                    value={passwordU}
                                    maxLength={20}
                                    required={usuarioToEdit?.idUsuario ? false : true}
                                    disabled={usuarioToEdit?.idUsuario ? true : false}
                                />

                                <span className="mt-1 block text-xs text-red-500">
                                    {errorMessages.passwordUErr}
                                </span>
                            </div>

                            {/* Perfil */}
                            <div className="col-span-12 md:col-span-6">
                                <label
                                    htmlFor="idPerfilUsuario"
                                    className="mb-2 block text-sm font-medium text-gray-700"
                                >
                                    <span className="text-red-500">*</span> Perfil:
                                </label>

                                <Select
                                    id="idPerfilUsuario"
                                    className="select-md"
                                    name="idPerfilUsuario"
                                    onChange={(e) => handlePerfil(Number(e.target.value))}
                                    value={idPerfilU}
                                >
                                    <option value="-1">-Selecciona un perfil-</option>

                                    {/* LOS PERFILES VIENEN DEL MODULO DE ROLES; EL ADMINISTRADOR SOLO LO PUEDE ASIGNAR OTRO ADMINISTRADOR */}
                                    {roles
                                        .filter((rol) => rol.idPerfil !== PERFIL_ADMINISTRADOR || user.idPerfilU === PERFIL_ADMINISTRADOR)
                                        .map((rol) => (
                                            <option key={rol.idPerfil} value={rol.idPerfil}>
                                                {rol.nomPerfil}
                                            </option>
                                        ))}
                                </Select>

                                <span className="mt-1 block text-xs text-red-500">
                                    {errorMessages.idPerfilUErr}
                                </span>
                            </div>

                            {/* Cliente base */}
                            <div className="col-span-12">
                                <label
                                    htmlFor="idEmpresaUsuario"
                                    className="mb-2 block text-sm font-medium text-gray-700"
                                >
                                    <span className="text-red-500">*</span> Cliente base:
                                </label>

                                <Select
                                    id="idEmpresaUsuario"
                                    className="select-md"
                                    name="idEmpresaUsuario"
                                    onChange={(e) => setIdEmpresaU(Number(e.target.value))}
                                    value={idEmpresaU}
                                    disabled={isDisabledClienteBase}
                                >
                                    <option value="-1">
                                        -Selecciona un cliente base-
                                    </option>

                                    {clientesBase.map((item) => [
                                        <option
                                            key={item.idClienteBase}
                                            value={item.idClienteBase}
                                        >
                                            {item.nomClienteBase}
                                        </option>
                                    ])}
                                </Select>

                                <span className="mt-1 block text-xs text-red-500">
                                    {errorMessages.idEmpresaUErr}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* =========================================================
                        NOTA Y FOOTER
                    ========================================================= */}
                    <ModalFooterActions
                        onClose={onClose}
                        isEdit={!!usuarioToEdit}
                    />

                </form>
            </div>
                                                      
            {/* ALERTAS DE ACCION */}
            <GlobalAlert />
        </>
    );
};
export default FormUsuario;