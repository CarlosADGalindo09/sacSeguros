"use client";
import { useShallow } from 'zustand/react/shallow';
import React, { useEffect, useState } from "react";
import { Button, Modal } from "flowbite-react";
import {
  IconInfoCircle,
  IconPlus,
} from "@tabler/icons-react";
import { useHomeStore } from "../../home/context";
import FormPdf from "./components/form-pdf";
import { Icon } from "@/lib/iconos";
import LoadingModal from "@/app/components/modal-loading/modal-loading";
import GlobalAlert from "@/hooks/globalAlert";
import ModalHeader from "@/app/components/modal-header/modal-header";
import SectionCard from "@/app/components/section-card-page/section-card";
import FloatingActionButton from "@/app/components/floating-action-button/floating-action-button";

function page() {
  const { pdfs, loading, getPdf, deletePdf } = useHomeStore(useShallow((s) => ({ pdfs: s.pdfs, loading: s.loading, getPdf: s.getPdf, deletePdf: s.deletePdf })));
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [pdfToDelete, setPdfToDelete] = useState<number | null>(null);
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
    setPdfToDelete(id);
    setIsDeleteModalOpen(true);
  };

  /* CERRAMOS LA VENTANA MODAL DE CONFIRMAR ELIMINAR REGISTRO */
  const closeDeleteModal = () => {
    setIsDeleteModalOpen(false);
    setPdfToDelete(null);
  };

  /* CONFIRMAMOS EL ELIMINAR REGISTRO */
  const confirmDelete = async () => {
    if (pdfToDelete !== null) {
      await deletePdf(pdfToDelete);
      closeDeleteModal();
    }
  };

  //FUNCION PARA ABRIR UNA PESTAÑA CON EL PDF
  const handleOpenPdf = (pdfUrl: any) => {
    window.open(pdfUrl, '_blank', 'noopener,noreferrer');
  };

  useEffect(() => {
    /* CARGAMOS LA LISTA DE REGISTROS */
    getPdf();
  }, []);

  return (
    <>
      {/* CUERPO DE PAGINA */}
      <SectionCard
        title="Pdfs de Home"
        description="Aqui podras agregar o eliminar lecturas recomendadas que se muestran en Home."
        icon="solar:book-2-outline"
      >

        {/* PADDING PARA QUE LAS TARJETAS NO QUEDEN PEGADAS AL CONTENEDOR (Y EL BOTON DE ELIMINAR NO SE CORTE) */}
        <div className="grid grid-cols-12 gap-6 px-5 pb-6 pt-3">
          {pdfs.length > 0
            ? pdfs.map((boton) => (
              <div
                key={boton.idPdf}
                className="col-span-12 sm:col-span-6 lg:col-span-4"
              >
                <div className="relative">

                  {/* Botón eliminar */}
                  <button
                    type="button"
                    onClick={() => openDeleteModal(Number(boton.idPdf))}
                    title="Eliminar PDF"
                    className="absolute -right-3 -top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-red-500 text-white shadow-md transition-all duration-200 hover:scale-110 hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-500/30"
                  >
                    <Icon icon="solar:close-outline" width={20} />
                  </button>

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
              </div>

            ))
            : (
              <div className="col-span-12">
                <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-300 bg-gray-50 px-6 py-10 text-center">
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-gray-100">
                    <Icon
                      icon="solar:book-2-outline"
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

      </SectionCard>

      {/* BOTON AGREGAR REGISTRO */}
      <FloatingActionButton icon={<IconPlus />} onClick={openAddModal} />

      {/* MODAL PARA AGREGAR O EDITAR */}
      <Modal show={isModalOpen} onClose={closeModal} >
        <ModalHeader
          icon="solar:document-outline"
          title='Agregar un PDF'
          description="Administra los PDFs a presentar en el inicio."
        />
        <Modal.Body>
          <FormPdf onClose={closeModal} />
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



