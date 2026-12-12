"use client";
import { useShallow } from 'zustand/react/shallow';
import React, { useEffect, useMemo, useState } from "react";
import { createColumnHelper } from "@tanstack/react-table";
import { Badge, Button, Modal } from "flowbite-react";
import {
  IconInfoCircle,
  IconPlus,
} from "@tabler/icons-react";
import { useClienteStore, useListadoClientes } from "./context";
import {tipoDataCliente} from './type/type-cliente'
import FormCliente from "./components/form-cliente";
import { Icon } from "@/lib/iconos";
import { Omit } from "lodash";
import { redirect } from "next/navigation";
import { PERFIL_CLIENTE, useSessionStore } from "@/app/auth/context";
const columnasClientes = createColumnHelper<tipoDataCliente>();
import LoadingModal from "@/app/components/modal-loading/modal-loading";
import { useHomeStore } from "../../home/context";
import GlobalAlert from "@/hooks/globalAlert";
import ModalHeader from "@/app/components/modal-header/modal-header";
import { PaginacionSac, TablaSac } from "@/app/components/tabla-sac/tabla-sac";
import SectionCard from "@/app/components/section-card-page/section-card";
import { BusquedaRapidaSac, ColumnaFiltro, FiltrosSac, SelectFiltroSac } from "@/app/components/tabla-sac/filtro-sac";
import { useBusquedaServidor, useTablaServidor } from "@/app/components/tabla-sac/use-tabla-servidor";

const statusOptions:{ [key: number]: string } = {
   1: "Activo",
   2: "Bloqueado",
   3: "Pendiente",
   4: "Cancelado",
};

const statusColorMapping: { [key: number]: string } = {
  1: "success",
  2: "error",
  3: "warning",
  4: "error",
};

function page() {
  const { deleteCliente, bloquearCliente } = useClienteStore(useShallow((s) => ({ deleteCliente: s.deleteCliente, bloquearCliente: s.bloquearCliente })));
  //REN-02: SOLO LA PAGINA VISIBLE; EL SERVIDOR FILTRA, PAGINA Y APLICA EL ALCANCE DEL PERFIL
  const listado = useListadoClientes();
  const clientes = listado.filas;

  const loading = useHomeStore((s) => s.loading);

  const [editingCliente,setEditingCliente]=useState<Omit<tipoDataCliente,'acciones'> | null>(null);
  const [isDeleteModalOpen,setIsDeleteModalOpen]=useState(false);
  const [clienteToDelete,setClienteToDelete]=useState<number | null>(null);
  const [tipoPregunta,setTipoPregunta]=useState<number>(0);
  const [isModalOpenCliente,setIsModalOpenCliente]=useState(false);
  //BUSQUEDA RAPIDA EN CLIENTE BASE, CLIENTE, RFC Y CORREO (EN EL SERVIDOR)
  const [busquedaRapida, setBusquedaRapida] = useBusquedaServidor(listado.consultar);
  //-1 TODOS, 1 ACTIVOS, 2 BLOQUEADOS (SOLO LO VE EL PERSONAL INTERNO)
  const idEstatusC = String(listado.consulta.estatus ?? -1);
  
  const user = useSessionStore((s) => s.user);

  /* DEFINIMOS LAS COLUMNAS CON DATOS Y CABECERAS */
  const columns = useMemo(() => [
    columnasClientes.accessor("nomClienteBase", {
      cell: (info) => (
        <div className={` min-w-[150px]`}>
            <p className="text-[11px]">{info.getValue()}</p>
        </div>
      ),
      header: () => <div className="min-w-[150px] text-[13px]">Cliente base</div>,
    }),
    columnasClientes.accessor("nomCliente", {
      cell: (info) => (
        <div className={`min-w-[100px]`}>
            <h6 className="text-[11px]">{info.row.original.nomCliente}</h6>
            <p className="text-[11px]">{info.row.original.rfcC}</p>
        </div>
      ),
      header: () => <div className="min-w-[100px] text-[13px]">Clientes</div>,
    }),
    columnasClientes.accessor("cuotaAsignadaC", {
      cell: (info) => (
        <div className={` min-w-[100px]`}>
          <p className="text-[11px]">
              {info.getValue()}
            </p>
        </div>
      ),
      header: () => <div className="min-w-[100px] text-[13px]">Cuota asignada</div>,
    }),
    columnasClientes.accessor("correoC", {
      cell: (info) => (
        <div className={` min-w-[100px]`}>
          <p className="text-[12px]">{info.getValue()}</p>
        </div>
      ),
      header: () => <div className="min-w-[100px] text-[13px]">Correo</div>,
    }),
    columnasClientes.accessor("idEstatusC", {
      cell: (info:any) => (
        <div className={`min-w-[100px] flex justify-center`}>
          <Badge
            color={`light${statusColorMapping[info.getValue()]}`}
            className="capitalize"
          >
            {`${statusOptions[info.getValue()]}`} 
          </Badge>
        </div>
      ),
      header: () => <div className="min-w-[100px] text-[13px]">Estatus</div>,
    }),
    columnasClientes.accessor("idCliente", {
      cell: (info:any) => (
        <>
        <div className={'flex flex-wrap items-center justify-center gap-1 w-[150px]'}>
          {/* BOTON BLOQUEAR CLIENTE */}
          {user!.idPerfilU !== 3 && (
            <button
              onClick={() => openDeleteModal(info.getValue(), 2)}
              className={
                info.row.original.idEstatusC === 2
                  ? "text-red-500 mr-2"
                  : "hover:text-red-500 mr-2"
              }
              title="Bloquear cliente"
            >
              <Icon
                icon="ic:baseline-do-disturb-alt"
                className="text-base me-1"
                width={24}
              />
            </button>
          )}
          
          <button
            onClick={()=>{
              openModalDetalles(info.getValue());
            }}
            className="hover:text-orange-500 mr-2"
            title="Detalles"
          >
            <Icon icon='ic:baseline-remove-red-eye' className="text-base me-1" width={24} />
          </button>

          <button
            onClick={()=>{
              openEditModal(info.getValue());
            }}
            className="hover:text-primary mr-2"
            title="Editar"
          >
            <Icon icon='ic:baseline-border-color' className="text-base me-1" width={24} />
          </button>

          <button
            onClick={() =>openDeleteModal(info.getValue(),1)}
            className="hover:text-error"
            title="Eliminar"
          >
            <Icon icon='ic:baseline-delete-forever' className="text-base me-1" width={24} />
          </button>
        </div>
        </>
      ),
      header: () => <div className={'w-[150px] text-[13px] text-center'}>Acciones</div>,
    }),
  ], [user,clientes]);

  /* DEFINIMOS DATOS DE LA TABLA (PAGINADA EN EL SERVIDOR) */
  const table = useTablaServidor(listado, columns);

  /* ABRIMOS LA VENTANA MODAL DE ADD */
  const openAddModal = () => {
    setEditingCliente(null);
    setIsModalOpenCliente(true);
  };

  /* ABRIMOS LA VENTANA MODAL DE UPDATE */
  const openEditModal = (id:number) => {
      const clienteEdit:any=clientes.find((cliente)=>(cliente.idCliente===id));
      setEditingCliente(clienteEdit)
      setIsModalOpenCliente(true);    
  };

  /* ABRIMOS LA VENTANA DE DETALLES */
  const openModalDetalles = (id:any) => {
    redirect(`/catalogos/clientes/detalles/${id}`);
  };

  /* CERRAMOS LA VENTANA MODAL DE ADD/UPDATE CLIENTE */
  const closeModalCliente=()=>{
    setIsModalOpenCliente(false);
    setEditingCliente(null);
  }

  /* ABRIMOS LA VENTANA MODAL DE CONFIRMAR ELIMINAR REGISTRO */
  const openDeleteModal = (id: number,tipoPregunta:number) => {
    setClienteToDelete(id);
    setTipoPregunta(tipoPregunta);
    setIsDeleteModalOpen(true);
  };

  /* CERRAMOS LA VENTANA MODAL DE CONFIRMAR ELIMINAR REGISTRO */
  const closeDeleteModal = () => {
    setIsDeleteModalOpen(false);
    setClienteToDelete(null);
    setTipoPregunta(0)
  };

  /* CONFIRMAMOS EL ELIMINAR REGISTRO */
  const confirmDelete = async () => {
    if (clienteToDelete !== null) {
      await deleteCliente(clienteToDelete);
      closeDeleteModal();
    }
  };

  /* CONFIRMAMOS EL BLOQUEAR REGISTRO */
  const confirmBloqueo = async () => {
    if (clienteToDelete !== null) {
      await bloquearCliente(clienteToDelete);
      closeDeleteModal();
    }
  };

  useEffect(()=>{

    if (!user) return;

    //AL ENTRAR SE EMPIEZA SIN FILTROS EN LA PRIMERA PAGINA
    listado.reiniciar();
    listado.consultar({});

  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[user?.idUsuario]); 

  if (!user) return null;

  return (
    <>
      {/* CUERPO DE PAGINA */}
        <SectionCard
          title="Clientes"
          description="Administra la información de los clientes."
          icon="solar:buildings-2-outline"
        >
          <FiltrosSac>
            <ColumnaFiltro>
              <BusquedaRapidaSac value={busquedaRapida} onChange={setBusquedaRapida} />
            </ColumnaFiltro>
            {user.idPerfilU !== PERFIL_CLIENTE && (
              <ColumnaFiltro>
                <SelectFiltroSac
                  id="idEstatusC"
                  value={idEstatusC}
                  onChange={(valor) => listado.consultar({ estatus: Number(valor) })}
                  opciones={[
                    { valor: '-1', texto: 'CLIENTES: TODOS' },
                    { valor: '1', texto: 'CLIENTES: ACTIVOS' },
                    { valor: '2', texto: 'CLIENTES: BLOQUEADOS' },
                  ]}
                />
              </ColumnaFiltro>
            )}
          </FiltrosSac>
          <TablaSac table={table} columnaAcciones="idCliente" cargando={listado.cargando} mensajeVacio={listado.cargado ? undefined : "Cargando..."} />
          <PaginacionSac table={table} />
        </SectionCard>

      {/* BOTON AGREGAR REGISTRO */}
      <Button className="h-14 w-14 flex justify-center items-center fixed bottom-6 end-6 z-30 rounded-full hover:bg-primaryemphasis" color={"success"} onClick={openAddModal} >
        <IconPlus />
      </Button>

      {/* MODAL PARA AGREGAR O EDITAR CLIENTE */}
      <Modal show={isModalOpenCliente} size="4xl" onClose={closeModalCliente} >
        <ModalHeader 
          icon="solar:buildings-2-outline"
          title={editingCliente ? 'Editar un cliente ' : 'Agregar un cliente '}
          description="Administra la información de los clientes." 
        />
        <Modal.Body>
          <FormCliente clienteToEdit={editingCliente} onClose={closeModalCliente} />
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
              {
                tipoPregunta==1
                  ? '¿Estás seguro que deseas eliminar el registro?'
                  : '¿Estás seguro que deseas des/bloquear el cliente?'
              }
                
            </h3>
            <div className="flex justify-center gap-4">
                {
                  tipoPregunta==1
                    ? <Button color="failure" onClick={confirmDelete}>
                      Si, eliminar
                    </Button>
                    : <Button color="success" onClick={confirmBloqueo}>
                      Si, des/bloquear
                    </Button>
                }
                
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