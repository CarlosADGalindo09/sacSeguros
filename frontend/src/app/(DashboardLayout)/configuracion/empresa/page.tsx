"use client";
import React, { useEffect, useState } from "react";
import {
  Modal,
  Button,
  TextInput,
} from "flowbite-react";
import TitleIconCard from "@/app/components/shared/TitleIconCard";
import { useEmpresaStore } from "./context";
import FormEmpresa from "./components/form-empresa";
import { formatearComoPesos } from "@/app/api/globalFetcher";
import { IconEdit } from "@tabler/icons-react";
import LoadingModal from "@/app/components/modal-loading/modal-loading";
import GlobalAlert from "@/hooks/globalAlert";
import { useHomeStore } from "../../home/context";
import { Icon } from "@iconify/react/dist/iconify.js";
import ModalHeader from "@/app/components/modal-header/modal-header";

function page() {
  const {empresas,getEmpresa}=useEmpresaStore();

  const { loading } = useHomeStore();

  const [isModalOpen,setIsModalOpen]=useState(false);

  /* CERRAMOS LA VENTANA MODAL DE ADD */
  const openAddModal = () => {
    //setEditingProveedor(null);
    setIsModalOpen(true);
  };

  /* CERRAMOS LA VENTANA MODAL DE UPDATE */
  const openEditModal = (id:any) => {
    setIsModalOpen(true);
  };

  /* CERRAMOS LA VENTANA MODAL DE ADD/UPDATE */
  const closeModal=()=>{
    setIsModalOpen(false);
    //setEditingProveedor(null);
  }

  useEffect(()=>{
    /* CARGAMOS LA LISTA DE REGISTROS */
    getEmpresa();
  },[]);

  return (
    <>
        <div className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">

            {/* Encabezado */}
            <div className="border-b border-gray-200 bg-gray-50 px-6 py-4">
                <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-amber-100">
                        <Icon icon="solar:buildings-2-outline" color="rgb(244,114,36)" width={26} />
                    </div>

                    <div>
                        <h2 className="text-lg font-semibold text-gray-800">
                            Datos de la empresa
                        </h2>
                        <p className="text-sm text-gray-500">
                            Información fiscal, domicilio y configuración
                        </p>
                    </div>
                </div>
            </div>


            <div className="p-6 space-y-8">

                {/* ================= DATOS FISCALES ================= */}
                <section>
                    <div className="mb-4 flex items-center gap-2">
                        <Icon
                            icon="solar:document-text-outline"
                            className="text-primary"
                            width={20}
                        />

                        <h3 className="text-sm font-semibold uppercase tracking-wide text-gray-700">
                            Información fiscal
                        </h3>
                    </div>

                    <div className="grid grid-cols-12 gap-4">

                        {/* Razón social */}
                        <div className="col-span-12 md:col-span-8 rounded-lg border border-gray-200 bg-gray-50 p-4">
                            <p className="mb-1 text-xs font-medium uppercase tracking-wide text-gray-500">
                                Razón social
                            </p>

                            <p className="text-sm font-semibold text-gray-800">
                                {empresas.razonSocialE || '—'}
                            </p>
                        </div>

                        {/* RFC */}
                        <div className="col-span-12 md:col-span-4 rounded-lg border border-gray-200 bg-gray-50 p-4">
                            <p className="mb-1 text-xs font-medium uppercase tracking-wide text-gray-500">
                                RFC
                            </p>

                            <p className="text-sm font-semibold text-gray-800">
                                {empresas.rfcE || '—'}
                            </p>
                        </div>

                        {/* Código postal */}
                        <div className="col-span-12 md:col-span-3 rounded-lg border border-gray-200 bg-gray-50 p-4">
                            <p className="mb-1 text-xs font-medium uppercase tracking-wide text-gray-500">
                                Código postal
                            </p>

                            <p className="text-sm font-semibold text-gray-800">
                                {empresas.codigoPostalE || '—'}
                            </p>
                        </div>

                        {/* Estado */}
                        <div className="col-span-12 md:col-span-5 rounded-lg border border-gray-200 bg-gray-50 p-4">
                            <p className="mb-1 text-xs font-medium uppercase tracking-wide text-gray-500">
                                Estado
                            </p>

                            <p className="text-sm font-semibold text-gray-800">
                                {empresas.estadoE || '—'}
                            </p>
                        </div>

                        {/* Municipio */}
                        <div className="col-span-12 md:col-span-4 rounded-lg border border-gray-200 bg-gray-50 p-4">
                            <p className="mb-1 text-xs font-medium uppercase tracking-wide text-gray-500">
                                Municipio
                            </p>

                            <p className="text-sm font-semibold text-gray-800">
                                {empresas.municipioE || '—'}
                            </p>
                        </div>
                    </div>
                </section>


                {/* ================= DOMICILIO ================= */}
                <section>
                    <div className="mb-4 flex items-center gap-2">
                        <Icon
                            icon="solar:map-point-outline"
                            className="text-primary"
                            width={20}
                        />

                        <h3 className="text-sm font-semibold uppercase tracking-wide text-gray-700">
                            Domicilio
                        </h3>
                    </div>

                    <div className="grid grid-cols-12 gap-4">

                        {/* Colonia */}
                        <div className="col-span-12 md:col-span-4 rounded-lg border border-gray-200 bg-white p-4">
                            <p className="mb-1 text-xs font-medium uppercase tracking-wide text-gray-500">
                                Colonia
                            </p>

                            <p className="text-sm font-medium text-gray-800">
                                {empresas.coloniaE || '—'}
                            </p>
                        </div>

                        {/* Calle */}
                        <div className="col-span-12 md:col-span-4 rounded-lg border border-gray-200 bg-white p-4">
                            <p className="mb-1 text-xs font-medium uppercase tracking-wide text-gray-500">
                                Calle
                            </p>

                            <p className="text-sm font-medium text-gray-800">
                                {empresas.calleE || '—'}
                            </p>
                        </div>

                        {/* Número exterior */}
                        <div className="col-span-12 md:col-span-4 rounded-lg border border-gray-200 bg-white p-4">
                            <p className="mb-1 text-xs font-medium uppercase tracking-wide text-gray-500">
                                Número exterior
                            </p>

                            <p className="text-sm font-medium text-gray-800">
                                {empresas.numeroExtE || '—'}
                            </p>
                        </div>

                        {/* Número interior */}
                        <div className="col-span-12 md:col-span-4 rounded-lg border border-gray-200 bg-white p-4">
                            <p className="mb-1 text-xs font-medium uppercase tracking-wide text-gray-500">
                                Número interior
                            </p>

                            <p className="text-sm font-medium text-gray-800">
                                {empresas.numeroIntE || '—'}
                            </p>
                        </div>
                    </div>
                </section>


                {/* ================= CUOTAS ================= */}
                <section>
                    <div className="mb-4 flex items-center gap-2">
                        <Icon
                            icon="solar:wallet-money-outline"
                            className="text-primary"
                            width={20}
                        />

                        <h3 className="text-sm font-semibold uppercase tracking-wide text-gray-700">
                            Cuotas y tarifas
                        </h3>
                    </div>

                    <div className="grid grid-cols-12 gap-4">

                        {[
                            {
                                label: 'Cuota mínima básica',
                                value: empresas.cuotaMinimaBasicaSacE
                            },
                            {
                                label: 'Cuota mínima todo riesgo',
                                value: empresas.cuotaMinimaTodoRiesgoSacE
                            },
                            {
                                label: 'Cuota contenedor seco uno',
                                value: empresas.cuotaContenedorSecoUnoSacE
                            },
                            {
                                label: 'Cuota contenedor seco dos',
                                value: empresas.cuotaContenedorSecoDosSacE
                            },
                            {
                                label: 'Cuota contenedor refrigerado',
                                value: empresas.cuotaContenedorRefrigeradoSacE
                            }
                        ].map((item) => (
                            <div
                                key={item.label}
                                className="col-span-12 sm:col-span-6 lg:col-span-4 rounded-lg border border-gray-200 bg-gray-50 p-4"
                            >
                                <p className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-500">
                                    {item.label}
                                </p>

                                <p className="text-lg font-semibold text-gray-800">
                                    {formatearComoPesos(Number(item.value))}
                                </p>
                            </div>
                        ))}
                    </div>
                </section>


                {/* ================= SAFELINK ================= */}
                <section>
                    <div className="mb-4 flex items-center gap-2">
                        <Icon
                            icon="solar:shield-check-outline"
                            className="text-primary"
                            width={20}
                        />

                        <h3 className="text-sm font-semibold uppercase tracking-wide text-gray-700">
                            Configuración SafeLink
                        </h3>
                    </div>

                    <div className="grid grid-cols-12 gap-4">

                        {[
                            {
                                label: 'Contenedor seco',
                                value: empresas.costoContenedorSecoSafeSacE
                            },
                            {
                                label: 'Contenedor refrigerado',
                                value: empresas.costoContenedorRefrigeradoSafeSacE
                            },
                            {
                                label: 'Contenedor isotanque',
                                value: empresas.costoContenedorIsotanqueSafeSacE
                            },
                            {
                                label: 'Seguro mínimo de carga',
                                value: empresas.costoMinimoCargaSafeSacE
                            }
                        ].map((item) => (
                            <div
                                key={item.label}
                                className="col-span-12 sm:col-span-6 lg:col-span-3 rounded-lg border border-gray-200 bg-white p-4"
                            >
                                <p className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-500">
                                    {item.label}
                                </p>

                                <p className="text-lg font-semibold text-gray-800">
                                    {formatearComoPesos(Number(item.value))}
                                </p>
                            </div>
                        ))}
                    </div>
                </section>


                {/* ================= CONFIGURACIÓN ================= */}
                <section>
                    <div className="mb-4 flex items-center gap-2">
                        <Icon
                            icon="solar:settings-outline"
                            className="text-primary"
                            width={20}
                        />

                        <h3 className="text-sm font-semibold uppercase tracking-wide text-gray-700">
                            Configuración general
                        </h3>
                    </div>

                    <div className="grid grid-cols-12 gap-4">

                        {/* IVA */}
                        <div className="col-span-12 sm:col-span-6 md:col-span-3 rounded-lg border border-gray-200 bg-gray-50 p-4">
                            <p className="mb-1 text-xs font-medium uppercase tracking-wide text-gray-500">
                                IVA
                            </p>

                            <p className="text-lg font-semibold text-gray-800">
                                {String(empresas.cuotaIvaE)}%
                            </p>
                        </div>

                        {/* Serie */}
                        <div className="col-span-12 sm:col-span-6 md:col-span-3 rounded-lg border border-gray-200 bg-gray-50 p-4">
                            <p className="mb-1 text-xs font-medium uppercase tracking-wide text-gray-500">
                                Serie
                            </p>

                            <p className="text-lg font-semibold text-gray-800">
                                {empresas.serieE || '—'}
                            </p>
                        </div>

                    </div>
                </section>

            </div>
        </div>
      
      {/* BOTON AGREGAR REGISTRO */}
      <Button className="h-14 w-14 flex justify-center items-center fixed bottom-6 end-6  rounded-full hover:bg-primaryemphasis" color={"success"} onClick={openAddModal} >
        <IconEdit />
      </Button>

      {/* MODAL PARA AGREGAR O EDITAR */}
      <Modal show={isModalOpen} size="5xl" onClose={closeModal} >
        <ModalHeader 
            icon="solar:buildings-2-outline"
            title={'Editar empresa'}
            description="Administra la información fiscal y los parámetros de operación." 
        />
        <Modal.Body>
          <FormEmpresa onClose={closeModal} />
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