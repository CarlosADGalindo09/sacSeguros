"use client";
import { useShallow } from 'zustand/react/shallow';
import React, { useMemo, useState } from "react";
import { Checkbox, Label, TextInput } from "flowbite-react";
import { useRolStore } from "../context";
import { tipoDataModulo, tipoDataRol } from "../type/type-rol";
import ModalFooterActions from "@/app/components/modal-footer-button/modal-footer-button";
import { PERFIL_ADMINISTRADOR } from "@/app/auth/context";
import { useEnfocarError } from "@/hooks/useEnfocarError";

interface RolFormProp {
  rolToEdit?: tipoDataRol | null;
  onClose: () => void;
}

interface ErrorMessage {
  nomPerfilErr: string;
  permisosErr: string;
}

const sinErrores: ErrorMessage = {
  nomPerfilErr: "",
  permisosErr: "",
};

//AGRUPA LOS MODULOS POR SECCION DEL MENU (GENERAL, CATALOGOS, CONFIGURACION...)
const agruparModulos = (modulos: tipoDataModulo[]) =>
  modulos.reduce<Record<string, tipoDataModulo[]>>((grupos, modulo) => {
    (grupos[modulo.grupo] ??= []).push(modulo);
    return grupos;
  }, {});

const FormRol: React.FC<RolFormProp> = ({ onClose, rolToEdit }) => {
  const { addRol, updateRol, modulos } = useRolStore(useShallow((s) => ({ addRol: s.addRol, updateRol: s.updateRol, modulos: s.modulos })));

  const esAdministrador = rolToEdit?.idPerfil === PERFIL_ADMINISTRADOR;
  const esSistema = !!rolToEdit?.esSistemaPerfil;

  const [nomPerfil, setNomPerfil] = useState(rolToEdit?.nomPerfil ?? "");
  const [descripcionPerfil, setDescripcionPerfil] = useState(rolToEdit?.descripcionPerfil ?? "");
  const [permisos, setPermisos] = useState<Set<string>>(
    new Set(esAdministrador ? modulos.map((m) => m.clave) : rolToEdit?.permisosPerfil ?? [])
  );
  const [errorMessages, setErrorMessages] = useState<ErrorMessage>(sinErrores);
  //AL HABER UN ERROR SE ENFOCA EL CAMPO PARA CORREGIRLO
  useEnfocarError(errorMessages);

  const grupos = useMemo(() => agruparModulos(modulos), [modulos]);

  const togglePermiso = (clave: string) => {
    setPermisos((anteriores) => {
      const siguientes = new Set(anteriores);
      if (siguientes.has(clave)) {
        siguientes.delete(clave);
      } else {
        siguientes.add(clave);
      }
      return siguientes;
    });
  };

  const toggleGrupo = (modulosGrupo: tipoDataModulo[], seleccionar: boolean) => {
    setPermisos((anteriores) => {
      const siguientes = new Set(anteriores);
      modulosGrupo.forEach((m) => (seleccionar ? siguientes.add(m.clave) : siguientes.delete(m.clave)));
      return siguientes;
    });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const error: ErrorMessage = { ...sinErrores };

    if (!nomPerfil.trim()) {
      error.nomPerfilErr = "Campo obligatorio";
    }

    if (!esAdministrador && permisos.size === 0) {
      error.permisosErr = "Selecciona al menos un módulo";
    }

    setErrorMessages(error);

    if (error.nomPerfilErr || error.permisosErr) return;

    const formRol = {
      nomPerfil: nomPerfil.trim(),
      descripcionPerfil: descripcionPerfil.trim(),
      permisosPerfil: Array.from(permisos),
    };

    let hayError = false;

    if (rolToEdit?.idPerfil) {
      //AL ADMINISTRADOR NO SE LE MANDAN PERMISOS (SIEMPRE TIENE ACCESO TOTAL) Y A LOS DEL SISTEMA NO SE LES CAMBIA EL NOMBRE
      const { permisosPerfil, nomPerfil: nombre, ...resto } = formRol;
      hayError = await updateRol(rolToEdit.idPerfil, {
        ...resto,
        ...(esSistema ? {} : { nomPerfil: nombre }),
        ...(esAdministrador ? {} : { permisosPerfil }),
      });
    } else {
      hayError = await addRol(formRol);
    }

    if (!hayError) onClose();
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="grid grid-cols-12 gap-4">
        <div className="col-span-12 md:col-span-6">
          <label htmlFor="nomPerfil" className="mb-2 block text-sm font-medium text-gray-700">
            <span className="text-red-500">*</span> Nombre del rol:
          </label>
          <TextInput
            id="nomPerfil"
            name="nomPerfil"
            className="form-control"
            type="text"
            onChange={(e) => setNomPerfil(e.target.value.toUpperCase())}
            value={nomPerfil}
            maxLength={50}
            disabled={esSistema}
          />
          <span className="text-xs text-red-500">{errorMessages.nomPerfilErr}</span>
          {esSistema && (
            <span className="mt-1 block text-xs text-gray-500">Los roles del sistema no se pueden renombrar.</span>
          )}
        </div>

        <div className="col-span-12 md:col-span-6">
          <label htmlFor="descripcionPerfil" className="mb-2 block text-sm font-medium text-gray-700">
            Descripción:
          </label>
          <TextInput
            id="descripcionPerfil"
            name="descripcionPerfil"
            className="form-control"
            type="text"
            onChange={(e) => setDescripcionPerfil(e.target.value)}
            value={descripcionPerfil}
            maxLength={150}
          />
        </div>

        <div className="col-span-12">
          <p className="mb-2 text-sm font-medium text-gray-700">
            <span className="text-red-500">*</span> Módulos a los que tiene acceso:
          </p>

          {esAdministrador && (
            <p className="mb-3 rounded-lg bg-blue-50 px-3 py-2 text-xs text-blue-700">
              El rol ADMINISTRADOR siempre tiene acceso a todos los módulos.
            </p>
          )}

          <div className="grid grid-cols-12 gap-4">
            {Object.entries(grupos).map(([grupo, modulosGrupo]) => {
              const todosSeleccionados = modulosGrupo.every((m) => permisos.has(m.clave));
              return (
                <div key={grupo} className="col-span-12 md:col-span-6 rounded-lg border border-gray-200 p-3">
                  <div className="mb-2 flex items-center justify-between border-b border-gray-100 pb-2">
                    <span className="text-sm font-semibold text-gray-800">{grupo}</span>
                    {!esAdministrador && (
                      <button
                        type="button"
                        className="text-xs font-medium text-primary hover:underline"
                        onClick={() => toggleGrupo(modulosGrupo, !todosSeleccionados)}
                      >
                        {todosSeleccionados ? "Quitar todos" : "Seleccionar todos"}
                      </button>
                    )}
                  </div>

                  <div className="space-y-2">
                    {modulosGrupo.map((modulo) => {
                      const id = `permiso-${modulo.clave}`;
                      return (
                        <div key={modulo.clave} className="flex items-center gap-2">
                          <Checkbox
                            id={id}
                            checked={permisos.has(modulo.clave)}
                            onChange={() => togglePermiso(modulo.clave)}
                            disabled={esAdministrador}
                          />
                          <Label htmlFor={id} className="cursor-pointer text-sm font-normal text-gray-700">
                            {modulo.nombre}
                          </Label>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
          <span id="permisos" className="text-xs text-red-500">{errorMessages.permisosErr}</span>
        </div>
      </div>

      <ModalFooterActions onClose={onClose} isEdit={!!rolToEdit} />
    </form>
  );
};

export default FormRol;
