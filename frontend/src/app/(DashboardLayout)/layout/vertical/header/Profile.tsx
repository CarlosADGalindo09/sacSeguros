import { Icon } from "@iconify/react";
import { Alert, Button, Dropdown, Modal } from "flowbite-react";
import React, { useEffect, useState } from "react";
import * as profileData from "./Data";
import Link from "next/link";
import Image from "next/image";
import SimpleBar from "simplebar-react";
import { getAxios } from "@/app/api/globalFetcher";
import { useRouter } from "next/navigation";
import { IconInfoCircle } from "@tabler/icons-react";
import { useSessionStore } from "@/app/auth/context";
import FormContrasenaSac from "./components/form-contrasena-sac";
import FormContrasenaSafe from "./components/form-contrasena-safe";
import { useContrasenasStore } from "./context";

const nomPerfil:{ [key: number]: string } = {
   1: "ADMINISTRADOR",
   2: "PERSONAL SAC",
   3: "PERSONAL DEL CLIENTE",
   4: "SUPER ADMINISTRADOR",
};

const Profile = () => {
  const [isDeleteModalOpen,setIsDeleteModalOpen]=useState(false);
  const [isUpdateContrasenaModalOpen,setIsUpdateContrasenaModalOpen]=useState(false); 
  const [isUpdateContrasenaSafeModalOpen,setIsUpdateContrasenaSafeModalOpen]=useState(false); 
  const router=useRouter();
  const {user}=useSessionStore();
  const userNew=JSON.parse(user);
  const {alert,clearAlert,logoutUser,loading}=useContrasenasStore();

  const openDeleteModal = () => {
    setIsDeleteModalOpen(true);
  };

  const closeDeleteModal = () => {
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

  const handleSubmit = async (e : { preventDefault: () => void })=>{
    e.preventDefault();
    //const response = await getAxios(`http://localhost:4000/api/auth/logout`);
    logoutUser()
    if(!loading){
      localStorage.removeItem('user');
      router.push('/auth/login');
    }
    
  }

  useEffect(()=>{
  
      /* ACTIVAN LAS ALERTAS DE MENSAJES DE ACCION */
      if(alert){
        const timer=setTimeout(() => {
        clearAlert();
      }, 3000);
      return ()=> clearTimeout(timer);
      }
    },[alert,clearAlert]);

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
            {/* <Image
              src="/images/profile/user-1.png"
              alt="logo"
              height="80"
              width="80"
              className="rounded-full"
            /> */}
            <div className="min-w-0">
              <h5 className="card-title">{userNew.nomUsuario}</h5>

              <p className="card-subtitle mb-0 mt-1 flex items-start">
                <Icon
                  icon="ic:baseline-person"
                  className="text-base me-1 mt-0.5 flex-shrink-0"
                />
                <span className="card-subtitle">
                  {nomPerfil[userNew.idPerfilU]}
                </span>
              </p>
              

              <p className="card-subtitle mb-0 mt-1 flex items-start">
                <Icon
                  icon="ic:baseline-mail"
                  className="text-base me-1 mt-0.5 flex-shrink-0"
                />

                <span className="break-all">
                  {userNew.correoU}
                </span>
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

        <div className="pt-3 px-6">
          <Button
            color={"primary"}
            onClick={openModalUpdateContrasena}
            className="w-full"
          >
            <Icon
              icon="ic:baseline-lock"
              className="text-base me-1"
            />
            Modificar contraseña SAC
          </Button>
        </div>

        
        {
          userNew.idPerfilU!=3
            ?<div className="pt-3 px-6">
              <Button
                color={"primary"}
                onClick={openModalUpdateContrasenaSafe}
                className="w-full"
              >
                <Icon
                  icon="ic:baseline-lock"
                  className="text-base me-1"
                />
                Modificar contraseña SafeLink
              </Button>
            </div>
            : null
        }
        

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
                <Button color="failure" onClick={handleSubmit} disabled={loading} >
                Si, confirmar
                </Button>
                <Button color="gray" onClick={closeDeleteModal}>
                No, cancelar
                </Button>
            </div> 
            </div>
        </Modal.Body>   
      </Modal>

      {/* MODAL PARA MODIFICAR CONTRASEÑA SAC */}
      <Modal show={isUpdateContrasenaModalOpen} onClose={closeModalUpdateContrasena} >
        <Modal.Header className="pb-0">Editar contraseña SAC</Modal.Header>
        <Modal.Body>
          <FormContrasenaSac  onClose={closeModalUpdateContrasena} />
        </Modal.Body>
      </Modal> 

      {/* MODAL PARA MODIFICAR CONTRASEÑA SAFE */}
      <Modal show={isUpdateContrasenaSafeModalOpen} onClose={closeModalUpdateContrasenaSafe} >
        <Modal.Header className="pb-0">Editar contraseña SafeLink</Modal.Header>
        <Modal.Body>
          <FormContrasenaSafe  onClose={closeModalUpdateContrasenaSafe} />
        </Modal.Body>
      </Modal> 

      {/* ALERTAS DE ACCION */}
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

    </div>
  );
};

export default Profile;
