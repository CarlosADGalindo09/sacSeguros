"use client";
import { useShallow } from 'zustand/react/shallow';
import React, { useEffect, useMemo, useState } from "react";
import {
  createColumnHelper,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { Button, Modal } from "flowbite-react";
import {
  IconInfoCircle,
} from "@tabler/icons-react";
import { useClienteStore } from "../context";
import { tipoDataDistribuidorCliente } from "../type/type-cliente"; 
import FormDistribuidorCliente from "../components/form-distribuidor-cliente-c";
import { Icon } from "@/lib/iconos";
import { usePathname } from "next/navigation";
import ModalHeader from "@/app/components/modal-header/modal-header";
import { formatearComoPesos } from "@/app/api/globalFetcher";
import { PaginacionSac, TablaSac } from "@/app/components/tabla-sac/tabla-sac";
import { useSessionStore } from "@/app/auth/context";
const columnasDistribuidorClientes = createColumnHelper<tipoDataDistribuidorCliente>();


function page() {
  const pathName = usePathname();
  const idString = pathName.split("/").pop();
  const idNum=Number(idString);
  const user = useSessionStore((s) => s.user);
  //EL DISTRIBUIDOR FIJA EL COSTO MINIMO DEL CLIENTE: EL PERFIL 3 SOLO LO CONSULTA
  const soloConsulta = user?.idPerfilU === 3;

  const { distribuidoresClientes, getDistribuidorC, deleteDistribuidorC } = useClienteStore(useShallow((s) => ({ distribuidoresClientes: s.distribuidoresClientes, getDistribuidorC: s.getDistribuidorC, deleteDistribuidorC: s.deleteDistribuidorC })));

  const [isDeleteModalOpen,setIsDeleteModalOpen]=useState(false);
  const [distribuidorToDelete,setDistribuidorToDelete]=useState<number | null>(null);
  const [isModalOpenDistribuidor,setIsModalOpenDistribuidor]=useState(false);
  const [columnFilters, setColumnFilters] = React.useState([]);
  const [filters, setFilters] = useState<{ [key: string]: string }>({
          nomDistribuidor: ''
      }); 

  /* DEFINIMOS LAS COLUMNAS CON DATOS Y CABECERAS */
  const columns = [
    columnasDistribuidorClientes.accessor("nomDistribuidor", {
      cell: (info) => (
        <p className="text-darklink dark:text-bodytext text-sm">
          {info.getValue()}
        </p>
      ),
      header: () => <span>Distribuidor</span>,
    }),
    columnasDistribuidorClientes.accessor("cuotaAsignadaD", {
      cell: (info:any) => (
        <div className="truncate line-clamp-2 max-w-56">
            <p className="text-sm ">{info.getValue()}</p>
        </div>
      ),
      header: () => <span>Cuota asignada</span>,
    }),
    columnasDistribuidorClientes.accessor("costoMinimoSafelinkD", {
      cell: (info:any) => (
        <div className="truncate line-clamp-2 max-w-56">
            <p className="text-sm ">{formatearComoPesos(info.getValue())}</p>
        </div>
      ),
      header: () => <span>Costo minimo</span>,
    }),
    columnasDistribuidorClientes.accessor("idDistribuidorCliente", {
      cell: (info:any) => (
        <>
          {!soloConsulta && (
          <button
            onClick={() =>openDeleteModalDistribuidor(info.getValue())}
            className="hover:text-error"
            title="Eliminar"
          >
            <Icon icon='ic:baseline-delete-forever' className="text-base me-1" width={24} />
          </button>
          )}
        </>
      ),
      header: () => <span>Acciones</span>,
    }),
  ]; 

  //FILTROS PARA BUSCAR DATOS EN TABLA
  const filteredData = useMemo(() => {
      return distribuidoresClientes.filter(item => {
          return Object.keys(filters).every(key => {
              const filterValue = filters[key].toLowerCase();
              return (item[key as keyof tipoDataDistribuidorCliente]?.toLowerCase().includes(filterValue)) || false;
          });
      });
  }, [distribuidoresClientes, filters]); 

  /* DEFINIMOS DATOS DE LA TABLA */
  const table = useReactTable({
    data:filteredData,
    columns,
    filterFns: {},
    state: {
      columnFilters,
    },
    onColumnFiltersChange: (filters: any) => setColumnFilters(filters),
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    /* debugTable: true,
    debugHeaders: true,
    debugColumns: false, */
  });

  /* ABRIMOS LA VENTANA MODAL DE ADD */
  const openAddModal = () => {
    setIsModalOpenDistribuidor(true);
  };

  /* CERRAMOS LA VENTANA MODAL DE ADD/UPDATE CLIENTE */
  const closeModalDistribuidor=()=>{
    setIsModalOpenDistribuidor(false);
  }

  /* ABRIMOS LA VENTANA MODAL DE CONFIRMAR ELIMINAR REGISTRO */
  const openDeleteModalDistribuidor = (id: number) => {
    setDistribuidorToDelete(id);
    setIsDeleteModalOpen(true);
  };

  /* CERRAMOS LA VENTANA MODAL DE CONFIRMAR ELIMINAR REGISTRO */
  const closeDeleteModal = () => {
    setIsDeleteModalOpen(false);
    setDistribuidorToDelete(null);
  };

  /* CONFIRMAMOS EL ELIMINAR REGISTRO */
  const confirmDelete = async () => {
    if (distribuidorToDelete !== null) {
      await deleteDistribuidorC(distribuidorToDelete,idNum);
      closeDeleteModal();
    }
  };

  useEffect(()=>{
    /* CARGAMOS LA LISTA DE REGISTROS */
    getDistribuidorC(idNum);
    
  },[]);

  return (
    <>
      {/* CUERPO DE PAGINA */}
        <div className="border rounded-md border-ld overflow-hidden">
            <div className="p-4">
                {/* Filtering Inputs */}
                <div className="flex sm:flex-row flex-col gap-6   mb-4">
                    <div className="w-full">
                        <input
                            id="nomDistribuidor"
                            type="text"
                            name="nomDistribuidor"
                            placeholder="Buscar por el distribuidor"
                            value={filters.nomDistribuidor}
                            onChange={(e) => setFilters(prev => ({ ...prev, nomDistribuidor: e.target.value }))}
                            className="form-control-input"

                        />
                    </div>
                </div>
            </div>
          <TablaSac table={table} />
          <PaginacionSac table={table} />
        </div>
  

      {/* BOTON AGREGAR REGISTRO */}
      {!soloConsulta && (
      <Button className="h-14 w-14 flex justify-center items-center fixed bottom-6 end-6 z-30 rounded-full hover:bg-primaryemphasis" color={"success"} onClick={openAddModal} >
        <Icon icon="mdi:arrow-expand-all" height={20} />
      </Button>
      )}

      {/* MODAL PARA AGREGAR O EDITAR CLIENTE */}
      <Modal show={isModalOpenDistribuidor} onClose={closeModalDistribuidor} >
        <ModalHeader 
          icon="solar:users-group-rounded-outline"
          title='Agregar un distribuidor'
          description="Administra la información de los distribuidores." 
        />
        <Modal.Body>
          <FormDistribuidorCliente onClose={closeModalDistribuidor} />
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

    </>
  );
}

export default page;