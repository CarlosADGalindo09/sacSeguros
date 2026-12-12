"use client";
import { useShallow } from 'zustand/react/shallow';
import React, { useState } from "react";
import PasswordInput from "@/app/components/password-input/password-input";
import { useContrasenasStore } from "../context";
import ModalFooterActions from "@/app/components/modal-footer-button/modal-footer-button";
import RequisitosPassword from "@/app/components/requisitos-password/requisitos-password";
import { LONGITUD_MAXIMA_PASSWORD, validarPassword } from "@/lib/password";
import { useEnfocarError } from "@/hooks/useEnfocarError";

interface ContrasenaSacFormProp{
  onClose:()=>void;
}

type Errores = { passwordActual?: string; passwordNueva?: string; confirmacion?: string; general?: string };

//CAMBIO DE LA CONTRASEÑA DEL USUARIO DE LA SESION: PIDE LA ACTUAL Y LA CONFIRMACION DE LA NUEVA
const FormContrasenaSac:React.FC<ContrasenaSacFormProp> = ({onClose}) => {
  const { updateContrasenaSac, loading } = useContrasenasStore(useShallow((s) => ({ updateContrasenaSac: s.updateContrasenaSac, loading: s.loading })));
  const [passwordActual,setPasswordActual]=useState('');
  const [passwordNueva,setPasswordNueva]=useState('');
  const [confirmacion,setConfirmacion]=useState('');
  const [errores, setErrores] = useState<Errores>({});

  useEnfocarError(errores);

  //LA CONTRASEÑA NO LLEVA ESPACIOS
  const sinEspacios = (valor: string) => valor.replace(/\s/g, '');

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    e.stopPropagation();

    const nuevos: Errores = {};

    if (!passwordActual) {
      nuevos.passwordActual = "Captura tu contraseña actual";
    } else if (validarPassword(passwordNueva)) {
      nuevos.passwordNueva = validarPassword(passwordNueva) ?? undefined;
    } else if (passwordNueva === passwordActual) {
      nuevos.passwordNueva = "La nueva contraseña debe ser distinta a la actual";
    } else if (confirmacion !== passwordNueva) {
      nuevos.confirmacion = "La confirmación no coincide con la nueva contraseña";
    }

    setErrores(nuevos);
    if (Object.keys(nuevos).length) return;

    const error = await updateContrasenaSac(passwordActual, passwordNueva);

    if (error) {
      //SI LA ACTUAL ES INCORRECTA SE REGRESA EL FOCO A ESE CAMPO
      setErrores(/actual/i.test(error) ? { passwordActual: error } : { general: error });
      return;
    }

    onClose();
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="grid grid-cols-12 gap-5">
        <div className="col-span-12">
          <label htmlFor="passwordActual" className="mb-2 block text-black">
            <span className="text-red-500">*</span> Contraseña actual:
          </label>
          <PasswordInput id="passwordActual" autoComplete="current-password" className="form-control" value={passwordActual} maxLength={100} onChange={(e)=>setPasswordActual(sinEspacios(e.target.value))} />
          <span className="text-sm text-red-500">{errores.passwordActual}</span>
        </div>

        <div className="col-span-12">
          <label htmlFor="passwordNueva" className="mb-2 block text-black">
            <span className="text-red-500">*</span> Contraseña nueva:
          </label>
          <PasswordInput id="passwordNueva" autoComplete="new-password" className="form-control" value={passwordNueva} maxLength={LONGITUD_MAXIMA_PASSWORD} onChange={(e)=>setPasswordNueva(sinEspacios(e.target.value))} />
          <RequisitosPassword password={passwordNueva} />
          <span className="text-sm text-red-500">{errores.passwordNueva}</span>
        </div>

        <div className="col-span-12">
          <label htmlFor="confirmacion" className="mb-2 block text-black">
            <span className="text-red-500">*</span> Confirmar contraseña nueva:
          </label>
          <PasswordInput id="confirmacion" autoComplete="new-password" className="form-control" value={confirmacion} maxLength={LONGITUD_MAXIMA_PASSWORD} onChange={(e)=>setConfirmacion(sinEspacios(e.target.value))} />
          <span className="text-sm text-red-500">{errores.confirmacion}</span>
        </div>

        {errores.general && <p className="col-span-12 rounded-lg bg-red-50 px-4 py-2 text-sm text-red-600">{errores.general}</p>}
      </div>

      <ModalFooterActions onClose={onClose} isEdit={false} loading={loading} createText="Actualizar" />
    </form>
  );
};
export default FormContrasenaSac;
