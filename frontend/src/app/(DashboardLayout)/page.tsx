"use client";
import { useShallow } from 'zustand/react/shallow';
import React, { useEffect, useState } from "react";
import Carousel from '@/app/(DashboardLayout)/home/components/Carousel'
import { Icon } from "@/lib/iconos";
import { useHomeStore } from "./home/context";
import { Button, Modal } from "flowbite-react";
import { useSessionStore } from "../auth/context";
import ModalHeader from "../components/modal-header/modal-header";
import ModalClientesSinAsegurar from "./home/components/modal-clientes-sin-asegurar";
import ModalFacturasAdeudadas from "./home/components/modal-facturas-adeudadas";

const page:any = () => {
  const { imagenes, pdfs, loading, getImagen, getPdf, confirmTermino } = useHomeStore(useShallow((s) => ({ imagenes: s.imagenes, pdfs: s.pdfs, loading: s.loading, getImagen: s.getImagen, getPdf: s.getPdf, confirmTermino: s.confirmTermino })));

  const [isModalOpen,setIsModalOpen]=useState(false);
  const user = useSessionStore((s) => s.user);

  //IMAGENES Y PDFS DEL INICIO. LOS CATALOGOS GENERALES LOS CARGA EL LAYOUT (cargarCatalogos)
  useEffect(()=>{
    getImagen();
    getPdf();
  },[]);

  useEffect(() => {
    if (!user) return;

    if (user.primeraVezU === 1) {
      setIsModalOpen(true);
    }

  }, [user]);

  if (!user) return null;
  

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
    //verifyConfirmTermino(user.idUsuario);
    setIsModalOpen(false);
  }

  //FUNCION PARA OBTENER EL LOCALSTORAGE
  const handleConfirmar = async () => {
      await confirmTermino(user.idUsuario);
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

  return (
    <>
    {/* {confirmado.idUsuario ? openAddModal : ''} */}
<div className="border rounded-xl border-ld overflow-hidden bg-white shadow-sm p-5">

    {/* Encabezado de bienvenida */}
    <div className="mb-2 flex items-center gap-4">
      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-primary/10">
          <Icon
              icon="solar:hand-shake-outline"
              width={30}
              className="text-primary"
          />
      </div>

      <div>
          <p className="text-sm font-medium text-gray-500">
              Bienvenido(a)
          </p>

          <h1 className="text-2xl font-semibold text-gray-900">
              {user.nomUsuario}
          </h1>

          <p className="mt-0.5 flex items-center gap-1.5 text-sm text-gray-700">
              <Icon icon="solar:user-id-outline" width={16} />
              {user.nomPerfil}
          </p>
      </div>
  </div>

    <div className="mb-6 h-1 w-full rounded-full bg-primary"></div>

    {/* Carrusel */}
    <div className="overflow-hidden">
        <div className="relative">
            {imagenes.length > 0
                ? (
                    <Carousel
                        images={imagenes.map((obj) => obj.urlImagen)}
                    />
                )
                : (
                    <Carousel
                        images={banners.map((obj) => obj.image)}
                    />
                )
            }
        </div>
    </div>

    {/* Lecturas recomendadas */}
    <div className="mt-8">
        <div className="mb-2 flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                <Icon
                    icon="solar:book-2-outline"
                    className="text-primary"
                    width={24}
                />
            </div>

            <div>
                <h2 className="text-xl font-semibold text-gray-900">
                    Lecturas recomendadas
                </h2>

                <p className="mt-0.5 text-sm text-gray-500">
                    Consulta información y documentos importantes
                </p>
            </div>
        </div>
        
        <div className="mb-5 h-1 w-full rounded-full bg-primary"></div>

        <div className="grid grid-cols-12 gap-5">
            {pdfs.length > 0
                ? pdfs.map((boton) => (
                    <div
                        key={boton.idPdf}
                        className="col-span-12 sm:col-span-6 lg:col-span-4"
                    >
                        <button
                            type="button"
                            onClick={() => handleOpenPdf(boton.urlPdf)}
                            className="group flex w-full items-center gap-4 rounded-xl border border-gray-200 bg-white p-4 text-left shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[rgb(244,114,36)] hover:shadow-md focus:outline-none focus:ring-2 focus:ring-[rgb(244,114,36)]/30"
                        >
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-red-50 transition-colors duration-200 group-hover:bg-[rgb(244,114,36)]/10">
                                <Icon
                                    icon="mdi:file-pdf-outline"
                                    width={28}
                                    className="text-red-500 transition-colors duration-200 group-hover:text-[rgb(244,114,36)]"
                                />
                            </div>

                            <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-semibold text-gray-800 transition-colors group-hover:text-[rgb(244,114,36)]">
                                    {boton.nomPdf}
                                </p>

                                <div className="mt-1 flex items-center gap-1.5 text-xs text-gray-500">
                                    <Icon
                                        icon="solar:document-text-outline"
                                        width={14}
                                    />
                                    <span>Documento PDF</span>
                                </div>
                            </div>

                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gray-50 text-gray-400 transition-all duration-200 group-hover:bg-[rgb(244,114,36)] group-hover:text-white">
                                <Icon
                                    icon="solar:arrow-right-outline"
                                    width={20}
                                />
                            </div>
                        </button>
                    </div>
                ))
                : (
                    <div className="col-span-12">
                        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-300 bg-gray-50 px-6 py-10 text-center">
                            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-gray-100">
                                <Icon
                                    icon="solar:document-text-outline"
                                    width={25}
                                    className="text-gray-400"
                                />
                            </div>

                            <p className="text-sm font-medium text-gray-600">
                                No hay lecturas disponibles
                            </p>

                            <p className="mt-1 text-xs text-gray-400">
                                Los documentos aparecerán aquí cuando estén disponibles.
                            </p>
                        </div>
                    </div>
                )
            }
        </div>
    </div>

</div>


      <Modal size="7xl" show={isModalOpen} /* onClose={() => setOpenModal(false)} */>
      <ModalHeader 
          icon="solar:notes-outline"
          title='Términos  y condiciones'
          description='Acepta términos y condiciones para poder continuar.'
        />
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

      {/* AVISO DE CLIENTES SIN ASEGURAR: SOLO DESPUES DE INICIAR SESION Y CUANDO YA NO ESTAN LOS TERMINOS */}
      <ModalClientesSinAsegurar bloqueado={isModalOpen} />

      {/* AVISO DE FACTURAS PENDIENTES DE PAGO: SOLO PARA EL PERSONAL DEL CLIENTE (PERFIL 3) */}
      <ModalFacturasAdeudadas bloqueado={isModalOpen} />
    </>
  );
};

export default page;




