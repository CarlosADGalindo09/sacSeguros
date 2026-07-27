"use client";
import React, { useEffect, useMemo, useState } from "react";
import {
  Modal,
  Button,
  TextInput,
  Label,
  Select,
  Alert,
  Checkbox,
  Radio,
} from "flowbite-react";
import TitleIconCard from "@/app/components/shared/TitleIconCard";
import { useEmpresaStore } from "./context";
import {tipoDataEmpresa} from './type/type-empresa'
import FormEmpresa from "./components/form-empresa";
import { Icon } from "@iconify/react/dist/iconify.js";
import { Omit } from "lodash";
import { formatearComoPesos } from "@/app/api/globalFetcher";
import { IconEdit } from "@tabler/icons-react";

function page() {
  const {empresas,loading,error,alert,getEmpresa,clearAlert}=useEmpresaStore();
  const [editingEmpresa,setEditingEmpresa]=useState<Omit<tipoDataEmpresa,'acciones'> | null>(null);
  const [isDeleteModalOpen,setIsDeleteModalOpen]=useState(false);
  const [EmpresaToDelete,setEmpresaToDelete]=useState<number | null>(null);
  const [isModalOpen,setIsModalOpen]=useState(false);

  /* CERRAMOS LA VENTANA MODAL DE ADD */
  const openAddModal = () => {
    //setEditingProveedor(null);
    setIsModalOpen(true);
  };

  /* CERRAMOS LA VENTANA MODAL DE UPDATE */
  const openEditModal = (id:any) => {
    /* const proveedorEdit:any=proveedores.find((Proveedor)=>(Proveedor.idProveedor===id));
    setEditingProveedor(proveedorEdit) */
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

    /* ACTIVAN LAS ALERTAS DE MENSAJES DE ACCION */
    if(alert){
      const timer=setTimeout(() => {
      clearAlert();
    }, 3000);
    return ()=> clearTimeout(timer);
    }
  },[alert,clearAlert]);

  return (
    <>
      {/* CUERPO DE PAGINA */}
      <TitleIconCard title="Datos de la empresa" >
        <div className="grid grid-cols-12 gap-6">
        
          <div className="md:col-span-8 col-span-12">
              <label htmlFor="" className="mb-2 block capitalize text-black">
                Razón social:
              </label>
              <TextInput
                  name="razonSocialE"
                  className="form-control"
                  type="text"
                  value={String(empresas.razonSocialE)}
                  readOnly
              />
          </div>

          <div className="md:col-span-4 col-span-12">
              <label htmlFor="" className="mb-2 block capitalize text-black">
                RFC:
              </label>
              <TextInput
                  name="rfcE"
                  className="form-control"
                  type="text"
                  value={String(empresas.rfcE)}
                  readOnly
              />
          </div>

          <div className="md:col-span-3 col-span-12">
              <label htmlFor="" className="mb-2 block capitalize text-black">
                Código postal:
              </label>
              <TextInput
                  name="codigoPostalE"
                  className="form-control"
                  type="text"
                  value={String(empresas.codigoPostalE)}
                  readOnly
              />
          </div>   

          <div className="md:col-span-5 col-span-12">
              <label htmlFor="" className="mb-2 block capitalize text-black">
                Estado:
              </label>
              <TextInput
                  name="estadoE"
                  className="form-control"
                  type="text"
                  value={String(empresas.estadoE)}
                  readOnly
              />
          </div>

          <div className="md:col-span-4 col-span-12">
              <label htmlFor="" className="mb-2 block capitalize text-black">
                Municipio:
              </label>
              <TextInput
                  name="municipioE"
                  className="form-control"
                  type="text"
                  value={String(empresas.municipioE)}
                  readOnly
              />
          </div>

          <div className="md:col-span-4 col-span-12">
              <label htmlFor="" className="mb-2 block capitalize text-black">
                Colonia:
              </label>
              <TextInput
                  name="coloniaE"
                  className="form-control"
                  type="text"
                  value={String(empresas.coloniaE)}
                  readOnly
              />
          </div>

          <div className="md:col-span-4 col-span-12">
              <label htmlFor="" className="mb-2 block capitalize text-black">
                Calle:
              </label>
              <TextInput
                  name="calleE"
                  className="form-control"
                  type="text"
                  value={String(empresas.calleE)}
                  readOnly
              />
          </div>

          <div className="md:col-span-4 col-span-12">
              <label htmlFor="" className="mb-2 block capitalize text-black">
                Número exterior:
              </label>
              <TextInput
                  name="numeroExtE"
                  className="form-control"
                  type="text"
                  value={String(empresas.numeroExtE)}
                  readOnly
              />
          </div>

          <div className="md:col-span-4 col-span-12">
              <label htmlFor="" className="mb-2 block capitalize text-black">
                Número interior:
              </label>
              <TextInput
                  name="numeroIntE"
                  className="form-control"
                  type="text"
                  value={empresas.numeroIntE || ''}
                  readOnly
              />
          </div>

          <div className="md:col-span-4 col-span-12">
              <label htmlFor="" className="mb-2 block capitalize text-black">
                Cuota minima básica:
              </label>
              <TextInput
                  name="cuotaMinimaBasicaSacE"
                  className="form-control"
                  type="text"
                  value={formatearComoPesos(Number(empresas.cuotaMinimaBasicaSacE))}
                  readOnly
              />
          </div>

          <div className="md:col-span-4 col-span-12">
              <label htmlFor="" className="mb-2 block capitalize text-black">
                Cuota minima todo riesgo:
              </label>
              <TextInput
                  name="cuotaMinimaTodoRiesgoSacE"
                  className="form-control"
                  type="text"
                  value={formatearComoPesos(Number(empresas.cuotaMinimaTodoRiesgoSacE))}
                  readOnly
              />
          </div>

          <div className="md:col-span-4 col-span-12">
              <label htmlFor="" className="mb-2 block capitalize text-black">
                Cuota contenedor seco uno:
              </label>
              <TextInput
                  name="cuotaContenedorSecoUnoSacE"
                  className="form-control"
                  type="text"
                  value={formatearComoPesos(Number(empresas.cuotaContenedorSecoUnoSacE))}
                  readOnly
              />
          </div>

          <div className="md:col-span-4 col-span-12">
              <label htmlFor="" className="mb-2 block capitalize text-black">
                Cuota contenedor seco dos:
              </label>
              <TextInput
                  name="cuotaContenedorSecoDosSacE"
                  className="form-control"
                  type="text"
                  value={formatearComoPesos(Number(empresas.cuotaContenedorSecoDosSacE))}
                  readOnly
              />
          </div>

          <div className="md:col-span-4 col-span-12">
              <label htmlFor="" className="mb-2 block capitalize text-black">
                Cuota contenedor refrigerado:
              </label>
              <TextInput
                  name="cuotaContenedorRefrigeradoSacE"
                  className="form-control"
                  type="text"
                  value={formatearComoPesos(Number(empresas.cuotaContenedorRefrigeradoSacE))}
                  readOnly
              />
          </div>        
          
          <div className="md:col-span-4 col-span-12">
              <label htmlFor="" className="mb-2 block capitalize text-black">
                  Costo contenedor seco safeLink:
              </label>
              <TextInput
                  name="costoContenedorSecoSafeSacE"
                  className="form-control"
                  type="text"
                  value={formatearComoPesos(Number(empresas.costoContenedorSecoSafeSacE))}
                  readOnly
              />
          </div>

          <div className="md:col-span-4 col-span-12">
              <label htmlFor="" className="mb-2 block capitalize text-black">
                  Costo contenedor Refrigerado safeLink:
              </label>
              <TextInput
                  name="costoContenedorRefrigeradoSafeSacE"
                  className="form-control"
                  type="text"
                  value={formatearComoPesos(Number(empresas.costoContenedorRefrigeradoSafeSacE))}
                  readOnly
              />
          </div>

          <div className="md:col-span-4 col-span-12">
              <label htmlFor="" className="mb-2 block capitalize text-black">
                  Costo contenedor isotanque safeLink:
              </label>
              <TextInput
                  name="costoContenedorIsotanqueSafeSacE"
                  className="form-control"
                  type="text"
                  value={formatearComoPesos(Number(empresas.costoContenedorIsotanqueSafeSacE))}
                  readOnly
              />
          </div>

          <div className="md:col-span-4 col-span-12">
              <label htmlFor="" className="mb-2 block capitalize text-black">
                  Costo minimo de seguro de carga safeLink:
              </label>
              <TextInput
                  name="costoMinimoCargaSafeSacE"
                  className="form-control"
                  type="text"
                  value={formatearComoPesos(Number(empresas.costoMinimoCargaSafeSacE))}
                  readOnly
              />
          </div>

          <div className="md:col-span-2 col-span-12">
              <label htmlFor="" className="mb-2 block capitalize text-black">
                IVA:
              </label>
              <TextInput
                  name="cuotaIvaE"
                  className="form-control"
                  type="text"
                  value={String(empresas.cuotaIvaE)+'%'}
                  readOnly
              />
          </div>

          <div className="md:col-span-3 col-span-12">
              <label htmlFor="" className="mb-2 block capitalize text-black">
                  <span className="text-red-500">*</span>Serie:
              </label>
              <TextInput
                  name="serieE"
                  className="form-control"
                  type="text"
                  value={String(empresas.serieE)}
                  readOnly
              />
          </div>  

          <div className="md:col-span-3 col-span-12">
              <label htmlFor="" className="mb-2 block capitalize text-black">
                  Folio:
              </label>
              <TextInput
                  name="folioE"
                  className="form-control"
                  type="text"
                  value={String(empresas.folioE)}
                  readOnly
              />
          </div>  
      
      </div>
      </TitleIconCard>
      
      {/* BOTON AGREGAR REGISTRO */}
      <Button className="h-14 w-14 flex justify-center items-center fixed bottom-6 end-6  rounded-full hover:bg-primaryemphasis" color={"success"} onClick={openAddModal} >
        <IconEdit />
      </Button>

      {/* MODAL PARA AGREGAR O EDITAR */}
      <Modal show={isModalOpen} size="5xl" onClose={closeModal} >
        <Modal.Header className="pb-0">Editar datos del la empresa</Modal.Header>
        <Modal.Body>
          <FormEmpresa onClose={closeModal} />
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
    </>
  );
}

export default page;