import { Icon } from "@iconify/react";
import { Button, Dropdown, Modal } from "flowbite-react";
import React, { useEffect, useState } from "react";
import * as profileData from "./Data";
import Link from "next/link";
import Image from "next/image";
import SimpleBar from "simplebar-react";
import { getAxios } from "@/app/api/globalFetcher";
import { useRouter } from "next/navigation";
import { IconInfoCircle } from "@tabler/icons-react";
import { useSessionStore } from "@/app/auth/context";

const nomPerfil:{ [key: number]: string } = {
   1: "ADMINISTRADOR",
   2: "PERSONAL SAC",
   3: "PERSONAL DEL CLIENTE",
};

const Profile = () => {
  const [isDeleteModalOpen,setIsDeleteModalOpen]=useState(false);
  /* const [isUpdateContrasenaModalOpen,setIsUpdateContrasenaModalOpen]=useState(false); */
  const router=useRouter();
  const {user}=useSessionStore();
  const userNew=JSON.parse(user)

  const openDeleteModal = () => {
    setIsDeleteModalOpen(true);
  };

  const closeDeleteModal = () => {
    setIsDeleteModalOpen(false);
  };

  /* const openModalUpdateContrasena = () => {
    setIsUpdateContrasenaModalOpen(true);
  };

  const closeModalUpdateContrasena = () => {
    setIsUpdateContrasenaModalOpen(false);
  }; */

  const handleSubmit = async (e : { preventDefault: () => void })=>{
    e.preventDefault();
    const response = await getAxios(`http://localhost:4000/api/auth/logout`);
    localStorage.removeItem('user');
    router.push('/auth/login');
  }

  return (
    <div className="relative group/menu">
      <Dropdown
        label=""
        className="w-screen sm:w-[360px] py-6  rounded-sm"
        dismissOnClick={false}
        renderTrigger={() => (
          <span className="h-10 w-10 hover:text-primary hover:bg-lightprimary rounded-full flex justify-center items-center cursor-pointer group-hover/menu:bg-lightprimary group-hover/menu:text-primary">
            <Image
              src="/images/profile/user-1.png"
              alt="logo"
              height="35"
              width="35"
              className="rounded-full"
            />
          </span>
        )}
      >
        <div className="px-6">
          <h3 className="text-lg font-semibold text-ld">Perfil del usuario</h3>
          <div className="flex items-center gap-6 pb-5 border-b dark:border-darkborder mt-5 mb-3">
            <Image
              src="/images/profile/user-1.png"
              alt="logo"
              height="80"
              width="80"
              className="rounded-full"
            />
            <div>
              <h5 className="card-title">{userNew.nomUsuario} </h5>
              <span className="card-subtitle">
                {`${nomPerfil[userNew.idPerfilU]}`} 
              </span>
              <p className="card-subtitle mb-0 mt-1 flex items-center">
                <Icon
                  icon="ic:baseline-mail"
                  className="text-base me-1"
                />
                {userNew.correoU}
              </p>
            </div>
          </div>
        </div>
        {/* <SimpleBar>
        {profileData.profileDD.map((items, index) => (
          <Dropdown.Item
            as={Link}
            href={items.url}
            className="px-6 py-3 flex justify-between items-center bg-hover group/link w-full"
            key={index}
          >
            <div className="flex items-center w-full">
              <div
                className={`h-11 w-11 flex-shrink-0 rounded-md flex justify-center items-center ${items.bgcolor}`}
              >
                <Icon icon={items.icon} height={20} className={items.color} />
              </div>
              <div className="ps-4 flex justify-between w-full">
                <div className="w-3/4 ">
                  <h5 className="mb-1 text-sm  group-hover/link:text-primary">
                    {items.title}
                  </h5>
                  <div className="text-xs  text-darklink">{items.subtitle}</div>
                </div>
              </div>
            </div>
          </Dropdown.Item>
        ))}
        </SimpleBar> */}

        {/* <div className="pt-3 px-6">
          <Button
            color={"primary"}
            onClick={openModalUpdateContrasena}
            className="w-full"
          >
            <Icon
              icon="ic:baseline-lock"
              className="text-base me-1"
            />
            Modificar contraseña
          </Button>
        </div> */}

        <div className="pt-3 px-6">
          <Button
            color={"failure"}
            onClick={openDeleteModal}
            className="w-full"
          >
            <Icon
              icon="ic:baseline-input"
              className="text-base me-1"
            />
            Cerrar sesión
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
                <Button color="failure" onClick={handleSubmit}>
                Si, confirmar
                </Button>
                <Button color="gray" onClick={closeDeleteModal}>
                No, cancelar
                </Button>
            </div> 
            </div>
        </Modal.Body>   
      </Modal>

      {/* MODAL PARA AGREGAR O EDITAR */}
      {/* <Modal show={isUpdateContrasenaModalOpen} onClose={closeModalUpdateContrasena} >
        <Modal.Header className="pb-0">Editar contraseña</Modal.Header>
        <Modal.Body>
          <FormContenedor contenedorToEdit={editingContenedor} onClose={closeModal} />
        </Modal.Body>
      </Modal> */}
    </div>
  );
};

export default Profile;
