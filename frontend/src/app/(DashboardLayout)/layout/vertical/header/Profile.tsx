import { Icon } from "@/lib/iconos";
import { Alert, Button, Dropdown, Modal } from "flowbite-react";
import React, { useState } from "react";
import Image from "next/image";
import { IconInfoCircle } from "@tabler/icons-react";
import { PERFIL_CLIENTE, useSessionStore } from "@/app/auth/context";
import { cerrarSesion, useSession } from "@/app/auth/context/SessionProvider";
import FormContrasenaSac from "./components/form-contrasena-sac";
import FormContrasenaSafe from "./components/form-contrasena-safe";
import ModalHeader from "@/app/components/modal-header/modal-header";

const Profile = () => {
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isUpdateContrasenaModalOpen, setIsUpdateContrasenaModalOpen] = useState(false);
  const [isUpdateContrasenaSafeModalOpen, setIsUpdateContrasenaSafeModalOpen] = useState(false);
  const [cerrandoSesion, setCerrandoSesion] = useState(false);
  const { loadingSession } = useSession();
  const user = useSessionStore((s) => s.user);

  const openDeleteModal = () => {
    setIsDeleteModalOpen(true);
  };

  const closeDeleteModal = () => {
    if (cerrandoSesion) return;
    setIsDeleteModalOpen(false);
  };

  //CONTRASEÑA SAC
  const openModalUpdateContrasena = () => {
    setIsUpdateContrasenaModalOpen(true);
  };

  const closeModalUpdateContrasena = () => {
    setIsUpdateContrasenaModalOpen(false);
  };
  //CONTRASEÑA SAC

  //CONTRASEÑA SAFE LINK
  const openModalUpdateContrasenaSafe = () => {
    setIsUpdateContrasenaSafeModalOpen(true);
  };

  const closeModalUpdateContrasenaSafe = () => {
    setIsUpdateContrasenaSafeModalOpen(false);
  };
  //CONTRASEÑA SAFE LINK

  const handleLogout = async () => {
    if (cerrandoSesion) return;
    setCerrandoSesion(true);
    //cerrarSesion SIEMPRE LIMPIA LA SESION LOCAL Y REDIRIGE, AUNQUE EL SERVIDOR NO RESPONDA
    await cerrarSesion();
  };

  if (!user) return null;

  if (loadingSession) {
    return (
      <header className="...">
        <div className="h-10 w-10 rounded-full bg-gray-200 animate-pulse" />
      </header>
    );
  }

  return (
    <div className="relative group/menu">
      <Dropdown
        label=""
        className="w-screen sm:w-[380px] rounded-xl border border-gray-100 bg-white p-0 shadow-xl"
        dismissOnClick={false}
        renderTrigger={() => (
          <span className="group flex h-10 w-10 cursor-pointer items-center justify-center rounded-full transition-all duration-200 hover:bg-primary/10 hover:ring-4 hover:ring-primary/10">
            <Image
              src="/images/profile/user-1.png"
              alt="Perfil"
              height="35"
              width="35"
              className="rounded-full"
            />
          </span>
        )}
      >
        {/* Header */}
        <div className="border-b border-gray-100 bg-white px-6 py-5">
          <div className="flex items-center gap-4">
            
            {/* Avatar */}
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary/10 ring-4 ring-primary/5">
              <Image
                src="/images/profile/user-1.png"
                alt="Perfil"
                height="50"
                width="50"
                className="rounded-full"
              />
            </div>

            {/* User info */}
            <div className="min-w-0 flex-1">
              <h3 className="truncate text-lg font-semibold text-ld">
                {user.nomUsuario}
              </h3>

              <div className="mt-1 flex items-center gap-1.5 text-sm text-gray-500">
                <Icon
                  icon="ic:baseline-person"
                  width={16}
                  className="shrink-0 text-primary"
                />

                <span className="truncate">
                  {user.nomPerfil}
                </span>
              </div>

              <div className="mt-1 flex items-center gap-1.5 text-sm text-gray-500">
                <Icon
                  icon="ic:baseline-mail"
                  width={16}
                  className="shrink-0 text-primary"
                />

                <span className="truncate">
                  {user.correoU}
                </span>
              </div>
            </div>
          </div>

          {/* Email */}
          {/* <div className="mt-4 flex items-start gap-2 rounded-lg bg-gray-50 px-3 py-2.5">
            <Icon
              icon="ic:baseline-mail"
              width={18}
              className="mt-0.5 shrink-0 text-gray-500"
            />

            <span className="break-all text-sm text-gray-600">
              {user.correoU}
            </span>
          </div>*/}
        </div> 

        {/* Seguridad */}
        <div className="px-6 pt-5">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
            Seguridad
          </p>

          <div className="space-y-2">
            <Button
              color="inherit"
              onClick={openModalUpdateContrasena}
              className="group flex w-full items-center justify-start rounded-lg border border-gray-200 bg-white px-4 py-3 text-left text-gray-700 transition-all hover:border-primary hover:bg-primary/5 hover:text-primary"
            >
              <span className="me-3 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-white">
                <Icon
                  icon="ic:baseline-lock"
                  width={19}
                />
              </span>

              <span>
                <span className="block text-sm font-semibold">
                  Contraseña SAC
                </span>
                <span className="block text-xs text-gray-400">
                  Cambiar contraseña de acceso
                </span>
              </span>

              <Icon
                icon="solar:alt-arrow-right-outline"
                width={18}
                className="ms-auto text-gray-400 transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
              />
            </Button>

            {user.idPerfilU !== PERFIL_CLIENTE && (
              <Button
                color="inherit"
                onClick={openModalUpdateContrasenaSafe}
                className="group flex w-full items-center justify-start rounded-lg border border-gray-200 bg-white px-4 py-3 text-left text-gray-700 transition-all hover:border-primary hover:bg-primary/5 hover:text-primary"
              >
                <span className="me-3 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-white">
                  <Icon
                    icon="ic:baseline-lock"
                    width={19}
                  />
                </span>

                <span>
                  <span className="block text-sm font-semibold">
                    Contraseña SafeLink
                  </span>
                  <span className="block text-xs text-gray-400">
                    Cambiar contraseña de acceso
                  </span>
                </span>

                <Icon
                  icon="solar:alt-arrow-right-outline"
                  width={18}
                  className="ms-auto text-gray-400 transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
                />
              </Button>
            )}
          </div>
        </div>

        {/* Cerrar sesión */}
        <div className="px-6 pb-5 pt-5">
          <Button
            color="inherit"
            onClick={openDeleteModal}
            className="group flex w-full items-center justify-start rounded-lg border border-red-100 bg-red-50 px-4 py-3 text-left text-red-600 transition-all hover:bg-red-500 hover:text-white"
          >
            <span className="me-3 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-red-500 shadow-sm transition-colors group-hover:bg-red-600 group-hover:text-white">
              <Icon
                icon="ic:baseline-input"
                width={19}
              />
            </span>

            <span>
              <span className="block text-sm font-semibold">
                Cerrar sesión
              </span>
              <span className="block text-xs text-red-400 group-hover:text-red-100">
                Salir de tu cuenta
              </span>
            </span>

            <Icon
              icon="solar:alt-arrow-right-outline"
              width={18}
              className="ml-20 ms-auto transition-transform group-hover:translate-x-0.5"
            />
          </Button>
        </div>
      </Dropdown>

      {/* MODAL PARA CONFIRMACION DE ELIMINAR REGISTRO */}
      <Modal
        show={isDeleteModalOpen}
        size="md"
        onClose={closeDeleteModal}
        popup
        className="rounded-t-md"
      >
        <Modal.Header />
        <Modal.Body>
          <div className="text-center">
            <IconInfoCircle className="mx-auto mb-4 h-14 w-14 text-gray-400 dark:text-gray-200" />
            <h3 className="mb-5 text-lg font-normal text-gray-500 dark:text-gray-400">
              ¿Estás seguro que deseas cerrar la sesión?
            </h3>
            <div className="flex justify-center gap-4">
              <Button color="failure" onClick={handleLogout} disabled={cerrandoSesion} isProcessing={cerrandoSesion}>
                {cerrandoSesion ? "Cerrando sesión..." : "Si, confirmar"}
              </Button>
              <Button color="gray" onClick={closeDeleteModal} disabled={cerrandoSesion}>
                No, cancelar
              </Button>
            </div>
          </div>
        </Modal.Body>
      </Modal>

      {/* MODAL PARA MODIFICAR CONTRASEÑA SAC */}
      <Modal show={isUpdateContrasenaModalOpen} onClose={closeModalUpdateContrasena} >
        <ModalHeader 
          icon="solar:lock-keyhole-unlocked-outline"
          title='Modificar contraseña SAC'
          description="Administra tu clave de usuario." 
        />
        <Modal.Body>
          <FormContrasenaSac onClose={closeModalUpdateContrasena} />
        </Modal.Body>
      </Modal>

      {/* MODAL PARA MODIFICAR CONTRASEÑA SAFE */}
      <Modal show={isUpdateContrasenaSafeModalOpen} onClose={closeModalUpdateContrasenaSafe} >
        <ModalHeader 
          icon="solar:lock-keyhole-unlocked-outline"
          title='Modificar contraseña Safelink'
          description="Administra tu clave de usuario." 
        />
        <Modal.Body>
          <FormContrasenaSafe onClose={closeModalUpdateContrasenaSafe} />
        </Modal.Body>
      </Modal>

    </div>
  );
};

export default Profile;
