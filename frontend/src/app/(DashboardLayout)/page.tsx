"use client";
import React, { useEffect, useState } from "react";
import Carousel from '@/app/(DashboardLayout)/home/components/Carousel'
import TitleIconCard from "../components/shared/TitleIconCard";
import { Icon } from "@iconify/react/dist/iconify.js";
import { Switch } from "@headlessui/react";
import { useHomeStore } from "./home/context";
import { Button, Modal } from "flowbite-react";
import { useSessionStore } from "../auth/context";

var usuarioData:any;
const page = () => {
  const {imagenes,pdfs,loading,error,alert,getImagen,getPdf,clearAlert,confirmTermino,verifyConfirmTermino,confirmado}=useHomeStore();
  const [isModalOpen,setIsModalOpen]=useState(false);
  const {user}=useSessionStore();
  const userNew=JSON.parse(user);

  const pdfUrlView: string = '/documents/base/NUEVAS-MEDIDAS-DE-SEGURIDAD-2021-INICIO.pdf';

  const banners = [
    {
        image: '/images/backgrounds/profilebg.jpg',
        label: 'Something',
    }
  ]

  /* CERRAMOS LA VENTANA MODAL DE ADD */
  const openAddModal = () => {
    setIsModalOpen(true);
  };

  /* CERRAMOS LA VENTANA MODAL DE ADD/UPDATE */
  const closeModal=()=>{
    verifyConfirmTermino(userNew.idUsuario);
    setIsModalOpen(false);
  }


  //FUNCION PARA OBTENER EL LOCALSTORAGE
  const handleConfirmar = async () => {
      await confirmTermino(userNew.idUsuario);
      closeModal();
  };

  //FUNCION PARA ABRIR UNA PESTAÑA CON EL PDF
  const handleOpenPdf = (pdfUrl:any) => {
    window.open(pdfUrl, '_blank', 'noopener,noreferrer');
  };

  const handleDownloadPdf = () => {
    // URL del archivo a descargar (puede ser una URL externa o un archivo local)
    const fileUrl = '/documents/base/NUEVAS-MEDIDAS-DE-SEGURIDAD-2021-INICIO.pdf'; // Reemplaza con tu URL
    const fileName = 'NUEVAS-MEDIDAS-DE-SEGURIDAD-2021-INICIO.pdf'; // Nombre que tendrá el archivo descargado

    // Crear un enlace temporal
    const link = document.createElement('a');
    link.href = fileUrl;
    link.download = fileName; // Establece el nombre del archivo
    document.body.appendChild(link);
    link.click(); // Simula el clic en el enlace
    document.body.removeChild(link); // Limpia el DOM
  };

  useEffect(()=>{
    /* CARGAMOS LA LISTA DE REGISTROS */
    getImagen();
    getPdf();

    //VERIFICAMOS SI ES LA PRIMERA VEZ PARA MOSTRAR TERMINOS Y CONDICIONES
    let cantidadObejto=Object.keys(confirmado).length
    cantidadObejto===0 ? userNew.primeraVezU===1 ? openAddModal() : '' : confirmado.primeraVezU===1 ? openAddModal() : ''

  },[getImagen,getPdf]);

  

  return (
    <>
    {/* {confirmado.idUsuario ? openAddModal : ''} */}
      <TitleIconCard title="Inicio" /* onDownload={handleDownload} */>

        {imagenes.length>0 
          /* ? <Carousel images={imagenes.map((obj) => obj.urlImagen)} /> //SI HAY IMAGENES */
          ? <Carousel images={imagenes.map((obj) => obj.urlImagen)} /> //SI HAY IMAGENES
          : <Carousel images={banners.map((obj) => obj.image)} /> //SI NO HAY IMAGENES
        }
        

        <div className="mt-5">
          <p className="" style={{fontSize:'2rem'}}>Lecturas recomendadas</p>
        </div>

        <div className="button-container mt-5">
          <div className="grid grid-cols-12 gap-6">
            {pdfs.length>0 
              ? pdfs.map((boton) => (   //SI HAY PDFS
                  <div key={boton.idPdf} className="lg:col-span-4 col-span-12">

                    <div onClick={()=>handleOpenPdf(boton.urlPdf)} className="flex items-center space-x-4 rounded-md border border-ld p-4 hover:bg-primary hover:text-white rounded-md" style={{cursor:'pointer'}}>
                      <Icon icon="mdi:file-pdf-outline" style={{fontSize:'2rem'}} />
                      <div className="text-12 font-semibold flex-1 space-y-1 hover:text-white">
                        {boton.nomPdf}
                      </div>
                      <Switch />
                    </div>

                  </div>
                ))
              : '' //SI NO HAY PDFS
            }
          
          </div>
        </div>

        
        
      </TitleIconCard>

      <Modal size="7xl" show={isModalOpen} /* onClose={() => setOpenModal(false)} */>
      <Modal.Header>Términos y condiciones</Modal.Header>
      <Modal.Body>
        <iframe
          src={pdfUrlView}
          width="100%"
          height="500px"
          className="border-0"
          title="PDF"
        />
      </Modal.Body>
      <Modal.Footer>
        <Button onClick={handleConfirmar}>Acepto, he leído el documento</Button>
        <Button color="gray" onClick={handleDownloadPdf}><Icon icon={'ic:round-file-download'} /> Descargar</Button>
      </Modal.Footer>
    </Modal>
    </>
  );
};

export default page;




