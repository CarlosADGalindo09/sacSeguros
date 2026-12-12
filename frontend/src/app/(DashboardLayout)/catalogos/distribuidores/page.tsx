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
import { Badge, Button, Modal } from "flowbite-react";
import {
  IconInfoCircle,
  IconPlus,
} from "@tabler/icons-react";
import { useDistribuidorStore } from "./context";
import {tipoDataDistribuidor} from './type/type-distribuidor'
import FormDistribuidor from "./components/form-distribuidor";
import { Icon } from "@/lib/iconos";
import { Omit } from "lodash";
import LoadingModal from "@/app/components/modal-loading/modal-loading";
import GlobalAlert from "@/hooks/globalAlert";
import { useHomeStore } from "../../home/context";
import ModalHeader from "@/app/components/modal-header/modal-header";
import { formatearComoPesos } from "@/app/api/globalFetcher";
import { PaginacionSac, TablaSac } from "@/app/components/tabla-sac/tabla-sac";
import SectionCard from "@/app/components/section-card-page/section-card";
import { ColumnaFiltro, FiltroSac, FiltrosSac } from "@/app/components/tabla-sac/filtro-sac";
const columnasDistribuidor = createColumnHelper<tipoDataDistribuidor>();

const statusOptions:{ [key: number]: string } = {
   1: "Activo",
   2: "Pendiente",
   3: "Pendiente",
   4: "Cancelado",
};

const statusColorMapping: { [key: number]: string } = {
  1: "success",
  2: "primary",
  3: "warning",
  4: "error",
};

function page() {
  const { distribuidores, getDistribuidor, deleteDistribuidor } = useDistribuidorStore(useShallow((s) => ({ distribuidores: s.distribuidores, getDistribuidor: s.getDistribuidor, deleteDistribuidor: s.deleteDistribuidor })));

  const loading = useHomeStore((s) => s.loading);

  const [editingDistribuidor,setEditingDistribuidor]=useState<Omit<tipoDataDistribuidor,'acciones'> | null>(null);
  const [isDeleteModalOpen,setIsDeleteModalOpen]=useState(false);
  const [distribuidorToDelete,setDistribuidorToDelete]=useState<number | null>(null);
  const [isModalOpen,setIsModalOpen]=useState(false);
  const [columnFilters, setColumnFilters] = React.useState([]);
  const [filters, setFilters] = useState<{ [key: string]: string }>({
          nomDistribuidor: '',
      }); 

  /* DEFINIMOS LAS COLUMNAS CON DATOS Y CABECERAS */
  const columns = [
    columnasDistribuidor.accessor("nomDistribuidor", {
      cell: (info) => (
        <p className="text-darklink dark:text-bodytext text-sm">
          {info.getValue()}
        </p>
      ),
      header: () => <span>Distribuidor</span>,
    }),
    columnasDistribuidor.accessor("cuotaAsignadaD", {
      cell: (info:any) => (
        <div className="truncate line-clamp-2 max-w-56">
            <p className="text-sm ">{info.getValue()}</p>
        </div>
      ),
      header: () => <span>Cuota asignada</span>,
    }),
    columnasDistribuidor.accessor("costoMinimoSafelinkD", {
      cell: (info:any) => (
        <div className="truncate line-clamp-2 max-w-56">
            <p className="text-sm ">{formatearComoPesos(info.getValue())}</p>
        </div>
      ),
      header: () => <span>Costo minimo</span>,
    }),
    columnasDistribuidor.accessor("idEstatusD", {
      cell: (info:any) => (
        <Badge
          color={`light${statusColorMapping[info.getValue()]}`}
          className="capitalize"
        >
          {`${statusOptions[info.getValue()]}`} 
        </Badge>
      ),
      header: () => <span>Estatus</span>,
    }),
    columnasDistribuidor.accessor("idDistribuidor", {
      cell: (info:any) => (
        <>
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
            onClick={() =>openDeleteModal(info.getValue())}
            className="hover:text-error"
            title="Eliminar"
          >
            <Icon icon='ic:baseline-delete-forever' className="text-base me-1" width={24} />
          </button>
        </>
      ),
      header: () => <span>Acciones</span>,
    }),
  ]; 

  //FILTROS PARA BUSCAR DATOS EN TABLA
  const filteredData = useMemo(() => {
      return distribuidores.filter(item => {
          return Object.keys(filters).every(key => {
              const filterValue = filters[key].toLowerCase();
              return (item[key as keyof tipoDataDistribuidor]?.toLowerCase().includes(filterValue)) || false;
          });
      });
  }, [distribuidores, filters]); 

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

  /* CERRAMOS LA VENTANA MODAL DE ADD */
  const openAddModal = () => {
    setEditingDistribuidor(null);
    setIsModalOpen(true);
  };

  /* CERRAMOS LA VENTANA MODAL DE UPDATE */
  const openEditModal = (id:any) => {
    const distribuidorEdit:any=distribuidores.find((distribuidor)=>(distribuidor.idDistribuidor===id));
    setEditingDistribuidor(distribuidorEdit)
    setIsModalOpen(true);
  };

  /* CERRAMOS LA VENTANA MODAL DE ADD/UPDATE */
  const closeModal=()=>{
    setIsModalOpen(false);
    setEditingDistribuidor(null);
  }

  /* ABRIMOS LA VENTANA MODAL DE CONFIRMAR ELIMINAR REGISTRO */
  const openDeleteModal = (id: number) => {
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
      await deleteDistribuidor(distribuidorToDelete);
      closeDeleteModal();
    }
  };

  useEffect(()=>{
    /* CARGAMOS LA LISTA DE REGISTROS */
    getDistribuidor();
  },[]);

  return (
    <>
      {/* CUERPO DE PAGINA */}
      <SectionCard
        title="Distribuidores"
        description="Administra la información de los distribuidores."
        icon="solar:users-group-rounded-outline"
      >
        <FiltrosSac>
          <ColumnaFiltro>
            <FiltroSac id="nomDistribuidor" placeholder="Buscar por el nombre" value={filters.nomDistribuidor} onChange={(valor) => setFilters(prev => ({ ...prev, nomDistribuidor: valor }))} />
          </ColumnaFiltro>
        </FiltrosSac>
        <TablaSac table={table} />
        <PaginacionSac table={table} />
      </SectionCard>

      {/* BOTON AGREGAR REGISTRO */}
      <Button className="h-14 w-14 flex justify-center items-center fixed bottom-6 end-6 z-30 rounded-full hover:bg-primaryemphasis" color={"success"} onClick={openAddModal} >
        <IconPlus />
      </Button>

      {/* MODAL PARA AGREGAR O EDITAR */}
      <Modal show={isModalOpen} size="3xl" onClose={closeModal} >
        <ModalHeader 
          icon="solar:users-group-rounded-outline"
          title={editingDistribuidor ? 'Editar un distribuidor' : 'Agregar un distribuidor'}
          description="Administra la información de los distribuidores." 
        />
        <Modal.Body>
          <FormDistribuidor distribuidorToEdit={editingDistribuidor} onClose={closeModal} />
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