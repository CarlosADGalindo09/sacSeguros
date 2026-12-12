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
import { Alert, Badge, Button, Modal } from "flowbite-react";
import {
  IconInfoCircle,
  IconPlus,
} from "@tabler/icons-react";
import { useComisionistaStore } from "./context";
import {tipoDataComisionista} from './type/type-comisionista'
import FormComisionista from "./components/form-comisionista";
import { Icon } from "@/lib/iconos";
import LoadingModal from "@/app/components/modal-loading/modal-loading";
import { useHomeStore } from "../../home/context";
import GlobalAlert from "@/hooks/globalAlert";
import ModalHeader from "@/app/components/modal-header/modal-header";
import { PaginacionSac, TablaSac } from "@/app/components/tabla-sac/tabla-sac";
import SectionCard from "@/app/components/section-card-page/section-card";
import { ColumnaFiltro, FiltroSac, FiltrosSac } from "@/app/components/tabla-sac/filtro-sac";
const columnasComisionista = createColumnHelper<tipoDataComisionista>();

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
  const { comisionistas, getComisionista, deleteComisionista } = useComisionistaStore(useShallow((s) => ({ comisionistas: s.comisionistas, getComisionista: s.getComisionista, deleteComisionista: s.deleteComisionista })));

  const loading = useHomeStore((s) => s.loading);

  const [editingComisionista,setEditingComisionista]=useState<tipoDataComisionista | null>(null);
  const [isDeleteModalOpen,setIsDeleteModalOpen]=useState(false);
  const [comisionistaToDelete,setComisionistaToDelete]=useState<number | null>(null);
  const [isModalOpen,setIsModalOpen]=useState(false);
  const [columnFilters, setColumnFilters] = React.useState([]);
  const [filters, setFilters] = useState<{ [key: string]: string }>({
          nomComisionista: '',
      }); 

  /* DEFINIMOS LAS COLUMNAS CON DATOS Y CABECERAS */
  const columns = [
    columnasComisionista.accessor("nomComisionista", {
      cell: (info) => (
        <p className="text-darklink dark:text-bodytext text-sm">
          {info.getValue()}
        </p>
      ),
      header: () => <span>Comisionista</span>,
    }),
    columnasComisionista.accessor("idEstatusC", {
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
    columnasComisionista.accessor("idComisionista", {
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
      return comisionistas.filter(item => {
          return Object.keys(filters).every(key => {
              const filterValue = filters[key].toLowerCase();
              return (item[key as keyof tipoDataComisionista]?.toLowerCase().includes(filterValue)) || false;
          });
      });
  }, [comisionistas, filters]); 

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
    setEditingComisionista(null);
    setIsModalOpen(true);
  };

  /* CERRAMOS LA VENTANA MODAL DE UPDATE */
  const openEditModal = (id:any) => {
    const comisionistaEdit:any=comisionistas.find((comisionista)=>(comisionista.idComisionista===id));
    setEditingComisionista(comisionistaEdit)
    setIsModalOpen(true);
  };

  /* CERRAMOS LA VENTANA MODAL DE ADD/UPDATE */
  const closeModal=()=>{
    setIsModalOpen(false);
    setEditingComisionista(null);
  }

  /* ABRIMOS LA VENTANA MODAL DE CONFIRMAR ELIMINAR REGISTRO */
  const openDeleteModal = (id: number) => {
    setComisionistaToDelete(id);
    setIsDeleteModalOpen(true);
  };

  /* CERRAMOS LA VENTANA MODAL DE CONFIRMAR ELIMINAR REGISTRO */
  const closeDeleteModal = () => {
    setIsDeleteModalOpen(false);
    setComisionistaToDelete(null);
  };

  /* CONFIRMAMOS EL ELIMINAR REGISTRO */
  const confirmDelete = async () => {
    if (comisionistaToDelete !== null) {
      await deleteComisionista(comisionistaToDelete);
      closeDeleteModal();
    }
  };

  useEffect(()=>{
    getComisionista();
  },[]);

  return (
    <>
      {/* CUERPO DE PAGINA */}
      <SectionCard
        title="Comisionistas"
        description="Administra la información de los comisionistas."
        icon="solar:users-group-rounded-outline"
      >
        <FiltrosSac>
          <ColumnaFiltro>
            <FiltroSac id="nomComisionista" placeholder="Buscar por el nombre" value={filters.nomComisionista} onChange={(valor) => setFilters(prev => ({ ...prev, nomComisionista: valor }))} />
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
      <Modal show={isModalOpen} onClose={closeModal} >
        <ModalHeader 
          icon="solar:users-group-rounded-outline"
          title={editingComisionista ? 'Editar comisionista' : 'Agregar comisionista'}
          description="Administra la información de los comisionistas." 
        />
        <Modal.Body>
          <FormComisionista comisionistaToEdit={editingComisionista} onClose={closeModal} />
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