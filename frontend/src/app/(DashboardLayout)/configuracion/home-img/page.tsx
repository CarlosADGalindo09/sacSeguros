"use client";
import { useShallow } from 'zustand/react/shallow';
import React, { useEffect, useState } from "react";
import { Button, Modal } from "flowbite-react";
import {
  IconInfoCircle,
  IconPlus,
} from "@tabler/icons-react";
import { useHomeStore } from "../../home/context";
import FormImagen from "./components/form-img";
import { Icon } from "@/lib/iconos";
import LoadingModal from "@/app/components/modal-loading/modal-loading";
import GlobalAlert from "@/hooks/globalAlert";
import ModalHeader from "@/app/components/modal-header/modal-header";
import Image from "next/image";
import SectionCard from "@/app/components/section-card-page/section-card";
import FloatingActionButton from "@/app/components/floating-action-button/floating-action-button";

function page() {
  const { imagenes, loading, getImagen, deleteImagen } = useHomeStore(useShallow((s) => ({ imagenes: s.imagenes, loading: s.loading, getImagen: s.getImagen, deleteImagen: s.deleteImagen })));

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [imagenToDelete, setImagenToDelete] = useState<number | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  /* CERRAMOS LA VENTANA MODAL DE ADD */
  const openAddModal = () => {
    setIsModalOpen(true);
  };

  /* CERRAMOS LA VENTANA MODAL DE ADD/UPDATE */
  const closeModal = () => {
    setIsModalOpen(false);
  }

  /* ABRIMOS LA VENTANA MODAL DE CONFIRMAR ELIMINAR REGISTRO */
  const openDeleteModal = (id: number) => {
    setImagenToDelete(id);
    setIsDeleteModalOpen(true);
  };

  /* CERRAMOS LA VENTANA MODAL DE CONFIRMAR ELIMINAR REGISTRO */
  const closeDeleteModal = () => {
    setIsDeleteModalOpen(false);
    setImagenToDelete(null);
  };

  /* CONFIRMAMOS EL ELIMINAR REGISTRO */
  const confirmDelete = async () => {
    if (imagenToDelete !== null) {
      await deleteImagen(imagenToDelete);
      closeDeleteModal();
    }
  };

  //FUNCION PARA ABRIR UNA PESTAÑA CON EL PDF
  const handleOpenImg = (pdfUrl: any) => {
    window.open(pdfUrl, '_blank', 'noopener,noreferrer');
  };

  useEffect(() => {
    /* CARGAMOS LA LISTA DE REGISTROS */
    getImagen();
  }, []);

  return (
    <>
      {/* CUERPO DE PAGINA */}
      <SectionCard
        title="Imagenes de Home"
        description="Aqui podras agregar o eliminar las imagenes que se muestran en Home."
        icon="solar:album-bold"
      >
        {/* AQUI VA TODO EL CONTENIDO */}

        {/* PADDING PARA QUE LAS TARJETAS NO QUEDEN PEGADAS AL CONTENEDOR (Y EL BOTON DE ELIMINAR NO SE CORTE) */}
        <div className="grid grid-cols-12 gap-6 px-5 pb-6 pt-3">
          {imagenes.length > 0
            ? imagenes.map((boton) => (
              <div
                key={boton.idImagen}
                className="col-span-12 sm:col-span-6 lg:col-span-4"
              >
                <div className="relative">
                  {/* Botón eliminar */}
                  <button
                    type="button"
                    onClick={() => openDeleteModal(Number(boton.idImagen))}
                    title="Eliminar imagen"
                    className="absolute -right-3 -top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-red-500 text-white shadow-md transition-all duration-200 hover:scale-110 hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-500/30"
                  >
                    <Icon
                      icon="solar:close-outline"
                      width={20}
                    />
                  </button>

                  {/* Tarjeta / imagen */}
                  <button
                    type="button"
                    onClick={() => handleOpenImg(String(boton.urlImagen))}
                    className="group relative block h-48 w-full overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[rgb(244,114,36)] hover:shadow-md focus:outline-none focus:ring-2 focus:ring-[rgb(244,114,36)]/30"
                  >
                    <Image
                      src={String(boton.urlImagen)}
                      fill
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                      alt={boton.nomImagen || ""}
                    />

                    {/* Overlay inferior */}
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent px-4 pb-3 pt-8">
                      <p className="truncate text-left text-sm font-semibold text-white">
                        {boton.nomImagen}
                      </p>
                    </div>
                  </button>
                </div>
              </div>


            ))
            : (
              <div className="col-span-12">
                <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-300 bg-gray-50 px-6 py-10 text-center">
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-gray-100">
                    <Icon
                      icon="solar:album-bold"
                      width={25}
                      className="text-gray-400"
                    />
                  </div>

                  <p className="text-sm font-medium text-gray-600">
                    No hay imagenes disponibles
                  </p>

                  <p className="mt-1 text-xs text-gray-400">
                    Las imagenes aparecerán aquí cuando estén disponibles.
                  </p>
                </div>
              </div>
            )
          }
        </div>

      </SectionCard>

      {/* BOTON AGREGAR REGISTRO */}
      <FloatingActionButton icon={<IconPlus />} onClick={openAddModal} />

      {/* MODAL PARA AGREGAR O EDITAR */}
      <Modal show={isModalOpen} onClose={closeModal} >
        <ModalHeader
          icon="solar:album-bold"
          title='Agregar una imagen'
          description="Administra las imagenes a presentar en el inicio."
        />
        <Modal.Body>
          <FormImagen onClose={closeModal} />
        </Modal.Body>
      </Modal>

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
              ¿Estás seguro que deseas eliminar el registro?
            </h3>
            <div className="flex justify-center gap-4">
              <Button color="failure" onClick={confirmDelete}>
                Si, eliminar
              </Button>
              <Button color="gray" onClick={closeDeleteModal}>
                No, cancelar
              </Button>
            </div>
          </div>
        </Modal.Body>
      </Modal>

      {/* ALERTAS DE ACCION */}
      <GlobalAlert />

      {/* MODAL LOADING */}
      <LoadingModal loading={loading} />

    </>
  );
}

export default page;