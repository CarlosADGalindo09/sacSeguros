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
import { useProveedorStore } from "./context";
import { tipoDataProveedor } from "../../catalogos/proveedores/type/type-proveedor"; 
//import FormCuotaProveedor from "./components/form-empresa";
import { Icon } from "@iconify/react/dist/iconify.js";
import { Omit } from "lodash";
import { formatearComoPesos } from "@/app/api/globalFetcher";
import { IconEdit } from "@tabler/icons-react";

function page() {
  const {proveedor,loading,error,alert,getProveedor,clearAlert}=useProveedorStore();
  const [editingEmpresa,setEditingEmpresa]=useState<Omit<tipoDataProveedor,'acciones'> | null>(null);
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
    getProveedor();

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
      <TitleIconCard title="Cuotas del proveedor" >
        <div className="grid grid-cols-12 gap-6">
        
          <div className="md:col-span-12 col-span-12">
              <label htmlFor="" className="mb-2 block capitalize text-black">
                Proveedor:
              </label>
              <TextInput
                  name="nomCuotaProveedor"
                  className="form-control"
                  type="text"
                  value={String(proveedor.nomCuotaProveedor)}
                  readOnly
              />
          </div>

          <div className="md:col-span-4 col-span-12">
              <label htmlFor="" className="mb-2 block capitalize text-black">
                Cuota básica normal:
              </label>
              <TextInput
                  name="cuotaBasicaNormalProvCP"
                  className="form-control"
                  type="text"
                  value={String(proveedor.cuotaBasicaNormalProvCP)}
                  readOnly
              />
          </div>

          <div className="md:col-span-4 col-span-12">
              <label htmlFor="" className="mb-2 block capitalize text-black">
                Cuota todo riesgo normal:
              </label>
              <TextInput
                  name="cuotaTodoRiesgoNormalProvCP"
                  className="form-control"
                  type="text"
                  value={String(proveedor.cuotaTodoRiesgoNormalProvCP)}
                  readOnly
              />
          </div>

          <div className="md:col-span-4 col-span-12">
              <label htmlFor="" className="mb-2 block capitalize text-black">
                Costo de expedicion normal:
              </label>
              <TextInput
                  name="cuotaExpedicionNormalProvCP"
                  className="form-control"
                  type="text"
                  value={formatearComoPesos(Number(proveedor.cuotaExpedicionNormalProvCP))}
                  readOnly
              />
          </div>

          <div className="md:col-span-4 col-span-12">
              <label htmlFor="" className="mb-2 block capitalize text-black">
                Cuota básica especial:
              </label>
              <TextInput
                  name="cuotaBasicaVariosProvCP"
                  className="form-control"
                  type="text"
                  value={String(proveedor.cuotaBasicaVariosProvCP)}
                  readOnly
              />
          </div>

          <div className="md:col-span-4 col-span-12">
              <label htmlFor="" className="mb-2 block capitalize text-black">
                Cuota todo riesgo especial:
              </label>
              <TextInput
                  name="cuotaTodoRiesgoVariosProvCP"
                  className="form-control"
                  type="text"
                  value={String(proveedor.cuotaTodoRiesgoVariosProvCP)}
                  readOnly
              />
          </div>

          <div className="md:col-span-4 col-span-12">
              <label htmlFor="" className="mb-2 block capitalize text-black">
                Costo de expedicion especial:
              </label>
              <TextInput
                  name="cuotaExpedicionVariosProvCP"
                  className="form-control"
                  type="text"
                  value={formatearComoPesos(Number(proveedor.cuotaExpedicionVariosProvCP))}
                  readOnly
              />
          </div>

          <div className="md:col-span-4 col-span-12">
              <label htmlFor="" className="mb-2 block capitalize text-black">
                Cuota básica para motos:
              </label>
              <TextInput
                  name="cuotaBasicaMotoProvCP"
                  className="form-control"
                  type="text"
                  value={String(proveedor.cuotaBasicaMotoProvCP)}
                  readOnly
              />
          </div>

          <div className="md:col-span-4 col-span-12">
              <label htmlFor="" className="mb-2 block capitalize text-black">
                Cuota todo riesgo para motos:
              </label>
              <TextInput
                  name="cuotaTodoRiesgoMotoProvCP"
                  className="form-control"
                  type="text"
                  value={String(proveedor.cuotaTodoRiesgoMotoProvCP)}
                  readOnly
              />
          </div>

          <div className="md:col-span-4 col-span-12">
              <label htmlFor="" className="mb-2 block capitalize text-black">
                Costo de expedicion para motos:
              </label>
              <TextInput
                  name="cuotaExpedicionMotoProvCP"
                  className="form-control"
                  type="text"
                  value={formatearComoPesos(Number(proveedor.cuotaExpedicionMotoProvCP))}
                  readOnly
              />
          </div>

          <div className="md:col-span-4 col-span-12">
              <label htmlFor="" className="mb-2 block capitalize text-black">
                Cuota básica para vidrio:
              </label>
              <TextInput
                  name="cuotaBasicaVidrioProvCP"
                  className="form-control"
                  type="text"
                  value={String(proveedor.cuotaBasicaVidrioProvCP)}
                  readOnly
              />
          </div>

          <div className="md:col-span-4 col-span-12">
              <label htmlFor="" className="mb-2 block capitalize text-black">
                Cuota todo riesgo para vidrio:
              </label>
              <TextInput
                  name="cuotaTodoRiesgoVariosProvCP"
                  className="form-control"
                  type="text"
                  value={String(proveedor.cuotaTodoRiesgoVariosProvCP)}
                  readOnly
              />
          </div>

          <div className="md:col-span-4 col-span-12">
              <label htmlFor="" className="mb-2 block capitalize text-black">
                Costo de expedicion para vidrio:
              </label>
              <TextInput
                  name="cuotaExpedicionVidrioProvCP"
                  className="form-control"
                  type="text"
                  value={formatearComoPesos(Number(proveedor.cuotaExpedicionVidrioProvCP))}
                  readOnly
              />
          </div>

          <div className="md:col-span-4 col-span-12">
              <label htmlFor="" className="mb-2 block capitalize text-black">
                Cuota básica para minerales:
              </label>
              <TextInput
                  name="cuotaBasicaMineralesProvCP"
                  className="form-control"
                  type="text"
                  value={String(proveedor.cuotaBasicaMineralesProvCP)}
                  readOnly
              />
          </div>

          <div className="md:col-span-4 col-span-12">
              <label htmlFor="" className="mb-2 block capitalize text-black">
                Cuota todo riesgo para minerales:
              </label>
              <TextInput
                  name="cuotaTodoRiesgoMineralesProvCP"
                  className="form-control"
                  type="text"
                  value={String(proveedor.cuotaTodoRiesgoMineralesProvCP)}
                  readOnly
              />
          </div>

          <div className="md:col-span-4 col-span-12">
              <label htmlFor="" className="mb-2 block capitalize text-black">
                Costo de expedicion para minerales:
              </label>
              <TextInput
                  name="cuotaExpedicionMineralesProvCP"
                  className="form-control"
                  type="text"
                  value={formatearComoPesos(Number(proveedor.cuotaExpedicionMineralesProvCP))}
                  readOnly
              />
          </div>

          <div className="md:col-span-4 col-span-12">
              <label htmlFor="" className="mb-2 block capitalize text-black">
                Cuota para contenedor:
              </label>
              <TextInput
                  name="cuotaContenedoresProvCP"
                  className="form-control"
                  type="text"
                  value={String(proveedor.cuotaContenedoresProvCP)}
                  readOnly
              />
          </div>

          <div className="md:col-span-4 col-span-12">
              <label htmlFor="" className="mb-2 block capitalize text-black">
                Costo de expedicion para contenedor:
              </label>
              <TextInput
                  name="cuotaExpedicionContenedoresProvCP"
                  className="form-control"
                  type="text"
                  value={formatearComoPesos(Number(proveedor.cuotaExpedicionContenedoresProvCP))}
                  readOnly
              />
          </div>

          <div className="md:col-span-4 col-span-12">
              <label htmlFor="" className="mb-2 block capitalize text-black">
                Costo contenedor seco uno:
              </label>
              <TextInput
                  name="costoContenedorSecoUnoProvCP"
                  className="form-control"
                  type="text"
                  value={formatearComoPesos(Number(proveedor.costoContenedorSecoUnoProvCP))}
                  readOnly
              />
          </div>

          <div className="md:col-span-4 col-span-12">
              <label htmlFor="" className="mb-2 block capitalize text-black">
                Costo contenedor seco dos:
              </label>
              <TextInput
                  name="costoContenedorSecoDosProvCP"
                  className="form-control"
                  type="text"
                  value={formatearComoPesos(Number(proveedor.costoContenedorSecoDosProvCP))}
                  readOnly
              />
          </div>

          <div className="md:col-span-4 col-span-12">
              <label htmlFor="" className="mb-2 block capitalize text-black">
                Costo contenedor refrigerado:
              </label>
              <TextInput
                  name="costoContenedorRefrigeradoProvCP"
                  className="form-control"
                  type="text"
                  value={formatearComoPesos(Number(proveedor.costoContenedorRefrigeradoProvCP))}
                  readOnly
              />
          </div>

          <div className="md:col-span-4 col-span-12">
              <label htmlFor="" className="mb-2 block capitalize text-black">
                Costo minimo solicitud carga:
              </label>
              <TextInput
                  name="cuotaMinimaCargaProvCP"
                  className="form-control"
                  type="text"
                  value={formatearComoPesos(Number(proveedor.cuotaMinimaCargaProvCP))}
                  readOnly
              />
          </div>
      
      </div>
      </TitleIconCard>
      
      {/* BOTON AGREGAR REGISTRO */}
      {/* <Button className="h-14 w-14 flex justify-center items-center fixed bottom-6 end-6  rounded-full hover:bg-primaryemphasis" color={"success"} onClick={openAddModal} >
        <IconEdit />
      </Button> */}

      {/* MODAL PARA AGREGAR O EDITAR */}
      <Modal show={isModalOpen} size="5xl" onClose={closeModal} >
        <Modal.Header className="pb-0">Editar datos del la empresa</Modal.Header>
        <Modal.Body>
          {/* <FormCuotaProveedor onClose={closeModal} /> */}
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